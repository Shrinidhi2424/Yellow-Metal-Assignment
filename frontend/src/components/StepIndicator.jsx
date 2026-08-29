import React from 'react';

/**
 * StepIndicator Component
 * Visual horizontal progression indicator for the 3-step intake workflow.
 *
 * @param {number} currentStep - 1, 2, or 3
 * @param {Function} [onStepClick] - Optional navigation to completed steps
 */
const StepIndicator = ({ currentStep = 1, onStepClick }) => {
  const steps = [
    { number: 1, title: 'Customer & Collateral', subtitle: 'Basic Details' },
    { number: 2, title: 'Loan Calculator', subtitle: 'Scheme Selection' },
    { number: 3, title: 'Offer & Confirmation', subtitle: 'Application ID' },
  ];

  return (
    <div className="step-indicator-container">
      <div className="step-indicator">
        {steps.map((step, index) => {
          const isCompleted = currentStep > step.number;
          const isActive = currentStep === step.number;
          const isPending = currentStep < step.number;

          return (
            <React.Fragment key={step.number}>
              {/* Step Item */}
              <div
                className={`step-item ${isActive ? 'active' : ''} ${isCompleted ? 'completed' : ''} ${isPending ? 'pending' : ''}`}
                onClick={() => isCompleted && onStepClick && onStepClick(step.number)}
                style={{ cursor: isCompleted ? 'pointer' : 'default' }}
              >
                <div className="step-badge">
                  {isCompleted ? (
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                  ) : (
                    step.number
                  )}
                </div>
                <div className="step-text">
                  <span className="step-title">{step.title}</span>
                  <span className="step-subtitle">{step.subtitle}</span>
                </div>
              </div>

              {/* Step Connector Line */}
              {index < steps.length - 1 && (
                <div className={`step-connector ${currentStep > step.number ? 'completed' : ''}`} />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

export default StepIndicator;
