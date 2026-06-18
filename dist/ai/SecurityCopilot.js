"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SecurityCopilot = void 0;
class SecurityCopilot {
    constructor(aiClient, memoryManager) {
        this.aiClient = aiClient;
        this.memoryManager = memoryManager;
        this.conversationHistory = new Map();
    }
    async query(query) {
        // Get relevant context from memory
        const context = await this.gatherContext(query);
        // Build prompt
        const prompt = this.buildCopilotPrompt(query, context);
        try {
            const response = await this.aiClient.generate(prompt, 'You are a bank security operations copilot. Help security analysts investigate and respond to security incidents. Provide clear, actionable insights.');
            // Parse recommendations from response
            const recommendations = this.extractRecommendations(response);
            // Store in conversation history
            this.storeConversation(query.userId || 'anonymous', query.query, response);
            return {
                answer: response,
                confidence: 0.85,
                relatedIncidents: context.relatedIncidents || [],
                recommendations
            };
        }
        catch (error) {
            console.error('Security Copilot error:', error.message);
            return {
                answer: 'Failed to process security query. Please check your Gemini API key configuration.',
                confidence: 0,
                relatedIncidents: [],
                recommendations: [
                    'Verify Gemini API key is configured correctly',
                    'Check network connectivity',
                    'Contact system administrator if issue persists'
                ]
            };
        }
    }
    /**
     * Chat-based interaction with conversation history
     */
    async chat(userId, message) {
        if (!this.conversationHistory.has(userId)) {
            this.conversationHistory.set(userId, []);
        }
        const history = this.conversationHistory.get(userId);
        // Add user message
        history.push({ role: 'user', content: message });
        try {
            // Get user context for better responses
            const profile = this.memoryManager.getUserProfile(userId);
            let systemContext = '';
            if (profile) {
                systemContext = `Current user context: Account type: ${profile.identity.accountType}, ` +
                    `Trust score trend: ${profile.trustHistory?.slice(-3).join(', ')}, ` +
                    `Recent incidents: ${profile.incidents.length}`;
            }
            const response = await this.aiClient.generate(message, `You are a bank security operations AI assistant. ${systemContext}. ` +
                'Previous conversation:\n' +
                history.slice(-5).map(m => `${m.role}: ${m.content}`).join('\n'));
            // Add assistant response
            history.push({ role: 'assistant', content: response });
            // Keep history manageable
            if (history.length > 20) {
                history.splice(0, history.length - 20);
            }
            return response;
        }
        catch (error) {
            console.error('Security Copilot chat error:', error.message);
            return 'I apologize, but I\'m having trouble processing your request. Please try again or contact your system administrator.';
        }
    }
    /**
     * Analyze a specific incident
     */
    async analyzeIncident(incidentId, userId) {
        const userProfile = this.memoryManager.getUserProfile(userId);
        const incidents = userProfile?.incidents || [];
        const incident = incidents.find(i => i.id === incidentId);
        if (!incident) {
            return {
                analysis: 'Incident not found in the system.',
                severity: 'UNKNOWN',
                recommendations: ['Verify incident ID', 'Check audit logs']
            };
        }
        const prompt = `Analyze this security incident:

Incident Details:
- ID: ${incident.id}
- Type: ${incident.type}
- Severity: ${incident.severity}
- Timestamp: ${incident.timestamp}
- Description: ${incident.description}

User Context:
- Account Type: ${userProfile?.identity.accountType}
- KYC Status: ${userProfile?.identity.kycVerified}
- Total Incidents: ${incidents.length}

Provide:
1. Risk assessment of this incident
2. Potential impact analysis
3. Recommended response actions
4. Prevention measures`;
        try {
            const analysis = await this.aiClient.generate(prompt, 'You are a senior security analyst. Provide detailed incident analysis.');
            return {
                analysis,
                severity: incident.severity,
                recommendations: this.extractRecommendations(analysis)
            };
        }
        catch (error) {
            return {
                analysis: 'Failed to analyze incident. Please try again.',
                severity: incident.severity,
                recommendations: ['Manual review required', 'Check system logs']
            };
        }
    }
    /**
     * Generate security report
     */
    async generateSecurityReport(userId) {
        const profile = this.memoryManager.getUserProfile(userId);
        if (!profile) {
            return 'No user profile found for security report.';
        }
        const prompt = `Generate a security report for this user:

User Profile:
- User ID: ${userId}
- Account Type: ${profile.identity.accountType}
- Account Age: ${profile.identity.accountAgeDays || 'Unknown'} days
- KYC Verified: ${profile.identity.kycVerified}
- Known Devices: ${profile.devices.length}
- Known Locations: ${profile.locations.length}
- Total Incidents: ${profile.incidents.length}
- Trust Score Trend: ${profile.trustHistory?.slice(-10).join(', ')}

Recent Incidents:
${profile.incidents.slice(-5).map(i => `- ${i.type} (${i.severity}): ${i.description}`).join('\n')}

Generate a comprehensive security report with:
1. Overall risk assessment
2. Pattern analysis
3. Recommendations
4. Required actions`;
        try {
            return await this.aiClient.generate(prompt, 'You are a bank security auditor. Generate professional security reports.');
        }
        catch (error) {
            return 'Failed to generate security report. Please try again.';
        }
    }
    async gatherContext(query) {
        const context = {};
        if (query.userId) {
            const profile = this.memoryManager.getUserProfile(query.userId);
            if (profile) {
                context.userProfile = profile;
                context.trustHistory = profile.trustHistory;
                context.recentIncidents = profile.incidents.slice(-5);
            }
        }
        // Search for similar incidents
        const similarIncidents = this.memoryManager.getSimilarIncidents(query.query, 5);
        context.relatedIncidents = similarIncidents;
        return context;
    }
    buildCopilotPrompt(query, context) {
        let prompt = `Security Analysis Request: ${query.query}\n\n`;
        if (context.userProfile) {
            prompt += `User Profile:\n`;
            prompt += `- User ID: ${context.userProfile.userId}\n`;
            prompt += `- Account Type: ${context.userProfile.identity.accountType}\n`;
            prompt += `- KYC: ${context.userProfile.identity.kycVerified}\n`;
            prompt += `- Recent Trust Scores: ${context.trustHistory?.slice(-5).join(', ')}\n`;
            if (context.recentIncidents?.length > 0) {
                prompt += `\nRecent Incidents:\n`;
                context.recentIncidents.forEach((incident) => {
                    prompt += `- ${incident.type} (${incident.severity}): ${incident.description}\n`;
                });
            }
        }
        if (context.relatedIncidents?.length > 0) {
            prompt += `\nSimilar Historical Incidents:\n`;
            context.relatedIncidents.forEach((incident) => {
                prompt += `- [${incident.metadata?.severity || 'UNKNOWN'}] ${incident.content}\n`;
            });
        }
        prompt += `\nProvide a comprehensive analysis and actionable recommendations.`;
        return prompt;
    }
    extractRecommendations(response) {
        const recommendations = [];
        const lines = response.split('\n');
        for (const line of lines) {
            if (line.toLowerCase().includes('recommend') ||
                line.toLowerCase().includes('should') ||
                line.toLowerCase().includes('action:') ||
                line.match(/^\d+\./) || // Numbered list
                line.startsWith('-') ||
                line.startsWith('*')) {
                const cleaned = line.replace(/^[\d.\-*\s]+/, '').trim();
                if (cleaned.length > 10) {
                    recommendations.push(cleaned);
                }
            }
        }
        return recommendations.length > 0 ? recommendations.slice(0, 5) : [
            'Review the incident details thoroughly',
            'Check for related security events across systems',
            'Update risk policies if needed',
            'Monitor account for additional suspicious activity'
        ];
    }
    storeConversation(userId, query, response) {
        if (!this.conversationHistory.has(userId)) {
            this.conversationHistory.set(userId, []);
        }
        const history = this.conversationHistory.get(userId);
        history.push({ role: 'user', content: query }, { role: 'assistant', content: response });
        // Keep only last 20 messages
        if (history.length > 20) {
            history.splice(0, history.length - 20);
        }
    }
    /**
     * Clear conversation history for a user
     */
    clearHistory(userId) {
        this.conversationHistory.delete(userId);
    }
    /**
     * Get conversation history for a user
     */
    getHistory(userId) {
        return this.conversationHistory.get(userId) || [];
    }
}
exports.SecurityCopilot = SecurityCopilot;
//# sourceMappingURL=SecurityCopilot.js.map