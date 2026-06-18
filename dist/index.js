"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __exportStar = (this && this.__exportStar) || function(m, exports) {
    for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports, p)) __createBinding(exports, m, p);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CustomerCareAI = exports.SecurityCopilot = exports.ExplanationEngine = exports.AIClient = exports.RiskCalculator = exports.AuditLogger = exports.MemoryManager = exports.TrustEngine = exports.PreventionEngine = exports.UserHistoryEngine = exports.BehaviorEngine = exports.LocationEngine = exports.DeviceTrustEngine = exports.RiskEngine = exports.TrustGuardSDK = void 0;
// C:\trustAi\src\index.ts
const RiskEngine_1 = require("./engines/RiskEngine");
Object.defineProperty(exports, "RiskEngine", { enumerable: true, get: function () { return RiskEngine_1.RiskEngine; } });
const DeviceTrust_1 = require("./engines/DeviceTrust");
Object.defineProperty(exports, "DeviceTrustEngine", { enumerable: true, get: function () { return DeviceTrust_1.DeviceTrustEngine; } });
const LocationEngine_1 = require("./engines/LocationEngine");
Object.defineProperty(exports, "LocationEngine", { enumerable: true, get: function () { return LocationEngine_1.LocationEngine; } });
const BehaviorEngine_1 = require("./engines/BehaviorEngine");
Object.defineProperty(exports, "BehaviorEngine", { enumerable: true, get: function () { return BehaviorEngine_1.BehaviorEngine; } });
const UserHistoryEngine_1 = require("./engines/UserHistoryEngine");
Object.defineProperty(exports, "UserHistoryEngine", { enumerable: true, get: function () { return UserHistoryEngine_1.UserHistoryEngine; } });
const PreventionEngine_1 = require("./engines/PreventionEngine");
Object.defineProperty(exports, "PreventionEngine", { enumerable: true, get: function () { return PreventionEngine_1.PreventionEngine; } });
const TrustEngine_1 = require("./engines/TrustEngine");
Object.defineProperty(exports, "TrustEngine", { enumerable: true, get: function () { return TrustEngine_1.TrustEngine; } });
const MemoryManager_1 = require("./memory/MemoryManager");
Object.defineProperty(exports, "MemoryManager", { enumerable: true, get: function () { return MemoryManager_1.MemoryManager; } });
const OllamaClient_1 = require("./ai/OllamaClient");
Object.defineProperty(exports, "AIClient", { enumerable: true, get: function () { return OllamaClient_1.AIClient; } });
const ExplanationEngine_1 = require("./ai/ExplanationEngine");
Object.defineProperty(exports, "ExplanationEngine", { enumerable: true, get: function () { return ExplanationEngine_1.ExplanationEngine; } });
const SecurityCopilot_1 = require("./ai/SecurityCopilot");
Object.defineProperty(exports, "SecurityCopilot", { enumerable: true, get: function () { return SecurityCopilot_1.SecurityCopilot; } });
const CustomerCareAI_1 = require("./ai/CustomerCareAI");
Object.defineProperty(exports, "CustomerCareAI", { enumerable: true, get: function () { return CustomerCareAI_1.CustomerCareAI; } });
const AuditLogger_1 = require("./logger/AuditLogger");
Object.defineProperty(exports, "AuditLogger", { enumerable: true, get: function () { return AuditLogger_1.AuditLogger; } });
const RiskCalculator_1 = require("./utils/RiskCalculator");
Object.defineProperty(exports, "RiskCalculator", { enumerable: true, get: function () { return RiskCalculator_1.RiskCalculator; } });
const uuid_1 = require("uuid");
const dotenv = __importStar(require("dotenv"));
dotenv.config();
class TrustGuardSDK {
    constructor(config = {}) {
        this.config = {
            ollamaApiKey: config.ollamaApiKey || process.env.OLLAMA_API_KEY || '',
            ollamaModel: config.ollamaModel || process.env.OLLAMA_MODEL || 'minimax-m3',
            ollamaBaseUrl: config.ollamaBaseUrl || 'https://ollama.com/api',
            logDir: config.logDir || './logs',
            enableAI: config.enableAI !== undefined ? config.enableAI : true,
            ...config
        };
        console.log('🔒 TrustGuard SDK Initializing...');
        console.log(`🤖 AI: ${this.config.enableAI && this.config.ollamaApiKey ? 'Ollama Cloud Enabled' : 'Fallback Mode'}`);
        console.log(`📦 Model: ${this.config.ollamaModel}`);
        console.log(`🌐 API: ${this.config.ollamaBaseUrl}`);
        console.log(`📝 Logs: ${this.config.logDir}\n`);
        // Initialize engines
        this.deviceTrust = new DeviceTrust_1.DeviceTrustEngine();
        this.locationEngine = new LocationEngine_1.LocationEngine();
        this.behaviorEngine = new BehaviorEngine_1.BehaviorEngine();
        this.userHistory = new UserHistoryEngine_1.UserHistoryEngine();
        // Initialize risk engine with all sub-engines
        this.riskEngine = new RiskEngine_1.RiskEngine(this.deviceTrust, this.locationEngine, this.behaviorEngine, this.userHistory);
        this.preventionEngine = this.riskEngine.getPreventionEngine();
        // Initialize memory
        this.memoryManager = new MemoryManager_1.MemoryManager();
        // Initialize AI client with Ollama Cloud
        this.ollamaClient = new OllamaClient_1.AIClient(this.config.ollamaApiKey, this.config.ollamaModel);
        // Initialize AI engines
        this.explanationEngine = new ExplanationEngine_1.ExplanationEngine(this.ollamaClient);
        this.securityCopilot = new SecurityCopilot_1.SecurityCopilot(this.ollamaClient, this.memoryManager);
        this.customerCareAI = new CustomerCareAI_1.CustomerCareAI(this.ollamaClient, this.memoryManager);
        // Initialize audit logger
        this.auditLogger = new AuditLogger_1.AuditLogger(this.config.logDir);
        // Initialize stats
        this.stats = {
            totalAssessments: 0,
            blockedTransactions: 0,
            incidentsDetected: 0,
            averageRiskScore: 0,
            activeUsers: new Set()
        };
    }
    /**
     * Main method to analyze a trust context and get risk assessment
     */
    async analyze(context) {
        const startTime = Date.now();
        // Validate required fields
        this.validateContext(context);
        // Run risk analysis
        const result = await this.riskEngine.analyze(context);
        // Build detailed keywords
        const detailedKeywords = this.buildDetailedKeywords(context, result);
        // Generate AI summary for HIGH/CRITICAL
        let aiSummary;
        if (result.severity === 'HIGH' || result.severity === 'CRITICAL') {
            aiSummary = await this.generateAISummary(context, result, detailedKeywords);
            result.explanation = aiSummary.shortSummary;
        }
        // Store event in memory
        await this.memoryManager.storeEvent(context.identity.userId, context, result);
        // Log assessment
        this.auditLogger.logRiskAssessment(context, result);
        // Check for incidents
        if (result.severity === 'HIGH' || result.severity === 'CRITICAL') {
            const incident = this.preventionEngine.generateIncident(result, context);
            result.incidentId = incident.incidentId;
            await this.memoryManager.storeIncident({
                id: incident.incidentId,
                type: incident.type,
                severity: result.severity,
                timestamp: new Date(),
                description: incident.description,
                context,
                resolved: false
            });
            this.auditLogger.logIncident({
                id: incident.incidentId,
                type: incident.type,
                severity: result.severity,
                timestamp: new Date(),
                description: incident.description,
                context,
                resolved: false
            });
            this.stats.incidentsDetected++;
        }
        // Update stats
        this.stats.totalAssessments++;
        if (result.decision === 'BLOCK') {
            this.stats.blockedTransactions++;
        }
        // Update average risk score
        this.stats.averageRiskScore =
            (this.stats.averageRiskScore * (this.stats.totalAssessments - 1) + result.riskScore) /
                this.stats.totalAssessments;
        // Track active users
        if (this.stats.activeUsers instanceof Set) {
            this.stats.activeUsers.add(context.identity.userId);
        }
        // Build enhanced result
        const enhancedResult = {
            ...result,
            detailedKeywords,
            aiSummary,
            metadata: {
                processingTime: `${Date.now() - startTime}ms`,
                modelVersion: '1.0.0',
                timestamp: new Date().toISOString(),
                incidentId: result.incidentId
            }
        };
        return enhancedResult;
    }
    /**
     * Build detailed keywords for each risk category
     */
    buildDetailedKeywords(context, result) {
        const userHistory = this.memoryManager.getUserProfile(context.identity.userId);
        return {
            device: {
                status: result.reasons.includes('NEW_DEVICE') ? 'NEW_DEVICE' : 'KNOWN_DEVICE',
                current: `${context.device.deviceId} (${context.device.os || 'Unknown OS'})`,
                known: userHistory?.devices?.map((d) => d.deviceId) || [],
                riskLevel: result.reasons.includes('NEW_DEVICE') ? 'HIGH' : 'LOW',
                detail: result.reasons.includes('NEW_DEVICE')
                    ? `First time seen from this device. Not in trusted device list (${userHistory?.devices?.length || 0} known devices).`
                    : `Device recognized as trusted. Previously seen ${userHistory?.devices?.find((d) => d.deviceId === context.device.deviceId)?.frequency || 0} times.`
            },
            location: {
                status: result.reasons.includes('UNUSUAL_LOCATION') ? 'UNUSUAL_LOCATION' : 'KNOWN_LOCATION',
                current: {
                    city: context.location.city || 'Unknown',
                    country: context.location.country || 'Unknown'
                },
                known: userHistory?.locations?.map((l) => ({
                    city: l.city,
                    country: l.country
                })) || [],
                riskLevel: result.reasons.includes('UNUSUAL_LOCATION') ? 'HIGH' : 'LOW',
                detail: result.reasons.includes('UNUSUAL_LOCATION')
                    ? `Login from ${context.location.city}, ${context.location.country}. User's known locations: ${userHistory?.locations?.map((l) => `${l.city}, ${l.country}`).join('; ') || 'None recorded'}.`
                    : `Location matches known patterns (${context.location.city}, ${context.location.country}).`
            },
            authentication: {
                status: (context.authentication.failedLogins || 0) > 0 ? 'FAILED_ATTEMPTS' : 'PASSED',
                failedLogins: context.authentication.failedLogins || 0,
                passwordReset: context.authentication.passwordReset || false,
                accountRecovery: context.authentication.accountRecovery || false,
                riskLevel: (context.authentication.failedLogins || 0) > 3 ? 'CRITICAL' :
                    (context.authentication.failedLogins || 0) > 0 ? 'MEDIUM' : 'LOW',
                detail: `${context.authentication.failedLogins || 0} failed login attempts. ` +
                    `${context.authentication.passwordReset ? 'Password was recently reset. ' : ''}` +
                    `${context.authentication.accountRecovery ? 'Account recovery was initiated. ' : ''}` +
                    `${context.authentication.mfaEnabled ? 'MFA enabled.' : 'MFA not enabled.'}`
            },
            behavior: {
                status: result.reasons.includes('UNUSUAL_BEHAVIOR') ? 'ABNORMAL' : 'NORMAL',
                currentHour: context.behavior.loginHour || 0,
                usualHours: userHistory?.behavior?.commonLoginHours || [],
                sessionDuration: `${context.behavior.sessionDuration || 0}s` +
                    (userHistory?.behavior?.averageSessionDuration ?
                        ` (usually ${Math.round(userHistory.behavior.averageSessionDuration)}s)` : ''),
                riskLevel: result.reasons.includes('UNUSUAL_BEHAVIOR') ? 'HIGH' : 'LOW',
                detail: `Login at ${context.behavior.loginHour || 'unknown'}:00 hours. ` +
                    `Normal login hours: ${userHistory?.behavior?.commonLoginHours?.join(':00, ') || 'N/A'}:00. ` +
                    `Session duration: ${context.behavior.sessionDuration || 0}s.`
            },
            transaction: context.transaction ? {
                status: result.reasons.includes('HIGH_VALUE_TRANSACTION') ? 'HIGH_VALUE_SUSPICIOUS' : 'NORMAL',
                amount: `${context.transaction.amount?.toLocaleString() || 0} ${context.transaction.currency || 'USD'}`,
                currency: context.transaction.currency || 'USD',
                averageAmount: `${(userHistory?.transactions?.averageAmount || 0).toLocaleString()} ${context.transaction.currency || 'USD'}`,
                deviation: `${Math.round((context.transaction.amount || 1) / (userHistory?.transactions?.averageAmount || 1))}x`,
                riskLevel: (context.transaction.amount || 0) > (userHistory?.transactions?.averageAmount || 1000) * 3 ? 'CRITICAL' : 'LOW',
                detail: `Transaction of ${context.transaction.amount?.toLocaleString()} ${context.transaction.currency} ` +
                    `is ${Math.round((context.transaction.amount || 1) / (userHistory?.transactions?.averageAmount || 1))}x ` +
                    `higher than user's average of ${(userHistory?.transactions?.averageAmount || 0).toLocaleString()} ${context.transaction.currency}. ` +
                    `${context.transaction.beneficiaryNew ? 'New beneficiary (not in frequent list).' : 'Known beneficiary.'}`
            } : undefined
        };
    }
    /**
     * Generate AI-powered security summary
     */
    async generateAISummary(context, result, keywords) {
        const prompt = `Generate a security summary for this banking activity:

Risk Score: ${result.riskScore}/100 | Decision: ${result.decision}
Severity: ${result.severity}

User Details:
- User ID: ${context.identity.userId}
- Account Type: ${context.identity.accountType || 'Standard'}
- Account Age: ${context.identity.accountAgeDays || 'Unknown'} days
- KYC Verified: ${context.identity.kycVerified ? 'Yes' : 'No'}

Activity Analysis:
- Device: ${keywords.device.current} (${keywords.device.status})
- Location: ${keywords.location.current.city}, ${keywords.location.current.country} (${keywords.location.status})
- Authentication: ${keywords.authentication.detail}
- Behavior: ${keywords.behavior.detail}
${keywords.transaction ? `- Transaction: ${keywords.transaction.detail}` : ''}

Risk Factors: ${result.reasons.join(', ')}

Provide:
1. Short one-line summary (max 15 words)
2. Detailed explanation (2-3 sentences)
3. List of risk factors
4. Recommended actions`;
        try {
            const response = await this.ollamaClient.generate(prompt, 'You are a bank security expert. Provide clear, professional security analysis. Be concise and actionable.');
            const lines = response.split('\n').filter((l) => l.trim());
            return {
                shortSummary: lines[0] || `Activity ${result.decision}ED (Risk: ${result.riskScore}/100)`,
                detailedExplanation: response,
                riskFactors: result.reasons,
                recommendedActions: result.recommendations.length > 0 ? result.recommendations : [
                    'Review this activity manually',
                    'Contact the account holder',
                    'Monitor for additional suspicious activity'
                ]
            };
        }
        catch {
            return {
                shortSummary: `${result.decision}ED - Risk Score: ${result.riskScore}/100`,
                detailedExplanation: `This activity was flagged due to: ${result.reasons.join(', ')}. ` +
                    `The user ${context.identity.userId} attempted to ${context.behavior.eventType.toLowerCase()} ` +
                    `from ${keywords.device.current} in ${keywords.location.current.city}, ${keywords.location.current.country}.`,
                riskFactors: result.reasons,
                recommendedActions: result.recommendations
            };
        }
    }
    /**
     * Security Copilot for bank security teams
     */
    async securityQuery(query) {
        return this.securityCopilot.query(query);
    }
    /**
     * Chat-based security copilot with conversation history
     */
    async securityChat(userId, message) {
        return this.securityCopilot.chat(userId, message);
    }
    /**
     * Analyze specific incident
     */
    async analyzeIncident(incidentId, userId) {
        return this.securityCopilot.analyzeIncident(incidentId, userId);
    }
    /**
     * Generate security report for a user
     */
    async generateSecurityReport(userId) {
        return this.securityCopilot.generateSecurityReport(userId);
    }
    /**
     * Customer-facing explanation API
     */
    async explainToCustomer(result, context, customerQuery) {
        return this.customerCareAI.explainToCustomer(result, context, customerQuery);
    }
    /**
     * Get proactive customer notification
     */
    async getCustomerNotification(result) {
        return this.customerCareAI.getProactiveNotification(result);
    }
    /**
     * Get user profile summary
     */
    getUserSummary(userId) {
        return this.memoryManager.generateUserSummary(userId);
    }
    /**
     * Get user trust history
     */
    getUserTrustHistory(userId) {
        const profile = this.memoryManager.getUserProfile(userId);
        return profile?.trustHistory || [];
    }
    /**
     * Get recent incidents for a user
     */
    getUserIncidents(userId) {
        const profile = this.memoryManager.getUserProfile(userId);
        return profile?.incidents || [];
    }
    /**
     * Get audit logs
     */
    getAuditLogs(minutes = 60) {
        return this.auditLogger.getRecentLogs(minutes);
    }
    /**
     * Manually add an incident
     */
    async reportIncident(incident) {
        const id = (0, uuid_1.v4)();
        await this.memoryManager.storeIncident({
            id,
            type: incident.type,
            severity: incident.severity,
            timestamp: new Date(),
            description: incident.description,
            context: { identity: { userId: incident.userId } },
            resolved: false
        });
        this.auditLogger.logIncident({
            id,
            type: incident.type,
            severity: incident.severity,
            timestamp: new Date(),
            description: incident.description,
            context: { identity: { userId: incident.userId } },
            resolved: false
        });
        this.stats.incidentsDetected++;
        return id;
    }
    /**
     * Clear conversation history for a user
     */
    clearSecurityHistory(userId) {
        this.securityCopilot.clearHistory(userId);
    }
    validateContext(context) {
        if (!context.identity?.userId) {
            throw new Error('identity.userId is required');
        }
        if (!context.device?.deviceId) {
            throw new Error('device.deviceId is required');
        }
        if (!context.location) {
            throw new Error('location is required');
        }
        if (!context.behavior?.eventType) {
            throw new Error('behavior.eventType is required');
        }
    }
    /**
     * Get SDK statistics
     */
    getStats() {
        return {
            totalAssessments: this.stats.totalAssessments,
            blockedTransactions: this.stats.blockedTransactions,
            incidentsDetected: this.stats.incidentsDetected,
            averageRiskScore: Math.round(this.stats.averageRiskScore),
            activeUsers: this.stats.activeUsers instanceof Set ? this.stats.activeUsers.size : 0
        };
    }
    /**
     * Check if AI is properly configured
     */
    isAIConfigured() {
        return !!(this.config.ollamaApiKey && this.config.enableAI);
    }
    /**
     * Get current configuration
     */
    getConfig() {
        return { ...this.config, ollamaApiKey: '***' };
    }
}
exports.TrustGuardSDK = TrustGuardSDK;
// Export all types
__exportStar(require("./types"), exports);
//# sourceMappingURL=index.js.map