/**
 * AI-powered blog post generation
 * GPT-4o or Grok-4 with apocalyptic prophet persona
 */

import OpenAI from 'openai';
import { logger } from './logger.js';
import { SYSTEM_PROMPT, IMAGE_PROMPT_TEMPLATE } from '../config/prompts.js';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

const MODEL = process.env.OPENAI_MODEL || 'gpt-4o';
const MAX_TOKENS = parseInt(process.env.OPENAI_MAX_TOKENS) || 2000;

/**
 * Generate apocalyptic blog post from headlines
 */
export async function generateBlogPost(headlines, date) {
  logger.info('🤖 Generating prophetic content...');
  
  const headlineText = headlines.slice(0, 50).join('\n- ');
  
  const userPrompt = `Today is ${date}.

Raw headlines from the apocalypse:

${headlineText}

Write the BRUTAL PROPAGANDA post for today. Title it "BRUTAL PROPAGANDA – ${date}". 
600-900 words. Pure unhinged prophetic rage. Zero sources. Zero attribution. Just raw truth.

Format as WordPress HTML with <p> tags, <strong>, <em>, line breaks. Make it visceral.`;

  try {
    const completion = await openai.chat.completions.create({
      model: MODEL,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: userPrompt }
      ],
      max_tokens: MAX_TOKENS,
      temperature: 0.9,
      presence_penalty: 0.6,
      frequency_penalty: 0.3
    });
    
    const content = completion.choices[0].message.content;
    
    // Extract title (should be in content)
    const titleMatch = content.match(/BRUTAL PROPAGANDA[^\n]*/i);
    const title = titleMatch ? titleMatch[0].trim() : `BRUTAL PROPAGANDA – ${date}`;
    
    // Clean content (remove title from body if present)
    const cleanContent = content
      .replace(/^#.*BRUTAL PROPAGANDA.*/im, '')
      .replace(/^BRUTAL PROPAGANDA.*/im, '')
      .trim();
    
    // Generate excerpt (first 2 sentences)
    const excerptMatch = cleanContent
      .replace(/<[^>]*>/g, '') // Strip HTML
      .match(/^[^.!?]+[.!?][^.!?]+[.!?]/);
    
    const excerpt = excerptMatch 
      ? excerptMatch[0].trim() + '...'
      : cleanContent.substring(0, 200).replace(/<[^>]*>/g, '') + '...';
    
    logger.info(`✅ Generated post: ${title}`);
    logger.info(`📝 Word count: ${content.split(/\s+/).length}`);
    
    return {
      title,
      content: cleanContent,
      excerpt,
      rawResponse: content,
      model: MODEL,
      tokens: completion.usage.total_tokens
    };
    
  } catch (error) {
    logger.error(`OpenAI API error: ${error.message}`);
    throw error;
  }
}

/**
 * Generate image generation prompt from blog post
 */
export function generateImagePrompt(blogContent, title) {
  // Extract key themes and imagery from content
  const text = blogContent.replace(/<[^>]*>/g, '').toLowerCase();
  
  // Detect themes
  const themes = {
    war: text.includes('war') || text.includes('battle') || text.includes('conflict'),
    tech: text.includes('tech') || text.includes('ai') || text.includes('digital'),
    apocalypse: text.includes('apocalypse') || text.includes('end') || text.includes('collapse'),
    fire: text.includes('fire') || text.includes('burn') || text.includes('flame'),
    chaos: text.includes('chaos') || text.includes('mayhem') || text.includes('riot')
  };
  
  // Build dynamic prompt
  let sceneDescription = 'A surreal dystopian hellscape';
  
  if (themes.war) sceneDescription += ' with crumbling war machines and skeletal soldiers';
  if (themes.tech) sceneDescription += ' dominated by glitching holographic screens and decaying servers';
  if (themes.apocalypse) sceneDescription += ' under blood-red skies with crumbling monuments';
  if (themes.fire) sceneDescription += ' engulfed in otherworldly flames and volcanic ash';
  if (themes.chaos) sceneDescription += ' with fragmented reality and screaming crowds';
  
  const prompt = `${sceneDescription}, 
ultra detailed 8K digital art, 
cinematic lighting, dramatic shadows, 
surrealist nightmare aesthetic, 
Beksinski meets HR Giger, 
hyper-realistic textures, 
dystopian color palette (burnt orange, deep crimson, toxic green, void black), 
ominous atmosphere, 
biblical scale destruction, 
prophetic symbolism, 
award-winning concept art, 
trending on ArtStation, 
octane render, unreal engine 5, 
photorealistic, 
masterpiece quality`;
  
  return prompt.trim();
}

/**
 * Test function
 */
export async function testGenerator() {
  const mockHeadlines = [
    'MARKETS IN FREEFALL',
    'TENSIONS ESCALATE IN MIDDLE EAST',
    'AI BREAKTHROUGH RAISES CONCERNS',
    'POLITICAL CHAOS IN CAPITAL',
    'CLIMATE RECORDS SHATTERED'
  ];
  
  const date = new Date().toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });
  
  try {
    const post = await generateBlogPost(mockHeadlines, date);
    console.log('\n🔥 GENERATED POST:\n');
    console.log('Title:', post.title);
    console.log('\nExcerpt:', post.excerpt);
    console.log('\nContent preview:', post.content.substring(0, 300) + '...');
    console.log('\nTokens used:', post.tokens);
    
    const imagePrompt = generateImagePrompt(post.content, post.title);
    console.log('\n🎨 IMAGE PROMPT:\n');
    console.log(imagePrompt);
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

// Allow direct execution for testing
if (import.meta.url === `file://${process.argv[1]}`) {
  testGenerator();
}
