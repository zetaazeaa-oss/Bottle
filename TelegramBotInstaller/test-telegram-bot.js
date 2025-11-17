import TelegramBot from 'node-telegram-bot-api';

const BOT_TOKEN = '8396550012:AAFGzHReBgHFFcLaserbN1hvKbVek3Fv55s';

console.log('🤖 Testing Telegram Bot Connection...');
console.log('📝 Bot Token:', BOT_TOKEN.substring(0, 15) + '...');

async function testBot() {
  try {
    const bot = new TelegramBot(BOT_TOKEN);
    
    const me = await bot.getMe();
    console.log('\n✅ ===== BOT CONNECTION SUCCESSFUL! =====');
    console.log('📋 Bot Information:');
    console.log('   ├─ Bot Username: @' + me.username);
    console.log('   ├─ Bot Name:', me.first_name);
    console.log('   ├─ Bot ID:', me.id);
    console.log('   └─ Can Join Groups:', me.can_join_groups);
    console.log('\n🎉 Bot token is VALID and bot is ready to use!');
    console.log('\n💡 Next steps:');
    console.log('   1. Open Telegram and search for @' + me.username);
    console.log('   2. Send /start to test the bot');
    console.log('   3. Start the full bot with: cd bot && node bot.js');
    
    process.exit(0);
  } catch (error) {
    console.error('\n❌ ===== BOT CONNECTION FAILED! =====');
    console.error('Error:', error.message);
    
    if (error.message.includes('401')) {
      console.error('\n🔐 ERROR: Invalid bot token!');
      console.error('Please check if the token is correct.');
    } else if (error.message.includes('ETELEGRAM')) {
      console.error('\n🌐 ERROR: Cannot connect to Telegram servers.');
      console.error('Please check your internet connection.');
    } else {
      console.error('\n⚠️ Unexpected error occurred.');
    }
    
    process.exit(1);
  }
}

testBot();
