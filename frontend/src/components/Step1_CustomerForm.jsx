import React, { useState, useEffect } from 'react';

/**
 * Step 1 Form Component: Customer & Gold Collateral Details
 * Captures and validates borrower profile and physical collateral parameters.
 *
 * @param {object} initialData - Existing form values
 * @param {Function} onNext - Callback to advance to Step 2 with valid data
 */
const Step1_CustomerForm = ({ initialData, onNext }) => {
  const [formData, setFormData] = useState({
    customerName: initialData?.customerName || '',
    mobileNumber: initialData?.mobileNumber || '',
    grossWeightGrams: initialData?.grossWeightGrams || '',
    netWeightGrams: initialData?.netWeightGrams || '',
    purityKarat: initialData?.purityKarat !== undefined ? Number(initialData.purityKarat) : 22,
  });

  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  // Real-time validation runner
  const validate = (values) => {
    const errs = {};

    // Customer Name
    if (!values.customerName || !values.customerName.trim()) {
      errs.customerName = 'Customer name is required';
    } else if (values.customerName.trim().length < 2) {
      errs.customerName = 'Please enter a valid full name';
    }

    // Mobile Number (Strict 10 digits)
    if (!values.mobileNumber) {
      errs.mobileNumber = 'Mobile number is required';
    } else if (!/^\d{10}$/.test(values.mobileNumber.trim())) {
      errs.mobileNumber = 'Enter a valid 10-digit mobile number';
    }

    // Gross Weight
    const gross = parseFloat(values.grossWeightGrams);
    if (!values.grossWeightGrams || isNaN(gross)) {
      errs.grossWeightGrams = 'Gross weight is required';
    } else if (gross <= 0) {
      errs.grossWeightGrams = 'Gross weight must be greater than 0';
    }

    // Net Weight & Net <= Gross Constraint
    const net = parseFloat(values.netWeightGrams);
    if (!values.netWeightGrams || isNaN(net)) {
      errs.netWeightGrams = 'Net weight is required';
    } else if (net <= 0) {
      errs.netWeightGrams = 'Net weight must be greater than 0';
    } else if (!isNaN(gross) && gross > 0 && net > gross) {
      errs.netWeightGrams = 'Net weight cannot exceed gross collateral weight';
    }

    // Purity Karat
    const purity = Number(values.purityKarat);
    if (![18, 22, 24].includes(purity)) {
      errs.purityKarat = 'Purity must be 18K, 22K, or 24K';
    }

    return errs;
  };

  useEffect(() => {
    setErrors(validate(formData));
  }, [formData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    let sanitizedValue = value;

    // Mobile number: only permit digits, max 10 chars
    if (name === 'mobileNumber') {
      sanitizedValue = value.replace(/\D/g, '').slice(0, 10);
    }

    setFormData((prev) => ({
      ...prev,
      [name]: sanitizedValue,
    }));
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Mark all fields as touched
    setTouched({
      customerName: true,
      mobileNumber: true,
      grossWeightGrams: true,
      netWeightGrams: true,
      purityKarat: true,
    });

    const currentErrors = validate(formData);
    if (Object.keys(currentErrors).length === 0) {
      onNext({
        customerName: formData.customerName.trim(),
        mobileNumber: formData.mobileNumber.trim(),
        grossWeightGrams: parseFloat(formData.grossWeightGrams),
        netWeightGrams: parseFloat(formData.netWeightGrams),
        purityKarat: Number(formData.purityKarat),
      });
    }
  };

  const grossNum = parseFloat(formData.grossWeightGrams);
  const netNum = parseFloat(formData.netWeightGrams);
  const stoneDeduction = !isNaN(grossNum) && !isNaN(netNum) && grossNum >= netNum ? (grossNum - netNum).toFixed(3) : null;
  const isFormValid = Object.keys(errors).length === 0 && formData.customerName && formData.mobileNumber && formData.grossWeightGrams && formData.netWeightGrams;

  return (
    <div className="form-card">
      <div className="form-header">
        <h2 className="form-title">Enter Customer & Collateral Details</h2>
        <p className="form-subtitle">
          All calculations are verified by RBI regulatory gold valuation guidelines.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="intake-form">
        {/* Section 1: Customer Profile */}
        <div className="form-section-title">
          <span className="section-number">01</span> Customer Information
        </div>

        <div className="form-grid-2">
          {/* Customer Name */}
          <div className={`form-group ${touched.customerName && errors.customerName ? 'has-error' : ''}`}>
            <label htmlFor="customerName" className="form-label">
              Customer Full Name <span className="req-star">*</span>
            </label>
            <div className="input-wrapper">
              <input
                id="customerName"
                name="customerName"
                type="text"
                className="form-input"
                placeholder="e.g. Rahul Sharma"
                value={formData.customerName}
                onChange={handleChange}
                onBlur={handleBlur}
                autoComplete="name"
              />
            </div>
            {touched.customerName && errors.customerName && (
              <div className="form-error-msg">{errors.customerName}</div>
            )}
          </div>

          {/* Mobile Number */}
          <div className={`form-group ${touched.mobileNumber && errors.mobileNumber ? 'has-error' : ''}`}>
            <label htmlFor="mobileNumber" className="form-label">
              Mobile Number (10 Digits) <span className="req-star">*</span>
            </label>
            <div className="input-wrapper input-with-prefix">
              <span className="input-prefix">+91</span>
              <input
                id="mobileNumber"
                name="mobileNumber"
                type="tel"
                className="form-input"
                placeholder="9876543210"
                value={formData.mobileNumber}
                onChange={handleChange}
                onBlur={handleBlur}
                maxLength={10}
                autoComplete="tel"
              />
            </div>
            {touched.mobileNumber && errors.mobileNumber && (
              <div className="form-error-msg">{errors.mobileNumber}</div>
            )}
          </div>
        </div>

        {/* Section 2: Gold Collateral Metrics */}
        <div className="form-section-title" style={{ marginTop: '2rem' }}>
          <span className="section-number">02</span> Collateral Specifications
        </div>

        <div className="form-grid-3">
          {/* Gross Weight */}
          <div className={`form-group ${touched.grossWeightGrams && errors.grossWeightGrams ? 'has-error' : ''}`}>
            <label htmlFor="grossWeightGrams" className="form-label">
              Gross Weight (grams) <span className="req-star">*</span>
            </label>
            <div className="input-wrapper input-with-suffix">
              <input
                id="grossWeightGrams"
                name="grossWeightGrams"
                type="number"
                step="0.001"
                min="0.001"
                className="form-input"
                placeholder="50.00"
                value={formData.grossWeightGrams}
                onChange={handleChange}
                onBlur={handleBlur}
              />
              <span className="input-suffix">g</span>
            </div>
            {touched.grossWeightGrams && errors.grossWeightGrams && (
              <div className="form-error-msg">{errors.grossWeightGrams}</div>
            )}
          </div>

          {/* Net Weight */}
          <div className={`form-group ${touched.netWeightGrams && errors.netWeightGrams ? 'has-error' : ''}`}>
            <label htmlFor="netWeightGrams" className="form-label">
              Net Weight (grams) <span className="req-star">*</span>
            </label>
            <div className="input-wrapper input-with-suffix">
              <input
                id="netWeightGrams"
                name="netWeightGrams"
                type="number"
                step="0.001"
                min="0.001"
                className="form-input"
                placeholder="45.00"
                value={formData.netWeightGrams}
                onChange={handleChange}
                onBlur={handleBlur}
              />
              <span className="input-suffix">g</span>
            </div>
            {touched.netWeightGrams && errors.netWeightGrams && (
              <div className="form-error-msg">{errors.netWeightGrams}</div>
            )}
          </div>

          {/* Purity Karat Dropdown */}
          <div className={`form-group ${touched.purityKarat && errors.purityKarat ? 'has-error' : ''}`}>
            <label htmlFor="purityKarat" className="form-label">
              Gold Purity (Karat) <span className="req-star">*</span>
            </label>
            <div className="input-wrapper">
              <select
                id="purityKarat"
                name="purityKarat"
                className="form-select"
                value={formData.purityKarat}
                onChange={handleChange}
                onBlur={handleBlur}
              >
                <option value={18}>18K — 75.0% Pure</option>
                <option value={22}>22K — 91.67% Standard Jewellery</option>
                <option value={24}>24K — 99.9% Pure Bullion</option>
              </select>
            </div>
            {touched.purityKarat && errors.purityKarat && (
              <div className="form-error-msg">{errors.purityKarat}</div>
            )}
          </div>
        </div>

        {/* Live Collateral Summary Badge */}
        {stoneDeduction !== null && parseFloat(stoneDeduction) > 0 && (
          <div className="collateral-preview-badge">
            <span className="preview-label">Estimated Stone / Impurity Deduction:</span>
            <span className="preview-value"><strong>{stoneDeduction} g</strong> (Gross - Net)</span>
          </div>
        )}

        {/* Actions */}
        <div className="form-actions" style={{ marginTop: '2.5rem' }}>
          <button
            type="submit"
            className="btn-primary btn-gold"
            disabled={!isFormValid}
            title={!isFormValid ? 'Please complete all required fields accurately' : 'Proceed to Loan Calculator'}
          >
            <span>Calculate Loan Offer</span>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="5" y1="12" x2="19" y2="12"></line>
              <polyline points="12 5 19 12 12 19"></polyline>
            </svg>
          </button>
        </div>
      </form>
    </div>
  );
};

export default Step1_CustomerForm;
