// C:\trustAi\src\utils\Helpers.ts
export class Helpers {
  static maskSensitiveData(data: any): any {
    const sensitive = { ...data };
    
    if (sensitive.identity?.userId) {
      sensitive.identity.userId = this.maskString(sensitive.identity.userId);
    }
    if (sensitive.device?.fingerprint) {
      sensitive.device.fingerprint = this.maskString(sensitive.device.fingerprint);
    }
    if (sensitive.metadata?.ipAddress) {
      sensitive.metadata.ipAddress = this.maskIp(sensitive.metadata.ipAddress);
    }
    
    return sensitive;
  }

  private static maskString(str: string): string {
    if (str.length <= 4) return '****';
    return str.substring(0, 2) + '****' + str.substring(str.length - 2);
  }

  private static maskIp(ip: string): string {
    const parts = ip.split('.');
    if (parts.length === 4) {
      return `${parts[0]}.***.***.${parts[3]}`;
    }
    return '***.***.***';
  }

  static generateRiskId(): string {
    return `RISK-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  static formatDate(date: Date): string {
    return date.toISOString();
  }
}