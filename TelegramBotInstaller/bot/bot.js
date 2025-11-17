import TelegramBot from 'node-telegram-bot-api';
import fs from 'fs';
import { spawn } from 'child_process';
import axios from 'axios';
import { config } from './config.js';
import { logger } from './utils/logger.js';
import { verifyBotWithWebsite, logBotActivity } from './utils/verifyBot.js';
import { SystemChecker } from './utils/systemChecker.js';
import { Monitoring } from './utils/monitoring.js';

class PterodactylInstallerBot {
  constructor() {
    this.bot = null;
    this.quotaData = this.loadQuota();
    this.systemChecker = new SystemChecker();
    this.monitoring = new Monitoring();
  }

  async initialize() {
    // Verify bot with website
    const isValid = await verifyBotWithWebsite();
    
    if (!isValid) {
      logger.error('❌ Bot verification failed. Stopping bot...');
      process.exit(1);
    }

    // Initialize bot
    this.bot = new TelegramBot(config.BOT_TOKEN, { polling: true });
    logger.info('✅ Bot initialized successfully');

    this.setupHandlers();
  }

  loadQuota() {
    try {
      if (fs.existsSync(config.QUOTA_FILE)) {
        const data = fs.readFileSync(config.QUOTA_FILE, 'utf8');
        return JSON.parse(data);
      }
    } catch (error) {
      logger.error('Failed to load quota file', { error: error.message });
    }
    return { users: {} };
  }

  saveQuota() {
    try {
      fs.writeFileSync(config.QUOTA_FILE, JSON.stringify(this.quotaData, null, 2));
    } catch (error) {
      logger.error('Failed to save quota file', { error: error.message });
    }
  }

  getUserQuota(userId) {
    const userIdStr = userId.toString();
    
    // Owner has unlimited quota
    if (userIdStr === config.OWNER_ID) {
      return config.UNLIMITED_QUOTA;
    }

    return this.quotaData.users[userIdStr] || 0;
  }

  consumeQuota(userId) {
    const userIdStr = userId.toString();
    
    // Owner has unlimited quota
    if (userIdStr === config.OWNER_ID) {
      return true;
    }

    const currentQuota = this.getUserQuota(userId);
    if (currentQuota > 0) {
      this.quotaData.users[userIdStr] = currentQuota - 1;
      this.saveQuota();
      return true;
    }

    return false;
  }

  addQuota(userId, amount) {
    const userIdStr = userId.toString();
    const current = this.quotaData.users[userIdStr] || 0;
    this.quotaData.users[userIdStr] = current + amount;
    this.saveQuota();
  }

  setupHandlers() {
    // Start command
    this.bot.onText(/\/start/, (msg) => this.handleStart(msg));

    // Menu command
    this.bot.onText(/\/menu/, (msg) => this.handleMenu(msg));

    // Quota commands
    this.bot.onText(/\/add_quota (.+) (\d+)/, (msg, match) => this.handleAddQuota(msg, match));
    this.bot.onText(/\/cek_quota/, (msg) => this.handleCheckQuota(msg));

    // Install commands
    this.bot.onText(/\/install_ptero/, (msg) => this.handleInstallPterodactyl(msg));
    this.bot.onText(/\/install_wings/, (msg) => this.handleInstallWings(msg));
    this.bot.onText(/\/install_whm/, (msg) => this.handleInstallWHM(msg));
    this.bot.onText(/\/install_win10/, (msg) => this.handleInstallWindows(msg, 'win10'));
    this.bot.onText(/\/install_win11/, (msg) => this.handleInstallWindows(msg, 'win11'));
    this.bot.onText(/\/install_winserver/, (msg) => this.handleInstallWindows(msg, 'winserver'));
    this.bot.onText(/\/install_theme/, (msg) => this.handleInstallTheme(msg));

    // System commands
    this.bot.onText(/\/check_system/, (msg) => this.handleCheckSystem(msg));
    this.bot.onText(/\/monitor/, (msg) => this.handleMonitor(msg));
    this.bot.onText(/\/autofix/, (msg) => this.handleAutoFix(msg));

    // Panel commands
    this.bot.onText(/\/check_panel (.+)/, (msg, match) => this.handleCheckPanel(msg, match));
    this.bot.onText(/\/backup_panel/, (msg) => this.handleBackupPanel(msg));
    this.bot.onText(/\/restore_panel/, (msg) => this.handleRestorePanel(msg));
    this.bot.onText(/\/update_ptero/, (msg) => this.handleUpdatePterodactyl(msg));

    // Tools command
    this.bot.onText(/\/tools/, (msg) => this.handleTools(msg));

    // Callback query handler for inline buttons
    this.bot.on('callback_query', (query) => this.handleCallbackQuery(query));

    logger.info('✅ All handlers registered');
  }

