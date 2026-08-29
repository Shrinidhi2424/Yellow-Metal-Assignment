/**
 * Frontend Calculation Utilities
 * Mirrors authoritative backend financial logic for live client-side reactive display.
 * 
 * Note: The backend remains the sole authoritative source of truth upon submission.
 */

export const REGULATORY_LTV_CEILING = 0.75;

/**
 * Calculate pure gold content in grams (24K equivalent)
 * Formula: netWeightGrams * (purityKarat / 24)
 *
 * @param {number} netWeightGrams
 * @param {number} purityKarat
 * @returns {number|null}
 */
export const calculatePureGoldWeight = (netWeightGrams, purityKarat) => {
  const net = parseFloat(netWeightGrams);
  const karat = Number(purityKarat);

  if (isNaN(net) || net <= 0 || isNaN(karat) || karat <= 0) {
    return null;
  }

  const pureWeight = net * (karat / 24);
  return Number(pureWeight.toFixed(4));
};

/**
 * Calculate market valuation of pure gold
 *
 * @param {number} pureGoldWeightGrams
 * @param {number} goldPricePerGram
 * @returns {number|null}
 */
export const calculateGoldMarketValue = (pureGoldWeightGrams, goldPricePerGram) => {
  const weight = parseFloat(pureGoldWeightGrams);
  const price = parseFloat(goldPricePerGram);

  if (isNaN(weight) || weight <= 0 || isNaN(price) || price <= 0) {
    return null;
  }

  const marketValue = weight * price;
  return Number(marketValue.toFixed(2));
};

/**
 * Calculate effective LTV strictly capped by 75% regulatory ceiling
 *
 * @param {number} schemeLtvCap
 * @returns {number}
 */
export const calculateEffectiveLtv = (schemeLtvCap) => {
  const cap = parseFloat(schemeLtvCap);
  if (isNaN(cap) || cap <= 0) {
    return REGULATORY_LTV_CEILING;
  }
  return Math.min(cap, REGULATORY_LTV_CEILING);
};

/**
 * Calculate maximum eligible loan in whole INR (floored)
 *
 * @param {number} goldMarketValueINR
 * @param {number} effectiveLtv
 * @returns {number|null}
 */
export const calculateMaxEligibleLoan = (goldMarketValueINR, effectiveLtv) => {
  const marketVal = parseFloat(goldMarketValueINR);
  const ltv = calculateEffectiveLtv(effectiveLtv);

  if (isNaN(marketVal) || marketVal <= 0) {
    return null;
  }

  return Math.floor(marketVal * ltv);
};

/**
 * Format currency to Indian Rupee standard format (e.g. ₹1,87,687)
 * @param {number} amount
 * @returns {string}
 */
export const formatINR = (amount) => {
  if (amount === null || amount === undefined || isNaN(amount)) {
    return '—';
  }
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
};

/**
 * Format gold weight to readable string with unit (e.g. 41.2500 g)
 * @param {number} grams
 * @param {number} [decimals=4]
 * @returns {string}
 */
export const formatGrams = (grams, decimals = 4) => {
  if (grams === null || grams === undefined || isNaN(grams)) {
    return '—';
  }
  return `${parseFloat(grams).toFixed(decimals)} g`;
};
