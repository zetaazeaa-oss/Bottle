import TelegramBot from 'node-telegram-bot-api';

const BOT_TOKEN = '8396550012:AAFGzHReBgHFFcLaserbN1hvKbVek3Fv55s';

console.log('🚀 Starting Telegram Bot Test...\n');

const bot = new TelegramBot(BOT_TOKEN, { polling: true });

bot.on('polling_error', (error) => {
  console.error('❌ Polling Error:', error.message);
});

bot.on('message', async (msg) => {
  const chatId = msg.chat.id;
  const text = msg.text;
  const userId = msg.from.id;
  const userName = msg.from.first_name;
  
  console.log(`\n📨 Pesan diterima:`);
  console.log(`   Dari: ${userName} (ID: ${userId})`);
  console.log(`   Pesan: ${text}`);
  
  if (text === '/start') {
    const welcomeMessage = `
🎉 *Selamat Datang di Petrocloud Bot!*

✅ Bot berhasil terkoneksi dan berjalan dengan baik!

📋 *Informasi Bot:*
├─ Username: @Pettoclouud_bot
├─ Bot ID: 8396550012
└─ Status: ✅ Online

👤 *Informasi Anda:*
├─ Nama: ${userName}
└─ Telegram ID: ${userId}

🔧 *Fitur Bot Installer:*
• Install Pterodactyl Panel
• Install Pterodactyl Wings
• Install WHM/cPanel
• Install Windows OS
• Install Themes
• System Monitoring
• Auto Backup/Restore

💡 Bot ini siap untuk di-deploy dan digunakan!

_Untuk mengaktifkan semua fitur, silakan jalankan bot lengkap dengan konfigurasi verifikasi website._
    `.trim();
    
    await bot.sendMessage(chatId, welcomeMessage, { parse_mode: 'Markdown' });
    console.log('   ✅ Pesan selamat datang terkirim');
  } else if (text === '/info') {
    await bot.sendMessage(chatId, `
📊 *Status Bot*

✅ Bot: Online
🤖 Version: 1.0.0
⚡ Mode: Test Mode
📅 Waktu: ${new Date().toLocaleString('id-ID')}

Telegram ID Anda: \`${userId}\`
    `, { parse_mode: 'Markdown' });
    console.log('   ✅ Info terkirim');
  } else if (text === '/help') {
    await bot.sendMessage(chatId, `
📖 *Bantuan*

*Perintah Test:*
/start - Mulai bot
/info - Informasi bot
/help - Bantuan ini

*Fitur Lengkap:*
Untuk menggunakan semua fitur installer, bot perlu dikonfigurasi dengan:
1. Verification website (Next.js dashboard)
2. Owner ID configuration
3. Quota management system

Bot ini siap di-deploy! 🚀
    `, { parse_mode: 'Markdown' });
    console.log('   ✅ Bantuan terkirim');
  } else {
    await bot.sendMessage(chatId, `Pesan diterima: "${text}"\n\nGunakan /help untuk melihat perintah yang tersedia.`);
    console.log('   ✅ Echo pesan terkirim');
  }
});

console.log('✅ Bot berhasil dijalankan!');
console.log('📱 Silakan buka Telegram dan cari: @Pettoclouud_bot');
console.log('💬 Kirim /start untuk test bot');
console.log('\n🔄 Bot menunggu pesan... (Tekan Ctrl+C untuk stop)\n');
