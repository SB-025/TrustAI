import { AIClient } from './OllamaClient';
import { MemoryManager } from '../memory/MemoryManager';
import { SecurityCopilotQuery, SecurityCopilotResponse } from '../types';
export declare class SecurityCopilot {
    private aiClient;
    private memoryManager;
    private conversationHistory;
    constructor(aiClient: AIClient, memoryManager: MemoryManager);
    query(query: SecurityCopilotQuery): Promise<SecurityCopilotResponse>;
    /**
     * Chat-based interaction with conversation history
     */
    chat(userId: string, message: string): Promise<string>;
    /**
     * Analyze a specific incident
     */
    analyzeIncident(incidentId: string, userId: string): Promise<{
        analysis: string;
        severity: string;
        recommendations: string[];
    }>;
    /**
     * Generate security report
     */
    generateSecurityReport(userId: string): Promise<string>;
    private gatherContext;
    private buildCopilotPrompt;
    private extractRecommendations;
    private storeConversation;
    /**
     * Clear conversation history for a user
     */
    clearHistory(userId: string): void;
    /**
     * Get conversation history for a user
     */
    getHistory(userId: string): {
        role: string;
        content: string;
    }[];
}
