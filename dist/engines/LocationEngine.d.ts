import { Location, LocationMemory } from '../types';
export declare class LocationEngine {
    private locationMemory;
    constructor();
    analyzeLocation(location: Location, userId: string): {
        score: number;
        isKnownLocation: boolean;
        distanceFromHome?: number;
        details: string[];
    };
    updateLocationMemory(userId: string, location: Location): void;
    getLocationHistory(userId: string): LocationMemory[];
    private calculateDistance;
    private toRad;
}
