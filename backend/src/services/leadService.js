const Lead = require('../models/Lead');

/**
 * Lead Service
 * Handles MongoDB persistence and retrieval operations for gold loan leads.
 */

/**
 * Create and persist a new Lead document
 * @param {object} leadData
 * @returns {Promise<Document>}
 */
const createLead = async (leadData) => {
  return await Lead.create(leadData);
};

/**
 * Retrieve all submitted leads sorted by newest first
 * @param {object} [filter={}]
 * @returns {Promise<Array<object>>}
 */
const getLeads = async (filter = {}) => {
  const query = {
    status: 'SUBMITTED',
    ...filter,
  };

  return await Lead.find(query)
    .sort({ submittedAt: -1 })
    .lean();
};

module.exports = {
  createLead,
  getLeads,
};
