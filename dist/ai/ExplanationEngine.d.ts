import { RiskResult, TrustContext } from '../types';
import { AIClient } from './OllamaClient';
export declare class ExplanationEngine {
    private aiClient;
    constructor(aiClient: AIClient);
    generateExplanation(result: RiskResult, context: TrustContext): Promise<string>;
    private buildExplanationPrompt;
    private generateFallbackExplanation;
}
