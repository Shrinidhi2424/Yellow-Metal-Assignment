const { validateLeadPayload } = require('../utils/validators');
const { getAllLoanSchemes, getLoanSchemeById } = require('../config/loanSchemes');

/**
 * Express Middleware: Validate Lead Submission Payload
 * Validates all required fields, data types, business constraints (e.g. netWeight <= grossWeight),
 * and scheme existence prior to controller processing.
 *
 * Rejects invalid payloads with HTTP 400 (Bad Request).
 */
const validateLeadSubmission = (req, res, next) => {
  const schemes = getAllLoanSchemes();
  const { valid, errors } = validateLeadPayload(req.body, schemes);

  if (!valid) {
    const primaryError = errors[0] || { field: 'unknown', message: 'Validation failed' };
    return res.status(400).json({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: primaryError.message,
        field: primaryError.field,
        details: errors,
      },
    });
  }

  // Attach resolved scheme and sanitized fields to request for downstream controller efficiency
  const resolvedScheme = getLoanSchemeById(req.body.selectedPlanId);
  req.sanitizedLead = {
    customerName: req.body.customerName.trim(),
    mobileNumber: String(req.body.mobileNumber).trim(),
    grossWeightGrams: Number(req.body.grossWeightGrams),
    netWeightGrams: Number(req.body.netWeightGrams),
    purityKarat: Number(req.body.purityKarat),
    selectedPlanId: req.body.selectedPlanId.trim(),
    selectedPlanName: resolvedScheme ? resolvedScheme.planName : req.body.selectedPlanId.trim(),
    selectedScheme: resolvedScheme,
  };

  next();
};

module.exports = validateLeadSubmission;
