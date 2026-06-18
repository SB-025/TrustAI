import { VectorDocument, TrustContext } from '../types';
export declare class ContextMemory {
    private vectorStore;
    private userContexts;
    constructor();
    storeContext(userId: string, context: TrustContext, embedding: number[]): Promise<string>;
    searchSimilarContexts(queryEmbedding: number[], topK?: number): Promise<VectorDocument[]>;
    getUserContexts(userId: string, limit?: number): any[];
    generateEmbedding(text: string): number[];
    private simpleHash;
}
