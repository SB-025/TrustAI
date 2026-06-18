"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RiskEngine = void 0;
const TrustEngine_1 = require("./TrustEngine");
const PreventionEngine_1 = require("./PreventionEngine");
const RiskCalculator_1 = require("../utils/RiskCalculator");
class RiskEngine {
    constructor(deviceTrust, locationEngine, behaviorEngine, userHistory) {
        this.deviceTrust = deviceTrust;
        this.locationEngine = locationEngine;
        this.behaviorEngine = behaviorEngine;
        this.userHistory = userHistory;
        this.trustEngine = new TrustEngine_1.TrustEngine(deviceTrust, locationEngine, behaviorEngine);
        this.preventionEngine = new PreventionEngine_1.PreventionEngine();
    }
    async analyze(context) {
        // Calculate trust score
        const trustAnalysis = this.trustEngine.calculateTrustScore(context);
        // Calculate risk score (inverse of trust + specific risk factors)
        let riskScore = 100 - trustAnalysis.trustScore;
        // Add authentication-specific risks
        const authRisk = RiskCalculator_1.RiskCalculator.calculateAuthenticationRisk(context.authentication);
        riskScore = (riskScore + authRisk) / 2;
        // Add behavior risks
        const behaviorRisk = 100 - trustAnalysis.components.behavior;
        riskScore = (riskScore * 0.7 + behaviorRisk * 0.3);
        // Add transaction risks if present
        if (context.transaction) {
            const userMemory = this.userHistory.getUserHistory(context.identity.userId);
            if (userMemory) {
                const transactionRisk = RiskCalculator_1.RiskCalculator.calculateTransactionRisk(context.transaction, userMemory.transactions);
                riskScore = (riskScore + transactionRisk) / 2;
            }
        }
        riskScore = Math.round(riskScore);
        // Determine reasons for risk
        const reasons = this.determineRiskReasons(context, trustAnalysis);
        // Create result
        const result = {
            riskScore,
            trustScore: trustAnalysis.trustScore,
            severity: RiskCalculator_1.RiskCalculator.getSeverity(riskScore),
            decision: RiskCalculator_1.RiskCalculator.getDecision(riskScore),
            reasons,
            explanation: '',
            recommendations: [],
            timestamp: new Date()
        };
        // Check prevention rules
        const preventionCheck = this.preventionEngine.shouldBlock(result, context);
        if (preventionCheck.blocked) {
            result.decision = 'BLOCK';
            result.severity = 'CRITICAL';
            result.reasons.push(preventionCheck.reason || 'PREVENTION_ENGINE_BLOCK');
        }
        // Generate recommendations
        result.recommendations = this.preventionEngine.getRecommendations(result);
        // Update memories
        this.updateMemories(context, riskScore);
        return result;
    }
    determineRiskReasons(context, trustAnalysis) {
        const reasons = [];
        if (trustAnalysis.components.device < 40) {
            reasons.push('NEW_DEVICE');
        }
        if (trustAnalysis.components.location < 40) {
            reasons.push('UNUSUAL_LOCATION');
        }
        if (trustAnalysis.components.authentication < 30) {
            if (context.authentication.failedLogins && context.authentication.failedLogins > 3) {
                reasons.push('FAILED_LOGINS');
            }
            if (context.authentication.passwordReset) {
                reasons.push('PASSWORD_RESET');
            }
            if (context.authentication.accountRecovery) {
                reasons.push('ACCOUNT_RECOVERY');
            }
        }
        if (trustAnalysis.components.behavior < 40) {
            reasons.push('UNUSUAL_BEHAVIOR');
        }
        if (context.transaction && context.transaction.amount && context.transaction.amount > 100000) {
            reasons.push('HIGH_VALUE_TRANSACTION');
        }
        return reasons;
    }
    updateMemories(context, riskScore) {
        const userId = context.identity.userId;
        // Update device memory
        this.deviceTrust.updateDeviceMemory(userId, context.device, 100 - riskScore);
        // Update location memory
        this.locationEngine.updateLocationMemory(userId, context.location);
        // Update behavior memory
        this.behaviorEngine.updateBehaviorMemory(userId, context.behavior);
        // Update user history
        this.userHistory.updateUserHistory(userId, context, riskScore);
    }
    getPreventionEngine() {
        return this.preventionEngine;
    }
}
exports.RiskEngine = RiskEngine;
//# sourceMappingURL=RiskEngine.js.map