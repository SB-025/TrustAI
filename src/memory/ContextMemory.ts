// C:\trustAi\src\memory\ContextMemory.ts
import { VectorStore } from './VectorStore';
import { VectorDocument, TrustContext, UserMemory } from '../types';
import { v4 as uuidv4 } from 'uuid';

export class ContextMemory {
  private vectorStore: VectorStore;
  private userContexts: Map<string, any[]>;

  constructor() {
    this.vectorStore = new VectorStore(768);
    this.userContexts = new Map();
  }

  async storeContext(
    userId: string,
    context: TrustContext,
    embedding: number[]
  ): Promise<string> {
    const docId = uuidv4();
    const doc: VectorDocument = {
      id: docId,
      embedding,
      metadata: {
        userId,
        eventType: context.behavior.eventType,
        timestamp: new Date().toISOString(),
        deviceId: context.device.deviceId,
        location: `${context.location.city}, ${context.location.country}`
      },
      content: JSON.stringify(context),
      timestamp: new Date()
    };

    this.vectorStore.addDocument(doc);

    // Store in user-specific context
    if (!this.userContexts.has(userId)) {
      this.userContexts.set(userId, []);
    }
    this.userContexts.get(userId)!.push({
      id: docId,
      context,
      timestamp: new Date()
    });

    return docId;
  }

  async searchSimilarContexts(
    queryEmbedding: number[],
    topK: number = 5
  ): Promise<VectorDocument[]> {
    return this.vectorStore.search(queryEmbedding, topK);
  }

  getUserContexts(userId: string, limit: number = 50): any[] {
    const contexts = this.userContexts.get(userId) || [];
    return contexts.slice(-limit);
  }

  generateEmbedding(text: string): number[] {
    // Simple hash-based embedding for demo
    // In production, use a proper embedding model
    const embedding = new Array(768).fill(0);
    const hash = this.simpleHash(text);
    
    for (let i = 0; i < 768; i++) {
      embedding[i] = Math.sin(hash * (i + 1)) * 0.1;
    }
    
    return embedding;
  }

  private simpleHash(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return Math.abs(hash);
  }
}