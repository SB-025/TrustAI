"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LocationEngine = void 0;
const RiskCalculator_1 = require("../utils/RiskCalculator");
class LocationEngine {
    constructor() {
        this.locationMemory = new Map();
    }
    analyzeLocation(location, userId) {
        const userLocations = this.locationMemory.get(userId) || [];
        const score = RiskCalculator_1.RiskCalculator.calculateLocationTrust(location, userLocations);
        const details = [];
        let isKnownLocation = false;
        const knownLocation = userLocations.find(l => l.city === location.city && l.country === location.country);
        if (knownLocation) {
            isKnownLocation = true;
            details.push(`Known location: ${location.city}, ${location.country}`);
            if (knownLocation.frequency > 20) {
                details.push('Frequently visited location');
            }
        }
        else {
            details.push(`New location: ${location.city}, ${location.country}`);
            // Check for country mismatch
            const commonCountries = [...new Set(userLocations.map(l => l.country))];
            if (commonCountries.length > 0 && !commonCountries.includes(location.country || '')) {
                details.push(`Access from new country: ${location.country}`);
            }
        }
        // Calculate distance from last known location
        if (userLocations.length > 0 && location.latitude && location.longitude) {
            const lastLocation = userLocations[userLocations.length - 1];
            if (lastLocation.latitude && lastLocation.longitude) {
                const distance = this.calculateDistance(location.latitude, location.longitude, lastLocation.latitude, lastLocation.longitude);
                if (distance > 500) { // More than 500km
                    details.push(`Large geographic jump: ${Math.round(distance)}km from last location`);
                }
            }
        }
        return { score, isKnownLocation, details };
    }
    updateLocationMemory(userId, location) {
        if (!this.locationMemory.has(userId)) {
            this.locationMemory.set(userId, []);
        }
        const locations = this.locationMemory.get(userId);
        const existingLocation = locations.find(l => l.city === location.city && l.country === location.country);
        if (existingLocation) {
            existingLocation.frequency++;
            existingLocation.trustLevel = Math.min(100, existingLocation.trustLevel + 5);
        }
        else {
            locations.push({
                city: location.city || 'Unknown',
                country: location.country || 'Unknown',
                latitude: location.latitude || 0,
                longitude: location.longitude || 0,
                frequency: 1,
                trustLevel: 30,
                firstSeen: new Date()
            });
        }
    }
    getLocationHistory(userId) {
        return this.locationMemory.get(userId) || [];
    }
    calculateDistance(lat1, lon1, lat2, lon2) {
        const R = 6371; // Earth's radius in km
        const dLat = this.toRad(lat2 - lat1);
        const dLon = this.toRad(lon2 - lon1);
        const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(this.toRad(lat1)) * Math.cos(this.toRad(lat2)) *
                Math.sin(dLon / 2) * Math.sin(dLon / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    }
    toRad(degrees) {
        return degrees * (Math.PI / 180);
    }
}
exports.LocationEngine = LocationEngine;
//# sourceMappingURL=LocationEngine.js.map