const dotenv = require('dotenv');

// Load environment configuration
dotenv.config();

const app = require('./src/app');
const connectDB = require('./src/config/db');

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    // Establish database connection first
    await connectDB();

    const server = app.listen(PORT, () => {
      console.log(`[Server] Yellow Metal Gold Loan API running on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
    });

    return server;
  } catch (err) {
    console.error('[Server Error] Failed to start server:', err.message);
  }
};

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error('[Server Error] Unhandled Rejection:', err);
});

// Start if executed directly
if (require.main === module) {
  startServer();
}

module.exports = { app, startServer };
