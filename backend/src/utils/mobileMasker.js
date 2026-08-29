/**
 * Mask a 10-digit mobile number for privacy preservation in partner/admin views
 * Example: '9876543210' -> '9876XXXX10' (first 4 + 'XXXX' + last 2)
 *
 * @param {string|number} mobile
 * @returns {string}
 */
const maskMobile = (mobile) => {
  if (!mobile) return '';
  const str = String(mobile).trim();
  if (str.length === 10) {
    return `${str.slice(0, 4)}XXXX${str.slice(8)}`;
  }
  // Fallback for non-standard lengths if encountered
  if (str.length > 4) {
    return `${str.slice(0, 2)}****${str.slice(-2)}`;
  }
  return '******';
};

module.exports = {
  maskMobile,
};
