"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TrustEngine = void 0;
const RiskCalculator_1 = require("../utils/RiskCalculator");
class TrustEngine {
    constructor(deviceTrust, locationEngine, behaviorEngine) {
        this.deviceTrust = deviceTrust;
        this.locationEngine = locationEngine;
        this.behaviorEngine = behaviorEngine;
    }
    calculateTrustScore(context) {
        const deviceAnalysis = this.deviceTrust.analyzeDevice(context.device, context.identity.userId);
        const locationAnalysis = this.locationEngine.analyzeLocation(context.location, context.identity.userId);
        const behaviorAnalysis = this.behaviorEngine.analyzeBehavior(context.behavior, context.identity.userId);
        const authScore = 100 - RiskCalculator_1.RiskCalculator.calculateAuthenticationRisk(context.authentication);
        const trustScore = RiskCalculator_1.RiskCalculator.calculateWeightedScore([
            { score: deviceAnalysis.score, weight: 0.3 },
            { score: locationAnalysis.score, weight: 0.2 },
            { score: authScore, weight: 0.25 },
            { score: behaviorAnalysis.score, weight: 0.25 }
        ]);
        return {
            trustScore,
            components: {
                device: deviceAnalysis.score,
                location: locationAnalysis.score,
                authentication: authScore,
                behavior: behaviorAnalysis.score
            },
            details: [
                ...deviceAnalysis.details,
                ...locationAnalysis.details,
                ...behaviorAnalysis.anomalies
            ]
        };
    }
}
exports.TrustEngine = TrustEngine;
//# sourceMappingURL=TrustEngine.js.map