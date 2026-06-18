import { AIClient } from './OllamaClient';
import { MemoryManager } from '../memory/MemoryManager';
import { RiskResult, TrustContext } from '../types';

export class CustomerCareAI {
  private aiClient: AIClient;
  private memoryManager: MemoryManager;

  constructor(aiClient: AIClient, memoryManager: MemoryManager) {
    this.aiClient = aiClient;
    this.memoryManager = memoryManager;
  }

  async explainToCustomer(
    result: RiskResult,
    context: TrustContext,
    customerQuery?: string
  ): Promise<string> {
    const userProfile = this.memoryManager.getUserProfile(context.identity.userId);
    const prompt = this.buildCustomerPrompt(result, context, userProfile, customerQuery);

    try {
      const response = await this.aiClient.generate(prompt,
        'You are a helpful banking customer service AI. Explain security decisions simply and empathetically.'
      );
      return response;
    } catch (error) {
      return this.generateFallbackCustomerResponse(result);
    }
  }

  private buildCustomerPrompt(
    result: RiskResult,
    context: TrustContext,
    userProfile: any,
    customerQuery?: string
  ): string {
    let prompt = `A banking customer needs help understanding a security decision.\n\n`;

    if (customerQuery) {
      prompt += `Customer asks: "${customerQuery}"\n\n`;
    }

    prompt += `Security Decision: ${result.decision}\n`;
    prompt += `Risk Level: ${result.severity}\n\n`;

    prompt += `Customer Context:\n`;
    prompt += `- Device: ${context.device.deviceId}\n`;
    prompt += `- Location: ${context.location.city}, ${context.location.country}\n`;
    
    if (userProfile) {
      prompt += `- Account Age: ${userProfile.identity.accountAgeDays} days\n`;
      prompt += `- Known Device: ${
        userProfile.devices.some((d: any) => d.deviceId === context.device.deviceId) ? 'Yes' : 'No'
      }\n`;
    }

    prompt += `\nExplain in simple, friendly terms:\n`;
    prompt += `1. What happened\n`;
    prompt += `2. Why we took this action\n`;
    prompt += `3. What they can do now\n`;
    prompt += `4. How to avoid this in the future\n`;
    
    return prompt;
  }

  private generateFallbackCustomerResponse(result: RiskResult): string {
    const messages: Record<string, string> = {
      BLOCK: 'For your security, we\'ve temporarily blocked this activity as it shows unusual patterns. Please contact our support team to verify your identity.',
      CHALLENGE: 'We need to verify your identity before proceeding. This is a standard security measure to protect your account.',
      REVIEW: 'This activity is being reviewed by our security team for additional verification. This usually takes a few minutes.',
      ALLOW: 'Your activity has been processed successfully. Thank you for banking with us.'
    };

    return `${messages[result.decision]} If you have any concerns, our 24/7 customer support team is here to help.`;
  }

  async getProactiveNotification(result: RiskResult): Promise<string> {
    if (result.severity === 'HIGH' || result.severity === 'CRITICAL') {
      return `URGENT: Unusual activity detected on your account (${result.reasons.join(', ')}). ` +
             `For your protection, we've ${result.decision.toLowerCase()}ed the activity. ` +
             `If this wasn't you, contact us immediately.`;
    }

    if (result.severity === 'MEDIUM') {
      return `We noticed some unusual patterns in your recent activity. ` +
             `Please verify all recent transactions. Contact us if anything looks suspicious.`;
    }

    return '';
  }
}