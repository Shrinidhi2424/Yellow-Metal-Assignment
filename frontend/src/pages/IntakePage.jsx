import React, { useState, useEffect } from 'react';
import StepIndicator from '../components/StepIndicator';
import Step1_CustomerForm from '../components/Step1_CustomerForm';
import Step2_LoanCalculator from '../components/Step2_LoanCalculator';
import Step3_Submission from '../components/Step3_Submission';
import ConfirmationView from '../components/ConfirmationView';
import { fetchLoanSchemes } from '../api/apiClient';

/**
 * IntakePage Component
 * Main wizard orchestrating the 3-step Gold Loan evaluation & submission flow.
 */
const IntakePage = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    customerName: '',
    mobileNumber: '',
    grossWeightGrams: '',
    netWeightGrams: '',
    purityKarat: 22,
  });
  const [selectedPlanId, setSelectedPlanId] = useState('PLAN_BULLET_01');

  // Submission Result State
  const [submissionResult, setSubmissionResult] = useState(null);

  // Loan Schemes Server Data
  const [loanSchemes, setLoanSchemes] = useState([]);
  const [schemesLoading, setSchemesLoading] = useState(true);
  const [schemesError, setSchemesError] = useState(null);
  const [goldPricePerGram, setGoldPricePerGram] = useState(6500);

  // Fetch schemes from backend on mount
  useEffect(() => {
    let isMounted = true;

    fetchLoanSchemes()
      .then((res) => {
        if (isMounted && res && res.data) {
          setLoanSchemes(res.data);
          if (res.meta && res.meta.goldPricePerGramINR) {
            setGoldPricePerGram(res.meta.goldPricePerGramINR);
          }
          if (res.data.length > 0) {
            setSelectedPlanId((prev) => prev || res.data[0].planId);
          }
          setSchemesLoading(false);
        }
      })
      .catch((err) => {
        if (isMounted) {
          setSchemesError(err.message || 'Failed to load loan schemes');
          setSchemesLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // Handler: Advance from Step 1 to Step 2
  const handleStep1Next = (step1Data) => {
    setFormData((prev) => ({
      ...prev,
      ...step1Data,
    }));
    setCurrentStep(2);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Handler: Advance from Step 2 to Step 3
  const handleStep2Next = () => {
    setCurrentStep(3);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Handler: Submission Success
  const handleSubmissionSuccess = (leadData) => {
    setSubmissionResult(leadData);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Handler: Reset Wizard to Step 1
  const handleReset = () => {
    setFormData({
      customerName: '',
      mobileNumber: '',
      grossWeightGrams: '',
      netWeightGrams: '',
      purityKarat: 22,
    });
    setSubmissionResult(null);
    setCurrentStep(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="intake-page">
      {/* If already submitted, show full Confirmation View */}
      {submissionResult ? (
        <ConfirmationView
          submissionResult={submissionResult}
          onReset={handleReset}
        />
      ) : (
        <>
          {/* Step Progression Bar */}
          <StepIndicator
            currentStep={currentStep}
            onStepClick={(stepNumber) => {
              if (stepNumber === 1) setCurrentStep(1);
              if (stepNumber === 2 && formData.customerName && formData.netWeightGrams) setCurrentStep(2);
              if (stepNumber === 3 && formData.customerName && selectedPlanId) setCurrentStep(3);
            }}
          />

          {/* Step 1: Customer & Collateral Details Form */}
          {currentStep === 1 && (
            <Step1_CustomerForm
              initialData={formData}
              onNext={handleStep1Next}
            />
          )}

          {/* Step 2: Live Dynamic Calculator & Scheme Selection */}
          {currentStep === 2 && (
            <Step2_LoanCalculator
              formData={formData}
              loanSchemes={loanSchemes}
              schemesLoading={schemesLoading}
              schemesError={schemesError}
              selectedPlanId={selectedPlanId}
              onSelectScheme={(planId) => setSelectedPlanId(planId)}
              onBack={() => setCurrentStep(1)}
              onNext={handleStep2Next}
              goldPricePerGram={goldPricePerGram}
            />
          )}

          {/* Step 3: Application Review & Submission */}
          {currentStep === 3 && (
            <Step3_Submission
              formData={formData}
              loanSchemes={loanSchemes}
              selectedPlanId={selectedPlanId}
              onBack={() => setCurrentStep(2)}
              onSuccess={handleSubmissionSuccess}
              goldPricePerGram={goldPricePerGram}
            />
          )}
        </>
      )}
    </div>
  );
};

export default IntakePage;
