const Lead = require('../models/Lead');

/**
 * Deduplication Service
 * Enforces the business rule: Reject lead submission if the same mobileNumber has submitted
 * an application within the last 7 days (rolling 168-hour window).
 */

const DEDUPLICATION_WINDOW_MS = 7 * 24 * 60 * 60 * 1000; // 7 days in milliseconds

/**
 * Checks whether a given mobile number has submitted an application within the past 7 days.
 * 
 * @param {string} mobileNumber - 10-digit mobile number
 * @returns {Promise<{ isDuplicate: boolean, existingLead: object | null, message?: string }>}
 */
const checkDuplicate = async (mobileNumber) => {
  if (!mobileNumber) {
    return { isDuplicate: false, existingLead: null };
  }

  const sanitizedMobile = String(mobileNumber).trim();
  const cutoffDate = new Date(Date.now() - DEDUPLICATION_WINDOW_MS);

  // Query database using compound index { mobileNumber: 1, submittedAt: -1 }
  const existingLead = await Lead.findOne({
    mobileNumber: sanitizedMobile,
    status: 'SUBMITTED',
    submittedAt: { $gte: cutoffDate },
  })
    .select('_id applicationId mobileNumber submittedAt status')
    .sort({ submittedAt: -1 })
    .lean();

  if (existingLead) {
    const submissionDate = new Date(existingLead.submittedAt);
    const formattedDate = submissionDate.toISOString().split('T')[0];
    return {
      isDuplicate: true,
      existingLead,
      message: `A loan application with mobile number ${sanitizedMobile} was already submitted on ${formattedDate} (Application ID: ${existingLead.applicationId}). Only one application is permitted per 7 days.`,
    };
  }

  return {
    isDuplicate: false,
    existingLead: null,
  };
};

module.exports = {
  DEDUPLICATION_WINDOW_MS,
  checkDuplicate,
};
