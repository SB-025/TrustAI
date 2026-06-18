export declare class AIClient {
    private apiKey;
    private model;
    private baseUrl;
    private lastRequestTime;
    private minRequestInterval;
    constructor(apiKey?: string, model?: string);
    private waitForRateLimit;
    generate(prompt: string, systemPrompt?: string): Promise<string>;
    chat(messages: {
        role: string;
        content: string;
    }[]): Promise<string>;
    getEmbeddings(text: string): Promise<number[]>;
    private generateHashEmbedding;
    private getFallbackResponse;
}
