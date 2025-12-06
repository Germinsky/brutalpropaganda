#!/usr/bin/env node

/**
 * BRUTAL PROPAGANDA - Main Orchestrator
 * 
 * Daily automated WordPress + NFT flywheel
 * Runs at 06:00 UTC via cron
 */

import 'dotenv/config';
import cron from 'node-cron';
import { scrapeHeadlines } from './scraper.js';
import { generateBlogPost } from './generator.js';
import { generateImage } from './imageGenerator.js';
import { publishToWordPress } from './publisher.js';
import { mintNFT } from './minter.js';
import { tweetPost } from './twitter.js';
import { logger, notifyDiscord } from './logger.js';
import { delay, getCurrentDate } from './utils.js';

/**
 * Main execution pipeline
 */
async function runBrutalPropaganda() {
  const startTime = Date.now();
  const runDate = getCurrentDate();
  
  logger.info(`🔥 BRUTAL PROPAGANDA STARTING - ${runDate}`);
  
  try {
    // Step 1: Scrape headlines
    logger.info('📰 Step 1/6: Scraping headlines...');
    const headlines = await scrapeHeadlines();
    logger.info(`✅ Scraped ${headlines.length} headlines`);
    
    await delay(2000);
    
    // Step 2: Generate blog post
    logger.info('🤖 Step 2/6: Generating apocalyptic blog post...');
    const blogPost = await generateBlogPost(headlines, runDate);
    logger.info(`✅ Generated post: ${blogPost.title.substring(0, 50)}...`);
    
    await delay(2000);
    
    // Step 3: Generate dystopian artwork
    logger.info('🎨 Step 3/6: Generating 8K dystopian artwork...');
    const imageData = await generateImage(blogPost.content, blogPost.title);
    logger.info(`✅ Image generated: ${imageData.filename}`);
    
    await delay(2000);
    
    // Step 4: Publish to WordPress
    logger.info('📝 Step 4/6: Publishing to WordPress...');
    const wpPost = await publishToWordPress({
      title: blogPost.title,
      content: blogPost.content,
      excerpt: blogPost.excerpt,
      imagePath: imageData.path,
      date: runDate
    });
    logger.info(`✅ Published: ${wpPost.url}`);
    
    await delay(3000);
    
    // Step 5: Mint NFT
    logger.info('💎 Step 5/6: Minting NFT on Base...');
    const nft = await mintNFT({
      title: blogPost.title,
      description: blogPost.excerpt,
      imagePath: imageData.path,
      metadata: {
        postUrl: wpPost.url,
        date: runDate,
        edition: wpPost.postNumber
      }
    });
    logger.info(`✅ NFT Minted: ${nft.url}`);
    
    await delay(2000);
    
    // Step 6: Tweet announcement
    logger.info('🐦 Step 6/6: Tweeting the apocalypse...');
    const tweet = await tweetPost({
      postUrl: wpPost.url,
      nftUrl: nft.url,
      date: runDate
    });
    logger.info(`✅ Tweeted: ${tweet.url}`);
    
    // Calculate execution time
    const duration = ((Date.now() - startTime) / 1000).toFixed(2);
    
    // Success notification
    const successMessage = `✅ **BRUTAL PROPAGANDA SUCCESS** - ${runDate}
    
📝 **Post:** ${wpPost.url}
🖼️ **Image:** ${imageData.filename}
💎 **NFT:** ${nft.url}
🐦 **Tweet:** ${tweet.url}
⏱️ **Duration:** ${duration}s

**The prophecy is complete.** 💀`;

    await notifyDiscord(successMessage, 'success');
    logger.info(`🎉 BRUTAL PROPAGANDA COMPLETE in ${duration}s`);
    
    return {
      success: true,
      wpPost,
      nft,
      tweet,
      duration
    };
    
  } catch (error) {
    logger.error(`❌ BRUTAL PROPAGANDA FAILED: ${error.message}`);
    logger.error(error.stack);
    
    const errorMessage = `❌ **BRUTAL PROPAGANDA FAILED** - ${runDate}

**Error:** ${error.message}
**Timestamp:** ${new Date().toISOString()}
**Stack:** \`\`\`${error.stack?.substring(0, 500) || 'N/A'}\`\`\`

**Retrying in next scheduled run...**`;

    await notifyDiscord(errorMessage, 'error');
    
    // Re-throw for cron retry logic
    throw error;
  }
}

/**
 * Retry wrapper with exponential backoff
 */
async function runWithRetry(maxAttempts = 3) {
  const retryDelay = parseInt(process.env.RETRY_DELAY_MS) || 5000;
  
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      logger.info(`Attempt ${attempt}/${maxAttempts}`);
      return await runBrutalPropaganda();
    } catch (error) {
      if (attempt === maxAttempts) {
        logger.error(`All ${maxAttempts} attempts failed. Giving up.`);
        throw error;
      }
      
      const waitTime = retryDelay * attempt;
      logger.warn(`Attempt ${attempt} failed. Retrying in ${waitTime}ms...`);
      await delay(waitTime);
    }
  }
}

/**
 * Main entry point
 */
async function main() {
  const cronSchedule = process.env.CRON_SCHEDULE || '0 6 * * *';
  const maxRetries = parseInt(process.env.RETRY_ATTEMPTS) || 3;
  
  logger.info('💀 BRUTAL PROPAGANDA DAEMON STARTED');
  logger.info(`📅 Schedule: ${cronSchedule} (UTC)`);
  logger.info(`🔄 Retry attempts: ${maxRetries}`);
  logger.info(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
  
  // Check if running in immediate mode
  if (process.argv.includes('--now') || process.env.RUN_NOW === 'true') {
    logger.info('🚀 Running immediately (--now flag detected)');
    await runWithRetry(maxRetries);
    process.exit(0);
  }
  
  // Schedule cron job
  cron.schedule(cronSchedule, async () => {
    logger.info('⏰ Cron triggered - Starting BRUTAL PROPAGANDA');
    try {
      await runWithRetry(maxRetries);
    } catch (error) {
      logger.error('Cron job failed after all retries');
    }
  }, {
    timezone: 'UTC'
  });
  
  logger.info('✅ Cron job scheduled. Waiting for trigger...');
  logger.info(`Next run: ${cron.getTasks().values().next().value?.nextDates()}`);
  
  // Keep process alive
  process.on('SIGINT', () => {
    logger.info('Received SIGINT. Shutting down gracefully...');
    process.exit(0);
  });
  
  process.on('SIGTERM', () => {
    logger.info('Received SIGTERM. Shutting down gracefully...');
    process.exit(0);
  });
}

// Execute
main().catch((error) => {
  logger.error('Fatal error in main():', error);
  process.exit(1);
});
