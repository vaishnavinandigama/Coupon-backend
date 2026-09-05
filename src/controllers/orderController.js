const { purchaseCoupon, getBuyerOrders, getSellerOrders } = require('../services/orderService');

const createOrder = async (req, res) => {
  try {
    const { couponId } = req.body;

    if (!couponId) {
      return res.status(400).json({ message: 'couponId is required' });
    }

    const order = await purchaseCoupon({ buyerId: req.user._id, couponId });

    res.status(201).json({
      message: 'Purchase successful',
      order,
    });
  } catch (error) {
    const statusCode = error.statusCode || 500;
    res.status(statusCode).json({ message: error.message || 'Something went wrong' });
  }
};

const myPurchases = async (req, res) => {
  try {
    const orders = await getBuyerOrders(req.user._id);
    res.status(200).json({ count: orders.length, orders });
  } catch (error) {
    const statusCode = error.statusCode || 500;
    res.status(statusCode).json({ message: error.message || 'Something went wrong' });
  }
};

const mySales = async (req, res) => {
  try {
    const orders = await getSellerOrders(req.user._id);
    res.status(200).json({ count: orders.length, orders });
  } catch (error) {
    const statusCode = error.statusCode || 500;
    res.status(statusCode).json({ message: error.message || 'Something went wrong' });
  }
};

module.exports = { createOrder, myPurchases, mySales };