const { startPurchase, verifyPayment, cancelPurchase, getBuyerOrders, getSellerOrders } = require('../services/orderService');

const sendError = (res, error) => {
  res.status(error.statusCode || 500).json({ message: error.message || 'Something went wrong' });
};

const createOrder = async (req, res) => {
  try {
    const { couponId } = req.body;
    if (!couponId) {
      return res.status(400).json({ message: 'couponId is required' });
    }
    const checkout = await startPurchase({ buyerId: req.user._id, couponId });
    res.status(201).json({ checkout });
  } catch (error) {
    sendError(res, error);
  }
};

const verifyOrder = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    const order = await verifyPayment({
      buyerId: req.user._id,
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
      signature: razorpay_signature,
    });
    res.status(200).json({ message: 'Purchase successful', order });
  } catch (error) {
    sendError(res, error);
  }
};

const cancelOrder = async (req, res) => {
  try {
    await cancelPurchase({ buyerId: req.user._id, razorpayOrderId: req.body.razorpayOrderId });
    res.status(200).json({ message: 'Payment cancelled' });
  } catch (error) {
    sendError(res, error);
  }
};

const myPurchases = async (req, res) => {
  try {
    const orders = await getBuyerOrders(req.user._id);
    res.status(200).json({ count: orders.length, orders });
  } catch (error) {
    sendError(res, error);
  }
};

const mySales = async (req, res) => {
  try {
    const orders = await getSellerOrders(req.user._id);
    res.status(200).json({ count: orders.length, orders });
  } catch (error) {
    sendError(res, error);
  }
};

module.exports = { createOrder, verifyOrder, cancelOrder, myPurchases, mySales };