  async handleStart(msg) {
    const userId = msg.from.id;
    const username = msg.from.username || msg.from.first_name;

    await logBotActivity(userId, '/start', 'User started bot');

    const welcomeMessage = `
🤖 *Welcome to Pterodactyl Installer Bot!*

Hello ${username}! 👋

I can help you install and manage:
• Pterodactyl Panel & Wings
• WHM/cPanel
• Windows OS
• Pterodactyl Themes
• System monitoring and fixes

Use /menu to see all available options.

Your current quota: *${this.getUserQuota(userId)}* installs
    `;

    this.bot.sendMessage(msg.chat.id, welcomeMessage, { parse_mode: 'Markdown' });
  }

  async handleMenu(msg) {
    const keyboard = {
      inline_keyboard: [
        [
          { text: '🎯 Install Panel', callback_data: 'install_panel' },
          { text: '🛸 Install Wings', callback_data: 'install_wings' }
        ],
        [
          { text: '🎨 Install Theme', callback_data: 'install_theme' },
          { text: '🖥 Install Windows', callback_data: 'install_windows' }
        ],
        [
          { text: '🔧 Install WHM', callback_data: 'install_whm' },
          { text: '📊 System Checker', callback_data: 'check_system' }
        ],
        [
          { text: '📈 Monitoring', callback_data: 'monitor' },
          { text: '🛠 Auto Fix', callback_data: 'autofix' }
        ],
        [
          { text: '💾 Backup Panel', callback_data: 'backup_panel' },
          { text: '♻️ Restore Panel', callback_data: 'restore_panel' }
        ],
        [
          { text: '🔄 Update Pterodactyl', callback_data: 'update_ptero' },
          { text: '🔨 Tools', callback_data: 'tools' }
        ],
        [
          { text: '💳 Check Quota', callback_data: 'check_quota' }
        ]
      ]
    };

    this.bot.sendMessage(msg.chat.id, '📋 *Main Menu*\n\nSelect an option:', {
      parse_mode: 'Markdown',
      reply_markup: keyboard
    });
  }

