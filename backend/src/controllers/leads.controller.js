const { checkDuplicate } = require('../services/deduplicationService');
const { calculateLoanDetails } = require('../services/calculationService');
const { generateApplicationId } = require('../utils/applicationId');
const { maskMobile } = require('../utils/mobileMasker');
const leadService = require('../services/leadService');

/**
 * Controller: Submit Gold Loan Lead Application
 * Route: POST /api/v1/leads/submit
 *
 * Workflow:
 * 1. Read sanitized payload from req.sanitizedLead (passed through validateLeadSubmission).
 * 2. Perform 7-day mobile deduplication check.
 *    - If duplicate: return HTTP 409 Conflict.
 * 3. Calculate pure gold content, market valuation, and 75% LTV capped eligible loan amount (authoritative server-side).
 * 4. Generate unique readable Application ID (e.g. YM-20240829-A7F3K).
 * 5. Persist lead document with status SUBMITTED.
 * 6. Return HTTP 201 Created with generated Application ID and calculation offer summary.
 */
const submitLead = async (req, res, next) => {
  try {
    const {
      customerName,
      mobileNumber,
      grossWeightGrams,
      netWeightGrams,
      purityKarat,
      selectedPlanId,
      selectedPlanName,
      selectedScheme,
    } = req.sanitizedLead;

    // 1. Deduplication Check (7-day window)
    const duplicateCheck = await checkDuplicate(mobileNumber);
    if (duplicateCheck.isDuplicate) {
      return res.status(409).json({
        success: false,
        error: {
          code: 'DUPLICATE_LEAD',
          message: duplicateCheck.message,
          existingApplicationId: duplicateCheck.existingLead.applicationId,
        },
      });
    }

    // 2. Authoritative Server-side Collateral & Loan Calculations
    const calculations = calculateLoanDetails(
      netWeightGrams,
      purityKarat,
      selectedScheme.maxLtvCap
    );

    // 3. Generate Application ID
    const applicationId = generateApplicationId();

    // 4. Construct Lead Document
    const leadData = {
      applicationId,
      customerName,
      mobileNumber,
      grossWeightGrams,
      netWeightGrams,
      purityKarat,
      pureGoldWeightGrams: calculations.pureGoldWeightGrams,
      goldMarketValueINR: calculations.goldMarketValueINR,
      goldPricePerGramUsed: calculations.goldPricePerGramUsed,
      maxEligibleLoanINR: calculations.maxEligibleLoanINR,
      selectedPlanId,
      selectedPlanName,
      status: 'SUBMITTED',
      submittedAt: new Date(),
    };

    // 5. Persist to Database
    const createdLead = await leadService.createLead(leadData);

    // 6. Return HTTP 201 Response
    res.status(201).json({
      success: true,
      message: 'Gold loan application submitted successfully',
      data: {
        applicationId: createdLead.applicationId,
        customerName: createdLead.customerName,
        pureGoldWeightGrams: createdLead.pureGoldWeightGrams,
        maxEligibleLoanINR: createdLead.maxEligibleLoanINR,
        selectedPlanId: createdLead.selectedPlanId,
        selectedPlanName: createdLead.selectedPlanName,
        status: createdLead.status,
        submittedAt: createdLead.submittedAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Controller: Retrieve all Submitted Leads for Partner/Admin Dashboard
 * Route: GET /api/v1/leads
 *
 * Privacy requirement: Mobile numbers are masked server-side (e.g. 9876XXXX10)
 * to avoid transmitting raw personal data to summary views.
 */
const getLeads = async (req, res, next) => {
  try {
    const rawLeads = await leadService.getLeads();

    // Transform leads: apply server-side mobile masking
    const maskedLeads = rawLeads.map((lead) => ({
      applicationId: lead.applicationId,
      customerName: lead.customerName,
      maskedMobile: maskMobile(lead.mobileNumber),
      grossWeightGrams: lead.grossWeightGrams,
      netWeightGrams: lead.netWeightGrams,
      purityKarat: lead.purityKarat,
      pureGoldWeightGrams: lead.pureGoldWeightGrams,
      maxEligibleLoanINR: lead.maxEligibleLoanINR,
      selectedPlanId: lead.selectedPlanId,
      selectedPlanName: lead.selectedPlanName,
      status: lead.status,
      submittedAt: lead.submittedAt,
    }));

    res.status(200).json({
      success: true,
      count: maskedLeads.length,
      data: maskedLeads,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  submitLead,
  getLeads,
};
