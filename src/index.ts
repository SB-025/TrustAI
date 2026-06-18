// C:\trustAi\src\index.ts
import { RiskEngine } from './engines/RiskEngine';
import { DeviceTrustEngine } from './engines/DeviceTrust';
import { LocationEngine } from './engines/LocationEngine';
import { BehaviorEngine } from './engines/BehaviorEngine';
import { UserHistoryEngine } from './engines/UserHistoryEngine';
import { PreventionEngine } from './engines/PreventionEngine';
import { TrustEngine } from './engines/TrustEngine';
import { MemoryManager } from './memory/MemoryManager';
import { AIClient } from './ai/OllamaClient';
import { ExplanationEngine } from './ai/ExplanationEngine';
import { SecurityCopilot } from './ai/SecurityCopilot';
import { CustomerCareAI } from './ai/CustomerCareAI';
import { AuditLogger } from './logger/AuditLogger';
import { RiskCalculator } from './utils/RiskCalculator';
import { TrustContext, RiskResult, EnhancedRiskResult, DetailedKeywords, AISummary } from './types';
import { v4 as uuidv4 } from 'uuid';
import * as dotenv from 'dotenv';

dotenv.config();

export class TrustGuardSDK {
  private riskEngine: RiskEngine;
  private deviceTrust: DeviceTrustEngine;
  private locationEngine: LocationEngine;
  private behaviorEngine: BehaviorEngine;
  private userHistory: UserHistoryEngine;
  private preventionEngine: PreventionEngine;
  private memoryManager: MemoryManager;
  private ollamaClient: AIClient;
  private explanationEngine: ExplanationEngine;
  private securityCopilot: SecurityCopilot;
  private customerCareAI: CustomerCareAI;
  private auditLogger: AuditLogger;
  private config: TrustGuardConfig;
  private stats: TrustGuardStats;

