"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExplanationEngine = void 0;
class ExplanationEngine {
    constructor(aiClient) {
        this.aiClient = aiClient;
    }
    async generateExplanation(result, context) {
        const prompt = this.buildExplanationPrompt(result, context);
        try {
            const explanation = await this.aiClient.generate(prompt, 'You are a banking security expert explaining risk decisions to customers and support staff. Be clear, professional, and empathetic.');
            return explanation;
        }
        catch (error) {
            return this.generateFallbackExplanation(result);
        }
    }
    buildExplanationPrompt(result, context) {
        return `Explain why this banking transaction/activity was ${result.decision}ed.

Risk Analysis:
- Risk Score: ${result.riskScore}/100
- Trust Score: ${result.trustScore}/100
- Severity: ${result.severity}
- Decision: ${result.decision}

User Details:
- Account Type: ${context.identity.accountType || 'Standard'}
- Account Age: ${context.identity.accountAgeDays || 'Unknown'} days
- KYC Verified: ${context.identity.kycVerified ? 'Yes' : 'No'}

Activity Context:
- Device: ${context.device.deviceId} (${context.device.os || 'Unknown OS'})
- Location: ${context.location.city || 'Unknown'}, ${context.location.country || 'Unknown'}
- Auth Method: ${context.authentication.method || 'Standard'}
- Failed Logins: ${context.authentication.failedLogins || 0}

Risk Factors Detected:
${result.reasons.map(r => `- ${r}`).join('\n')}

Please provide:
1. Simple explanation of why this was flagged
2. What specific factors triggered the alert
3. Whether this action was blocked/challenged/allowed and why
4. What the user should do next
5. How to prevent similar issues

Keep it clear, professional, and under 200 words.`;
    }
    generateFallbackExplanation(result) {
        const riskLevel = result.riskScore > 75 ? 'high' :
            result.riskScore > 50 ? 'moderate' : 'low';
        return `This activity was flagged as ${riskLevel} risk (score: ${result.riskScore}/100). ` +
            `The main factors were: ${result.reasons.join(', ').toLowerCase()}. ` +
            `For your security, we've ${result.decision.toLowerCase()}ed this activity. ` +
            `If you believe this is a mistake, please contact our 24/7 support team.`;
    }
}
exports.ExplanationEngine = ExplanationEngine;
//# sourceMappingURL=ExplanationEngine.js.map