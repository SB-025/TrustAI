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
import { TrustContext, RiskResult, EnhancedRiskResult } from './types';
export declare class TrustGuardSDK {
    private riskEngine;
    private deviceTrust;
    private locationEngine;
    private behaviorEngine;
    private userHistory;
    private preventionEngine;
    private memoryManager;
    private ollamaClient;
    private explanationEngine;
    private securityCopilot;
    private customerCareAI;
    private auditLogger;
    private config;
    private stats;
    constructor(config?: TrustGuardConfig);
    /**
     * Main method to analyze a trust context and get risk assessment
     */
    analyze(context: TrustContext): Promise<EnhancedRiskResult>;
    /**
     * Build detailed keywords for each risk category
     */
    private buildDetailedKeywords;
    /**
     * Generate AI-powered security summary
     */
    private generateAISummary;
    /**
     * Security Copilot for bank security teams
     */
    securityQuery(query: {
        userId?: string;
        incidentId?: string;
        query: string;
        context?: Record<string, any>;
    }): Promise<{
        answer: string;
        confidence: number;
        relatedIncidents: any[];
        recommendations: string[];
    }>;
    /**
     * Chat-based security copilot with conversation history
     */
    securityChat(userId: string, message: string): Promise<string>;
    /**
     * Analyze specific incident
     */
    analyzeIncident(incidentId: string, userId: string): Promise<{
        analysis: string;
        severity: string;
        recommendations: string[];
    }>;
    /**
     * Generate security report for a user
     */
    generateSecurityReport(userId: string): Promise<string>;
    /**
     * Customer-facing explanation API
     */
    explainToCustomer(result: RiskResult, context: TrustContext, customerQuery?: string): Promise<string>;
    /**
     * Get proactive customer notification
     */
    getCustomerNotification(result: RiskResult): Promise<string>;
    /**
     * Get user profile summary
     */
    getUserSummary(userId: string): string;
    /**
     * Get user trust history
     */
    getUserTrustHistory(userId: string): number[];
    /**
     * Get recent incidents for a user
     */
    getUserIncidents(userId: string): any[];
    /**
     * Get audit logs
     */
    getAuditLogs(minutes?: number): any[];
    /**
     * Manually add an incident
     */
    reportIncident(incident: {
        userId: string;
        type: string;
        description: string;
        severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    }): Promise<string>;
    /**
     * Clear conversation history for a user
     */
    clearSecurityHistory(userId: string): void;
    private validateContext;
    /**
     * Get SDK statistics
     */
    getStats(): TrustGuardStats;
    /**
     * Check if AI is properly configured
     */
    isAIConfigured(): boolean;
    /**
     * Get current configuration
     */
    getConfig(): TrustGuardConfig;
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
export * from './types';
export { RiskEngine, DeviceTrustEngine, LocationEngine, BehaviorEngine, UserHistoryEngine, PreventionEngine, TrustEngine, MemoryManager, AuditLogger, RiskCalculator };
export { AIClient, ExplanationEngine, SecurityCopilot, CustomerCareAI };
