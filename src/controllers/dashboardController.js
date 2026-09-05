const { getSellerDashboard, getBuyerDashboard } = require('../services/dashboardService');

const sellerDashboard = async (req, res) => {
  try {
    const data = await getSellerDashboard(req.user._id);
    res.status(200).json(data);
  } catch (error) {
    const statusCode = error.statusCode || 500;
    res.status(statusCode).json({ message: error.message || 'Something went wrong' });
  }
};

const buyerDashboard = async (req, res) => {
  try {
    const data = await getBuyerDashboard(req.user._id);
    res.status(200).json(data);
  } catch (error) {
    const statusCode = error.statusCode || 500;
    res.status(statusCode).json({ message: error.message || 'Something went wrong' });
  }
};

module.exports = { sellerDashboard, buyerDashboard };