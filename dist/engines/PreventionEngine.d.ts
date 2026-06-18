import { RiskResult, TrustContext } from '../types';
export declare class PreventionEngine {
    private blocklist;
    private rateLimitMap;
    private readonly RATE_LIMIT_WINDOW;
    private readonly MAX_ATTEMPTS;
    constructor();
    shouldBlock(result: RiskResult, context: TrustContext): {
        blocked: boolean;
        reason?: string;
        action?: string;
    };
    private checkRateLimit;
    generateIncident(result: RiskResult, context: TrustContext): {
        incidentId: string;
        type: string;
        description: string;
    };
    private determineIncidentType;
    private generateIncidentDescription;
    getRecommendations(result: RiskResult): string[];
}
