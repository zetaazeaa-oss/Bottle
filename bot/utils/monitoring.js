import { SystemChecker } from './systemChecker.js';
import os from 'os';

export class Monitoring {
  constructor() {
    this.systemChecker = new SystemChecker();
  }

  async getRealtimeStats() {
    const cpuUsage = await this.getCPUUsage();
    const memInfo = this.getMemoryUsage();
    const diskInfo = await this.systemChecker.getDiskInfo();
    const uptime = await this.systemChecker.getUptime();

    return {
      cpu: cpuUsage,
      memory: memInfo,
      disk: diskInfo,
      uptime
    };
  }

  async getCPUUsage() {
    const cpus = os.cpus();
    let totalIdle = 0;
    let totalTick = 0;

    cpus.forEach(cpu => {
      for (const type in cpu.times) {
        totalTick += cpu.times[type];
      }
      totalIdle += cpu.times.idle;
    });

    const idle = totalIdle / cpus.length;
    const total = totalTick / cpus.length;
    const usage = 100 - ~~(100 * idle / total);

    return `${usage}%`;
  }

  getMemoryUsage() {
    const totalMem = os.totalmem();
    const freeMem = os.freemem();
    const usedMem = totalMem - freeMem;
    const percentage = ((usedMem / totalMem) * 100).toFixed(2);

    return {
      used: this.formatBytes(usedMem),
      total: this.formatBytes(totalMem),
      percentage: `${percentage}%`
    };
  }

  formatBytes(bytes) {
    const gb = bytes / (1024 ** 3);
    return `${gb.toFixed(2)} GB`;
  }

  formatMonitoringMessage(stats) {
    return `
📊 *System Monitoring*

🔧 *CPU Usage:* ${stats.cpu}
💾 *RAM Usage:* ${stats.memory.used} / ${stats.memory.total} (${stats.memory.percentage})
💿 *Disk Usage:* ${stats.disk.used} / ${stats.disk.total} (${stats.disk.percentage})
⏱ *Uptime:* ${stats.uptime}
    `;
  }
}
