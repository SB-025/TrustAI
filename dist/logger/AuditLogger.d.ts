import { RiskResult, TrustContext, Incident } from '../types';
export declare class AuditLogger {
    private logDir;
    private logFile;
    constructor(logDir?: string);
    logRiskAssessment(context: TrustContext, result: RiskResult): void;
    logIncident(incident: Incident): void;
    logPrevention(action: string, details: any): void;
    logAudit(userId: string, action: string, metadata?: any): void;
    private writeLog;
    private ensureLogDirectory;
    getRecentLogs(minutes?: number): any[];
}