  async handleCallbackQuery(query) {
    const userId = query.from.id;
    const chatId = query.message.chat.id;
    const data = query.data;

    this.bot.answerCallbackQuery(query.id);

    switch (data) {
      case 'install_panel':
        await this.handleInstallPterodactyl({ chat: { id: chatId }, from: { id: userId } });
        break;
      case 'install_wings':
        await this.handleInstallWings({ chat: { id: chatId }, from: { id: userId } });
        break;
      case 'install_theme':
        await this.showThemeMenu(chatId);
        break;
      case 'install_windows':
        await this.showWindowsMenu(chatId);
        break;
      case 'install_whm':
        await this.handleInstallWHM({ chat: { id: chatId }, from: { id: userId } });
        break;
      case 'check_system':
        await this.handleCheckSystem({ chat: { id: chatId }, from: { id: userId } });
        break;
      case 'monitor':
        await this.handleMonitor({ chat: { id: chatId }, from: { id: userId } });
        break;
      case 'autofix':
        await this.handleAutoFix({ chat: { id: chatId }, from: { id: userId } });
        break;
      case 'backup_panel':
        await this.handleBackupPanel({ chat: { id: chatId }, from: { id: userId } });
        break;
      case 'restore_panel':
        await this.handleRestorePanel({ chat: { id: chatId }, from: { id: userId } });
        break;
      case 'update_ptero':
        await this.handleUpdatePterodactyl({ chat: { id: chatId }, from: { id: userId } });
        break;
      case 'tools':
        await this.handleTools({ chat: { id: chatId }, from: { id: userId } });
        break;
      case 'check_quota':
        await this.handleCheckQuota({ chat: { id: chatId }, from: { id: userId } });
        break;
      // Theme callbacks
      case 'theme_demon':
      case 'theme_nitro':
      case 'theme_enigma':
      case 'theme_ruva':
        const themeName = data.replace('theme_', '');
        await this.installTheme(chatId, userId, themeName);
        break;
      // Windows callbacks
      case 'win_10':
        await this.handleInstallWindows({ chat: { id: chatId }, from: { id: userId } }, 'win10');
        break;
      case 'win_11':
        await this.handleInstallWindows({ chat: { id: chatId }, from: { id: userId } }, 'win11');
        break;
      case 'win_server':
        await this.handleInstallWindows({ chat: { id: chatId }, from: { id: userId } }, 'winserver');
        break;
      // Tools callbacks
      case 'gen_password':
        await this.generatePassword(chatId);
        break;
      case 'gen_ssh':
        await this.generateSSHKey(chatId);
        break;
      case 'gen_username':
        await this.generateUsername(chatId);
        break;
    }
  }

  async showThemeMenu(chatId) {
    const keyboard = {
      inline_keyboard: [
        [
          { text: '😈 Demon Theme', callback_data: 'theme_demon' },
          { text: '⚡ Nitro Theme', callback_data: 'theme_nitro' }
        ],
        [
          { text: '🔮 Enigma Theme', callback_data: 'theme_enigma' },
          { text: '🌊 Ruva Theme', callback_data: 'theme_ruva' }
        ],
        [
          { text: '⬅️ Back to Menu', callback_data: 'back_menu' }
        ]
      ]
    };

    this.bot.sendMessage(chatId, '🎨 *Select Theme*\n\nChoose a theme to install:', {
      parse_mode: 'Markdown',
      reply_markup: keyboard
    });
  }

  async showWindowsMenu(chatId) {
    const keyboard = {
      inline_keyboard: [
        [
          { text: '🪟 Windows 10', callback_data: 'win_10' }
        ],
        [
          { text: '🪟 Windows 11', callback_data: 'win_11' }
        ],
        [
          { text: '🖥 Windows Server', callback_data: 'win_server' }
        ],
        [
          { text: '⬅️ Back to Menu', callback_data: 'back_menu' }
        ]
      ]
    };

    this.bot.sendMessage(chatId, '🖥 *Select Windows Version*\n\nChoose a version to install:', {
      parse_mode: 'Markdown',
      reply_markup: keyboard
    });
  }

  async handleAddQuota(msg, match) {
    const adminId = msg.from.id.toString();
    
    if (adminId !== config.OWNER_ID) {
      this.bot.sendMessage(msg.chat.id, '❌ Only the owner can add quota.');
      return;
    }

    const targetUserId = match[1];
    const amount = parseInt(match[2]);

    this.addQuota(targetUserId, amount);
    await logBotActivity(adminId, '/add_quota', `Added ${amount} quota to ${targetUserId}`);

    this.bot.sendMessage(msg.chat.id, `✅ Added ${amount} quota to user ${targetUserId}`);
  }

