import { Behavior, BehaviorMemory } from '../types';
export declare class BehaviorEngine {
    private behaviorMemory;
    constructor();
    analyzeBehavior(behavior: Behavior, userId: string): {
        score: number;
        isNormalBehavior: boolean;
        anomalies: string[];
    };
    updateBehaviorMemory(userId: string, behavior: Behavior): void;
    getBehaviorProfile(userId: string): BehaviorMemory | undefined;
}
