/**
 * WordPress REST API publisher
 * Auto-login, upload media, publish post
 */

import fs from 'fs';
import path from 'path';
import axios from 'axios';
import FormData from 'form-data';
import { logger } from './logger.js';

const WP_URL = process.env.WORDPRESS_URL;
const WP_USERNAME = process.env.WORDPRESS_USERNAME;
const WP_APP_PASSWORD = process.env.WORDPRESS_APP_PASSWORD;
const WP_JWT_TOKEN = process.env.WORDPRESS_JWT_TOKEN;

const WP_CATEGORY = process.env.WP_CATEGORY_NAME || 'Brutal Propaganda';
const WP_TAGS = (process.env.WP_TAGS || 'endtimes,prophecy,nft,doomscroll').split(',');
const WP_AUTHOR_ID = parseInt(process.env.WP_AUTHOR_ID) || 1;

/**
 * Get WordPress auth headers
 */
function getAuthHeaders() {
  if (WP_JWT_TOKEN) {
    return {
      'Authorization': `Bearer ${WP_JWT_TOKEN}`
    };
  } else if (WP_APP_PASSWORD && WP_USERNAME) {
    const auth = Buffer.from(`${WP_USERNAME}:${WP_APP_PASSWORD}`).toString('base64');
    return {
      'Authorization': `Basic ${auth}`
    };
  } else {
    throw new Error('No WordPress authentication configured');
  }
}

/**
 * Get or create category
 */
async function getOrCreateCategory(categoryName) {
  logger.info(`📂 Finding category: ${categoryName}`);
  
  try {
    // Search for existing category
    const searchResponse = await axios.get(
      `${WP_URL}/wp-json/wp/v2/categories`,
      {
        params: { search: categoryName, per_page: 100 },
        headers: getAuthHeaders()
      }
    );
    
    const existing = searchResponse.data.find(
      cat => cat.name.toLowerCase() === categoryName.toLowerCase()
    );
    
    if (existing) {
      logger.info(`✅ Found existing category: ${existing.id}`);
      return existing.id;
    }
    
    // Create new category
    logger.info('Creating new category...');
    const createResponse = await axios.post(
      `${WP_URL}/wp-json/wp/v2/categories`,
      { name: categoryName, slug: categoryName.toLowerCase().replace(/\s+/g, '-') },
      { headers: getAuthHeaders() }
    );
    
    logger.info(`✅ Created category: ${createResponse.data.id}`);
    return createResponse.data.id;
    
  } catch (error) {
    logger.error(`Category error: ${error.message}`);
    return null;
  }
}

/**
 * Get or create tags
 */
async function getOrCreateTags(tagNames) {
  logger.info(`🏷️ Processing tags: ${tagNames.join(', ')}`);
  
  const tagIds = [];
  
  for (const tagName of tagNames) {
    try {
      // Search for existing tag
      const searchResponse = await axios.get(
        `${WP_URL}/wp-json/wp/v2/tags`,
        {
          params: { search: tagName, per_page: 100 },
          headers: getAuthHeaders()
        }
      );
      
      const existing = searchResponse.data.find(
        tag => tag.name.toLowerCase() === tagName.toLowerCase()
      );
      
      if (existing) {
        tagIds.push(existing.id);
      } else {
        // Create new tag
        const createResponse = await axios.post(
          `${WP_URL}/wp-json/wp/v2/tags`,
          { name: tagName, slug: tagName.toLowerCase() },
          { headers: getAuthHeaders() }
        );
        tagIds.push(createResponse.data.id);
      }
    } catch (error) {
      logger.warn(`Failed to process tag "${tagName}": ${error.message}`);
    }
  }
  
  logger.info(`✅ Processed ${tagIds.length} tags`);
  return tagIds;
}

/**
 * Upload image to WordPress media library
 */
async function uploadMedia(imagePath) {
  logger.info(`📸 Uploading image: ${path.basename(imagePath)}`);
  
  try {
    const form = new FormData();
    const fileStream = fs.createReadStream(imagePath);
    const filename = path.basename(imagePath);
    
    form.append('file', fileStream, {
      filename: filename,
      contentType: 'image/jpeg'
    });
    
    const response = await axios.post(
      `${WP_URL}/wp-json/wp/v2/media`,
      form,
      {
        headers: {
          ...getAuthHeaders(),
          ...form.getHeaders()
        },
        maxContentLength: Infinity,
        maxBodyLength: Infinity
      }
    );
    
    logger.info(`✅ Image uploaded: ${response.data.id} - ${response.data.source_url}`);
    
    return {
      id: response.data.id,
      url: response.data.source_url,
      title: response.data.title.rendered
    };
    
  } catch (error) {
    logger.error(`Media upload failed: ${error.message}`);
    throw error;
  }
}

/**
 * Publish post to WordPress
 */
export async function publishToWordPress({ title, content, excerpt, imagePath, date }) {
  logger.info('📝 Publishing to WordPress...');
  
  try {
    // 1. Get/create category
    const categoryId = await getOrCreateCategory(WP_CATEGORY);
    
    // 2. Get/create tags
    const tagIds = await getOrCreateTags(WP_TAGS);
    
    // 3. Upload featured image
    let featuredMediaId = null;
    if (imagePath && fs.existsSync(imagePath)) {
      const media = await uploadMedia(imagePath);
      featuredMediaId = media.id;
    }
    
    // 4. Create post
    logger.info('📄 Creating post...');
    
    const postData = {
      title: title,
      content: content,
      excerpt: excerpt,
      status: 'publish',
      author: WP_AUTHOR_ID,
      categories: categoryId ? [categoryId] : [],
      tags: tagIds,
      featured_media: featuredMediaId,
      comment_status: 'open',
      ping_status: 'closed',
      format: 'standard',
      meta: {
        brutal_propaganda_date: date,
        is_automated: true
      }
    };
    
    const response = await axios.post(
      `${WP_URL}/wp-json/wp/v2/posts`,
      postData,
      {
        headers: {
          ...getAuthHeaders(),
          'Content-Type': 'application/json'
        }
      }
    );
    
    const post = response.data;
    
    logger.info(`✅ Post published: ${post.id} - ${post.link}`);
    
    return {
      id: post.id,
      url: post.link,
      title: post.title.rendered,
      excerpt: post.excerpt.rendered,
      date: post.date,
      modified: post.modified,
      postNumber: post.id // Use as edition number for NFT
    };
    
  } catch (error) {
    logger.error(`WordPress publish failed: ${error.message}`);
    
    if (error.response) {
      logger.error(`Status: ${error.response.status}`);
      logger.error(`Response: ${JSON.stringify(error.response.data)}`);
    }
    
    throw error;
  }
}

/**
 * Test function
 */
export async function testPublisher() {
  const testData = {
    title: 'TEST POST - BRUTAL PROPAGANDA',
    content: '<p>This is a test post from the automated system. <strong>Testing bold text.</strong></p><p>Second paragraph with <em>emphasis</em>.</p>',
    excerpt: 'This is a test excerpt for the automated publishing system.',
    imagePath: null, // Set to actual path if testing with image
    date: new Date().toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    })
  };
  
  try {
    const result = await publishToWordPress(testData);
    console.log('\n✅ Post published successfully:');
    console.log('URL:', result.url);
    console.log('Post ID:', result.id);
    console.log('\n⚠️ Remember to delete this test post from WordPress!');
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

// Allow direct execution for testing
if (import.meta.url === `file://${process.argv[1]}`) {
  testPublisher();
}
