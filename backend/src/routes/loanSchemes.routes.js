const express = require('express');
const { getLoanSchemes } = require('../controllers/loanSchemes.controller');

const router = express.Router();

// GET /api/v1/loan-schemes
router.get('/', getLoanSchemes);

module.exports = router;