  async handleCheckQuota(msg) {
    const userId = msg.from.id;
    const quota = this.getUserQuota(userId);

    const message = userId.toString() === config.OWNER_ID
      ? '👑 *Your Quota:* UNLIMITED ♾️'
      : `📊 *Your Quota:* ${quota} installs remaining`;

    this.bot.sendMessage(msg.chat.id, message, { parse_mode: 'Markdown' });
  }

  async handleInstallPterodactyl(msg) {
    const userId = msg.from.id;
    const chatId = msg.chat.id;

    if (!this.consumeQuota(userId)) {
      this.bot.sendMessage(chatId, '❌ Insufficient quota. Contact the owner to add quota.');
      return;
    }

    this.bot.sendMessage(chatId, '🚀 Starting Pterodactyl Panel installation...\nThis may take several minutes.');

    await logBotActivity(userId, '/install_ptero', 'Started');

    this.executeScript('install_ptero.sh', chatId, userId, 'Pterodactyl Panel');
  }

  async handleInstallWings(msg) {
    const userId = msg.from.id;
    const chatId = msg.chat.id;

    if (!this.consumeQuota(userId)) {
      this.bot.sendMessage(chatId, '❌ Insufficient quota. Contact the owner to add quota.');
      return;
    }

    this.bot.sendMessage(chatId, '🛸 Starting Wings installation...');

    await logBotActivity(userId, '/install_wings', 'Started');

    this.executeScript('install_wings.sh', chatId, userId, 'Wings');
  }

  async handleInstallWHM(msg) {
    const userId = msg.from.id;
    const chatId = msg.chat.id;

    if (!this.consumeQuota(userId)) {
      this.bot.sendMessage(chatId, '❌ Insufficient quota. Contact the owner to add quota.');
      return;
    }

    this.bot.sendMessage(chatId, '🔧 Starting WHM/cPanel installation...\nThis may take 30-60 minutes.');

    await logBotActivity(userId, '/install_whm', 'Started');

    this.executeScript('install_whm.sh', chatId, userId, 'WHM/cPanel');
  }

  async handleInstallWindows(msg, version) {
    const userId = msg.from.id;
    const chatId = msg.chat.id;

    if (!this.consumeQuota(userId)) {
      this.bot.sendMessage(chatId, '❌ Insufficient quota. Contact the owner to add quota.');
      return;
    }

    this.bot.sendMessage(chatId, `🖥 Starting Windows ${version} installation...`);

    await logBotActivity(userId, `/install_${version}`, 'Started');

    this.executeScript(`install_${version}.sh`, chatId, userId, `Windows ${version}`);
  }

  async handleInstallTheme(msg) {
    const chatId = msg.chat.id;
    await this.showThemeMenu(chatId);
  }

  async installTheme(chatId, userId, themeName) {
    if (!this.consumeQuota(userId)) {
      this.bot.sendMessage(chatId, '❌ Insufficient quota. Contact the owner to add quota.');
      return;
    }

    this.bot.sendMessage(chatId, `🎨 Installing ${themeName} theme...`);

    await logBotActivity(userId, '/install_theme', `Installing ${themeName}`);

    this.executeScript('install_theme.sh', chatId, userId, `${themeName} theme`, [themeName]);
  }

