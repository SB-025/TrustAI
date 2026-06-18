export declare class RiskCalculator {
    static calculateWeightedScore(scores: {
        score: number;
        weight: number;
    }[]): number;
    static normalizeScore(score: number, min?: number, max?: number): number;
    static calculateDeviceTrust(device: any, deviceMemory: any[]): number;
    static calculateLocationTrust(location: any, locationMemory: any[]): number;
    static calculateAuthenticationRisk(auth: any): number;
    static calculateBehaviorRisk(behavior: any, behaviorMemory: any): number;
    static calculateTransactionRisk(transaction: any, transactionMemory: any): number;
    static getSeverity(riskScore: number): 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    static getDecision(riskScore: number): 'ALLOW' | 'CHALLENGE' | 'BLOCK' | 'REVIEW';
}
