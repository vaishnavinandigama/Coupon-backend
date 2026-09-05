const { purchaseCoupon } = require('../services/orderService');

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

module.exports = { createOrder };