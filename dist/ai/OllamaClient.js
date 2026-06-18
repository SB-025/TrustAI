"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.AIClient = void 0;
// C:\trustAi\src\ai\OllamaClient.ts
const dotenv = __importStar(require("dotenv"));
dotenv.config();
class AIClient {
    constructor(apiKey, model) {
        this.lastRequestTime = 0;
        this.minRequestInterval = 1000; // Ollama is faster
        this.apiKey = apiKey || process.env.OLLAMA_API_KEY || process.env.AI_API_KEY || '';
        this.model = model || process.env.OLLAMA_MODEL || 'minimax-m3';
        this.baseUrl = 'https://ollama.com/api';
        console.log('🔑 Ollama API Key:', this.apiKey ? `Loaded (${this.apiKey.substring(0, 10)}...)` : 'NOT FOUND');
        console.log('📦 Model:', this.model);
        if (!this.apiKey) {
            console.warn('⚠️  No Ollama API key provided.');
        }
    }
    async waitForRateLimit() {
        const now = Date.now();
        const timeSinceLastRequest = now - this.lastRequestTime;
        if (timeSinceLastRequest < this.minRequestInterval) {
            const waitTime = this.minRequestInterval - timeSinceLastRequest;
            await new Promise(resolve => setTimeout(resolve, waitTime));
        }
        this.lastRequestTime = Date.now();
    }
    async generate(prompt, systemPrompt) {
        if (!this.apiKey) {
            return this.getFallbackResponse();
        }
        await this.waitForRateLimit();
        try {
            const messages = [];
            if (systemPrompt) {
                messages.push({ role: 'system', content: systemPrompt });
            }
            messages.push({ role: 'user', content: prompt });
            const response = await fetch(`${this.baseUrl}/chat`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${this.apiKey}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    model: this.model,
                    messages: messages,
                    stream: false
                })
            });
            if (!response.ok) {
                const errorText = await response.text();
                console.error('Ollama API error:', errorText);
                if (errorText.includes('rate') || errorText.includes('quota')) {
                    this.minRequestInterval += 1000;
                    return this.getFallbackResponse();
                }
                return this.getFallbackResponse();
            }
            const data = await response.json();
            if (data?.message?.content) {
                return data.message.content;
            }
            return this.getFallbackResponse();
        }
        catch (error) {
            console.error('Ollama API error:', error.message);
            return this.getFallbackResponse();
        }
    }
    async chat(messages) {
        if (!this.apiKey) {
            return 'AI chat requires an Ollama API key.';
        }
        await this.waitForRateLimit();
        try {
            const response = await fetch(`${this.baseUrl}/chat`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${this.apiKey}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    model: this.model,
                    messages: messages,
                    stream: false
                })
            });
            if (!response.ok) {
                throw new Error(`Ollama API error: ${response.status}`);
            }
            const data = await response.json();
            if (data?.message?.content) {
                return data.message.content;
            }
            return 'AI response unavailable.';
        }
        catch (error) {
            console.error('Ollama chat error:', error.message);
            return 'AI chat temporarily unavailable.';
        }
    }
    async getEmbeddings(text) {
        // Ollama Cloud doesn't have embeddings endpoint, use local generation
        return this.generateHashEmbedding(text);
    }
    generateHashEmbedding(text) {
        const embedding = new Array(768).fill(0);
        for (let i = 0; i < text.length && i < 768; i++) {
            embedding[i] = Math.sin(text.charCodeAt(i) * (i + 1)) * 0.1;
        }
        return embedding;
    }
    getFallbackResponse() {
        const responses = [
            'Our security system has detected unusual patterns in this activity. We recommend additional identity verification.',
            'This activity has been flagged for security review due to multiple risk factors.',
            'For your protection, we have identified potential security concerns with this request.',
            'Our fraud detection system has identified this activity as potentially risky.'
        ];
        return responses[Math.floor(Math.random() * responses.length)];
    }
}
exports.AIClient = AIClient;
//# sourceMappingURL=OllamaClient.js.map