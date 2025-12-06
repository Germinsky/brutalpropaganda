/**
 * Logging and Discord notifications
 */

import pino from 'pino';
import fs from 'fs';
import path from 'path';
import axios from 'axios';

const LOG_DIR = path.join(process.cwd(), 'logs');
const LOG_LEVEL = process.env.LOG_LEVEL || 'info';
const DISCORD_WEBHOOK = process.env.DISCORD_WEBHOOK_URL;
const DISCORD_SUCCESS_WEBHOOK = process.env.DISCORD_SUCCESS_WEBHOOK;
const DISCORD_ERROR_WEBHOOK = process.env.DISCORD_ERROR_WEBHOOK;

// Ensure log directory exists
if (!fs.existsSync(LOG_DIR)) {
  fs.mkdirSync(LOG_DIR, { recursive: true });
}

// Create logger with file and console transports
export const logger = pino({
  level: LOG_LEVEL,
  transport: {
    targets: [
      {
        target: 'pino-pretty',
        level: LOG_LEVEL,
        options: {
          colorize: true,
          translateTime: 'SYS:standard',
          ignore: 'pid,hostname'
        }
      },
      {
        target: 'pino/file',
        level: 'info',
        options: {
          destination: path.join(LOG_DIR, `brutalpropaganda-${getDateString()}.log`),
          mkdir: true
        }
      }
    ]
  }
});

/**
 * Get formatted date string for log files
 */
function getDateString() {
  const now = new Date();
  return now.toISOString().split('T')[0]; // YYYY-MM-DD
}

/**
 * Send Discord notification
 */
export async function notifyDiscord(message, type = 'info') {
  // Determine which webhook to use
  let webhookUrl = DISCORD_WEBHOOK;
  
  if (type === 'success' && DISCORD_SUCCESS_WEBHOOK) {
    webhookUrl = DISCORD_SUCCESS_WEBHOOK;
  } else if (type === 'error' && DISCORD_ERROR_WEBHOOK) {
    webhookUrl = DISCORD_ERROR_WEBHOOK;
  }
  
  if (!webhookUrl) {
    logger.debug('Discord webhook not configured - skipping notification');
    return;
  }
  
  try {
    // Determine embed color based on type
    const colors = {
      success: 0x00ff00, // Green
      error: 0xff0000,   // Red
      warning: 0xffaa00, // Orange
      info: 0x0099ff     // Blue
    };
    
    const embed = {
      title: type === 'success' ? '✅ Brutal Propaganda Success' : '❌ Brutal Propaganda Error',
      description: message,
      color: colors[type] || colors.info,
      timestamp: new Date().toISOString(),
      footer: {
        text: 'Digital Prophet Automation'
      }
    };
    
    await axios.post(webhookUrl, {
      embeds: [embed]
    });
    
    logger.debug('Discord notification sent');
    
  } catch (error) {
    logger.error(`Discord notification failed: ${error.message}`);
  }
}

/**
 * Log with Discord notification for critical events
 */
export function logCritical(message, error = null) {
  logger.error(message);
  if (error) {
    logger.error(error.stack);
  }
  
  const fullMessage = error 
    ? `${message}\n\n**Error:** ${error.message}\n\`\`\`${error.stack?.substring(0, 500) || ''}\`\`\``
    : message;
  
  notifyDiscord(fullMessage, 'error');
}

/**
 * Log success with Discord notification
 */
export function logSuccess(message) {
  logger.info(message);
  notifyDiscord(message, 'success');
}

/**
 * Create execution summary
 */
export function createExecutionSummary(startTime, endTime, data) {
  const duration = ((endTime - startTime) / 1000).toFixed(2);
  
  const summary = `
📊 **Execution Summary**

⏱️ **Duration:** ${duration}s
📝 **Post:** ${data.wpPost?.url || 'N/A'}
💎 **NFT:** ${data.nft?.url || 'N/A'}
🐦 **Tweet:** ${data.tweet?.url || 'N/A'}

**Status:** ${data.success ? '✅ Success' : '❌ Failed'}
  `.trim();
  
  return summary;
}
