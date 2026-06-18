"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RiskCalculator = void 0;
// C:\trustAi\src\utils\RiskCalculator.ts
class RiskCalculator {
    static calculateWeightedScore(scores) {
        const totalWeight = scores.reduce((sum, item) => sum + item.weight, 0);
        const weightedSum = scores.reduce((sum, item) => sum + item.score * item.weight, 0);
        return Math.round(weightedSum / totalWeight);
    }
    static normalizeScore(score, min = 0, max = 100) {
        return Math.max(min, Math.min(max, score));
    }
    static calculateDeviceTrust(device, deviceMemory) {
        let score = 50;
        const knownDevice = deviceMemory.find(d => d.deviceId === device.deviceId);
        if (knownDevice) {
            score += 40;
            if (knownDevice.trustLevel > 80)
                score += 10;
        }
        else {
            score -= 30;
            if (device.fingerprint && deviceMemory.some(d => d.fingerprint === device.fingerprint)) {
                score += 15;
            }
        }
        return this.normalizeScore(score);
    }
    static calculateLocationTrust(location, locationMemory) {
        let score = 50;
        const knownLocation = locationMemory.find(l => l.city === location.city && l.country === location.country);
        if (knownLocation) {
            score += 35;
            if (knownLocation.trustLevel > 80)
                score += 15;
            if (knownLocation.frequency > 10)
                score += 10;
        }
        else {
            score -= 25;
        }
        return this.normalizeScore(score);
    }
    static calculateAuthenticationRisk(auth) {
        let riskScore = 0;
        if (!auth.otpPassed && auth.method !== 'BIOMETRIC')
            riskScore += 20;
        if (auth.failedLogins && auth.failedLogins > 3)
            riskScore += 25;
        if (auth.failedLogins && auth.failedLogins > 5)
            riskScore += 15;
        if (auth.passwordReset)
            riskScore += 30;
        if (auth.accountRecovery)
            riskScore += 35;
        if (auth.emailChanged)
            riskScore += 25;
        if (auth.phoneChanged)
            riskScore += 25;
        if (!auth.mfaEnabled)
            riskScore += 10;
        return this.normalizeScore(riskScore);
    }
    static calculateBehaviorRisk(behavior, behaviorMemory) {
        let riskScore = 0;
        if (behavior.loginHour) {
            const commonHours = behaviorMemory.commonLoginHours || [];
            if (commonHours.length > 0) {
                const isCommonHour = commonHours.some((hour) => Math.abs(hour - behavior.loginHour) <= 1);
                if (!isCommonHour)
                    riskScore += 30;
            }
        }
        if (behavior.sessionDuration && behaviorMemory.averageSessionDuration) {
            const deviation = Math.abs(behavior.sessionDuration - behaviorMemory.averageSessionDuration);
            if (deviation > behaviorMemory.averageSessionDuration * 2) {
                riskScore += 20;
            }
        }
        return this.normalizeScore(riskScore);
    }
    static calculateTransactionRisk(transaction, transactionMemory) {
        let riskScore = 0;
        if (transactionMemory.averageAmount > 0 && transaction.amount) {
            const ratio = transaction.amount / transactionMemory.averageAmount;
            if (ratio > 3)
                riskScore += 25;
            if (ratio > 5)
                riskScore += 25;
            if (ratio > 10)
                riskScore += 25;
        }
        if (transactionMemory.maxAmount > 0 && transaction.amount) {
            if (transaction.amount > transactionMemory.maxAmount * 1.5) {
                riskScore += 30;
            }
        }
        if (transaction.beneficiaryNew)
            riskScore += 20;
        if (transaction.type === 'WITHDRAWAL' && transaction.amount && transaction.amount > 100000) {
            riskScore += 15;
        }
        return this.normalizeScore(riskScore);
    }
    static getSeverity(riskScore) {
        if (riskScore >= 80)
            return 'CRITICAL';
        if (riskScore >= 60)
            return 'HIGH';
        if (riskScore >= 30)
            return 'MEDIUM';
        return 'LOW';
    }
    static getDecision(riskScore) {
        if (riskScore >= 85)
            return 'BLOCK';
        if (riskScore >= 65)
            return 'CHALLENGE';
        if (riskScore >= 40)
            return 'REVIEW';
        return 'ALLOW';
    }
}
exports.RiskCalculator = RiskCalculator;
//# sourceMappingURL=RiskCalculator.js.map