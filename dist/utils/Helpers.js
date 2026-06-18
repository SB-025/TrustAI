"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Helpers = void 0;
// C:\trustAi\src\utils\Helpers.ts
class Helpers {
    static maskSensitiveData(data) {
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
    static maskString(str) {
        if (str.length <= 4)
            return '****';
        return str.substring(0, 2) + '****' + str.substring(str.length - 2);
    }
    static maskIp(ip) {
        const parts = ip.split('.');
        if (parts.length === 4) {
            return `${parts[0]}.***.***.${parts[3]}`;
        }
        return '***.***.***';
    }
    static generateRiskId() {
        return `RISK-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    }
    static formatDate(date) {
        return date.toISOString();
    }
}
exports.Helpers = Helpers;
//# sourceMappingURL=Helpers.js.map