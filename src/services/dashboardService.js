const Coupon = require('../models/Coupon');
const Order = require('../models/Order');

const getSellerDashboard = async (sellerId) => {
  const coupons = await Coupon.find({ seller: sellerId });
  const sales = await Order.find({ seller: sellerId, paymentStatus: 'paid' });

  const totalEarnings = sales.reduce((sum, order) => sum + order.amount, 0);

  return {
    totalUploads: coupons.length,
    totalSold: sales.length,
    totalEarnings,
    coupons,
  };
};

const getBuyerDashboard = async (buyerId) => {
  const purchases = await Order.find({ buyer: buyerId, paymentStatus: 'paid' })
    .populate('coupon', 'brand category discountValue expiryDate +code');

  const totalSpent = purchases.reduce((sum, order) => sum + order.amount, 0);

  return {
    totalPurchases: purchases.length,
    totalSpent,
    purchases,
  };
};

module.exports = { getSellerDashboard, getBuyerDashboard };