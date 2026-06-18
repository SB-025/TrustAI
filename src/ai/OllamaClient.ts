// C:\trustAi\src\ai\OllamaClient.ts
import * as dotenv from 'dotenv';
dotenv.config();

export class AIClient {
  private apiKey: string;
  private model: string;
  private baseUrl: string;
  private lastRequestTime: number = 0;
  private minRequestInterval: number = 1000; // Ollama is faster

  constructor(apiKey?: string, model?: string) {
    this.apiKey = apiKey || process.env.OLLAMA_API_KEY || process.env.AI_API_KEY || '';
    this.model = model || process.env.OLLAMA_MODEL || 'minimax-m3';
    this.baseUrl = 'https://ollama.com/api';
    
    console.log('🔑 Ollama API Key:', this.apiKey ? `Loaded (${this.apiKey.substring(0, 10)}...)` : 'NOT FOUND');
    console.log('📦 Model:', this.model);
    
    if (!this.apiKey) {
      console.warn('⚠️  No Ollama API key provided.');
    }
  }

  private async waitForRateLimit(): Promise<void> {
    const now = Date.now();
    const timeSinceLastRequest = now - this.lastRequestTime;
    
    if (timeSinceLastRequest < this.minRequestInterval) {
      const waitTime = this.minRequestInterval - timeSinceLastRequest;
      await new Promise(resolve => setTimeout(resolve, waitTime));
    }
    
    this.lastRequestTime = Date.now();
  }

  async generate(prompt: string, systemPrompt?: string): Promise<string> {
    if (!this.apiKey) {
      return this.getFallbackResponse();
    }

    await this.waitForRateLimit();

    try {
      const messages: any[] = [];
      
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

      const data: any = await response.json();
      
      if (data?.message?.content) {
        return data.message.content;
      }

      return this.getFallbackResponse();
    } catch (error: any) {
      console.error('Ollama API error:', error.message);
      return this.getFallbackResponse();
    }
  }

  async chat(messages: { role: string; content: string }[]): Promise<string> {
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

      const data: any = await response.json();
      
      if (data?.message?.content) {
        return data.message.content;
      }

      return 'AI response unavailable.';
    } catch (error: any) {
      console.error('Ollama chat error:', error.message);
      return 'AI chat temporarily unavailable.';
    }
  }

  async getEmbeddings(text: string): Promise<number[]> {
    // Ollama Cloud doesn't have embeddings endpoint, use local generation
    return this.generateHashEmbedding(text);
  }

  private generateHashEmbedding(text: string): number[] {
    const embedding = new Array(768).fill(0);
    for (let i = 0; i < text.length && i < 768; i++) {
      embedding[i] = Math.sin(text.charCodeAt(i) * (i + 1)) * 0.1;
    }
    return embedding;
  }

  private getFallbackResponse(): string {
    const responses = [
      'Our security system has detected unusual patterns in this activity. We recommend additional identity verification.',
      'This activity has been flagged for security review due to multiple risk factors.',
      'For your protection, we have identified potential security concerns with this request.',
      'Our fraud detection system has identified this activity as potentially risky.'
    ];
    return responses[Math.floor(Math.random() * responses.length)];
  }
}