import { AIClient } from './OllamaClient';
import { MemoryManager } from '../memory/MemoryManager';
import { RiskResult, TrustContext } from '../types';
export declare class CustomerCareAI {
    private aiClient;
    private memoryManager;
    constructor(aiClient: AIClient, memoryManager: MemoryManager);
    explainToCustomer(result: RiskResult, context: TrustContext, customerQuery?: string): Promise<string>;
    private buildCustomerPrompt;
    private generateFallbackCustomerResponse;
    getProactiveNotification(result: RiskResult): Promise<string>;
}
