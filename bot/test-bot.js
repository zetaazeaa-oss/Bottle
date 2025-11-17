import TelegramBot from 'node-telegram-bot-api';
import dotenv from 'dotenv';

dotenv.config();

const BOT_TOKEN = process.env.BOT_TOKEN || '8396550012:AAFGzHReBgHFFcLaserbN1hvKbVek3Fv55s';

console.log('🤖 Testing Telegram Bot Connection...');
console.log('📝 Bot Token:', BOT_TOKEN.substring(0, 15) + '...');

try {
  const bot = new TelegramBot(BOT_TOKEN, { polling: true });
  
  bot.on('polling_error', (error) => {
    console.error('❌ Polling Error:', error.message);
    if (error.message.includes('401')) {
      console.error('🔐 Invalid bot token! Please check your token.');
    }
    process.exit(1);
  });

  bot.on('message', (msg) => {
    const chatId = msg.chat.id;
    const text = msg.text;
    
    console.log(`📨 Message received from ${msg.from.first_name} (${msg.from.id}): ${text}`);
    
    if (text === '/start') {
      bot.sendMessage(chatId, `✅ Bot is working!\n\n🤖 Bot ID: ${BOT_TOKEN.split(':')[0]}\n👤 Your Telegram ID: ${msg.from.id}\n\nBot telah berhasil terkoneksi dan siap digunakan!`);
    }
  });

  setTimeout(async () => {
    try {
      const me = await bot.getMe();
      console.log('✅ Bot Connection Successful!');
      console.log('📋 Bot Info:');
      console.log('   - Username: @' + me.username);
      console.log('   - Name:', me.first_name);
      console.log('   - ID:', me.id);
      console.log('\n✨ Bot is now listening for messages...');
      console.log('💡 Send /start to the bot to test it!');
    } catch (error) {
      console.error('❌ Failed to get bot info:', error.message);
    }
  }, 2000);

} catch (error) {
  console.error('❌ Failed to initialize bot:', error.message);
  process.exit(1);
}
