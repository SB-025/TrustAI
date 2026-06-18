"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BankSchemas = void 0;
// C:\trustAi\src\schema\BankSchemas.ts
class BankSchemas {
}
exports.BankSchemas = BankSchemas;
BankSchemas.FRAUD_PATTERNS = {
    ACCOUNT_TAKEOVER: [
        'NEW_DEVICE',
        'FAILED_LOGINS',
        'PASSWORD_RESET',
        'UNUSUAL_LOCATION'
    ],
    MONEY_LAUNDERING: [
        'HIGH_VALUE_TRANSACTION',
        'MULTIPLE_TRANSACTIONS',
        'NEW_BENEFICIARY',
        'OFFSHORE_LOCATION'
    ],
    IDENTITY_THEFT: [
        'NEW_DEVICE',
        'ACCOUNT_RECOVERY',
        'EMAIL_CHANGED',
        'PHONE_CHANGED',
        'UNUSUAL_LOCATION'
    ],
    SYNTHETIC_FRAUD: [
        'NEW_ACCOUNT',
        'FAKE_IDENTITY',
        'RAPID_TRANSACTIONS',
        'INCONSISTENT_BEHAVIOR'
    ]
};
BankSchemas.RISK_WEIGHTS = {
    DEVICE_NEW: 40,
    DEVICE_SUSPICIOUS: 30,
    LOCATION_NEW_COUNTRY: 35,
    LOCATION_FAR: 25,
    AUTH_FAILED_LOGINS: 25,
    AUTH_PASSWORD_RESET: 30,
    AUTH_ACCOUNT_RECOVERY: 35,
    BEHAVIOR_UNUSUAL_TIME: 20,
    BEHAVIOR_UNUSUAL_DURATION: 15,
    TRANSACTION_HIGH_VALUE: 30,
    TRANSACTION_NEW_BENEFICIARY: 25
};
BankSchemas.THRESHOLDS = {
    HIGH_RISK: 75,
    MEDIUM_RISK: 50,
    LOW_RISK: 25,
    MAX_FAILED_LOGINS: 5,
    MAX_TRANSACTION_RATIO: 3,
    SUSPICIOUS_HOUR_START: 0,
    SUSPICIOUS_HOUR_END: 5
};
//# sourceMappingURL=BankSchemas.js.map