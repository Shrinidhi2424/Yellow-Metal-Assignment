const express = require('express');
const cors = require('cors');
const errorHandler = require('./middleware/errorHandler');

const app = express();

// Security & Parsing Middleware
app.use(cors({
  origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  credentials: true,
}));

app.use(express.json());

// Health Check Endpoint
app.get('/api/v1/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    service: 'Yellow Metal Gold Loan API',
  });
});

// Routes
const loanSchemesRoutes = require('./routes/loanSchemes.routes');
const leadsRoutes = require('./routes/leads.routes');

app.use('/api/v1/loan-schemes', loanSchemesRoutes);
app.use('/api/v1/leads', leadsRoutes);

// 404 Handler for undefined routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: `Cannot ${req.method} ${req.originalUrl}`,
    },
  });
});

// Centralized Error Handler (must be last middleware)
app.use(errorHandler);

module.exports = app;
