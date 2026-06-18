// C:\trustAi\src\engines\TrustEngine.ts
import { TrustContext } from '../types';
import { DeviceTrustEngine } from './DeviceTrust';
import { LocationEngine } from './LocationEngine';
import { BehaviorEngine } from './BehaviorEngine';
import { RiskCalculator } from '../utils/RiskCalculator';

export class TrustEngine {
  private deviceTrust: DeviceTrustEngine;
  private locationEngine: LocationEngine;
  private behaviorEngine: BehaviorEngine;

  constructor(
    deviceTrust: DeviceTrustEngine,
    locationEngine: LocationEngine,
    behaviorEngine: BehaviorEngine
  ) {
    this.deviceTrust = deviceTrust;
    this.locationEngine = locationEngine;
    this.behaviorEngine = behaviorEngine;
  }

  calculateTrustScore(context: TrustContext): {
    trustScore: number;
    components: Record<string, number>;
    details: string[];
  } {
    const deviceAnalysis = this.deviceTrust.analyzeDevice(
      context.device,
      context.identity.userId
    );

    const locationAnalysis = this.locationEngine.analyzeLocation(
      context.location,
      context.identity.userId
    );

    const behaviorAnalysis = this.behaviorEngine.analyzeBehavior(
      context.behavior,
      context.identity.userId
    );

    const authScore = 100 - RiskCalculator.calculateAuthenticationRisk(context.authentication);

    const trustScore = RiskCalculator.calculateWeightedScore([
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