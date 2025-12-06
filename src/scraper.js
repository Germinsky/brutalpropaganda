/**
 * Headless stealth scraper for screaming headlines
 * Zero fingerprints, rotating user agents, random delays
 * NEVER mentions source in output
 */

import puppeteer from 'puppeteer-extra';
import StealthPlugin from 'puppeteer-extra-plugin-stealth';
import UserAgent from 'user-agents';
import * as cheerio from 'cheerio';
import { logger } from './logger.js';
import { delay, randomDelay } from './utils.js';

puppeteer.use(StealthPlugin());

const TARGET_URL = 'https://drudgereport.com';
const MAX_HEADLINES = parseInt(process.env.SCRAPE_MAX_HEADLINES) || 60;
const MIN_DELAY = parseInt(process.env.SCRAPE_MIN_DELAY_MS) || 1000;
const MAX_DELAY = parseInt(process.env.SCRAPE_MAX_DELAY_MS) || 3000;
const TIMEOUT = parseInt(process.env.SCRAPE_TIMEOUT_MS) || 30000;
const HEADLESS = process.env.HEADLESS !== 'false';

/**
 * Launch stealth browser with anti-detection
 */
async function launchBrowser() {
  const userAgent = new UserAgent({ deviceCategory: 'desktop' });
  
  return await puppeteer.launch({
    headless: HEADLESS ? 'new' : false,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--disable-accelerated-2d-canvas',
      '--disable-gpu',
      '--window-size=1920,1080',
      '--disable-web-security',
      '--disable-features=IsolateOrigins,site-per-process',
      `--user-agent=${userAgent.toString()}`
    ],
    defaultViewport: {
      width: 1920,
      height: 1080
    }
  });
}

/**
 * Extract headlines from page HTML
 */
function extractHeadlines(html) {
  const $ = cheerio.load(html);
  const headlines = [];
  
  // Drudge structure: Find all links in main content area
  // Avoid header, footer, ads
  const selectors = [
    'a[href*="http"]',  // All external links
    'b a',              // Bold headlines
    'font a',           // Formatted text links
    'center a'          // Centered content
  ];
  
  selectors.forEach(selector => {
    $(selector).each((i, element) => {
      const text = $(element).text().trim();
      const href = $(element).attr('href');
      
      // Filter criteria
      if (
        text &&
        text.length > 10 &&
        text.length < 200 &&
        href &&
        href.startsWith('http') &&
        !href.includes('drudgereport.com') && // Exclude self-links
        !href.includes('mailto:') &&
        !href.includes('javascript:') &&
        !text.match(/^\d+$/) && // No pure numbers
        !text.toLowerCase().includes('advertisement') &&
        !text.toLowerCase().includes('sponsored')
      ) {
        headlines.push({
          text: text,
          url: href
        });
      }
    });
  });
  
  // Remove duplicates
  const unique = Array.from(
    new Map(headlines.map(h => [h.text.toLowerCase(), h])).values()
  );
  
  return unique.slice(0, MAX_HEADLINES);
}

/**
 * Main scraping function
 */
export async function scrapeHeadlines() {
  logger.info(`🕵️ Starting stealth scrape of ${TARGET_URL}`);
  
  let browser;
  try {
    browser = await launchBrowser();
    const page = await browser.newPage();
    
    // Additional stealth measures
    await page.evaluateOnNewDocument(() => {
      // Override navigator properties
      Object.defineProperty(navigator, 'webdriver', { get: () => false });
      Object.defineProperty(navigator, 'plugins', { get: () => [1, 2, 3, 4, 5] });
      Object.defineProperty(navigator, 'languages', { get: () => ['en-US', 'en'] });
      
      // Mock Chrome properties
      window.chrome = { runtime: {} };
      
      // Mock WebGL
      const getParameter = WebGLRenderingContext.prototype.getParameter;
      WebGLRenderingContext.prototype.getParameter = function(parameter) {
        if (parameter === 37445) return 'Intel Inc.';
        if (parameter === 37446) return 'Intel Iris OpenGL Engine';
        return getParameter.apply(this, [parameter]);
      };
    });
    
    // Set extra headers
    await page.setExtraHTTPHeaders({
      'Accept-Language': 'en-US,en;q=0.9',
      'Accept-Encoding': 'gzip, deflate, br',
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
      'Connection': 'keep-alive',
      'Upgrade-Insecure-Requests': '1'
    });
    
    // Random delay before navigation
    await randomDelay(MIN_DELAY, MAX_DELAY);
    
    // Navigate with timeout
    logger.info('📡 Loading page...');
    await page.goto(TARGET_URL, {
      waitUntil: 'domcontentloaded',
      timeout: TIMEOUT
    });
    
    // Random human-like behavior
    await randomDelay(2000, 4000);
    
    // Scroll randomly to appear human
    await page.evaluate(() => {
      window.scrollBy(0, Math.random() * 500);
    });
    
    await randomDelay(1000, 2000);
    
    // Get page HTML
    const html = await page.content();
    
    // Close browser
    await browser.close();
    
    // Extract headlines
    logger.info('🔍 Extracting headlines...');
    const headlines = extractHeadlines(html);
    
    logger.info(`✅ Extracted ${headlines.length} headlines`);
    
    if (headlines.length === 0) {
      throw new Error('No headlines extracted - page structure may have changed');
    }
    
    // Return only text (no URLs, no source attribution)
    return headlines.map(h => h.text);
    
  } catch (error) {
    logger.error(`Scraping failed: ${error.message}`);
    throw error;
  } finally {
    if (browser) {
      await browser.close();
    }
  }
}

/**
 * Test function
 */
export async function testScraper() {
  try {
    const headlines = await scrapeHeadlines();
    console.log('\n📰 Scraped Headlines:\n');
    headlines.forEach((h, i) => {
      console.log(`${i + 1}. ${h}`);
    });
    console.log(`\n✅ Total: ${headlines.length} headlines`);
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

// Allow direct execution for testing
if (import.meta.url === `file://${process.argv[1]}`) {
  testScraper();
}
