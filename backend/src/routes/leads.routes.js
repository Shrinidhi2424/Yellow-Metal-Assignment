const express = require('express');
const validateLeadSubmission = require('../middleware/validateLeadSubmission');
const { submitLead, getLeads } = require('../controllers/leads.controller');

const router = express.Router();

// POST /api/v1/leads/submit
router.post('/submit', validateLeadSubmission, submitLead);

// GET /api/v1/leads
router.get('/', getLeads);

module.exports = router;
