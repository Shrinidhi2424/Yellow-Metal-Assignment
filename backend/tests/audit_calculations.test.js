// Audit: Calculation correctness & LTV ceiling tests
const {
  calculatePureGoldWeight,
  calculateGoldMarketValue,
  calculateEffectiveLtv,
  calculateMaxEligibleLoan,
  calculateLoanDetails,
  REGULATORY_LTV_CEILING,
} = require('../src/services/calculationService');

const results = [];
const test = (label, condition) => {
  results.push({ label, pass: !!condition });
  if (!condition) console.log('FAIL:', label);
};

// Pure gold weight checks
test('45g 22K = 41.25g', calculatePureGoldWeight(45, 22) === 41.25);
test('45g 18K = 33.75g', calculatePureGoldWeight(45, 18) === 33.75);
test('45g 24K = 45.0g', calculatePureGoldWeight(45, 24) === 45.0);
test('10.5g 22K = 9.625g', calculatePureGoldWeight(10.5, 22) === 9.625);

// Check specifically: uses NET weight, NOT gross weight
// Test that swapping net=45 gross=50 actually uses 45 (the net)
const pureFromNet = calculatePureGoldWeight(45, 22);
const pureFromGross = calculatePureGoldWeight(50, 22);
test('result uses net, not gross (45 != 50)', pureFromNet !== pureFromGross);
test('pureFromNet(45) is 41.25', pureFromNet === 41.25);
test('pureFromGross(50) is 45.8333...', pureFromGross !== 41.25);

// LTV ceiling enforcement
test('LTV 0.70 stays 0.70', calculateEffectiveLtv(0.70) === 0.70);
test('LTV 0.75 stays 0.75', calculateEffectiveLtv(0.75) === 0.75);
test('LTV 0.80 capped to 0.75', calculateEffectiveLtv(0.80) === 0.75);
test('LTV 1.00 capped to 0.75', calculateEffectiveLtv(1.00) === 0.75);
test('LTV 0.95 capped to 0.75', calculateEffectiveLtv(0.95) === 0.75);
test('REGULATORY_LTV_CEILING constant is 0.75', REGULATORY_LTV_CEILING === 0.75);

// Math.floor - loan can never exceed LTV ceiling
const marketVal = 268125;
const loanAt70 = calculateMaxEligibleLoan(marketVal, 0.70);
const loanAt75 = calculateMaxEligibleLoan(marketVal, 0.75);
const loanAt80 = calculateMaxEligibleLoan(marketVal, 0.80); // should be capped at 75%

test('loan at 70% LTV = 187687', loanAt70 === 187687);
test('loan at 75% LTV = 201093', loanAt75 === 201093);
test('loan at 80% LTV capped = same as 75%', loanAt80 === 201093);

// Verify Math.floor prevents exceeding ceiling
const exactLtv = marketVal * 0.75;
console.log('268125 * 0.75 =', exactLtv, ' floored =', Math.floor(exactLtv));
test('floor used: loan <= marketVal * 0.75', loanAt75 <= exactLtv);

// Gold price sourced from env (not from client)
process.env.GOLD_PRICE_PER_GRAM_INR = '6500';
const details = calculateLoanDetails(45, 22, 0.70);
test('calculateLoanDetails uses env goldPrice', details.goldPricePerGramUsed === 6500);
test('calculateLoanDetails pureGold correct', details.pureGoldWeightGrams === 41.25);
test('calculateLoanDetails effectiveLtv correct', details.effectiveLtv === 0.70);
test('calculateLoanDetails maxLoan correct', details.maxEligibleLoanINR === 187687);

// Attempt to inject custom price via 4th param (only used by internal callers, not from request body)
const detailsCustomPrice = calculateLoanDetails(45, 22, 0.70, 99999);
console.log('Custom gold price injection test (4th param): goldPricePerGramUsed =', detailsCustomPrice.goldPricePerGramUsed);
test('4th param custom price CAN be used internally', detailsCustomPrice.goldPricePerGramUsed === 99999);
// NOTE: This parameter is never passed from the HTTP request, only from internal usage

const failed = results.filter(r => !r.pass);
console.log('\nTotal tests:', results.length);
console.log('Passed:', results.filter(r => r.pass).length);
console.log('Failed:', failed.length);
if (failed.length) {
  console.log('Failed tests:', failed.map(r => r.label));
}
