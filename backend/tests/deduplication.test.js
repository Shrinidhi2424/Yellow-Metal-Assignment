const dotenv = require('dotenv');
dotenv.config();

const mongoose = require('mongoose');
const connectDB = require('../src/config/db');
const Lead = require('../src/models/Lead');
const { checkDuplicate, DEDUPLICATION_WINDOW_MS } = require('../src/services/deduplicationService');

console.log('\n--- [TEST SUITE 2] DEDUPLICATION TIME-SHIFT & BOUNDARY TESTS ---');

(async () => {
  let passed = 0;
  let failed = 0;

  const assertEqual = (label, actual, expected) => {
    if (actual === expected) {
      passed++;
      console.log(`  ✓ ${label}`);
    } else {
      failed++;
      console.error(`  ✗ FAIL ${label}: expected ${expected}, got ${actual}`);
    }
  };

  try {
    await connectDB();

    const testMobiles = ['9900000001', '9900000002', '9900000003', '9900000004'];
    await Lead.deleteMany({ mobileNumber: { $in: testMobiles } });

    const now = Date.now();

    // 1. Setup: Lead submitted 2 days ago (within 7-day window)
    const lead2DaysAgo = await Lead.create({
      applicationId: 'YM-TEST-2DAYS',
      customerName: 'Two Days Test',
      mobileNumber: '9900000001',
      grossWeightGrams: 50,
      netWeightGrams: 45,
      purityKarat: 22,
      pureGoldWeightGrams: 41.25,
      goldMarketValueINR: 268125,
      goldPricePerGramUsed: 6500,
      maxEligibleLoanINR: 187687,
      selectedPlanId: 'PLAN_BULLET_01',
      selectedPlanName: 'Bullet Repayment Plan',
      status: 'SUBMITTED',
      submittedAt: new Date(now - (2 * 24 * 60 * 60 * 1000)),
    });

    // 2. Setup: Lead submitted 6 days 23 hours ago (almost 7 days, still within window)
    const lead6DaysAgo = await Lead.create({
      applicationId: 'YM-TEST-6DAYS',
      customerName: 'Six Days Test',
      mobileNumber: '9900000002',
      grossWeightGrams: 50,
      netWeightGrams: 45,
      purityKarat: 22,
      pureGoldWeightGrams: 41.25,
      goldMarketValueINR: 268125,
      goldPricePerGramUsed: 6500,
      maxEligibleLoanINR: 187687,
      selectedPlanId: 'PLAN_BULLET_01',
      selectedPlanName: 'Bullet Repayment Plan',
      status: 'SUBMITTED',
      submittedAt: new Date(now - (6.95 * 24 * 60 * 60 * 1000)),
    });

    // 3. Setup: Lead submitted 8 days ago (expired outside 7-day window)
    const lead8DaysAgo = await Lead.create({
      applicationId: 'YM-TEST-8DAYS',
      customerName: 'Eight Days Test',
      mobileNumber: '9900000003',
      grossWeightGrams: 50,
      netWeightGrams: 45,
      purityKarat: 22,
      pureGoldWeightGrams: 41.25,
      goldMarketValueINR: 268125,
      goldPricePerGramUsed: 6500,
      maxEligibleLoanINR: 187687,
      selectedPlanId: 'PLAN_BULLET_01',
      selectedPlanName: 'Bullet Repayment Plan',
      status: 'SUBMITTED',
      submittedAt: new Date(now - (8 * 24 * 60 * 60 * 1000)),
    });

    // Test 1: Mobile 2 days ago should be DUPLICATE
    const res1 = await checkDuplicate('9900000001');
    assertEqual('Lead submitted 2 days ago is flagged as DUPLICATE', res1.isDuplicate, true);
    assertEqual('References previous Application ID YM-TEST-2DAYS', res1.existingLead.applicationId, 'YM-TEST-2DAYS');

    // Test 2: Mobile 6.95 days ago should be DUPLICATE
    const res2 = await checkDuplicate('9900000002');
    assertEqual('Lead submitted 6.95 days ago is flagged as DUPLICATE', res2.isDuplicate, true);

    // Test 3: Mobile 8 days ago should NOT be duplicate (expired window)
    const res3 = await checkDuplicate('9900000003');
    assertEqual('Lead submitted 8 days ago is ALLOWED (window elapsed)', res3.isDuplicate, false);

    // Test 4: Brand new mobile number (never submitted) should NOT be duplicate
    const res4 = await checkDuplicate('9900000004');
    assertEqual('Unseen mobile number is ALLOWED (clean)', res4.isDuplicate, false);

    // Cleanup
    await Lead.deleteMany({ mobileNumber: { $in: testMobiles } });
    await mongoose.disconnect();

    console.log(`[Summary] Passed: ${passed}, Failed: ${failed}`);
    if (failed > 0) process.exit(1);
    process.exit(0);
  } catch (err) {
    console.error('Deduplication test error:', err);
    await mongoose.disconnect();
    process.exit(1);
  }
})();
