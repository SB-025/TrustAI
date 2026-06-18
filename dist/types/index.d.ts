export interface Identity {
    userId: string;
    accountAgeDays?: number;
    accountType?: string;
    kycVerified?: boolean;
}
export interface Device {
    deviceId: string;
    fingerprint?: string;
    os?: string;
    browser?: string;
    deviceType?: string;
    isNewDevice?: boolean;
    lastSeen?: Date;
}
export interface Location {
    city?: string;
    state?: string;
    country?: string;
    latitude?: number;
    longitude?: number;
    ipAddress?: string;
}
export interface Authentication {
    method?: 'PASSWORD' | 'OTP' | 'BIOMETRIC' | 'SOCIAL' | 'PIN';
    otpPassed?: boolean;
    failedLogins?: number;
    passwordReset?: boolean;
    accountRecovery?: boolean;
    emailChanged?: boolean;
    phoneChanged?: boolean;
    mfaEnabled?: boolean;
    lastPasswordChange?: Date;
}
export interface Behavior {
    eventType: 'LOGIN' | 'TRANSACTION' | 'PROFILE_UPDATE' | 'PASSWORD_RESET' | 'LOGOUT';
    loginHour?: number;
    sessionDuration?: number;
    pagesVisited?: string[];
    typingSpeed?: number;
    mouseMovements?: number;
    clickPattern?: string;
}
export interface Transaction {
    amount?: number;
    currency?: string;
    type?: 'TRANSFER' | 'PAYMENT' | 'WITHDRAWAL' | 'DEPOSIT';
    beneficiaryId?: string;
    beneficiaryNew?: boolean;
    frequency?: number;
}
export interface Metadata {
    ipAddress?: string;
    channel?: 'MOBILE_APP' | 'WEB' | 'ATM' | 'BRANCH' | 'API';
    tags?: string[];
    userAgent?: string;
    timestamp?: Date;
    sessionId?: string;
}
export interface TrustContext {
    identity: Identity;
    device: Device;
    location: Location;
    authentication: Authentication;
    behavior: Behavior;
    transaction?: Transaction;
    metadata?: Metadata;
}
export interface RiskResult {
    riskScore: number;
    trustScore: number;
    severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    decision: 'ALLOW' | 'CHALLENGE' | 'BLOCK' | 'REVIEW';
    reasons: string[];
    explanation: string;
    recommendations: string[];
    timestamp: Date;
    incidentId?: string;
}
export interface DeviceMemory {
    deviceId: string;
    fingerprint: string;
    trustLevel: number;
    firstSeen: Date;
    lastSeen: Date;
    frequency: number;
    incidents: string[];
}
export interface LocationMemory {
    city: string;
    country: string;
    latitude: number;
    longitude: number;
    frequency: number;
    trustLevel: number;
    firstSeen: Date;
}
export interface BehaviorMemory {
    averageLoginHour: number;
    commonLoginHours: number[];
    averageSessionDuration: number;
    commonEventTypes: string[];
    typingPatterns: number[];
}
export interface TransactionMemory {
    averageAmount: number;
    maxAmount: number;
    commonCurrencies: string[];
    frequentBeneficiaries: string[];
    transactionFrequency: number;
}
export interface UserMemory {
    userId: string;
    identity: Identity;
    devices: DeviceMemory[];
    locations: LocationMemory[];
    behavior: BehaviorMemory;
    transactions: TransactionMemory;
    trustHistory: number[];
    incidents: Incident[];
    lastUpdated: Date;
}
export interface Incident {
    id: string;
    type: string;
    severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    timestamp: Date;
    description: string;
    context: Partial<TrustContext>;
    resolved: boolean;
}
export interface VectorDocument {
    id: string;
    embedding: number[];
    metadata: Record<string, any>;
    content: string;
    timestamp: Date;
}
export interface SecurityCopilotQuery {
    userId?: string;
    incidentId?: string;
    query: string;
    context?: Record<string, any>;
}
export interface SecurityCopilotResponse {
    answer: string;
    confidence: number;
    relatedIncidents: Incident[];
    recommendations: string[];
    riskScore?: number;
}
export interface DeviceKeyword {
    status: 'KNOWN_DEVICE' | 'NEW_DEVICE' | 'SUSPICIOUS_DEVICE';
    current: string;
    known: string[];
    riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    detail: string;
}
export interface LocationKeyword {
    status: 'KNOWN_LOCATION' | 'UNUSUAL_LOCATION' | 'NEW_COUNTRY';
    current: {
        city: string;
        country: string;
    };
    known: {
        city: string;
        country: string;
    }[];
    distance?: string;
    riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    detail: string;
}
export interface AuthenticationKeyword {
    status: 'PASSED' | 'FAILED_ATTEMPTS' | 'PASSWORD_RESET' | 'ACCOUNT_RECOVERY';
    failedLogins: number;
    passwordReset: boolean;
    accountRecovery: boolean;
    riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    detail: string;
}
export interface BehaviorKeyword {
    status: 'NORMAL' | 'ABNORMAL' | 'SUSPICIOUS';
    currentHour: number;
    usualHours: number[];
    sessionDuration: string;
    riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    detail: string;
}
export interface TransactionKeyword {
    status: 'NORMAL' | 'HIGH_VALUE' | 'HIGH_VALUE_SUSPICIOUS';
    amount: string;
    currency: string;
    averageAmount: string;
    deviation: string;
    riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    detail: string;
}
export interface DetailedKeywords {
    device: DeviceKeyword;
    location: LocationKeyword;
    authentication: AuthenticationKeyword;
    behavior: BehaviorKeyword;
    transaction?: TransactionKeyword;
}
export interface AISummary {
    shortSummary: string;
    detailedExplanation: string;
    riskFactors: string[];
    recommendedActions: string[];
}
export interface EnhancedRiskResult extends RiskResult {
    detailedKeywords: DetailedKeywords;
    aiSummary?: AISummary;
    metadata: {
        processingTime: string;
        modelVersion: string;
        timestamp: string;
        incidentId?: string;
    };
}
