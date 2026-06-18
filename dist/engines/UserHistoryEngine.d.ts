import { UserMemory, Incident, TrustContext } from '../types';
export declare class UserHistoryEngine {
    private userMemory;
    constructor();
    getUserHistory(userId: string): UserMemory | undefined;
    updateUserHistory(userId: string, context: TrustContext, riskScore: number): void;
    addIncident(userId: string, incident: Incident): void;
    getIncidents(userId: string, limit?: number): Incident[];
    getTrustTrend(userId: string): 'IMPROVING' | 'DECLINING' | 'STABLE';
    generateUserSummary(userId: string): string;
}
