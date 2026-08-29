import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { formatINR, formatGrams } from '../utils/calculations';

/**
 * ConfirmationView Component
 * Displayed upon successful loan application submission (HTTP 201).
 * Features prominent Application ID display, clipboard copy, and next action navigation.
 *
 * @param {object} submissionResult - Server response data { applicationId, customerName, pureGoldWeightGrams, maxEligibleLoanINR, selectedPlanName, status, submittedAt }
 * @param {Function} onReset - Callback to submit a new application
 */
const ConfirmationView = ({ submissionResult, onReset }) => {
  const [copied, setCopied] = useState(false);

  const {
    applicationId,
    customerName,
    pureGoldWeightGrams,
    maxEligibleLoanINR,
    selectedPlanName,
    submittedAt,
  } = submissionResult;

  const handleCopyId = () => {
    if (applicationId) {
      navigator.clipboard.writeText(applicationId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const formattedDate = submittedAt ? new Date(submittedAt).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }) : 'Just now';

  return (
    <div className="confirmation-card">
      {/* Success Badge & Header */}
      <div className="confirmation-hero">
        <div className="success-icon-wrap">
          <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12"></polyline>
          </svg>
        </div>
        <span className="badge badge-success" style={{ marginBottom: '0.75rem' }}>
          Application Successfully Logged
        </span>
        <h2 className="confirmation-title">
          Loan Application Submitted!
        </h2>
        <p className="confirmation-subtitle">
          Your preliminary gold loan request has been recorded into the NBFC evaluation pipeline with status <strong className="text-gold">SUBMITTED</strong>.
        </p>
      </div>

      {/* Prominent Application ID Box */}
      <div className="application-id-box">
        <div className="id-label">Official Application ID</div>
        <div className="id-value-row">
          <span className="id-code">{applicationId}</span>
          <button
            type="button"
            className="btn-copy"
            onClick={handleCopyId}
            title="Copy Application ID to clipboard"
          >
            {copied ? (
              <>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
                <span>Copied!</span>
              </>
            ) : (
              <>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                </svg>
                <span>Copy ID</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Application Snapshot Details Grid */}
      <div className="confirmation-summary-grid">
        <div className="summary-item">
          <span className="item-label">Customer Name</span>
          <span className="item-value">{customerName}</span>
        </div>
        <div className="summary-item">
          <span className="item-label">Pure Gold Assessed</span>
          <span className="item-value">{formatGrams(pureGoldWeightGrams)}</span>
        </div>
        <div className="summary-item">
          <span className="item-label">Selected Loan Scheme</span>
          <span className="item-value">{selectedPlanName}</span>
        </div>
        <div className="summary-item">
          <span className="item-label">Maximum Loan Offer</span>
          <span className="item-value loan-gold-text" style={{ fontSize: '1.25rem' }}>
            {formatINR(maxEligibleLoanINR)}
          </span>
        </div>
        <div className="summary-item">
          <span className="item-label">Submission Timestamp</span>
          <span className="item-value" style={{ fontSize: '0.85rem' }}>{formattedDate}</span>
        </div>
        <div className="summary-item">
          <span className="item-label">Application Status</span>
          <span className="item-value">
            <span className="badge badge-gold">SUBMITTED</span>
          </span>
        </div>
      </div>

      {/* Next Actions */}
      <div className="confirmation-actions">
        <button
          type="button"
          className="btn-secondary"
          onClick={onReset}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
          <span>Submit Another Application</span>
        </button>

        <Link to="/dashboard" className="btn-primary btn-gold">
          <span>View in Partner Dashboard</span>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="5" y1="12" x2="19" y2="12"></line>
            <polyline points="12 5 19 12 12 19"></polyline>
          </svg>
        </Link>
      </div>
    </div>
  );
};

export default ConfirmationView;
