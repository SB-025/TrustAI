import { TrustContext, UserMemory, Incident } from '../types';
export declare class MemoryManager {
    private contextMemory;
    private incidentStore;
    private userProfiles;
    constructor();
    storeEvent(userId: string, context: TrustContext, riskResult: any): Promise<void>;
    storeIncident(incident: Incident): Promise<void>;
    getSimilarIncidents(description: string, limit?: number): any[];
    getUserProfile(userId: string): UserMemory | undefined;
    private updateUserProfile;
    private contextToText;
    generateUserSummary(userId: string): string;
}
