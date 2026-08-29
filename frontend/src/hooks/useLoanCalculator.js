import { useMemo } from 'react';
import {
  calculatePureGoldWeight,
  calculateGoldMarketValue,
  calculateEffectiveLtv,
  calculateMaxEligibleLoan,
  formatINR,
  formatGrams,
} from '../utils/calculations';

/**
 * Custom React Hook: Dynamic Live Loan Calculations
 * Reactively evaluates pure gold weight, market valuation, and scheme-specific maximum loan offers.
 *
 * @param {object} params
 * @param {number|string} params.netWeightGrams - Collateral net weight in grams
 * @param {number|string} params.purityKarat - Purity karat (18, 22, 24)
 * @param {object} [params.selectedScheme] - Selected loan scheme object containing maxLtvCap
 * @param {number} [params.goldPricePerGram=6500] - Prevailing gold price per gram in INR
 * @returns {object} Calculated financial metrics and formatted display values
 */
export const useLoanCalculator = ({
  netWeightGrams,
  purityKarat,
  selectedScheme,
  goldPricePerGram = 6500,
}) => {
  return useMemo(() => {
    // 1. Calculate Pure Gold Weight
    const pureGoldWeightGrams = calculatePureGoldWeight(netWeightGrams, purityKarat);

    // 2. Calculate Market Valuation
    const goldMarketValueINR = pureGoldWeightGrams !== null
      ? calculateGoldMarketValue(pureGoldWeightGrams, goldPricePerGram)
      : null;

    // 3. Calculate Effective Scheme LTV (capped at 75%)
    const effectiveLtv = selectedScheme
      ? calculateEffectiveLtv(selectedScheme.maxLtvCap)
      : calculateEffectiveLtv(0.75); // Default regulatory baseline

    // 4. Calculate Maximum Eligible Loan Offer
    const maxEligibleLoanINR = goldMarketValueINR !== null
      ? calculateMaxEligibleLoan(goldMarketValueINR, effectiveLtv)
      : null;

    const isCalculable = pureGoldWeightGrams !== null && goldMarketValueINR !== null;

    return {
      pureGoldWeightGrams,
      goldMarketValueINR,
      effectiveLtv,
      maxEligibleLoanINR,
      formattedPureGoldWeight: formatGrams(pureGoldWeightGrams, 4),
      formattedMarketValue: formatINR(goldMarketValueINR),
      formattedMaxEligibleLoan: formatINR(maxEligibleLoanINR),
      isCalculable,
    };
  }, [netWeightGrams, purityKarat, selectedScheme, goldPricePerGram]);
};

export default useLoanCalculator;
