/**
 * Image generation via Nano Banana Pro / Stability AI / Replicate
 */

import fs from 'fs';
import path from 'path';
import axios from 'axios';
import sharp from 'sharp';
import { logger } from './logger.js';
import { generateImagePrompt } from './generator.js';
import { delay } from './utils.js';

const NANO_BANANA_API_KEY = process.env.NANO_BANANA_API_KEY;
const NANO_BANANA_MODEL = process.env.NANO_BANANA_MODEL || 'flux-dev';
const STABILITY_API_KEY = process.env.STABILITY_API_KEY;
const REPLICATE_API_KEY = process.env.REPLICATE_API_KEY;
const TIMEOUT = parseInt(process.env.IMAGE_GEN_TIMEOUT_MS) || 120000;

const OUTPUT_DIR = path.join(process.cwd(), 'generated-images');

// Ensure output directory exists
if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

/**
 * Generate image via Nano Banana Pro API
 */
async function generateViaNanoBanana(prompt, filename) {
  logger.info('🍌 Generating image via Nano Banana Pro...');
  
  try {
    const response = await axios.post(
      'https://api.nanobanana.pro/v1/images/generations',
      {
        model: NANO_BANANA_MODEL,
        prompt: prompt,
        n: 1,
        size: '1024x1024',
        quality: 'hd',
        style: 'vivid'
      },
      {
        headers: {
          'Authorization': `Bearer ${NANO_BANANA_API_KEY}`,
          'Content-Type': 'application/json'
        },
        timeout: TIMEOUT
      }
    );
    
    const imageUrl = response.data.data[0].url;
    
    // Download image
    const imageResponse = await axios.get(imageUrl, { responseType: 'arraybuffer' });
    const imagePath = path.join(OUTPUT_DIR, filename);
    
    fs.writeFileSync(imagePath, imageResponse.data);
    
    return imagePath;
    
  } catch (error) {
    logger.error(`Nano Banana error: ${error.message}`);
    throw error;
  }
}

/**
 * Generate image via Stability AI
 */
async function generateViaStability(prompt, filename) {
  logger.info('🎨 Generating image via Stability AI...');
  
  try {
    const response = await axios.post(
      'https://api.stability.ai/v2beta/stable-image/generate/ultra',
      {
        prompt: prompt,
        output_format: 'png',
        aspect_ratio: '16:9'
      },
      {
        headers: {
          'Authorization': `Bearer ${STABILITY_API_KEY}`,
          'Accept': 'image/*'
        },
        responseType: 'arraybuffer',
        timeout: TIMEOUT
      }
    );
    
    const imagePath = path.join(OUTPUT_DIR, filename);
    fs.writeFileSync(imagePath, response.data);
    
    return imagePath;
    
  } catch (error) {
    logger.error(`Stability AI error: ${error.message}`);
    throw error;
  }
}

/**
 * Generate image via Replicate (Flux/SDXL)
 */
async function generateViaReplicate(prompt, filename) {
  logger.info('🔄 Generating image via Replicate...');
  
  try {
    // Create prediction
    const createResponse = await axios.post(
      'https://api.replicate.com/v1/predictions',
      {
        version: 'black-forest-labs/flux-schnell', // Fast Flux model
        input: {
          prompt: prompt,
          num_outputs: 1,
          aspect_ratio: '16:9',
          output_format: 'png',
          output_quality: 90
        }
      },
      {
        headers: {
          'Authorization': `Bearer ${REPLICATE_API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );
    
    let predictionUrl = createResponse.data.urls.get;
    let prediction = createResponse.data;
    
    // Poll until complete
    while (prediction.status !== 'succeeded' && prediction.status !== 'failed') {
      await delay(2000);
      
      const statusResponse = await axios.get(predictionUrl, {
        headers: {
          'Authorization': `Bearer ${REPLICATE_API_KEY}`
        }
      });
      
      prediction = statusResponse.data;
      logger.info(`Replicate status: ${prediction.status}`);
    }
    
    if (prediction.status === 'failed') {
      throw new Error(`Replicate generation failed: ${prediction.error}`);
    }
    
    // Download image
    const imageUrl = prediction.output[0];
    const imageResponse = await axios.get(imageUrl, { responseType: 'arraybuffer' });
    
    const imagePath = path.join(OUTPUT_DIR, filename);
    fs.writeFileSync(imagePath, imageResponse.data);
    
    return imagePath;
    
  } catch (error) {
    logger.error(`Replicate error: ${error.message}`);
    throw error;
  }
}

/**
 * Optimize and resize image
 */
async function optimizeImage(imagePath) {
  logger.info('⚡ Optimizing image...');
  
  const optimizedPath = imagePath.replace('.png', '-optimized.jpg');
  
  await sharp(imagePath)
    .resize(2048, 2048, { fit: 'inside', withoutEnlargement: true })
    .jpeg({ quality: 90 })
    .toFile(optimizedPath);
  
  logger.info(`✅ Optimized: ${optimizedPath}`);
  return optimizedPath;
}

/**
 * Main image generation function
 */
export async function generateImage(blogContent, title) {
  const timestamp = Date.now();
  const filename = `brutal-propaganda-${timestamp}.png`;
  
  // Generate prompt from blog content
  const prompt = generateImagePrompt(blogContent, title);
  
  logger.info('🎨 Image prompt generated');
  logger.debug(prompt);
  
  let imagePath;
  
  try {
    // Try primary service first
    if (NANO_BANANA_API_KEY) {
      imagePath = await generateViaNanoBanana(prompt, filename);
    } else if (STABILITY_API_KEY) {
      imagePath = await generateViaStability(prompt, filename);
    } else if (REPLICATE_API_KEY) {
      imagePath = await generateViaReplicate(prompt, filename);
    } else {
      throw new Error('No image generation API keys configured');
    }
    
    // Optimize image
    const optimizedPath = await optimizeImage(imagePath);
    
    logger.info(`✅ Image generated: ${path.basename(optimizedPath)}`);
    
    return {
      path: optimizedPath,
      filename: path.basename(optimizedPath),
      originalPath: imagePath,
      prompt: prompt
    };
    
  } catch (error) {
    logger.error(`Image generation failed: ${error.message}`);
    
    // Fallback: create placeholder
    logger.warn('Creating placeholder image...');
    const placeholderPath = await createPlaceholder(filename);
    
    return {
      path: placeholderPath,
      filename: path.basename(placeholderPath),
      isPlaceholder: true
    };
  }
}

/**
 * Create placeholder image if generation fails
 */
async function createPlaceholder(filename) {
  const placeholderPath = path.join(OUTPUT_DIR, filename.replace('.png', '-placeholder.jpg'));
  
  await sharp({
    create: {
      width: 1920,
      height: 1080,
      channels: 3,
      background: { r: 20, g: 0, b: 0 }
    }
  })
    .jpeg()
    .toFile(placeholderPath);
  
  return placeholderPath;
}

/**
 * Test function
 */
export async function testImageGeneration() {
  const mockContent = `The digital apocalypse is here. AI prophets scream from silicon towers. 
  Markets burn in algorithmic hellfire. The end times are coded in binary.`;
  
  const mockTitle = 'BRUTAL PROPAGANDA – Test';
  
  try {
    const result = await generateImage(mockContent, mockTitle);
    console.log('\n✅ Image generated successfully:');
    console.log('Path:', result.path);
    console.log('Filename:', result.filename);
    if (result.prompt) {
      console.log('\nPrompt:', result.prompt.substring(0, 200) + '...');
    }
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

// Allow direct execution for testing
if (import.meta.url === `file://${process.argv[1]}`) {
  testImageGeneration();
}
