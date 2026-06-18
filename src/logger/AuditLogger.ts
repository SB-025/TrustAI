// C:\trustAi\src\logger\AuditLogger.ts
import { RiskResult, TrustContext, Incident } from '../types';
import * as fs from 'fs';
import * as path from 'path';

export class AuditLogger {
  private logDir: string;
  private logFile: string;

  constructor(logDir: string = './logs') {
    this.logDir = logDir;
    this.logFile = path.join(logDir, 'trustguard-audit.log');
    this.ensureLogDirectory();
  }

  logRiskAssessment(context: TrustContext, result: RiskResult): void {
    const logEntry = {
      timestamp: new Date().toISOString(),
      type: 'RISK_ASSESSMENT',
      userId: context.identity.userId,
      riskScore: result.riskScore,
      trustScore: result.trustScore,
      severity: result.severity,
      decision: result.decision,
      reasons: result.reasons,
      deviceId: context.device.deviceId,
      location: `${context.location.city}, ${context.location.country}`,
      eventType: context.behavior.eventType
    };

    this.writeLog(logEntry);
  }

  logIncident(incident: Incident): void {
    const logEntry = {
      timestamp: incident.timestamp.toISOString(),
      type: 'SECURITY_INCIDENT',
      incidentId: incident.id,
      incidentType: incident.type,
      severity: incident.severity,
      description: incident.description,
      userId: incident.context?.identity?.userId
    };

    this.writeLog(logEntry);
  }

  logPrevention(action: string, details: any): void {
    const logEntry = {
      timestamp: new Date().toISOString(),
      type: 'PREVENTION_ACTION',
      action,
      details
    };

    this.writeLog(logEntry);
  }

  logAudit(userId: string, action: string, metadata?: any): void {
    const logEntry = {
      timestamp: new Date().toISOString(),
      type: 'AUDIT',
      userId,
      action,
      metadata
    };

    this.writeLog(logEntry);
  }

  private writeLog(entry: any): void {
    const logLine = JSON.stringify(entry) + '\n';
    
    try {
      fs.appendFileSync(this.logFile, logLine);
    } catch (error) {
      console.error('Failed to write audit log:', error);
    }
  }

  private ensureLogDirectory(): void {
    if (!fs.existsSync(this.logDir)) {
      fs.mkdirSync(this.logDir, { recursive: true });
    }
  }

  getRecentLogs(minutes: number = 60): any[] {
    const logs: any[] = [];
    const cutoff = Date.now() - minutes * 60 * 1000;

    try {
      if (fs.existsSync(this.logFile)) {
        const content = fs.readFileSync(this.logFile, 'utf-8');
        const lines = content.split('\n').filter(line => line.trim());
        
        for (const line of lines) {
          try {
            const entry = JSON.parse(line);
            if (new Date(entry.timestamp).getTime() > cutoff) {
              logs.push(entry);
            }
          } catch (e) {
            // Skip malformed lines
          }
        }
      }
    } catch (error) {
      console.error('Failed to read audit logs:', error);
    }

    return logs;
  }
}