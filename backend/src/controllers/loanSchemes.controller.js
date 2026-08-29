const { getAllLoanSchemes, getGoldPricePerGram } = require('../config/loanSchemes');

/**
 * Controller: Retrieve available loan schemes and active gold pricing reference
 * Route: GET /api/v1/loan-schemes
 */
const getLoanSchemes = (req, res, next) => {
  try {
    const schemes = getAllLoanSchemes();
    const goldPricePerGram = getGoldPricePerGram();

    res.status(200).json({
      success: true,
      data: schemes,
      meta: {
        regulatoryLtvCeiling: 0.75,
        goldPricePerGramINR: goldPricePerGram,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getLoanSchemes,
};
