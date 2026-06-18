export declare class BankSchemas {
    static readonly FRAUD_PATTERNS: {
        ACCOUNT_TAKEOVER: string[];
        MONEY_LAUNDERING: string[];
        IDENTITY_THEFT: string[];
        SYNTHETIC_FRAUD: string[];
    };
    static readonly RISK_WEIGHTS: {
        DEVICE_NEW: number;
        DEVICE_SUSPICIOUS: number;
        LOCATION_NEW_COUNTRY: number;
        LOCATION_FAR: number;
        AUTH_FAILED_LOGINS: number;
        AUTH_PASSWORD_RESET: number;
        AUTH_ACCOUNT_RECOVERY: number;
        BEHAVIOR_UNUSUAL_TIME: number;
        BEHAVIOR_UNUSUAL_DURATION: number;
        TRANSACTION_HIGH_VALUE: number;
        TRANSACTION_NEW_BENEFICIARY: number;
    };
    static readonly THRESHOLDS: {
        HIGH_RISK: number;
        MEDIUM_RISK: number;
        LOW_RISK: number;
        MAX_FAILED_LOGINS: number;
        MAX_TRANSACTION_RATIO: number;
        SUSPICIOUS_HOUR_START: number;
        SUSPICIOUS_HOUR_END: number;
    };
}
