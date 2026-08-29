/**
 * Pure Validation Utilities for Lead Ingestion
 */

/**
 * Validates whether a mobile number matches a standard 10-digit format.
 * @param {any} mobile
 * @returns {boolean}
 */
const isValidMobile = (mobile) => {
  if (typeof mobile !== 'string') {
    if (typeof mobile === 'number' && Number.isInteger(mobile)) {
      mobile = String(mobile);
    } else {
      return false;
    }
  }
  return /^\d{10}$/.test(mobile.trim());
};

/**
 * Checks if a value is a non-empty string after trimming.
 * @param {any} value
 * @returns {boolean}
 */
const isNonEmptyString = (value) => {
  return typeof value === 'string' && value.trim().length > 0;
};

/**
 * Checks if a value is a finite positive number (> 0).
 * @param {any} value
 * @returns {boolean}
 */
const isPositiveNumber = (value) => {
  if (typeof value !== 'number' || isNaN(value) || !isFinite(value)) {
    return false;
  }
  return value > 0;
};

/**
 * Validates gold purity karat (must be 18, 22, or 24).
 * @param {any} karat
 * @returns {boolean}
 */
const isValidPurity = (karat) => {
  const numericKarat = Number(karat);
  return [18, 22, 24].includes(numericKarat);
};

/**
 * Checks if selected plan exists in available schemes.
 * @param {string} planId
 * @param {Array} schemes
 * @returns {boolean}
 */
const isValidPlanId = (planId, schemes = []) => {
  if (!isNonEmptyString(planId)) return false;
  return schemes.some((scheme) => scheme.planId === planId.trim());
};

/**
 * Performs full validation of the lead submission payload.
 * Strictly checks explicit rules:
 *  - Net weight <= Gross weight
 *  - Valid 10-digit mobile number
 *  - Required non-empty customer name
 *  - Positive numeric weights
 *  - Karat purity in [18, 22, 24]
 *  - Valid selected scheme ID
 * 
 * @param {object} body
 * @param {Array} schemes
 * @returns {{ valid: boolean, errors: Array<{ field: string, message: string }> }}
 */
const validateLeadPayload = (body, schemes = []) => {
  const errors = [];

  if (!body || typeof body !== 'object') {
    return {
      valid: false,
      errors: [{ field: 'body', message: 'Request body must be a valid JSON object' }],
    };
  }

  const {
    customerName,
    mobileNumber,
    grossWeightGrams,
    netWeightGrams,
    purityKarat,
    selectedPlanId,
  } = body;

  // 1. Customer Name Validation
  if (!isNonEmptyString(customerName)) {
    errors.push({
      field: 'customerName',
      message: 'customerName is required and cannot be empty or whitespace-only',
    });
  }

  // 2. Mobile Number Validation
  if (!isValidMobile(mobileNumber)) {
    errors.push({
      field: 'mobileNumber',
      message: 'mobileNumber must be a valid 10-digit format (e.g. 9876543210)',
    });
  }

  // 3. Gross Weight Validation
  const grossNum = typeof grossWeightGrams === 'number' ? grossWeightGrams : Number(grossWeightGrams);
  if (!isPositiveNumber(grossNum)) {
    errors.push({
      field: 'grossWeightGrams',
      message: 'grossWeightGrams must be a positive number greater than 0',
    });
  }

  // 4. Net Weight Validation & Net <= Gross Relationship
  const netNum = typeof netWeightGrams === 'number' ? netWeightGrams : Number(netWeightGrams);
  if (!isPositiveNumber(netNum)) {
    errors.push({
      field: 'netWeightGrams',
      message: 'netWeightGrams must be a positive number greater than 0',
    });
  } else if (isPositiveNumber(grossNum) && netNum > grossNum) {
    errors.push({
      field: 'netWeightGrams',
      message: 'netWeightGrams must be less than or equal to grossWeightGrams',
    });
  }

  // 5. Purity Karat Validation
  if (!isValidPurity(purityKarat)) {
    errors.push({
      field: 'purityKarat',
      message: 'purityKarat must be one of the supported karat ratings: 18, 22, or 24',
    });
  }

  // 6. Selected Plan Validation
  if (!isNonEmptyString(selectedPlanId)) {
    errors.push({
      field: 'selectedPlanId',
      message: 'selectedPlanId is required',
    });
  } else if (schemes.length > 0 && !isValidPlanId(selectedPlanId, schemes)) {
    errors.push({
      field: 'selectedPlanId',
      message: `selectedPlanId '${selectedPlanId}' does not match any available loan schemes`,
    });
  }

  return {
    valid: errors.length === 0,
    errors,
  };
};

module.exports = {
  isValidMobile,
  isNonEmptyString,
  isPositiveNumber,
  isValidPurity,
  isValidPlanId,
  validateLeadPayload,
};
