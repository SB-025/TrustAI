"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MemoryManager = void 0;
// C:\trustAi\src\memory\MemoryManager.ts
const VectorStore_1 = require("./VectorStore");
const ContextMemory_1 = require("./ContextMemory");
class MemoryManager {
    constructor() {
        this.contextMemory = new ContextMemory_1.ContextMemory();
        this.incidentStore = new VectorStore_1.VectorStore(768);
        this.userProfiles = new Map();
    }
    async storeEvent(userId, context, riskResult) {
        // Generate embedding from context
        const contextText = this.contextToText(context);
        const embedding = this.contextMemory.generateEmbedding(contextText);
        // Store in context memory
        await this.contextMemory.storeContext(userId, context, embedding);
        // Update user profile
        this.updateUserProfile(userId, context, riskResult);
    }
    async storeIncident(incident) {
        const embedding = this.contextMemory.generateEmbedding(incident.description);
        const doc = {
            id: incident.id,
            embedding,
            metadata: {
                type: incident.type,
                severity: incident.severity,
                timestamp: incident.timestamp.toISOString(),
                resolved: incident.resolved
            },
            content: incident.description,
            timestamp: incident.timestamp
        };
        this.incidentStore.addDocument(doc);
        // Update user profile with incident
        if (incident.context?.identity?.userId) {
            const profile = this.userProfiles.get(incident.context.identity.userId);
            if (profile) {
                profile.incidents.push(incident);
            }
        }
    }
    getSimilarIncidents(description, limit = 5) {
        const embedding = this.contextMemory.generateEmbedding(description);
        return this.incidentStore.search(embedding, limit);
    }
    getUserProfile(userId) {
        return this.userProfiles.get(userId);
    }
    updateUserProfile(userId, context, riskResult) {
        if (!this.userProfiles.has(userId)) {
            this.userProfiles.set(userId, {
                userId,
                identity: context.identity,
                devices: [],
                locations: [],
                behavior: {
                    averageLoginHour: 0,
                    commonLoginHours: [],
                    averageSessionDuration: 0,
                    commonEventTypes: [],
                    typingPatterns: []
                },
                transactions: {
                    averageAmount: 0,
                    maxAmount: 0,
                    commonCurrencies: [],
                    frequentBeneficiaries: [],
                    transactionFrequency: 0
                },
                trustHistory: [100 - riskResult.riskScore],
                incidents: [],
                lastUpdated: new Date()
            });
        }
        const profile = this.userProfiles.get(userId);
        profile.lastUpdated = new Date();
        if (!profile.trustHistory) {
            profile.trustHistory = [];
        }
        profile.trustHistory.push(100 - riskResult.riskScore);
        // Keep only last 100 trust scores
        if (profile.trustHistory.length > 100) {
            profile.trustHistory = profile.trustHistory.slice(-100);
        }
    }
    contextToText(context) {
        return `User ${context.identity.userId} from ${context.location.city}, ${context.location.country} ` +
            `using ${context.device.deviceId} (${context.device.os}) performing ${context.behavior.eventType}. ` +
            `Auth: ${context.authentication.method || 'standard'}, ` +
            `Failed logins: ${context.authentication.failedLogins || 0}. ` +
            `Transaction: ${context.transaction ? JSON.stringify(context.transaction) : 'none'}.`;
    }
    generateUserSummary(userId) {
        const profile = this.userProfiles.get(userId);
        if (!profile)
            return 'No data available for this user.';
        const latestTrust = profile.trustHistory[profile.trustHistory.length - 1];
        const avgTrust = profile.trustHistory.reduce((a, b) => a + b, 0) / profile.trustHistory.length;
        return `User Profile Summary for ${userId}:\n` +
            `- Account: ${profile.identity.accountType || 'Standard'} (${profile.identity.accountAgeDays || 'N/A'} days old)\n` +
            `- KYC Verified: ${profile.identity.kycVerified ? 'Yes' : 'No'}\n` +
            `- Known Devices: ${profile.devices.length}\n` +
            `- Known Locations: ${profile.locations.length}\n` +
            `- Recent Trust Score: ${latestTrust}%\n` +
            `- Average Trust Score: ${Math.round(avgTrust)}%\n` +
            `- Total Incidents: ${profile.incidents.length}\n` +
            `- Last Updated: ${profile.lastUpdated.toISOString()}`;
    }
}
exports.MemoryManager = MemoryManager;
//# sourceMappingURL=MemoryManager.js.map