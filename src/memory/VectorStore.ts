// C:\trustAi\src\memory\VectorStore.ts
import { VectorDocument } from '../types';

export class VectorStore {
  private documents: VectorDocument[];
  private dimension: number;
  private indexMap: Map<string, number>;

  constructor(dimension: number = 768) {
    this.documents = [];
    this.dimension = dimension;
    this.indexMap = new Map();
  }

  addDocument(doc: VectorDocument): void {
    this.documents.push(doc);
    this.indexMap.set(doc.id, this.documents.length - 1);
  }

  search(queryEmbedding: number[], topK: number = 5): VectorDocument[] {
    const similarities: { index: number; similarity: number }[] = [];

    for (let i = 0; i < this.documents.length; i++) {
      const similarity = this.cosineSimilarity(
        queryEmbedding,
        this.documents[i].embedding
      );
      similarities.push({ index: i, similarity });
    }

    similarities.sort((a, b) => b.similarity - a.similarity);

    return similarities.slice(0, topK).map(s => this.documents[s.index]);
  }

  private cosineSimilarity(vecA: number[], vecB: number[]): number {
    if (vecA.length !== vecB.length) {
      throw new Error('Vectors must have same dimensions');
    }

    let dotProduct = 0;
    let normA = 0;
    let normB = 0;

    for (let i = 0; i < vecA.length; i++) {
      dotProduct += vecA[i] * vecB[i];
      normA += vecA[i] * vecA[i];
      normB += vecB[i] * vecB[i];
    }

    if (normA === 0 || normB === 0) return 0;
    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
  }

  getDocument(id: string): VectorDocument | undefined {
    const index = this.indexMap.get(id);
    return index !== undefined ? this.documents[index] : undefined;
  }

  deleteDocument(id: string): boolean {
    const index = this.indexMap.get(id);
    if (index === undefined) return false;

    this.documents.splice(index, 1);
    this.indexMap.delete(id);
    
    // Rebuild index map
    this.indexMap.clear();
    this.documents.forEach((doc, i) => {
      this.indexMap.set(doc.id, i);
    });

    return true;
  }

  size(): number {
    return this.documents.length;
  }

  clear(): void {
    this.documents = [];
    this.indexMap.clear();
  }
}