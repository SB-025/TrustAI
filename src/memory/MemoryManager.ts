// C:\trustAi\src\memory\MemoryManager.ts
import { VectorStore } from './VectorStore';
import { ContextMemory } from './ContextMemory';
import { TrustContext, UserMemory, Incident } from '../types';
import { v4 as uuidv4 } from 'uuid';

export class MemoryManager {
  private contextMemory: ContextMemory;
  private incidentStore: VectorStore;
  private userProfiles: Map<string, UserMemory>;

  constructor() {
    this.contextMemory = new ContextMemory();
    this.incidentStore = new VectorStore(768);
    this.userProfiles = new Map();
  }

  async storeEvent(
    userId: string,
    context: TrustContext,
    riskResult: any
  ): Promise<void> {
    // Generate embedding from context
    const contextText = this.contextToText(context);
    const embedding = this.contextMemory.generateEmbedding(contextText);

    // Store in context memory
    await this.contextMemory.storeContext(userId, context, embedding);

    // Update user profile
    this.updateUserProfile(userId, context, riskResult);
  }

  async storeIncident(incident: Incident): Promise<void> {
    const embedding = this.contextMemory.generateEmbedding(incident.description);
    
    const doc = {
      id: incident.id,
      embedding,
      metadata: {
        type: incident.type,
        severity: incident.severity,
        timestamp: incident.timestamp.toISOString(),
        resolved: incident.resolved
      },
      content: incident.description,
      timestamp: incident.timestamp
    };

    this.incidentStore.addDocument(doc);

    // Update user profile with incident
    if (incident.context?.identity?.userId) {
      const profile = this.userProfiles.get(incident.context.identity.userId);
      if (profile) {
        profile.incidents.push(incident);
      }
    }
  }

  getSimilarIncidents(description: string, limit: number = 5): any[] {
    const embedding = this.contextMemory.generateEmbedding(description);
    return this.incidentStore.search(embedding, limit);
  }

  getUserProfile(userId: string): UserMemory | undefined {
    return this.userProfiles.get(userId);
  }

  private updateUserProfile(
    userId: string,
    context: TrustContext,
    riskResult: any
  ): void {
    if (!this.userProfiles.has(userId)) {
      this.userProfiles.set(userId, {
        userId,
        identity: context.identity,
        devices: [],
        locations: [],
        behavior: {
          averageLoginHour: 0,
          commonLoginHours: [],
          averageSessionDuration: 0,
          commonEventTypes: [],
          typingPatterns: []
        },
        transactions: {
          averageAmount: 0,
          maxAmount: 0,
          commonCurrencies: [],
          frequentBeneficiaries: [],
          transactionFrequency: 0
        },
        trustHistory: [100 - riskResult.riskScore],
        incidents: [],
        lastUpdated: new Date()
      });
    }

    const profile = this.userProfiles.get(userId)!;
    profile.lastUpdated = new Date();
    
    if (!profile.trustHistory) {
      profile.trustHistory = [];
    }
    profile.trustHistory.push(100 - riskResult.riskScore);

    // Keep only last 100 trust scores
    if (profile.trustHistory.length > 100) {
      profile.trustHistory = profile.trustHistory.slice(-100);
    }
  }

  private contextToText(context: TrustContext): string {
    return `User ${context.identity.userId} from ${context.location.city}, ${context.location.country} ` +
           `using ${context.device.deviceId} (${context.device.os}) performing ${context.behavior.eventType}. ` +
           `Auth: ${context.authentication.method || 'standard'}, ` +
           `Failed logins: ${context.authentication.failedLogins || 0}. ` +
           `Transaction: ${context.transaction ? JSON.stringify(context.transaction) : 'none'}.`;
  }

  generateUserSummary(userId: string): string {
    const profile = this.userProfiles.get(userId);
    if (!profile) return 'No data available for this user.';

    const latestTrust = profile.trustHistory[profile.trustHistory.length - 1];
    const avgTrust = profile.trustHistory.reduce((a, b) => a + b, 0) / profile.trustHistory.length;
    
    return `User Profile Summary for ${userId}:\n` +
           `- Account: ${profile.identity.accountType || 'Standard'} (${profile.identity.accountAgeDays || 'N/A'} days old)\n` +
           `- KYC Verified: ${profile.identity.kycVerified ? 'Yes' : 'No'}\n` +
           `- Known Devices: ${profile.devices.length}\n` +
           `- Known Locations: ${profile.locations.length}\n` +
           `- Recent Trust Score: ${latestTrust}%\n` +
           `- Average Trust Score: ${Math.round(avgTrust)}%\n` +
           `- Total Incidents: ${profile.incidents.length}\n` +
           `- Last Updated: ${profile.lastUpdated.toISOString()}`;
  }
}