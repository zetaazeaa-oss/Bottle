import axios from 'axios';
import { config } from '../config.js';
import { logger } from './logger.js';

export async function verifyBotWithWebsite() {
  try {
    logger.info('🔐 Verifying bot with website...');
    
    const response = await axios.post(`${config.VERIFICATION_URL}/api/verify`, {
      bot_token: config.BOT_TOKEN,
      bot_id: config.BOT_ID,
      owner_id: config.OWNER_ID
    }, {
      timeout: 10000
    });

    if (response.data.status === 'valid') {
      logger.info('✅ Bot verification successful', response.data);
      return true;
    } else {
      logger.error('❌ Bot verification failed', response.data);
      return false;
    }
  } catch (error) {
    logger.error('❌ Bot verification error', { error: error.message });
    return false;
  }
}

export async function logBotActivity(userId, command, detail) {
  try {
    await axios.post(`${config.VERIFICATION_URL}/api/log_bot_activity`, {
      bot_id: config.BOT_ID,
      user_id: userId.toString(),
      command,
      detail
    }, {
      timeout: 5000
    });
  } catch (error) {
    logger.warn('Failed to log bot activity', { error: error.message });
  }
}
