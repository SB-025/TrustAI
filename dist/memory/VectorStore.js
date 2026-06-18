"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.VectorStore = void 0;
class VectorStore {
    constructor(dimension = 768) {
        this.documents = [];
        this.dimension = dimension;
        this.indexMap = new Map();
    }
    addDocument(doc) {
        this.documents.push(doc);
        this.indexMap.set(doc.id, this.documents.length - 1);
    }
    search(queryEmbedding, topK = 5) {
        const similarities = [];
        for (let i = 0; i < this.documents.length; i++) {
            const similarity = this.cosineSimilarity(queryEmbedding, this.documents[i].embedding);
            similarities.push({ index: i, similarity });
        }
        similarities.sort((a, b) => b.similarity - a.similarity);
        return similarities.slice(0, topK).map(s => this.documents[s.index]);
    }
    cosineSimilarity(vecA, vecB) {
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
        if (normA === 0 || normB === 0)
            return 0;
        return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
    }
    getDocument(id) {
        const index = this.indexMap.get(id);
        return index !== undefined ? this.documents[index] : undefined;
    }
    deleteDocument(id) {
        const index = this.indexMap.get(id);
        if (index === undefined)
            return false;
        this.documents.splice(index, 1);
        this.indexMap.delete(id);
        // Rebuild index map
        this.indexMap.clear();
        this.documents.forEach((doc, i) => {
            this.indexMap.set(doc.id, i);
        });
        return true;
    }
    size() {
        return this.documents.length;
    }
    clear() {
        this.documents = [];
        this.indexMap.clear();
    }
}
exports.VectorStore = VectorStore;
//# sourceMappingURL=VectorStore.js.map