export const config = {
  // Bot Configuration
  BOT_TOKEN: process.env.BOT_TOKEN || '',
  BOT_ID: process.env.BOT_ID || '',
  OWNER_ID: process.env.OWNER_ID || '',
  
  // Verification Website
  VERIFICATION_URL: process.env.VERIFICATION_URL || 'https://your-domain.com',
  
  // Paths
  QUOTA_FILE: './quota.json',
  LOGS_DIR: './logs',
  SCRIPTS_DIR: './scripts',
  
  // Features
  UNLIMITED_QUOTA: 999999,
  
  // Theme URLs
  THEMES: {
    demon: 'https://github.com/DemonTheme/pterodactyl',
    nitro: 'https://github.com/NitroTheme/pterodactyl',
    enigma: 'https://github.com/EnigmaTheme/pterodactyl',
    ruva: 'https://github.com/RuvaTheme/pterodactyl'
  }
};
