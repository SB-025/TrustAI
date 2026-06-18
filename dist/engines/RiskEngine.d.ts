import { TrustContext, RiskResult } from '../types';
import { PreventionEngine } from './PreventionEngine';
import { DeviceTrustEngine } from './DeviceTrust';
import { LocationEngine } from './LocationEngine';
import { BehaviorEngine } from './BehaviorEngine';
import { UserHistoryEngine } from './UserHistoryEngine';
export declare class RiskEngine {
    private trustEngine;
    private preventionEngine;
    private deviceTrust;
    private locationEngine;
    private behaviorEngine;
    private userHistory;
    constructor(deviceTrust: DeviceTrustEngine, locationEngine: LocationEngine, behaviorEngine: BehaviorEngine, userHistory: UserHistoryEngine);
    analyze(context: TrustContext): Promise<RiskResult>;
    private determineRiskReasons;
    private updateMemories;
    getPreventionEngine(): PreventionEngine;
}
