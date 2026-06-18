"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BehaviorEngine = void 0;
class BehaviorEngine {
    constructor() {
        this.behaviorMemory = new Map();
    }
    analyzeBehavior(behavior, userId) {
        const userBehavior = this.behaviorMemory.get(userId);
        const anomalies = [];
        if (!userBehavior) {
            return { score: 50, isNormalBehavior: true, anomalies: [] };
        }
        let score = 100;
        // Check login hour
        if (behavior.loginHour && userBehavior.commonLoginHours.length > 0) {
            const isCommonHour = userBehavior.commonLoginHours.some(hour => Math.abs(hour - behavior.loginHour) <= 2);
            if (!isCommonHour) {
                score -= 30;
                anomalies.push(`Unusual login time: ${behavior.loginHour}:00`);
            }
        }
        // Check session duration
        if (behavior.sessionDuration && userBehavior.averageSessionDuration > 0) {
            const ratio = behavior.sessionDuration / userBehavior.averageSessionDuration;
            if (ratio > 3 || ratio < 0.1) {
                score -= 20;
                anomalies.push('Abnormal session duration');
            }
        }
        // Check event type patterns
        if (!userBehavior.commonEventTypes.includes(behavior.eventType)) {
            score -= 15;
            anomalies.push(`Unusual event type: ${behavior.eventType}`);
        }
        // Rapid successive events detection
        if (behavior.eventType === 'LOGIN' && behavior.loginHour) {
            const currentHour = new Date().getHours();
            if (Math.abs(currentHour - behavior.loginHour) > 6) {
                score -= 10;
            }
        }
        return {
            score: Math.max(0, score),
            isNormalBehavior: score >= 70,
            anomalies
        };
    }
    updateBehaviorMemory(userId, behavior) {
        if (!this.behaviorMemory.has(userId)) {
            this.behaviorMemory.set(userId, {
                averageLoginHour: 0,
                commonLoginHours: [],
                averageSessionDuration: 0,
                commonEventTypes: [],
                typingPatterns: []
            });
        }
        const memory = this.behaviorMemory.get(userId);
        // Update login hours
        if (behavior.loginHour) {
            memory.averageLoginHour =
                (memory.averageLoginHour * memory.commonLoginHours.length + behavior.loginHour) /
                    (memory.commonLoginHours.length + 1);
            if (!memory.commonLoginHours.includes(behavior.loginHour)) {
                memory.commonLoginHours.push(behavior.loginHour);
                memory.commonLoginHours.sort((a, b) => a - b);
            }
        }
        // Update session duration
        if (behavior.sessionDuration) {
            memory.averageSessionDuration =
                memory.averageSessionDuration === 0
                    ? behavior.sessionDuration
                    : (memory.averageSessionDuration + behavior.sessionDuration) / 2;
        }
        // Update event types
        if (!memory.commonEventTypes.includes(behavior.eventType)) {
            memory.commonEventTypes.push(behavior.eventType);
        }
    }
    getBehaviorProfile(userId) {
        return this.behaviorMemory.get(userId);
    }
}
exports.BehaviorEngine = BehaviorEngine;
//# sourceMappingURL=BehaviorEngine.js.map