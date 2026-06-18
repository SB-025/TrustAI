"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DeviceTrustEngine = void 0;
const RiskCalculator_1 = require("../utils/RiskCalculator");
class DeviceTrustEngine {
    constructor() {
        this.deviceMemory = new Map();
    }
    analyzeDevice(device, userId) {
        const userDevices = this.deviceMemory.get(userId) || [];
        const score = RiskCalculator_1.RiskCalculator.calculateDeviceTrust(device, userDevices);
        const details = [];
        let isTrusted = false;
        let isNewDevice = true;
        const knownDevice = userDevices.find(d => d.deviceId === device.deviceId);
        if (knownDevice) {
            isNewDevice = false;
            details.push(`Known device: ${device.deviceId}`);
            if (knownDevice.trustLevel > 80) {
                isTrusted = true;
                details.push('High trust device');
            }
            if (knownDevice.incidents.length > 0) {
                details.push(`Device has ${knownDevice.incidents.length} previous incidents`);
            }
        }
        else {
            details.push(`New device detected: ${device.deviceId}`);
            if (device.fingerprint) {
                const fingerprintMatch = userDevices.find(d => d.fingerprint === device.fingerprint);
                if (fingerprintMatch) {
                    details.push('Device fingerprint matches known device');
                    isNewDevice = false;
                }
            }
        }
        // OS/Browser consistency check
        if (knownDevice) {
            const recentDevices = userDevices.slice(-5);
            const osChange = !recentDevices.some(d => d.deviceId.includes(device.os?.toLowerCase() || ''));
            if (osChange) {
                details.push('Unusual OS change detected');
            }
        }
        return { score, isTrusted, isNewDevice, details };
    }
    updateDeviceMemory(userId, device, trustScore) {
        if (!this.deviceMemory.has(userId)) {
            this.deviceMemory.set(userId, []);
        }
        const devices = this.deviceMemory.get(userId);
        const existingDevice = devices.find(d => d.deviceId === device.deviceId);
        if (existingDevice) {
            existingDevice.lastSeen = new Date();
            existingDevice.frequency++;
            existingDevice.trustLevel = (existingDevice.trustLevel + trustScore) / 2;
        }
        else {
            devices.push({
                deviceId: device.deviceId,
                fingerprint: device.fingerprint || '',
                trustLevel: trustScore,
                firstSeen: new Date(),
                lastSeen: new Date(),
                frequency: 1,
                incidents: []
            });
        }
    }
    getDeviceHistory(userId) {
        return this.deviceMemory.get(userId) || [];
    }
    checkDeviceAnomalies(userId, currentDevice) {
        const anomalies = [];
        const devices = this.getDeviceHistory(userId);
        if (devices.length > 0) {
            const lastDevice = devices[devices.length - 1];
            const timeSinceLastUse = Date.now() - lastDevice.lastSeen.getTime();
            if (timeSinceLastUse > 30 * 24 * 60 * 60 * 1000) { // 30 days
                anomalies.push('Device not seen in over 30 days');
            }
        }
        return anomalies;
    }
}
exports.DeviceTrustEngine = DeviceTrustEngine;
//# sourceMappingURL=DeviceTrust.js.map