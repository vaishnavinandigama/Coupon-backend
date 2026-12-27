const Order = require('../models/Order');
const Coupon = require('../models/Coupon');
const { startOfToday } = require('../utils/couponRules');
const { createRazorpayOrder, isValidSignature } = require('../utils/razorpay');
const { releaseExpired } = require('../utils/reservations');

const HOLD_MINUTES = 10;

const fail = (statusCode, message) => Object.assign(new Error(message), { statusCode });

const releaseCoupon = (couponId, buyerId) =>
  Coupon.updateOne(
    { _id: couponId, status: 'reserved', reservedBy: buyerId },
    { $set: { status: 'approved' }, $unset: { reservedBy: 1, reservedUntil: 1 } }
  );

// Step 1: hold the coupon and create a Razorpay order. No code is returned here.
const startPurchase = async ({ buyerId, couponId }) => {
  await releaseExpired();

  const coupon = await Coupon.findOneAndUpdate(
    {
      _id: couponId,
      seller: { $ne: buyerId },
      expiryDate: { $gte: startOfToday() },
      $or: [{ status: 'approved' }, { status: 'reserved', reservedBy: buyerId }],
    },
    { status: 'reserved', reservedBy: buyerId, reservedUntil: new Date(Date.now() + HOLD_MINUTES * 60000) },
    { returnDocument: 'after' }
  );
  if (!coupon) {
    throw fail(409, 'This coupon is not available for you to buy');
  }

  try {
    const payment = await createRazorpayOrder(coupon.price);
    await Order.create({
      buyer: buyerId,
      seller: coupon.seller,
      coupon: coupon._id,
      amount: coupon.price,
      razorpayOrderId: payment.razorpayOrderId,
    });
    return payment;
  } catch (error) {
    await releaseCoupon(couponId, buyerId);
    throw error;
  }
};

// Step 2: check Razorpay's signature, then mark the coupon sold and reveal the code.
const verifyPayment = async ({ buyerId, razorpayOrderId, razorpayPaymentId, signature }) => {
  const order = await Order.findOne({ razorpayOrderId: String(razorpayOrderId), buyer: buyerId });
  if (!order) {
    throw fail(404, 'Order not found');
  }
  if (!isValidSignature(order.razorpayOrderId, razorpayPaymentId, signature)) {
    throw fail(400, 'Payment could not be verified');
  }

  let coupon;
  if (order.paymentStatus === 'paid') {
    coupon = await Coupon.findById(order.coupon).select('+code');
  } else {
    coupon = await Coupon.findOneAndUpdate(
      { _id: order.coupon, $or: [{ status: 'approved' }, { status: 'reserved', reservedBy: buyerId }] },
      { $set: { status: 'sold' }, $unset: { reservedBy: 1, reservedUntil: 1 } },
      { returnDocument: 'after' }
    ).select('+code');

    order.razorpayPaymentId = razorpayPaymentId;
    if (coupon) order.paymentStatus = 'paid';
    await order.save();
  }

  if (!coupon) {
    console.error(`Refund needed: payment ${razorpayPaymentId} arrived after the coupon was taken`);
    throw fail(409, 'You paid after the hold ended and the coupon is gone. A refund is needed.');
  }

  return {
    orderId: order._id,
    amount: order.amount,
    paymentStatus: order.paymentStatus,
    coupon: {
      brand: coupon.brand,
      category: coupon.category,
      discountValue: coupon.discountValue,
      code: coupon.code,
      expiryDate: coupon.expiryDate,
    },
  };
};

// The buyer closed the payment window.
const cancelPurchase = async ({ buyerId, razorpayOrderId }) => {
  const order = await Order.findOne({ razorpayOrderId: String(razorpayOrderId), buyer: buyerId });
  if (order && order.paymentStatus === 'pending') {
    await releaseCoupon(order.coupon, buyerId);
  }
};

const getBuyerOrders = async (buyerId) => {
  const orders = await Order.find({ buyer: buyerId, paymentStatus: 'paid' })
    .populate('coupon', 'brand category discountValue +screenshotUrl')
    .populate('seller', 'name email')
    .sort({ createdAt: -1 });

  return orders;
};

const getSellerOrders = async (sellerId) => {
  const orders = await Order.find({ seller: sellerId, paymentStatus: 'paid' })
    .populate('coupon', 'brand category discountValue')
    .populate('buyer', 'name email')
    .sort({ createdAt: -1 });

  return orders;
};

module.exports = { startPurchase, verifyPayment, cancelPurchase, getBuyerOrders, getSellerOrders };