// C:\trustAi\src\engines\RiskEngine.ts
import { TrustContext, RiskResult } from '../types';
import { TrustEngine } from './TrustEngine';
import { PreventionEngine } from './PreventionEngine';
import { DeviceTrustEngine } from './DeviceTrust';
import { LocationEngine } from './LocationEngine';
import { BehaviorEngine } from './BehaviorEngine';
import { UserHistoryEngine } from './UserHistoryEngine';
import { RiskCalculator } from '../utils/RiskCalculator';

export class RiskEngine {
  private trustEngine: TrustEngine;
  private preventionEngine: PreventionEngine;
  private deviceTrust: DeviceTrustEngine;
  private locationEngine: LocationEngine;
  private behaviorEngine: BehaviorEngine;
  private userHistory: UserHistoryEngine;

  constructor(
    deviceTrust: DeviceTrustEngine,
    locationEngine: LocationEngine,
    behaviorEngine: BehaviorEngine,
    userHistory: UserHistoryEngine
  ) {
    this.deviceTrust = deviceTrust;
    this.locationEngine = locationEngine;
    this.behaviorEngine = behaviorEngine;
    this.userHistory = userHistory;
    this.trustEngine = new TrustEngine(deviceTrust, locationEngine, behaviorEngine);
    this.preventionEngine = new PreventionEngine();
  }

  async analyze(context: TrustContext): Promise<RiskResult> {
    // Calculate trust score
    const trustAnalysis = this.trustEngine.calculateTrustScore(context);
    
    // Calculate risk score (inverse of trust + specific risk factors)
    let riskScore = 100 - trustAnalysis.trustScore;
    
    // Add authentication-specific risks
    const authRisk = RiskCalculator.calculateAuthenticationRisk(context.authentication);
    riskScore = (riskScore + authRisk) / 2;

    // Add behavior risks
    const behaviorRisk = 100 - trustAnalysis.components.behavior;
    riskScore = (riskScore * 0.7 + behaviorRisk * 0.3);

    // Add transaction risks if present
    if (context.transaction) {
      const userMemory = this.userHistory.getUserHistory(context.identity.userId);
      if (userMemory) {
        const transactionRisk = RiskCalculator.calculateTransactionRisk(
          context.transaction,
          userMemory.transactions
        );
        riskScore = (riskScore + transactionRisk) / 2;
      }
    }

    riskScore = Math.round(riskScore);
    
    // Determine reasons for risk
    const reasons = this.determineRiskReasons(context, trustAnalysis);

    // Create result
    const result: RiskResult = {
      riskScore,
      trustScore: trustAnalysis.trustScore,
      severity: RiskCalculator.getSeverity(riskScore),
      decision: RiskCalculator.getDecision(riskScore),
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

  private determineRiskReasons(
    context: TrustContext,
    trustAnalysis: any
  ): string[] {
    const reasons: string[] = [];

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

  private updateMemories(context: TrustContext, riskScore: number): void {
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

  getPreventionEngine(): PreventionEngine {
    return this.preventionEngine;
  }
}