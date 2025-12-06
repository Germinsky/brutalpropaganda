/**
 * Twitter API v2 posting
 */

import axios from 'axios';
import { logger } from './logger.js';

const TWITTER_API_KEY = process.env.TWITTER_API_KEY;
const TWITTER_API_SECRET = process.env.TWITTER_API_SECRET;
const TWITTER_ACCESS_TOKEN = process.env.TWITTER_ACCESS_TOKEN;
const TWITTER_ACCESS_SECRET = process.env.TWITTER_ACCESS_SECRET;
const TWITTER_BEARER_TOKEN = process.env.TWITTER_BEARER_TOKEN;

/**
 * Post tweet via Twitter API v2
 */
export async function tweetPost({ postUrl, nftUrl, date }) {
  logger.info('🐦 Posting to Twitter...');
  
  if (!TWITTER_BEARER_TOKEN && !TWITTER_ACCESS_TOKEN) {
    logger.warn('Twitter credentials not configured - skipping tweet');
    return {
      skipped: true,
      url: null
    };
  }
  
  try {
    // Craft tweet text
    const tweetText = `💀 BRUTAL PROPAGANDA just dropped.

Mint the apocalypse: ${nftUrl}

Read the prophecy: ${postUrl}

#BrutalPropaganda #NFT #Base #DigitalProphet`;
    
    // Post tweet
    const response = await axios.post(
      'https://api.twitter.com/2/tweets',
      {
        text: tweetText
      },
      {
        headers: {
          'Authorization': `Bearer ${TWITTER_BEARER_TOKEN}`,
          'Content-Type': 'application/json'
        }
      }
    );
    
    const tweetId = response.data.data.id;
    const tweetUrl = `https://twitter.com/i/web/status/${tweetId}`;
    
    logger.info(`✅ Tweet posted: ${tweetUrl}`);
    
    return {
      id: tweetId,
      url: tweetUrl,
      text: tweetText
    };
    
  } catch (error) {
    logger.error(`Twitter posting failed: ${error.message}`);
    
    if (error.response) {
      logger.error(`Status: ${error.response.status}`);
      logger.error(`Response: ${JSON.stringify(error.response.data)}`);
    }
    
    throw error;
  }
}

/**
 * Alternative: Post via OAuth 1.0a (if needed)
 */
async function tweetViaOAuth1(text) {
  // Implement OAuth 1.0a signing if needed
  // Use libraries like 'twitter-api-v2' or 'oauth-1.0a'
  logger.warn('OAuth 1.0a not implemented - use Bearer token');
  throw new Error('Use Bearer token authentication instead');
}

/**
 * Test function
 */
export async function testTwitter() {
  const testData = {
    postUrl: 'https://digitalprophets.blog/test',
    nftUrl: 'https://opensea.io/assets/base/0x000/1',
    date: new Date().toLocaleDateString('en-US')
  };
  
  try {
    const result = await tweetPost(testData);
    
    if (result.skipped) {
      console.log('\n⚠️ Twitter credentials not configured - tweet skipped');
    } else {
      console.log('\n✅ Tweet posted successfully:');
      console.log('URL:', result.url);
      console.log('Text:', result.text);
      console.log('\n⚠️ Remember to delete this test tweet!');
    }
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

// Allow direct execution for testing
if (import.meta.url === `file://${process.argv[1]}`) {
  testTwitter();
}
