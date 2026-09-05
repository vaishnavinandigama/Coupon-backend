const Order = require('../models/Order');
const Coupon = require('../models/Coupon');

const purchaseCoupon = async ({ buyerId, couponId }) => {
  const claimedCoupon = await Coupon.findOneAndUpdate(
    { _id: couponId, status: 'approved' },
    { status: 'sold' },
    { new: true }
  ).select('+code');

  if (!claimedCoupon) {
    const error = new Error('This coupon is no longer available for purchase');
    error.statusCode = 409;
    throw error;
  }

  if (claimedCoupon.seller.toString() === buyerId.toString()) {
    claimedCoupon.status = 'approved';
    await claimedCoupon.save();

    const error = new Error('You cannot purchase your own coupon');
    error.statusCode = 400;
    throw error;
  }

  const order = await Order.create({
    buyer: buyerId,
    seller: claimedCoupon.seller,
    coupon: claimedCoupon._id,
    amount: claimedCoupon.price,
    paymentStatus: 'paid',
  });

  return {
    orderId: order._id,
    amount: order.amount,
    paymentStatus: order.paymentStatus,
    coupon: {
      brand: claimedCoupon.brand,
      category: claimedCoupon.category,
      discountValue: claimedCoupon.discountValue,
      code: claimedCoupon.code,
      expiryDate: claimedCoupon.expiryDate,
    },
  };
};

module.exports = { purchaseCoupon };