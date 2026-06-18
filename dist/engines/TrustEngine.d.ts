import { TrustContext } from '../types';
import { DeviceTrustEngine } from './DeviceTrust';
import { LocationEngine } from './LocationEngine';
import { BehaviorEngine } from './BehaviorEngine';
export declare class TrustEngine {
    private deviceTrust;
    private locationEngine;
    private behaviorEngine;
    constructor(deviceTrust: DeviceTrustEngine, locationEngine: LocationEngine, behaviorEngine: BehaviorEngine);
    calculateTrustScore(context: TrustContext): {
        trustScore: number;
        components: Record<string, number>;
        details: string[];
    };
}
