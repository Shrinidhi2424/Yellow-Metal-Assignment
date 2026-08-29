const mongoose = require('mongoose');

/**
 * Lead Schema
 * Stores gold loan lead submissions with collateral details, server-calculated financial values,
 * scheme selections, and submission timestamps.
 */
const leadSchema = new mongoose.Schema(
  {
    applicationId: {
      type: String,
      required: [true, 'applicationId is required'],
      unique: true,
      trim: true,
      index: true,
    },
    customerName: {
      type: String,
      required: [true, 'customerName is required'],
      trim: true,
    },
    mobileNumber: {
      type: String,
      required: [true, 'mobileNumber is required'],
      trim: true,
      match: [/^\d{10}$/, 'mobileNumber must be a valid 10-digit format'],
    },
    grossWeightGrams: {
      type: Number,
      required: [true, 'grossWeightGrams is required'],
      min: [0.001, 'grossWeightGrams must be greater than 0'],
    },
    netWeightGrams: {
      type: Number,
      required: [true, 'netWeightGrams is required'],
      min: [0.001, 'netWeightGrams must be greater than 0'],
    },
    purityKarat: {
      type: Number,
      required: [true, 'purityKarat is required'],
      enum: {
        values: [18, 22, 24],
        message: '{VALUE} is not a supported karat purity. Must be 18, 22, or 24',
      },
    },
    pureGoldWeightGrams: {
      type: Number,
      required: [true, 'pureGoldWeightGrams is required'],
      min: [0.001, 'pureGoldWeightGrams must be greater than 0'],
    },
    goldMarketValueINR: {
      type: Number,
      required: [true, 'goldMarketValueINR is required'],
      min: [0, 'goldMarketValueINR cannot be negative'],
    },
    goldPricePerGramUsed: {
      type: Number,
      required: [true, 'goldPricePerGramUsed is required'],
      min: [0, 'goldPricePerGramUsed cannot be negative'],
    },
    maxEligibleLoanINR: {
      type: Number,
      required: [true, 'maxEligibleLoanINR is required'],
      min: [0, 'maxEligibleLoanINR cannot be negative'],
    },
    selectedPlanId: {
      type: String,
      required: [true, 'selectedPlanId is required'],
      trim: true,
    },
    selectedPlanName: {
      type: String,
      required: [true, 'selectedPlanName is required'],
      trim: true,
    },
    status: {
      type: String,
      default: 'SUBMITTED',
      enum: {
        values: ['SUBMITTED'],
        message: 'Status must be SUBMITTED',
      },
      index: true,
    },
    submittedAt: {
      type: Date,
      required: [true, 'submittedAt is required'],
      default: Date.now,
      index: true,
    },
  },
  {
    timestamps: true,
    strict: true,
  }
);

// Compound indexes for performant deduplication and dashboard queries
leadSchema.index({ mobileNumber: 1, submittedAt: -1 });
leadSchema.index({ status: 1, submittedAt: -1 });

const Lead = mongoose.model('Lead', leadSchema);

module.exports = Lead;
