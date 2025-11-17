import { exec } from 'child_process';
import { promisify } from 'util';
import os from 'os';

const execAsync = promisify(exec);

export class SystemChecker {
  async checkSystem() {
    const results = {
      cpu: await this.getCPUInfo(),
      ram: this.getRAMInfo(),
      disk: await this.getDiskInfo(),
      loadAverage: this.getLoadAverage(),
      osVersion: this.getOSVersion(),
      portConflicts: await this.checkPortConflicts()
    };

    return results;
  }

  async getCPUInfo() {
    try {
      const cpus = os.cpus();
      const cpuModel = cpus[0].model;
      const cpuCount = cpus.length;
      
      const { stdout } = await execAsync('top -bn1 | grep "Cpu(s)" | sed "s/.*, *\\([0-9.]*\\)%* id.*/\\1/" | awk \'{print 100 - $1}\'');
      const usage = parseFloat(stdout.trim()) || 0;
      
      return {
        model: cpuModel,
        cores: cpuCount,
        usage: `${usage.toFixed(2)}%`
      };
    } catch (error) {
      return { error: error.message };
    }
  }

  getRAMInfo() {
    const totalMem = os.totalmem();
    const freeMem = os.freemem();
    const usedMem = totalMem - freeMem;

    return {
      total: this.formatBytes(totalMem),
      used: this.formatBytes(usedMem),
      free: this.formatBytes(freeMem),
      percentage: ((usedMem / totalMem) * 100).toFixed(2) + '%'
    };
  }

  async getDiskInfo() {
    try {
      const { stdout } = await execAsync('df -h / | tail -1');
      const parts = stdout.trim().split(/\s+/);
      
      return {
        total: parts[1],
        used: parts[2],
        available: parts[3],
        percentage: parts[4]
      };
    } catch (error) {
      return { error: error.message };
    }
  }

  getLoadAverage() {
    const loadAvg = os.loadavg();
    return {
      '1min': loadAvg[0].toFixed(2),
      '5min': loadAvg[1].toFixed(2),
      '15min': loadAvg[2].toFixed(2)
    };
  }

  getOSVersion() {
    return {
      platform: os.platform(),
      release: os.release(),
      type: os.type()
    };
  }

  async checkPortConflicts() {
    const portsToCheck = [80, 443, 3306, 8080];
    const conflicts = [];

    for (const port of portsToCheck) {
      try {
        const { stdout } = await execAsync(`lsof -i :${port} 2>/dev/null || echo ""`);
        if (stdout.trim()) {
          conflicts.push({ port, status: 'in use' });
        }
      } catch (error) {
        // Port is free or command failed
      }
    }

    return conflicts.length > 0 ? conflicts : 'No conflicts detected';
  }

  formatBytes(bytes) {
    const gb = bytes / (1024 ** 3);
    return `${gb.toFixed(2)} GB`;
  }

  async getUptime() {
    const uptime = os.uptime();
    const days = Math.floor(uptime / 86400);
    const hours = Math.floor((uptime % 86400) / 3600);
    const minutes = Math.floor((uptime % 3600) / 60);
    
    return `${days}d ${hours}h ${minutes}m`;
  }
}
