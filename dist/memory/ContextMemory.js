"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ContextMemory = void 0;
// C:\trustAi\src\memory\ContextMemory.ts
const VectorStore_1 = require("./VectorStore");
const uuid_1 = require("uuid");
class ContextMemory {
    constructor() {
        this.vectorStore = new VectorStore_1.VectorStore(768);
        this.userContexts = new Map();
    }
    async storeContext(userId, context, embedding) {
        const docId = (0, uuid_1.v4)();
        const doc = {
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
        this.userContexts.get(userId).push({
            id: docId,
            context,
            timestamp: new Date()
        });
        return docId;
    }
    async searchSimilarContexts(queryEmbedding, topK = 5) {
        return this.vectorStore.search(queryEmbedding, topK);
    }
    getUserContexts(userId, limit = 50) {
        const contexts = this.userContexts.get(userId) || [];
        return contexts.slice(-limit);
    }
    generateEmbedding(text) {
        // Simple hash-based embedding for demo
        // In production, use a proper embedding model
        const embedding = new Array(768).fill(0);
        const hash = this.simpleHash(text);
        for (let i = 0; i < 768; i++) {
            embedding[i] = Math.sin(hash * (i + 1)) * 0.1;
        }
        return embedding;
    }
    simpleHash(str) {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            const char = str.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash;
        }
        return Math.abs(hash);
    }
}
exports.ContextMemory = ContextMemory;
//# sourceMappingURL=ContextMemory.js.map