  constructor(config: TrustGuardConfig = {}) {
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
    this.deviceTrust = new DeviceTrustEngine();
    this.locationEngine = new LocationEngine();
    this.behaviorEngine = new BehaviorEngine();
    this.userHistory = new UserHistoryEngine();
    
    // Initialize risk engine with all sub-engines
    this.riskEngine = new RiskEngine(
      this.deviceTrust,
      this.locationEngine,
      this.behaviorEngine,
      this.userHistory
    );
    
    this.preventionEngine = this.riskEngine.getPreventionEngine();
    
    // Initialize memory
    this.memoryManager = new MemoryManager();
    
    // Initialize AI client with Ollama Cloud
    this.ollamaClient = new AIClient(
      this.config.ollamaApiKey,
      this.config.ollamaModel
    );
    
    // Initialize AI engines
    this.explanationEngine = new ExplanationEngine(this.ollamaClient);
    this.securityCopilot = new SecurityCopilot(this.ollamaClient, this.memoryManager);
    this.customerCareAI = new CustomerCareAI(this.ollamaClient, this.memoryManager);
    
    // Initialize audit logger
    this.auditLogger = new AuditLogger(this.config.logDir);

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
  async analyze(context: TrustContext): Promise<EnhancedRiskResult> {
    const startTime = Date.now();
    
    // Validate required fields
    this.validateContext(context);

    // Run risk analysis
    const result = await this.riskEngine.analyze(context);

    // Build detailed keywords
    const detailedKeywords = this.buildDetailedKeywords(context, result);

    // Generate AI summary for HIGH/CRITICAL
    let aiSummary: AISummary | undefined;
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
    const enhancedResult: EnhancedRiskResult = {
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
  private buildDetailedKeywords(context: TrustContext, result: RiskResult): DetailedKeywords {
    const userHistory = this.memoryManager.getUserProfile(context.identity.userId);
    
    return {
      device: {
        status: result.reasons.includes('NEW_DEVICE') ? 'NEW_DEVICE' : 'KNOWN_DEVICE',
        current: `${context.device.deviceId} (${context.device.os || 'Unknown OS'})`,
        known: userHistory?.devices?.map((d: any) => d.deviceId) || [],
        riskLevel: result.reasons.includes('NEW_DEVICE') ? 'HIGH' : 'LOW',
        detail: result.reasons.includes('NEW_DEVICE') 
          ? `First time seen from this device. Not in trusted device list (${userHistory?.devices?.length || 0} known devices).`
          : `Device recognized as trusted. Previously seen ${userHistory?.devices?.find((d: any) => d.deviceId === context.device.deviceId)?.frequency || 0} times.`
      },
      location: {
        status: result.reasons.includes('UNUSUAL_LOCATION') ? 'UNUSUAL_LOCATION' : 'KNOWN_LOCATION',
        current: { 
          city: context.location.city || 'Unknown', 
          country: context.location.country || 'Unknown' 
        },
        known: userHistory?.locations?.map((l: any) => ({ 
          city: l.city, 
          country: l.country 
        })) || [],
        riskLevel: result.reasons.includes('UNUSUAL_LOCATION') ? 'HIGH' : 'LOW',
        detail: result.reasons.includes('UNUSUAL_LOCATION')
          ? `Login from ${context.location.city}, ${context.location.country}. User's known locations: ${userHistory?.locations?.map((l: any) => `${l.city}, ${l.country}`).join('; ') || 'None recorded'}.`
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
  private async generateAISummary(
    context: TrustContext,
    result: RiskResult,
    keywords: DetailedKeywords
  ): Promise<AISummary> {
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
      const response = await this.ollamaClient.generate(prompt, 
        'You are a bank security expert. Provide clear, professional security analysis. Be concise and actionable.'
      );
      
      const lines = response.split('\n').filter((l: string) => l.trim());
      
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
    } catch {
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
  async securityQuery(query: {
    userId?: string;
    incidentId?: string;
    query: string;
    context?: Record<string, any>;
  }): Promise<{
    answer: string;
    confidence: number;
    relatedIncidents: any[];
    recommendations: string[];
  }> {
    return this.securityCopilot.query(query);
  }

  /**
   * Chat-based security copilot with conversation history
   */
  async securityChat(userId: string, message: string): Promise<string> {
    return this.securityCopilot.chat(userId, message);
  }

  /**
   * Analyze specific incident
   */
  async analyzeIncident(incidentId: string, userId: string): Promise<{
    analysis: string;
    severity: string;
    recommendations: string[];
  }> {
    return this.securityCopilot.analyzeIncident(incidentId, userId);
  }

  /**
   * Generate security report for a user
   */
  async generateSecurityReport(userId: string): Promise<string> {
    return this.securityCopilot.generateSecurityReport(userId);
  }

  /**
   * Customer-facing explanation API
   */
  async explainToCustomer(
    result: RiskResult,
    context: TrustContext,
    customerQuery?: string
  ): Promise<string> {
    return this.customerCareAI.explainToCustomer(result, context, customerQuery);
  }

  /**
   * Get proactive customer notification
   */
  async getCustomerNotification(result: RiskResult): Promise<string> {
    return this.customerCareAI.getProactiveNotification(result);
  }

  /**
   * Get user profile summary
   */
  getUserSummary(userId: string): string {
    return this.memoryManager.generateUserSummary(userId);
  }

  /**
   * Get user trust history
   */
  getUserTrustHistory(userId: string): number[] {
    const profile = this.memoryManager.getUserProfile(userId);
    return profile?.trustHistory || [];
  }

  /**
   * Get recent incidents for a user
   */
  getUserIncidents(userId: string): any[] {
    const profile = this.memoryManager.getUserProfile(userId);
    return profile?.incidents || [];
  }

  /**
   * Get audit logs
   */
  getAuditLogs(minutes: number = 60): any[] {
    return this.auditLogger.getRecentLogs(minutes);
  }

  /**
   * Manually add an incident
   */
  async reportIncident(incident: {
    userId: string;
    type: string;
    description: string;
    severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  }): Promise<string> {
    const id = uuidv4();
    await this.memoryManager.storeIncident({
      id,
      type: incident.type,
      severity: incident.severity,
      timestamp: new Date(),
      description: incident.description,
      context: { identity: { userId: incident.userId } } as TrustContext,
      resolved: false
    });

    this.auditLogger.logIncident({
      id,
      type: incident.type,
      severity: incident.severity,
      timestamp: new Date(),
      description: incident.description,
      context: { identity: { userId: incident.userId } } as TrustContext,
      resolved: false
    });

    this.stats.incidentsDetected++;
    return id;
  }

  /**
   * Clear conversation history for a user
   */
  clearSecurityHistory(userId: string): void {
    this.securityCopilot.clearHistory(userId);
  }

  private validateContext(context: TrustContext): void {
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
  getStats(): TrustGuardStats {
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
  isAIConfigured(): boolean {
    return !!(this.config.ollamaApiKey && this.config.enableAI);
  }

  /**
   * Get current configuration
   */
  getConfig(): TrustGuardConfig {
    return { ...this.config, ollamaApiKey: '***' };
  }
}

export interface TrustGuardConfig {
  ollamaApiKey?: string;
  ollamaModel?: string;
  ollamaBaseUrl?: string;
  logDir?: string;
  enableAI?: boolean;
}

export interface TrustGuardStats {
  totalAssessments: number;
  blockedTransactions: number;
  incidentsDetected: number;
  averageRiskScore: number;
  activeUsers: number | Set<string>;
}

// Export all types
export * from './types';

// Export individual engines for advanced use
export {
  RiskEngine,
  DeviceTrustEngine,
  LocationEngine,
  BehaviorEngine,
  UserHistoryEngine,
  PreventionEngine,
  TrustEngine,
  MemoryManager,
  AuditLogger,
  RiskCalculator
};

// Export AI components
export {
  AIClient,
  ExplanationEngine,
  SecurityCopilot,
  CustomerCareAI
};