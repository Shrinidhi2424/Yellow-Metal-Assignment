import React from 'react';
import SchemePlanCard from './SchemePlanCard';
import { useLoanCalculator } from '../hooks/useLoanCalculator';

/**
 * Step 2 Component: Dynamic Loan Calculator & Scheme Selection
 * Displays live calculated pure gold content and loan offers across available NBFC schemes.
 *
 * @param {object} formData - Customer & Collateral inputs from Step 1
 * @param {Array} loanSchemes - Available schemes from backend API
 * @param {boolean} schemesLoading - Loading state for schemes
 * @param {string|null} schemesError - Error loading schemes
 * @param {string|null} selectedPlanId - Currently selected plan ID
 * @param {Function} onSelectScheme - Callback when scheme is selected
 * @param {Function} onBack - Callback to return to Step 1
 * @param {Function} onNext - Callback to proceed to Step 3
 * @param {number} [goldPricePerGram=6500] - Prevailing gold price
 */
const Step2_LoanCalculator = ({
  formData,
  loanSchemes = [],
  schemesLoading = false,
  schemesError = null,
  selectedPlanId,
  onSelectScheme,
  onBack,
  onNext,
  goldPricePerGram = 6500,
}) => {
  const selectedScheme = loanSchemes.find((s) => s.planId === selectedPlanId) || null;

  // Compute live financial metrics
  const {
    pureGoldWeightGrams,
    goldMarketValueINR,
    effectiveLtv,
    formattedPureGoldWeight,
    formattedMarketValue,
    formattedMaxEligibleLoan,
    isCalculable,
  } = useLoanCalculator({
    netWeightGrams: formData.netWeightGrams,
    purityKarat: formData.purityKarat,
    selectedScheme,
    goldPricePerGram,
  });

  return (
    <div className="step2-container">
      {/* Top Banner: Collateral Valuation Summary */}
      <div className="calculator-overview-card">
        <div className="overview-header">
          <div>
            <span className="badge badge-gold" style={{ marginBottom: '0.45rem' }}>
              Collateral Assessment
            </span>
            <h2 className="overview-title">
              Valuation for <span className="text-gold">{formData.customerName}</span>
            </h2>
            <p className="overview-subtitle">
              Calculated using standard 24K baseline @ ₹{goldPricePerGram.toLocaleString('en-IN')}/gram
            </p>
          </div>
          <div className="overview-customer-pill">
            <span className="pill-dot"></span>
            <span>Mob: +91 {formData.mobileNumber}</span>
          </div>
        </div>

        {/* 3 Metric Summary Pillars */}
        <div className="metrics-summary-grid">
          {/* Pure Gold Content */}
          <div className="summary-metric-card">
            <div className="metric-icon-wrap gold-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="9"></circle>
                <path d="M12 3v18"></path>
                <path d="M12 12h9"></path>
              </svg>
            </div>
            <div className="metric-info">
              <span className="metric-tag">Pure Gold Content (24K Eq.)</span>
              <span className="metric-big-number">{formattedPureGoldWeight}</span>
              <span className="metric-subtext">
                From {formData.netWeightGrams}g Net @ <strong>{formData.purityKarat}K</strong> Purity
              </span>
            </div>
          </div>

          {/* Market Valuation */}
          <div className="summary-metric-card">
            <div className="metric-icon-wrap value-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="4" width="20" height="16" rx="2"></rect>
                <line x1="12" y1="8" x2="12" y2="16"></line>
                <line x1="8" y1="12" x2="16" y2="12"></line>
              </svg>
            </div>
            <div className="metric-info">
              <span className="metric-tag">Total Gold Market Value</span>
              <span className="metric-big-number">{formattedMarketValue}</span>
              <span className="metric-subtext">
                {pureGoldWeightGrams}g pure gold × ₹{goldPricePerGram}/g
              </span>
            </div>
          </div>

          {/* Max Eligible Loan Offer */}
          <div className="summary-metric-card highlight-metric">
            <div className="metric-icon-wrap loan-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
              </svg>
            </div>
            <div className="metric-info">
              <span className="metric-tag">Eligible Loan Amount</span>
              <span className="metric-big-number loan-gold-text">
                {selectedScheme ? formattedMaxEligibleLoan : 'Select a Scheme Below'}
              </span>
              <span className="metric-subtext">
                {selectedScheme
                  ? `Based on ${selectedScheme.planName} (${Math.round(effectiveLtv * 100)}% LTV)`
                  : 'Capped at RBI statutory 75% LTV'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Scheme Selection Section */}
      <div className="scheme-selection-section">
        <div className="section-heading">
          <div className="form-section-title">
            <span className="section-number">03</span> Select a Loan Scheme
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '-0.75rem', marginBottom: '1.5rem' }}>
            Choose a repayment plan matching the borrower’s cash flow preference. All schemes comply with the 75% LTV regulatory ceiling.
          </p>
        </div>

        {/* Loading State */}
        {schemesLoading && (
          <div className="schemes-loading-box">
            <div className="spinner"></div>
            <span>Fetching approved loan schemes from Yellow Metal server...</span>
          </div>
        )}

        {/* Error State */}
        {schemesError && !schemesLoading && (
          <div className="schemes-error-box">
            <span>Failed to load loan schemes: {schemesError}</span>
          </div>
        )}

        {/* Scheme Cards Grid */}
        {!schemesLoading && !schemesError && (
          <div className="schemes-grid">
            {loanSchemes.map((scheme) => (
              <SchemePlanCard
                key={scheme.planId}
                scheme={scheme}
                isSelected={selectedPlanId === scheme.planId}
                onSelect={(s) => onSelectScheme(s.planId)}
                goldMarketValueINR={goldMarketValueINR}
              />
            ))}
          </div>
        )}
      </div>

      {/* Action Footer Navigation */}
      <div className="calculator-actions">
        <button
          type="button"
          className="btn-secondary"
          onClick={onBack}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="19" y1="12" x2="5" y2="12"></line>
            <polyline points="12 19 5 12 12 5"></polyline>
          </svg>
          <span>Edit Collateral Details</span>
        </button>

        <button
          type="button"
          className="btn-primary btn-gold"
          disabled={!selectedPlanId || !isCalculable}
          onClick={onNext}
          title={!selectedPlanId ? 'Please select a loan scheme to proceed' : 'Proceed to Application Review'}
        >
          <span>Proceed to Application Review</span>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="5" y1="12" x2="19" y2="12"></line>
            <polyline points="12 5 19 12 12 19"></polyline>
          </svg>
        </button>
      </div>
    </div>
  );
};

export default Step2_LoanCalculator;