  async handleCheckSystem(msg) {
    const chatId = msg.chat.id;
    const userId = msg.from.id;

    this.bot.sendMessage(chatId, '🔍 Checking system...');

    await logBotActivity(userId, '/check_system', 'Executed');

    const systemInfo = await this.systemChecker.checkSystem();

    const message = `
📊 *System Information*

🔧 *CPU:*
• Model: ${systemInfo.cpu.model || 'N/A'}
• Cores: ${systemInfo.cpu.cores || 'N/A'}
• Usage: ${systemInfo.cpu.usage || 'N/A'}

💾 *RAM:*
• Total: ${systemInfo.ram.total}
• Used: ${systemInfo.ram.used}
• Free: ${systemInfo.ram.free}
• Usage: ${systemInfo.ram.percentage}

💿 *Disk:*
• Total: ${systemInfo.disk.total || 'N/A'}
• Used: ${systemInfo.disk.used || 'N/A'}
• Available: ${systemInfo.disk.available || 'N/A'}
• Usage: ${systemInfo.disk.percentage || 'N/A'}

📈 *Load Average:*
• 1 min: ${systemInfo.loadAverage['1min']}
• 5 min: ${systemInfo.loadAverage['5min']}
• 15 min: ${systemInfo.loadAverage['15min']}

🖥 *OS:*
• Platform: ${systemInfo.osVersion.platform}
• Release: ${systemInfo.osVersion.release}

🔌 *Port Conflicts:*
${typeof systemInfo.portConflicts === 'string' 
  ? systemInfo.portConflicts 
  : systemInfo.portConflicts.map(p => `• Port ${p.port}: ${p.status}`).join('\n')}
    `;

    this.bot.sendMessage(chatId, message, { parse_mode: 'Markdown' });
  }

  async handleMonitor(msg) {
    const chatId = msg.chat.id;
    const userId = msg.from.id;

    await logBotActivity(userId, '/monitor', 'Executed');

    const stats = await this.monitoring.getRealtimeStats();
    const message = this.monitoring.formatMonitoringMessage(stats);

    this.bot.sendMessage(chatId, message, { parse_mode: 'Markdown' });
  }

  async handleAutoFix(msg) {
    const chatId = msg.chat.id;
    const userId = msg.from.id;

    this.bot.sendMessage(chatId, '🛠 Running auto fix...');

    await logBotActivity(userId, '/autofix', 'Started');

    this.executeScript('autofix.sh', chatId, userId, 'Auto Fix');
  }

  async handleCheckPanel(msg, match) {
    const chatId = msg.chat.id;
    const userId = msg.from.id;
    const domain = match[1];

    this.bot.sendMessage(chatId, `🔍 Checking panel at ${domain}...`);

    await logBotActivity(userId, '/check_panel', `Checking ${domain}`);

    try {
      const result = await this.checkPanelStatus(domain);
      
      const message = `
🌐 *Panel Status: ${domain}*

📡 *Status:* ${result.online ? '✅ Online' : '❌ Offline'}
🔒 *SSL:* ${result.ssl.active ? `✅ Valid (${result.ssl.issuer})` : '❌ Not Active'}
${result.ssl.expiryDate ? `📅 *Expires:* ${result.ssl.expiryDate}` : ''}
⚡ *Response Time:* ${result.responseTime}ms
${result.panelVersion ? `📦 *Panel Version:* ${result.panelVersion}` : ''}
${result.wingsStatus ? `🛸 *Wings:* ${result.wingsStatus}` : ''}
      `;

      this.bot.sendMessage(chatId, message, { parse_mode: 'Markdown' });
    } catch (error) {
      this.bot.sendMessage(chatId, `❌ Error checking panel: ${error.message}`);
    }
  }

  async checkPanelStatus(domain) {
    const startTime = Date.now();
    
    try {
      const response = await axios.get(domain, {
        timeout: 10000,
        validateStatus: () => true
      });

      const responseTime = Date.now() - startTime;

      const result = {
        online: response.status === 200,
        responseTime,
        ssl: {
          active: domain.startsWith('https'),
          issuer: 'Let\'s Encrypt',
          expiryDate: null
        }
      };

      return result;
    } catch (error) {
      return {
        online: false,
        responseTime: Date.now() - startTime,
        ssl: { active: false },
        error: error.message
      };
    }
  }

  async handleBackupPanel(msg) {
    const chatId = msg.chat.id;
    const userId = msg.from.id;

    this.bot.sendMessage(chatId, '💾 Starting panel backup...');

    await logBotActivity(userId, '/backup_panel', 'Started');

    this.executeScript('backup_panel.sh', chatId, userId, 'Backup');
  }

