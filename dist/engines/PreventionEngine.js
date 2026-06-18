"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PreventionEngine = void 0;
const uuid_1 = require("uuid");
class PreventionEngine {
    constructor() {
        this.RATE_LIMIT_WINDOW = 15 * 60 * 1000; // 15 minutes
        this.MAX_ATTEMPTS = 5;
        this.blocklist = new Set();
        this.rateLimitMap = new Map();
    }
    shouldBlock(result, context) {
        // Check blocklist
        if (this.blocklist.has(context.identity.userId)) {
            return { blocked: true, reason: 'User is blocked' };
        }
        // Check rate limiting
        const rateLimit = this.checkRateLimit(context.identity.userId);
        if (rateLimit.exceeded) {
            this.blocklist.add(context.identity.userId);
            return {
                blocked: true,
                reason: 'Rate limit exceeded',
                action: 'BLOCK_AND_REPORT'
            };
        }
        // High risk - immediate block
        if (result.riskScore >= 90) {
            this.blocklist.add(context.identity.userId);
            return {
                blocked: true,
                reason: 'Critical risk detected',
                action: 'IMMEDIATE_BLOCK'
            };
        }
        // Multiple high-risk factors
        if (result.reasons.length >= 5 && result.riskScore >= 75) {
            return {
                blocked: true,
                reason: 'Multiple high-risk factors detected',
                action: 'CHALLENGE_REQUIRED'
            };
        }
        return { blocked: false };
    }
    checkRateLimit(userId) {
        const now = Date.now();
        const userLimit = this.rateLimitMap.get(userId);
        if (!userLimit || (now - userLimit.timestamp) > this.RATE_LIMIT_WINDOW) {
            this.rateLimitMap.set(userId, { count: 1, timestamp: now });
            return { exceeded: false, currentCount: 1 };
        }
        userLimit.count++;
        return {
            exceeded: userLimit.count > this.MAX_ATTEMPTS,
            currentCount: userLimit.count
        };
    }
    generateIncident(result, context) {
        const incidentId = (0, uuid_1.v4)();
        return {
            incidentId,
            type: this.determineIncidentType(result),
            description: this.generateIncidentDescription(result, context)
        };
    }
    determineIncidentType(result) {
        if (result.reasons.includes('NEW_DEVICE'))
            return 'NEW_DEVICE_LOGIN';
        if (result.reasons.includes('FAILED_LOGINS'))
            return 'BRUTE_FORCE_ATTEMPT';
        if (result.reasons.includes('PASSWORD_RESET'))
            return 'PASSWORD_RESET';
        if (result.riskScore >= 90)
            return 'CRITICAL_THREAT';
        return 'SUSPICIOUS_ACTIVITY';
    }
    generateIncidentDescription(result, context) {
        return `Security incident detected for user ${context.identity.userId}. ` +
            `Risk Score: ${result.riskScore}. Reasons: ${result.reasons.join(', ')}. ` +
            `Decision: ${result.decision}`;
    }
    getRecommendations(result) {
        const recommendations = [];
        if (result.reasons.includes('NEW_DEVICE')) {
            recommendations.push('Verify device through secondary authentication');
        }
        if (result.reasons.includes('FAILED_LOGINS')) {
            recommendations.push('Implement temporary account lockout');
            recommendations.push('Notify user of failed login attempts');
        }
        if (result.reasons.includes('PASSWORD_RESET')) {
            recommendations.push('Require additional identity verification');
            recommendations.push('Send confirmation to registered email/phone');
        }
        if (result.riskScore >= 70) {
            recommendations.push('Flag account for manual review');
            recommendations.push('Contact account holder through registered channel');
        }
        return recommendations;
    }
}
exports.PreventionEngine = PreventionEngine;
//# sourceMappingURL=PreventionEngine.js.map