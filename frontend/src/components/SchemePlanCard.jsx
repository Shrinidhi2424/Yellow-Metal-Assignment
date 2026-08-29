import React from 'react';
import { calculateMaxEligibleLoan, calculateEffectiveLtv, formatINR } from '../utils/calculations';

/**
 * SchemePlanCard Component
 * Interactive selectable card for individual gold loan schemes.
 *
 * @param {object} scheme - Scheme data { planId, planName, baseInterestRate, maxLtvCap, tenureMonths, description }
 * @param {boolean} isSelected - Whether this card is currently chosen
 * @param {Function} onSelect - Callback when card is clicked
 * @param {number} [goldMarketValueINR] - Total collateral market value for live scheme-specific loan calculation
 */
const SchemePlanCard = ({
  scheme,
  isSelected,
  onSelect,
  goldMarketValueINR,
}) => {
  const { planName, baseInterestRate, maxLtvCap, tenureMonths, description } = scheme;
  
  // Calculate scheme-specific max loan amount
  const effectiveLtv = calculateEffectiveLtv(maxLtvCap);
  const schemeMaxLoan = goldMarketValueINR ? calculateMaxEligibleLoan(goldMarketValueINR, effectiveLtv) : null;
  const ltvPercent = Math.round(effectiveLtv * 100);

  return (
    <div
      className={`scheme-card ${isSelected ? 'selected' : ''}`}
      onClick={() => onSelect(scheme)}
      role="radio"
      aria-checked={isSelected}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(scheme);
        }
      }}
    >
      {/* Selection Radio / Checkmark Icon */}
      <div className="scheme-header">
        <div className="scheme-title-wrap">
          <h3 className="scheme-name">{planName}</h3>
          {tenureMonths && (
            <span className="badge badge-gold" style={{ fontSize: '0.7rem' }}>
              {tenureMonths} Months Tenure
            </span>
          )}
        </div>
        <div className={`scheme-radio ${isSelected ? 'checked' : ''}`}>
          {isSelected && (
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
          )}
        </div>
      </div>

      {/* Scheme Description */}
      <p className="scheme-desc">{description}</p>

      {/* Scheme Metrics Grid */}
      <div className="scheme-metrics">
        <div className="metric-box">
          <span className="metric-label">Base Interest Rate</span>
          <span className="metric-value interest-rate">
            <strong>{baseInterestRate}%</strong> <span className="metric-unit">p.a.</span>
          </span>
        </div>
        <div className="metric-box">
          <span className="metric-label">Max LTV Cap</span>
          <span className="metric-value ltv-cap">
            <strong>{ltvPercent}%</strong> <span className="metric-unit">of gold value</span>
          </span>
        </div>
      </div>

      {/* Scheme-Specific Max Loan Valuation Box */}
      <div className="scheme-loan-offer">
        <span className="offer-label">Max Eligible Loan on this Plan:</span>
        <span className="offer-value">{formatINR(schemeMaxLoan)}</span>
      </div>

      {/* Bottom Select Action Indicator */}
      <div className="scheme-action-hint">
        {isSelected ? (
          <span className="action-selected">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
            Plan Selected
          </span>
        ) : (
          <span className="action-select">Click to Select Scheme →</span>
        )}
      </div>
    </div>
  );
};

export default SchemePlanCard;
