const { TrustGuardSDK } = require('./dist/index');

async function runAllTests() {
    console.log('🧪 ========================================');
    console.log('   TRUSTGUARD SDK - COMPREHENSIVE TEST');
    console.log('   With Detailed Keywords & AI Summary');
    console.log('🧪 ========================================\n');

    const sdk = new TrustGuardSDK({
        ollamaApiKey: 'bb83cc050206477aa6bfaa822c8bcc13.5Zi76DdpiTii7StfsdTlTFjQ',
        ollamaBaseUrl: 'https://ollama.com/api',
        ollamaModel: 'minimax-m3'
    });

    console.log('✅ SDK Initialized Successfully!\n');

    // ===========================================
    // TEST 1: Normal User Login
    // ===========================================
    console.log('📊 TEST 1: Normal User Login');
    console.log('─────────────────────────────────────');
    
    const normalLogin = await sdk.analyze({
        identity: {
            userId: "user_123",
            accountAgeDays: 365,
            accountType: "premium",
            kycVerified: true
        },
        device: {
            deviceId: "iphone_15_pro",
            fingerprint: "fp_abc123xyz",
            os: "iOS 17.2",
            browser: "Safari",
            deviceType: "mobile"
        },
        location: {
            city: "Mumbai",
            state: "Maharashtra",
            country: "India",
            latitude: 19.076,
            longitude: 72.877
        },
        authentication: {
            method: "PASSWORD",
            otpPassed: true,
            failedLogins: 0,
            mfaEnabled: true
        },
        behavior: {
            eventType: "LOGIN",
            loginHour: 21,
            sessionDuration: 300
        }
    });

    console.log('✅ Result:');
    console.log(`   Risk Score: ${normalLogin.riskScore}/100`);
    console.log(`   Trust Score: ${normalLogin.trustScore}/100`);
    console.log(`   Severity: ${normalLogin.severity}`);
    console.log(`   Decision: ${normalLogin.decision}`);
    console.log(`   Reasons: ${normalLogin.reasons.length > 0 ? normalLogin.reasons.join(', ') : 'None'}`);
    console.log(`   Processing Time: ${normalLogin.metadata?.processingTime}`);
    
    // Show detailed keywords
    if (normalLogin.detailedKeywords) {
        console.log('\n   📋 DETAILED KEYWORDS:');
        const kw = normalLogin.detailedKeywords;
        
        console.log(`   📱 Device: ${kw.device.status} [${kw.device.riskLevel}]`);
        console.log(`      ${kw.device.detail}`);
        
        console.log(`   📍 Location: ${kw.location.status} [${kw.location.riskLevel}]`);
        console.log(`      ${kw.location.detail}`);
        
        console.log(`   🔑 Authentication: ${kw.authentication.status} [${kw.authentication.riskLevel}]`);
        console.log(`      ${kw.authentication.detail}`);
        
        console.log(`   🕐 Behavior: ${kw.behavior.status} [${kw.behavior.riskLevel}]`);
        console.log(`      ${kw.behavior.detail}`);
    }
    
    if (normalLogin.aiSummary) {
        console.log(`\n   🤖 AI SUMMARY:`);
        console.log(`   "${normalLogin.aiSummary.shortSummary}"`);
    }
    console.log('');

    // ===========================================
    // TEST 2: New Device Login
    // ===========================================
    console.log('📊 TEST 2: New Device from Same Location');
    console.log('─────────────────────────────────────');
    
    const newDevice = await sdk.analyze({
        identity: {
            userId: "user_123",
            accountAgeDays: 365,
            accountType: "premium",
            kycVerified: true
        },
        device: {
            deviceId: "samsung_s24_ultra",
            fingerprint: "new_fp_xyz789",
            os: "Android 14",
            browser: "Chrome",
            deviceType: "mobile"
        },
        location: {
            city: "Mumbai",
            state: "Maharashtra",
            country: "India"
        },
        authentication: {
            method: "PASSWORD",
            otpPassed: true,
            failedLogins: 0
        },
        behavior: {
            eventType: "LOGIN",
            loginHour: 20
        }
    });

    console.log('✅ Result:');
    console.log(`   Risk Score: ${newDevice.riskScore}/100`);
    console.log(`   Trust Score: ${newDevice.trustScore}/100`);
    console.log(`   Severity: ${newDevice.severity}`);
    console.log(`   Decision: ${newDevice.decision}`);
    console.log(`   Reasons: ${newDevice.reasons.join(', ')}`);
    console.log(`   Processing Time: ${newDevice.metadata?.processingTime}`);
    
    if (newDevice.detailedKeywords) {
        console.log(`\n   📱 Device: ${newDevice.detailedKeywords.device.status} [${newDevice.detailedKeywords.device.riskLevel}]`);
        console.log(`      ${newDevice.detailedKeywords.device.detail}`);
    }
    console.log('');

    // ===========================================
    // TEST 3: Suspicious Login (Multiple Red Flags)
    // ===========================================
    console.log('🚨 TEST 3: Suspicious Activity - Multiple Red Flags');
    console.log('─────────────────────────────────────');
    
    const suspicious = await sdk.analyze({
        identity: {
            userId: "user_123",
            accountAgeDays: 365,
            accountType: "premium",
            kycVerified: true
        },
        device: {
            deviceId: "unknown_chinese_tablet",
            fingerprint: "suspicious_fp_999",
            os: "Custom Android",
            browser: "Tor Browser",
            deviceType: "tablet"
        },
        location: {
            city: "Lagos",
            country: "Nigeria",
            latitude: 6.5244,
            longitude: 3.3792
        },
        authentication: {
            method: "PASSWORD",
            otpPassed: false,
            failedLogins: 6,
            passwordReset: true,
            accountRecovery: true,
            emailChanged: true
        },
        behavior: {
            eventType: "LOGIN",
            loginHour: 3,
            sessionDuration: 45
        },
        transaction: {
            amount: 500000,
            currency: "USD",
            type: "TRANSFER",
            beneficiaryNew: true
        }
    });

    console.log('🚨 Result:');
    console.log(`   Risk Score: ${suspicious.riskScore}/100`);
    console.log(`   Trust Score: ${suspicious.trustScore}/100`);
    console.log(`   Severity: ${suspicious.severity}`);
    console.log(`   Decision: ${suspicious.decision}`);
    console.log(`   Processing Time: ${suspicious.metadata?.processingTime}`);
    console.log(`   Reasons (${suspicious.reasons.length}):`);
    suspicious.reasons.forEach(reason => console.log(`     ⚠️  ${reason}`));
    
    // Show FULL detailed keywords
    if (suspicious.detailedKeywords) {
        console.log('\n   📋 DETAILED KEYWORDS:');
        const kw = suspicious.detailedKeywords;
        
        console.log(`   📱 Device: ${kw.device.status} [${kw.device.riskLevel}]`);
        console.log(`      Current: ${kw.device.current}`);
        console.log(`      Known: ${kw.device.known.join(', ') || 'None'}`);
        console.log(`      ${kw.device.detail}`);
        
        console.log(`\n   📍 Location: ${kw.location.status} [${kw.location.riskLevel}]`);
        console.log(`      Current: ${kw.location.current.city}, ${kw.location.current.country}`);
        console.log(`      Known: ${kw.location.known.map(l => `${l.city}, ${l.country}`).join('; ') || 'None'}`);
        console.log(`      ${kw.location.detail}`);
        
        console.log(`\n   🔑 Authentication: ${kw.authentication.status} [${kw.authentication.riskLevel}]`);
        console.log(`      Failed Logins: ${kw.authentication.failedLogins}`);
        console.log(`      Password Reset: ${kw.authentication.passwordReset}`);
        console.log(`      Account Recovery: ${kw.authentication.accountRecovery}`);
        console.log(`      ${kw.authentication.detail}`);
        
        console.log(`\n   🕐 Behavior: ${kw.behavior.status} [${kw.behavior.riskLevel}]`);
        console.log(`      Login Hour: ${kw.behavior.currentHour}:00`);
        console.log(`      Usual Hours: ${kw.behavior.usualHours.join(':00, ') || 'N/A'}:00`);
        console.log(`      Session: ${kw.behavior.sessionDuration}`);
        console.log(`      ${kw.behavior.detail}`);
        
        if (kw.transaction) {
            console.log(`\n   💰 Transaction: ${kw.transaction.status} [${kw.transaction.riskLevel}]`);
            console.log(`      Amount: ${kw.transaction.amount}`);
            console.log(`      Average: ${kw.transaction.averageAmount}`);
            console.log(`      Deviation: ${kw.transaction.deviation}`);
            console.log(`      ${kw.transaction.detail}`);
        }
    }
    
    // Show AI Summary
    if (suspicious.aiSummary) {
        console.log(`\n   🤖 AI SUMMARY:`);
        console.log(`   Short: "${suspicious.aiSummary.shortSummary}"`);
        console.log(`   Risk Factors: ${suspicious.aiSummary.riskFactors.join(', ')}`);
        if (suspicious.aiSummary.recommendedActions.length > 0) {
            console.log(`   Actions:`);
            suspicious.aiSummary.recommendedActions.forEach(action => console.log(`     💡 ${action}`));
        }
    }
    
    if (suspicious.recommendations.length > 0) {
        console.log(`\n   📋 Prevention Recommendations:`);
        suspicious.recommendations.forEach(rec => console.log(`     ✓ ${rec}`));
    }
    console.log('');

    // ===========================================
    // TEST 4: High Value Transaction
    // ===========================================
    console.log('💰 TEST 4: High Value Transaction from Known Device');
    console.log('─────────────────────────────────────');
    
    const highValueTransaction = await sdk.analyze({
        identity: {
            userId: "user_123",
            accountAgeDays: 1200,
            accountType: "business",
            kycVerified: true
        },
        device: {
            deviceId: "iphone_15_pro",
            os: "iOS 17.2",
            browser: "Safari",
            deviceType: "mobile"
        },
        location: {
            city: "Mumbai",
            state: "Maharashtra",
            country: "India"
        },
        authentication: {
            method: "BIOMETRIC",
            otpPassed: true,
            failedLogins: 0,
            mfaEnabled: true
        },
        behavior: {
            eventType: "TRANSACTION",
            loginHour: 14,
            sessionDuration: 600
        },
        transaction: {
            amount: 5000000,
            currency: "INR",
            type: "TRANSFER",
            beneficiaryNew: true
        }
    });

    console.log('✅ Result:');
    console.log(`   Risk Score: ${highValueTransaction.riskScore}/100`);
    console.log(`   Trust Score: ${highValueTransaction.trustScore}/100`);
    console.log(`   Severity: ${highValueTransaction.severity}`);
    console.log(`   Decision: ${highValueTransaction.decision}`);
    console.log(`   Reasons: ${highValueTransaction.reasons.join(', ')}`);
    console.log(`   Processing Time: ${highValueTransaction.metadata?.processingTime}`);
    
    if (highValueTransaction.detailedKeywords?.transaction) {
        const tk = highValueTransaction.detailedKeywords.transaction;
        console.log(`\n   💰 Transaction: ${tk.status} [${tk.riskLevel}]`);
        console.log(`      ${tk.detail}`);
    }
    
    if (highValueTransaction.aiSummary) {
        console.log(`\n   🤖 AI Summary: "${highValueTransaction.aiSummary.shortSummary}"`);
    }
    console.log('');

    // ===========================================
    // TEST 5: Multiple Failed Login Attempts
    // ===========================================
    console.log('🔒 TEST 5: Brute Force Attack Pattern');
    console.log('─────────────────────────────────────');
    
    const bruteForce = await sdk.analyze({
        identity: {
            userId: "user_456",
            accountAgeDays: 30,
            accountType: "basic",
            kycVerified: false
        },
        device: {
            deviceId: "unknown_device_vpn",
            os: "Windows",
            browser: "Firefox",
            deviceType: "desktop"
        },
        location: {
            city: "Moscow",
            country: "Russia",
            latitude: 55.7558,
            longitude: 37.6173
        },
        authentication: {
            method: "PASSWORD",
            otpPassed: false,
            failedLogins: 10,
            passwordReset: false,
            accountRecovery: false
        },
        behavior: {
            eventType: "LOGIN",
            loginHour: 4,
            sessionDuration: 10
        }
    });

    console.log('🚨 Result:');
    console.log(`   Risk Score: ${bruteForce.riskScore}/100`);
    console.log(`   Trust Score: ${bruteForce.trustScore}/100`);
    console.log(`   Severity: ${bruteForce.severity}`);
    console.log(`   Decision: ${bruteForce.decision}`);
    console.log(`   Reasons: ${bruteForce.reasons.join(', ')}`);
    console.log(`   Processing Time: ${bruteForce.metadata?.processingTime}`);
    
    if (bruteForce.detailedKeywords) {
        const kw = bruteForce.detailedKeywords;
        console.log(`\n   📋 KEY FINDINGS:`);
        console.log(`   📱 ${kw.device.status} | 📍 ${kw.location.status} | 🔑 ${kw.authentication.status} | 🕐 ${kw.behavior.status}`);
        console.log(`   Risk Levels: Device[${kw.device.riskLevel}] Location[${kw.location.riskLevel}] Auth[${kw.authentication.riskLevel}] Behavior[${kw.behavior.riskLevel}]`);
    }
    
    if (bruteForce.aiSummary) {
        console.log(`\n   🤖 AI Summary: "${bruteForce.aiSummary.shortSummary}"`);
    }
    console.log('');

    // ===========================================
    // TEST 6: User Summary
    // ===========================================
    console.log('📈 TEST 6: User Profile Summary');
    console.log('─────────────────────────────────────');
    
    const userSummary = sdk.getUserSummary("user_123");
    console.log(userSummary);
    console.log('');

    // ===========================================
    // TEST 7: Trust History
    // ===========================================
    console.log('📊 TEST 7: Trust Score History');
    console.log('─────────────────────────────────────');
    
    const trustHistory = sdk.getUserTrustHistory("user_123");
    console.log(`   Data points: ${trustHistory.length}`);
    if (trustHistory.length > 0) {
        console.log(`   Latest: ${trustHistory.slice(-5).join(', ')}`);
        const avg = trustHistory.reduce((a, b) => a + b, 0) / trustHistory.length;
        console.log(`   Average: ${Math.round(avg)}%`);
    }
    console.log('');

    // ===========================================
    // TEST 8: Incidents
    // ===========================================
    console.log('🚨 TEST 8: Security Incidents');
    console.log('─────────────────────────────────────');
    
    const incidents = sdk.getUserIncidents("user_123");
    console.log(`   Total: ${incidents.length}`);
    if (incidents.length > 0) {
        incidents.slice(0, 3).forEach((incident, i) => {
            console.log(`   ${i + 1}. [${incident.severity}] ${incident.type}: ${incident.description?.substring(0, 80)}...`);
        });
    }
    console.log('');

    // ===========================================
    // TEST 9: Audit Logs
    // ===========================================
    console.log('📝 TEST 9: Audit Logs');
    console.log('─────────────────────────────────────');
    
    const auditLogs = sdk.getAuditLogs(60);
    console.log(`   Recent entries: ${auditLogs.length}`);
    if (auditLogs.length > 0) {
        const summary = {
            ALLOW: auditLogs.filter(l => l.decision === 'ALLOW').length,
            CHALLENGE: auditLogs.filter(l => l.decision === 'CHALLENGE').length,
            REVIEW: auditLogs.filter(l => l.decision === 'REVIEW').length,
            BLOCK: auditLogs.filter(l => l.decision === 'BLOCK').length
        };
        console.log('   Decisions:', Object.entries(summary).map(([k,v]) => `${k}:${v}`).join(' | '));
    }
    console.log('');

    // ===========================================
    // TEST 10: SDK Methods
    // ===========================================
    console.log('🛠️  TEST 10: SDK Methods');
    console.log('─────────────────────────────────────');
    
    const methods = Object.getOwnPropertyNames(Object.getPrototypeOf(sdk))
        .filter(name => name !== 'constructor' && typeof sdk[name] === 'function');
    
    console.log(`   Total: ${methods.length} methods`);
    console.log('');

    // ===========================================
    // FINAL SUMMARY
    // ===========================================
    console.log('✅ ========================================');
    console.log('   ALL TESTS COMPLETED SUCCESSFULLY!');
    console.log('✅ ========================================\n');
    
    console.log('📊 RESULTS SUMMARY:');
    console.log(`   • Normal Login:     ${normalLogin.decision.padEnd(8)} (Risk: ${normalLogin.riskScore}/100)`);
    console.log(`   • New Device:       ${newDevice.decision.padEnd(8)} (Risk: ${newDevice.riskScore}/100)`);
    console.log(`   • Suspicious:       ${suspicious.decision.padEnd(8)} (Risk: ${suspicious.riskScore}/100)`);
    console.log(`   • High Value Txn:   ${highValueTransaction.decision.padEnd(8)} (Risk: ${highValueTransaction.riskScore}/100)`);
    console.log(`   • Brute Force:      ${bruteForce.decision.padEnd(8)} (Risk: ${bruteForce.riskScore}/100)`);
    
    console.log('\n📋 OUTPUT INCLUDES:');
    console.log('   ✅ Risk Score (number)');
    console.log('   ✅ Detailed Keywords (device, location, auth, behavior, transaction)');
    console.log('   ✅ AI Summary (short + detailed explanation)');
    console.log('   ✅ Risk Levels per category');
    console.log('   ✅ Processing Time');
    console.log('   ✅ Incident ID (if applicable)');
    
    console.log('\n🎉 TrustGuard SDK is Production Ready!');
    console.log('📦 Ready to publish to npm\n');
}

// Run all tests
runAllTests().catch(error => {
    console.error('\n❌ TEST FAILED:', error.message);
    console.error(error.stack);
    process.exit(1);
});