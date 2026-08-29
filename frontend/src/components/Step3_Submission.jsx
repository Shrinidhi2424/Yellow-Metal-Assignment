import React, { useState } from 'react';
import { submitLead } from '../api/apiClient';
import { useLoanCalculator } from '../hooks/useLoanCalculator';
import { formatGrams } from '../utils/calculations';

/**
 * Step 3 Component: Final Application Review & Submission
 * Displays full application snapshot, executes backend submission, and handles error states.
 *
 * @param {object} formData - Customer & Collateral data from Step 1
 * @param {Array} loanSchemes - Available schemes catalog
 * @param {string} selectedPlanId - Chosen plan ID from Step 2
 * @param {Function} onBack - Callback to return to Step 2
 * @param {Function} onSuccess - Callback when backend returns 201 with created lead data
 * @param {number} [goldPricePerGram=6500] - Prevailing gold price
 */
const Step3_Submission = ({
  formData,
  loanSchemes = [],
  selectedPlanId,
  onBack,
  onSuccess,
  goldPricePerGram = 6500,
}) => {
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);

  const selectedScheme = loanSchemes.find((s) => s.planId === selectedPlanId) || null;

  // Compute final financial metrics for review
  const {
    effectiveLtv,
    formattedPureGoldWeight,
    formattedMarketValue,
    formattedMaxEligibleLoan,
  } = useLoanCalculator({
    netWeightGrams: formData.netWeightGrams,
    purityKarat: formData.purityKarat,
    selectedScheme,
    goldPricePerGram,
  });

  const handleFormSubmit = async () => {
    setSubmitting(true);
    setSubmitError(null);

    // CRITICAL: Payload contains ONLY the 6 raw input fields required by the assignment specification.
    // Server independently recalculates all financial and pure gold values.
    const rawPayload = {
      customerName: formData.customerName.trim(),
      mobileNumber: formData.mobileNumber.trim(),
      grossWeightGrams: parseFloat(formData.grossWeightGrams),
      netWeightGrams: parseFloat(formData.netWeightGrams),
      purityKarat: Number(formData.purityKarat),
      selectedPlanId: selectedPlanId,
    };

    try {
      const response = await submitLead(rawPayload);
      if (response && response.success && response.data) {
        onSuccess(response.data);
      } else {
        throw new Error('Unexpected server response format');
      }
    } catch (err) {
      setSubmitError(err);
      setSubmitting(false);
    }
  };

  const isDuplicateError = submitError && submitError.code === 'DUPLICATE_LEAD';

  return (
    <div className="step3-container">
      <div className="form-card">
        {/* Header */}
        <div className="form-header">
          <span className="badge badge-gold" style={{ marginBottom: '0.45rem' }}>
            Final Review
          </span>
          <h2 className="form-title">Review & Submit Loan Application</h2>
          <p className="form-subtitle">
            Verify the borrower details and collateral valuation before generating the official loan offer.
          </p>
        </div>

        {/* Error Alert Banners */}
        {submitError && (
          <div className={`alert-banner ${isDuplicateError ? 'alert-duplicate' : 'alert-error'}`}>
            <div className="alert-icon">
              {isDuplicateError ? (
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10"></circle>
                  <line x1="12" y1="8" x2="12" y2="12"></line>
                  <line x1="12" y1="16" x2="12.01" y2="16"></line>
                </svg>
              ) : (
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="7.86 2 16.14 2 22 7.86 22 16.14 16.14 22 7.86 22 2 16.14 2 7.86 7.86 2"></polygon>
                  <line x1="15" y1="9" x2="9" y2="15"></line>
                  <line x1="9" y1="9" x2="15" y2="15"></line>
                </svg>
              )}
            </div>
            <div className="alert-content">
              <div className="alert-title">
                {isDuplicateError ? 'Duplicate Application Detected (HTTP 409)' : 'Submission Error'}
              </div>
              <div className="alert-message">
                {submitError.message || 'An error occurred while processing the application.'}
              </div>
              {submitError.existingApplicationId && (
                <div className="alert-subnote">
                  Previous Application ID: <strong>{submitError.existingApplicationId}</strong>
                </div>
              )}
            </div>
          </div>
        )}

        {/* 3 Review Summary Panels */}
        <div className="review-sections-grid">
          {/* Section 1: Customer Profile */}
          <div className="review-box">
            <div className="review-box-header">
              <span className="box-number">01</span>
              <span className="box-title">Borrower Profile</span>
            </div>
            <div className="review-rows">
              <div className="review-row">
                <span className="row-label">Full Name:</span>
                <span className="row-value">{formData.customerName}</span>
              </div>
              <div className="review-row">
                <span className="row-label">Mobile Number:</span>
                <span className="row-value font-mono">+91 {formData.mobileNumber}</span>
              </div>
              <div className="review-row">
                <span className="row-label">Verification Status:</span>
                <span className="row-value"><span className="badge badge-success">Deduplication Ready</span></span>
              </div>
            </div>
          </div>

          {/* Section 2: Collateral Assessment */}
          <div className="review-box">
            <div className="review-box-header">
              <span className="box-number">02</span>
              <span className="box-title">Collateral Metrics</span>
            </div>
            <div className="review-rows">
              <div className="review-row">
                <span className="row-label">Gross Collateral:</span>
                <span className="row-value">{formatGrams(formData.grossWeightGrams, 3)}</span>
              </div>
              <div className="review-row">
                <span className="row-label">Net Gold Weight:</span>
                <span className="row-value">{formatGrams(formData.netWeightGrams, 3)}</span>
              </div>
              <div className="review-row">
                <span className="row-label">Assayed Purity:</span>
                <span className="row-value"><strong>{formData.purityKarat} Karat</strong></span>
              </div>
              <div className="review-row highlight-row">
                <span className="row-label">Calculated Pure Gold:</span>
                <span className="row-value text-gold"><strong>{formattedPureGoldWeight}</strong></span>
              </div>
            </div>
          </div>

          {/* Section 3: Selected Scheme & Loan Offer */}
          <div className="review-box scheme-review-highlight">
            <div className="review-box-header">
              <span className="box-number">03</span>
              <span className="box-title">Loan Scheme & Valuation</span>
            </div>
            <div className="review-rows">
              <div className="review-row">
                <span className="row-label">Selected Scheme:</span>
                <span className="row-value"><strong>{selectedScheme?.planName || selectedPlanId}</strong></span>
              </div>
              <div className="review-row">
                <span className="row-label">Interest Rate:</span>
                <span className="row-value">{selectedScheme?.baseInterestRate}% p.a.</span>
              </div>
              <div className="review-row">
                <span className="row-label">Effective LTV:</span>
                <span className="row-value">{Math.round(effectiveLtv * 100)}% (&le; 75% Regulatory Cap)</span>
              </div>
              <div className="review-row">
                <span className="row-label">Gold Valuation:</span>
                <span className="row-value">{formattedMarketValue}</span>
              </div>
              <div className="review-row loan-total-row">
                <span className="row-label">Eligible Loan Offer:</span>
                <span className="row-value loan-big-amount">{formattedMaxEligibleLoan}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="form-actions" style={{ marginTop: '2.5rem', borderTop: '1px solid var(--border-subtle)', paddingTop: '1.5rem' }}>
          <button
            type="button"
            className="btn-secondary"
            onClick={onBack}
            disabled={submitting}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="19" y1="12" x2="5" y2="12"></line>
              <polyline points="12 19 5 12 12 5"></polyline>
            </svg>
            <span>Back to Calculator</span>
          </button>

          <button
            type="button"
            className="btn-primary btn-gold btn-large"
            onClick={handleFormSubmit}
            disabled={submitting}
          >
            {submitting ? (
              <>
                <div className="spinner-small"></div>
                <span>Submitting to Yellow Metal...</span>
              </>
            ) : (
              <>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                  <polyline points="22 4 12 14.01 9 11.01"></polyline>
                </svg>
                <span>Submit Loan Application</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Step3_Submission;
