/**
 * Loan Schemes Configuration
 * Defines supported gold loan schemes and regulatory LTV constraints.
 * Regulatory ceiling in India (RBI guidelines for gold loan NBFCs): maximum 75% LTV.
 */

const LOAN_SCHEMES = [
  {
    planId: 'PLAN_BULLET_01',
    planName: 'Bullet Repayment Plan',
    baseInterestRate: 10.5, // % per annum (design decision)
    maxLtvCap: 0.70, // 70% LTV (<= 75% regulatory ceiling)
    tenureMonths: 12,
    description: 'Repay full principal and accumulated interest in a single bullet payment at maturity.',
  },
  {
    planId: 'PLAN_EMI_01',
    planName: 'Monthly EMI Plan',
    baseInterestRate: 12.0, // % per annum (design decision)
    maxLtvCap: 0.75, // 75% LTV (at maximum regulatory ceiling)
    tenureMonths: 24,
    description: 'Repay principal and interest via structured, predictable monthly installments.',
  },
];

/**
 * Retrieve all active loan schemes
 */
const getAllLoanSchemes = () => LOAN_SCHEMES;

/**
 * Find a specific loan scheme by planId
 * @param {string} planId
 * @returns {object|undefined}
 */
const getLoanSchemeById = (planId) => {
  if (!planId) return undefined;
  return LOAN_SCHEMES.find((scheme) => scheme.planId === planId.trim());
};

/**
 * Get current configured gold price per gram of 24K pure gold
 * @returns {number}
 */
const getGoldPricePerGram = () => {
  const envPrice = parseFloat(process.env.GOLD_PRICE_PER_GRAM_INR);
  return !isNaN(envPrice) && envPrice > 0 ? envPrice : 6500;
};

module.exports = {
  LOAN_SCHEMES,
  getAllLoanSchemes,
  getLoanSchemeById,
  getGoldPricePerGram,
};
