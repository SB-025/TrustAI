import { VectorDocument } from '../types';
export declare class VectorStore {
    private documents;
    private dimension;
    private indexMap;
    constructor(dimension?: number);
    addDocument(doc: VectorDocument): void;
    search(queryEmbedding: number[], topK?: number): VectorDocument[];
    private cosineSimilarity;
    getDocument(id: string): VectorDocument | undefined;
    deleteDocument(id: string): boolean;
    size(): number;
    clear(): void;
}
