import { Device, DeviceMemory } from '../types';
export declare class DeviceTrustEngine {
    private deviceMemory;
    constructor();
    analyzeDevice(device: Device, userId: string): {
        score: number;
        isTrusted: boolean;
        isNewDevice: boolean;
        details: string[];
    };
    updateDeviceMemory(userId: string, device: Device, trustScore: number): void;
    getDeviceHistory(userId: string): DeviceMemory[];
    checkDeviceAnomalies(userId: string, currentDevice: Device): string[];
}
