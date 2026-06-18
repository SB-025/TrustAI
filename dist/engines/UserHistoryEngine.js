"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserHistoryEngine = void 0;
class UserHistoryEngine {
    constructor() {
        this.userMemory = new Map();
    }
    getUserHistory(userId) {
        return this.userMemory.get(userId);
    }
    updateUserHistory(userId, context, riskScore) {
        if (!this.userMemory.has(userId)) {
            this.userMemory.set(userId, {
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
                trustHistory: [],
                incidents: [],
                lastUpdated: new Date()
            });
        }
        const memory = this.userMemory.get(userId);
        memory.trustHistory.push(100 - riskScore);
        if (memory.trustHistory.length > 100) {
            memory.trustHistory = memory.trustHistory.slice(-100);
        }
        memory.lastUpdated = new Date();
    }
    addIncident(userId, incident) {
        if (!this.userMemory.has(userId)) {
            throw new Error('User not found in memory');
        }
        const memory = this.userMemory.get(userId);
        memory.incidents.push(incident);
    }
    getIncidents(userId, limit = 10) {
        const memory = this.userMemory.get(userId);
        if (!memory)
            return [];
        return memory.incidents
            .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
            .slice(0, limit);
    }
    getTrustTrend(userId) {
        const memory = this.userMemory.get(userId);
        if (!memory || memory.trustHistory.length < 5)
            return 'STABLE';
        const recent = memory.trustHistory.slice(-5);
        const average = recent.reduce((sum, val) => sum + val, 0) / recent.length;
        const previous = memory.trustHistory.slice(-10, -5);
        const prevAverage = previous.length > 0
            ? previous.reduce((sum, val) => sum + val, 0) / previous.length
            : average;
        if (average > prevAverage + 5)
            return 'IMPROVING';
        if (average < prevAverage - 5)
            return 'DECLINING';
        return 'STABLE';
    }
    generateUserSummary(userId) {
        const memory = this.userMemory.get(userId);
        if (!memory)
            return 'No user history available.';
        const trustScore = memory.trustHistory.length > 0
            ? memory.trustHistory[memory.trustHistory.length - 1]
            : 0;
        const locationSummary = memory.locations
            .slice(0, 3)
            .map(l => `${l.city}, ${l.country}`)
            .join(', ');
        const deviceCount = memory.devices.length;
        const incidentCount = memory.incidents.length;
        return `User ${userId}: Trust Score ${trustScore}%. ` +
            `Primary locations: ${locationSummary}. ` +
            `${deviceCount} known devices. ` +
            `${incidentCount} security incidents recorded. ` +
            `Account status: ${memory.identity.accountType || 'standard'}.`;
    }
}
exports.UserHistoryEngine = UserHistoryEngine;
//# sourceMappingURL=UserHistoryEngine.js.map