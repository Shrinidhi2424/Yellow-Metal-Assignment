const { getGoldPricePerGram } = require('../config/loanSchemes');

/**
 * Authoritative Calculation Service
 * Single source of truth for all collateral weight conversion, market valuation,
 * and regulatory LTV capped loan eligibility computations.
 */

// Statutory regulatory ceiling for gold loan NBFCs in India
const REGULATORY_LTV_CEILING = 0.75;

/**
 * Compute pure gold weight (24K equivalent) from net collateral weight and karat purity.
 * Formula (from assignment): netWeightGrams * (purityKarat / 24)
 *
 * Example from assignment: 45g at 22K = 45 * (22 / 24) = 41.25g pure gold
 *
 * @param {number} netWeightGrams - Collateral net weight in grams
 * @param {number} purityKarat - Karat purity (18, 22, 24)
 * @returns {number} Pure gold weight rounded to 4 decimal places
 */
const calculatePureGoldWeight = (netWeightGrams, purityKarat) => {
  const net = Number(netWeightGrams);
  const karat = Number(purityKarat);

  if (isNaN(net) || net <= 0 || isNaN(karat) || karat <= 0) {
    throw new Error('Invalid input for pure gold calculation: net weight and karat must be positive numbers');
  }

  // Pure gold ratio based on standard 24-karat baseline
  const purityRatio = karat / 24;
  const rawPureWeight = net * purityRatio;

  // Round to 4 decimal places to prevent standard floating-point representation drift
  return Number(rawPureWeight.toFixed(4));
};

/**
 * Compute total market value of pure gold based on prevailing price per gram.
 *
 * @param {number} pureGoldWeightGrams - Pure gold content in grams
 * @param {number} [goldPricePerGram] - Price in INR per gram of 24K pure gold
 * @returns {number} Market value in INR rounded to 2 decimal places
 */
const calculateGoldMarketValue = (pureGoldWeightGrams, goldPricePerGram) => {
  const pureWeight = Number(pureGoldWeightGrams);
  const price = goldPricePerGram !== undefined ? Number(goldPricePerGram) : getGoldPricePerGram();

  if (isNaN(pureWeight) || pureWeight <= 0 || isNaN(price) || price <= 0) {
    throw new Error('Invalid input for market value calculation: pure weight and gold price must be positive numbers');
  }

  const marketValue = pureWeight * price;
  return Number(marketValue.toFixed(2));
};

/**
 * Calculate effective Loan-to-Value (LTV) ratio enforced by regulatory ceiling.
 * Guaranteed to never exceed 0.75 (75%).
 *
 * @param {number} schemeLtvCap - Scheme-defined LTV cap (e.g. 0.70 or 0.75)
 * @returns {number} Effective LTV ratio capped at 0.75
 */
const calculateEffectiveLtv = (schemeLtvCap) => {
  const cap = Number(schemeLtvCap);
  if (isNaN(cap) || cap <= 0) {
    return REGULATORY_LTV_CEILING;
  }
  return Math.min(cap, REGULATORY_LTV_CEILING);
};

/**
 * Calculate maximum eligible loan amount.
 * Floored to nearest whole integer rupee to ensure borrower offer never exceeds regulatory LTV cap.
 *
 * @param {number} goldMarketValueINR - Total market valuation in INR
 * @param {number} effectiveLtv - Effective LTV (<= 0.75)
 * @returns {number} Max eligible loan in whole INR
 */
const calculateMaxEligibleLoan = (goldMarketValueINR, effectiveLtv) => {
  const marketVal = Number(goldMarketValueINR);
  const ltv = calculateEffectiveLtv(effectiveLtv);

  if (isNaN(marketVal) || marketVal <= 0) {
    return 0;
  }

  // Use Math.floor to ensure legally defensible LTV ceiling adherence without upward rounding
  return Math.floor(marketVal * ltv);
};

/**
 * Master calculation coordinator:
 * Computes pure gold weight, market value, effective LTV, and max eligible loan.
 *
 * @param {number} netWeightGrams
 * @param {number} purityKarat
 * @param {number} schemeLtvCap
 * @param {number} [customGoldPrice]
 * @returns {{
 *   pureGoldWeightGrams: number,
 *   goldMarketValueINR: number,
 *   goldPricePerGramUsed: number,
 *   effectiveLtv: number,
 *   maxEligibleLoanINR: number
 * }}
 */
const calculateLoanDetails = (netWeightGrams, purityKarat, schemeLtvCap, customGoldPrice) => {
  const goldPricePerGramUsed = customGoldPrice !== undefined ? Number(customGoldPrice) : getGoldPricePerGram();
  const pureGoldWeightGrams = calculatePureGoldWeight(netWeightGrams, purityKarat);
  const goldMarketValueINR = calculateGoldMarketValue(pureGoldWeightGrams, goldPricePerGramUsed);
  const effectiveLtv = calculateEffectiveLtv(schemeLtvCap);
  const maxEligibleLoanINR = calculateMaxEligibleLoan(goldMarketValueINR, effectiveLtv);

  return {
    pureGoldWeightGrams,
    goldMarketValueINR,
    goldPricePerGramUsed,
    effectiveLtv,
    maxEligibleLoanINR,
  };
};

module.exports = {
  REGULATORY_LTV_CEILING,
  calculatePureGoldWeight,
  calculateGoldMarketValue,
  calculateEffectiveLtv,
  calculateMaxEligibleLoan,
  calculateLoanDetails,
};
