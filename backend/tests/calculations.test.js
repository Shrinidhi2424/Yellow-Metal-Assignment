const {
  calculatePureGoldWeight,
  calculateGoldMarketValue,
  calculateEffectiveLtv,
  calculateMaxEligibleLoan,
  calculateLoanDetails,
  REGULATORY_LTV_CEILING,
} = require('../src/services/calculationService');

console.log('\n--- [TEST SUITE 1] FINANCIAL CALCULATIONS & LTV CEILING ---');

let passed = 0;
let failed = 0;

const assertEqual = (label, actual, expected) => {
  if (actual === expected) {
    passed++;
    console.log(`  ✓ ${label}: ${actual}`);
  } else {
    failed++;
    console.error(`  ✗ FAIL ${label}: expected ${expected}, got ${actual}`);
  }
};

// 1. Pure Gold Weight Evaluations
assertEqual('45g @ 22K (Assignment Test Case)', calculatePureGoldWeight(45, 22), 41.25);
assertEqual('45g @ 18K', calculatePureGoldWeight(45, 18), 33.75);
assertEqual('45g @ 24K', calculatePureGoldWeight(45, 24), 45.0);
assertEqual('10.5g @ 22K', calculatePureGoldWeight(10.5, 22), 9.625);
assertEqual('100g @ 22K', calculatePureGoldWeight(100, 22), 91.6667);

// 2. Net vs Gross Weight Usage Verification
const netWeight = 45;
const grossWeight = 50;
const pureFromNet = calculatePureGoldWeight(netWeight, 22);
const pureFromGross = calculatePureGoldWeight(grossWeight, 22);
assertEqual('Authoritative calculation uses NET weight (41.25)', pureFromNet, 41.25);
assertEqual('Authoritative calculation does NOT use GROSS weight (45.8333 != 41.25)', pureFromGross !== 41.25, true);

// 3. Market Valuation Evaluations
assertEqual('41.25g @ Rs 6,500/g', calculateGoldMarketValue(41.25, 6500), 268125.0);
assertEqual('33.75g @ Rs 6,500/g', calculateGoldMarketValue(33.75, 6500), 219375.0);
assertEqual('45.00g @ Rs 6,500/g', calculateGoldMarketValue(45.0, 6500), 292500.0);

// 4. Regulatory LTV Ceiling (Statutory 75% RBI Constraint)
assertEqual('Regulatory Constant is 0.75 (75%)', REGULATORY_LTV_CEILING, 0.75);
assertEqual('Scheme LTV 70% stays 0.70', calculateEffectiveLtv(0.70), 0.70);
assertEqual('Scheme LTV 75% stays 0.75', calculateEffectiveLtv(0.75), 0.75);
assertEqual('Illegal Scheme LTV 80% capped to 0.75', calculateEffectiveLtv(0.80), 0.75);
assertEqual('Illegal Scheme LTV 95% capped to 0.75', calculateEffectiveLtv(0.95), 0.75);
assertEqual('Illegal Scheme LTV 100% capped to 0.75', calculateEffectiveLtv(1.00), 0.75);

// 5. Maximum Eligible Loan Floored INR Amount
// Market Value = 268,125
// 70% LTV = 268,125 * 0.70 = 187,687.5 -> Math.floor = 187,687
// 75% LTV = 268,125 * 0.75 = 201,093.75 -> Math.floor = 201,093
assertEqual('Bullet Plan (70% LTV on Rs 268,125)', calculateMaxEligibleLoan(268125, 0.70), 187687);
assertEqual('EMI Plan (75% LTV on Rs 268,125)', calculateMaxEligibleLoan(268125, 0.75), 201093);
assertEqual('Illegal 80% Scheme capped to 75% loan', calculateMaxEligibleLoan(268125, 0.80), 201093);

// 6. Master Coordinator calculateLoanDetails
const details = calculateLoanDetails(45, 22, 0.70, 6500);
assertEqual('Coordinator pureGoldWeightGrams', details.pureGoldWeightGrams, 41.25);
assertEqual('Coordinator goldMarketValueINR', details.goldMarketValueINR, 268125.0);
assertEqual('Coordinator effectiveLtv', details.effectiveLtv, 0.70);
assertEqual('Coordinator maxEligibleLoanINR', details.maxEligibleLoanINR, 187687);

console.log(`[Summary] Passed: ${passed}, Failed: ${failed}`);
if (failed > 0) process.exit(1);
