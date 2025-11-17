import fs from 'fs';
import path from 'path';
import { config } from '../config.js';

export class Logger {
  constructor() {
    this.logsDir = config.LOGS_DIR;
    this.ensureLogsDirExists();
  }

  ensureLogsDirExists() {
    if (!fs.existsSync(this.logsDir)) {
      fs.mkdirSync(this.logsDir, { recursive: true });
    }
  }

  formatTimestamp() {
    return new Date().toISOString();
  }

  log(level, message, data = {}) {
    const logEntry = {
      timestamp: this.formatTimestamp(),
      level,
      message,
      ...data
    };

    const logLine = JSON.stringify(logEntry) + '\n';
    const logFile = path.join(this.logsDir, `bot-${new Date().toISOString().split('T')[0]}.log`);

    fs.appendFileSync(logFile, logLine);
    console.log(`[${level}] ${message}`, data);
  }

  info(message, data) {
    this.log('INFO', message, data);
  }

  error(message, data) {
    this.log('ERROR', message, data);
  }

  warn(message, data) {
    this.log('WARN', message, data);
  }

  debug(message, data) {
    this.log('DEBUG', message, data);
  }
}

export const logger = new Logger();