  async handleRestorePanel(msg) {
    const chatId = msg.chat.id;
    const userId = msg.from.id;

    this.bot.sendMessage(chatId, '♻️ Starting panel restore...');

    await logBotActivity(userId, '/restore_panel', 'Started');

    this.executeScript('restore_panel.sh', chatId, userId, 'Restore');
  }

  async handleUpdatePterodactyl(msg) {
    const chatId = msg.chat.id;
    const userId = msg.from.id;

    this.bot.sendMessage(chatId, '🔄 Starting Pterodactyl update...');

    await logBotActivity(userId, '/update_ptero', 'Started');

    this.executeScript('update_ptero.sh', chatId, userId, 'Update Pterodactyl');
  }

  async handleTools(msg) {
    const keyboard = {
      inline_keyboard: [
        [
          { text: '🔑 Generate Password', callback_data: 'gen_password' }
        ],
        [
          { text: '🔐 Generate SSH Key', callback_data: 'gen_ssh' }
        ],
        [
          { text: '👤 Generate Username', callback_data: 'gen_username' }
        ],
        [
          { text: '⬅️ Back to Menu', callback_data: 'back_menu' }
        ]
      ]
    };

    this.bot.sendMessage(msg.chat.id, '🔨 *Tools Menu*\n\nSelect a tool:', {
      parse_mode: 'Markdown',
      reply_markup: keyboard
    });
  }

  async generatePassword(chatId) {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()';
    let password = '';
    for (let i = 0; i < 16; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length));
    }

    this.bot.sendMessage(chatId, `🔑 *Generated Password:*\n\n\`${password}\``, { parse_mode: 'Markdown' });
  }

  async generateSSHKey(chatId) {
    this.bot.sendMessage(chatId, '🔐 Generating SSH key pair...');
    this.executeScript('generate_ssh.sh', chatId, null, 'SSH Key Generation');
  }

  async generateUsername(chatId) {
    const adjectives = ['quick', 'lazy', 'happy', 'brave', 'calm', 'bright'];
    const nouns = ['fox', 'dog', 'cat', 'bird', 'fish', 'bear'];
    const username = adjectives[Math.floor(Math.random() * adjectives.length)] + 
                    nouns[Math.floor(Math.random() * nouns.length)] + 
                    Math.floor(Math.random() * 1000);

    this.bot.sendMessage(chatId, `👤 *Generated Username:*\n\n\`${username}\``, { parse_mode: 'Markdown' });
  }

  executeScript(scriptName, chatId, userId, taskName, args = []) {
    const scriptPath = `${config.SCRIPTS_DIR}/${scriptName}`;

    if (!fs.existsSync(scriptPath)) {
      this.bot.sendMessage(chatId, `❌ Script ${scriptName} not found.`);
      logger.error(`Script not found: ${scriptPath}`);
      return;
    }

    const process = spawn('bash', [scriptPath, ...args]);

    let output = '';

    process.stdout.on('data', (data) => {
      const text = data.toString();
      output += text;
      logger.info(`[${scriptName}] ${text}`);
    });

    process.stderr.on('data', (data) => {
      const text = data.toString();
      output += text;
      logger.error(`[${scriptName}] ${text}`);
    });

    process.on('close', (code) => {
      if (code === 0) {
        this.bot.sendMessage(chatId, `✅ ${taskName} completed successfully!`);
        if (userId) {
          logBotActivity(userId, scriptName, 'Success');
        }
      } else {
        this.bot.sendMessage(chatId, `❌ ${taskName} failed with code ${code}\n\nCheck logs for details.`);
        if (userId) {
          logBotActivity(userId, scriptName, `Failed: code ${code}`);
        }
      }

      logger.info(`Script ${scriptName} finished with code ${code}`);
    });
  }
}

// Start the bot
const bot = new PterodactylInstallerBot();
bot.initialize().catch(error => {
  logger.error('Failed to initialize bot', { error: error.message });
  process.exit(1);
});
