const crypto = require('crypto');

/**
 * Generate a unique, readable Application ID for submitted gold loan leads
 * Format: YM-YYYYMMDD-XXXXX (e.g. YM-20240829-A7F3K)
 * @returns {string}
 */
const generateApplicationId = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const datePart = `${year}${month}${day}`;

  // 5-character random alphanumeric string (uppercase)
  const randomSuffix = crypto.randomBytes(3).toString('hex').slice(0, 5).toUpperCase();

  return `YM-${datePart}-${randomSuffix}`;
};

module.exports = {
  generateApplicationId,
};
