const { createCoupon, getCoupons, getCouponById, getPendingCoupons, approveCoupon, rejectCoupon } = require('../services/couponService');

const uploadCoupon = async (req, res) => {
  try {
    const { code, brand, category, discountValue, expiryDate, termsAndConditions, price } = req.body;

    if (!code || !brand || !category || !discountValue || !expiryDate || !price) {
      return res.status(400).json({ message: 'Missing required coupon fields' });
    }

    const fileBuffer = req.file ? req.file.buffer : null;

    const coupon = await createCoupon({
      sellerId: req.user._id,
      code,
      brand,
      category,
      discountValue,
      expiryDate,
      termsAndConditions,
      price,
      fileBuffer,
    });

    res.status(201).json({
      message: 'Coupon submitted for verification',
      coupon,
    });
  } catch (error) {
    const statusCode = error.statusCode || 500;
    res.status(statusCode).json({ message: error.message || 'Something went wrong' });
  }
};

const listCoupons = async (req, res) => {
  try {
    const { category, brand, search, sortBy } = req.query;
    const coupons = await getCoupons({ category, brand, search, sortBy });
    res.status(200).json({ count: coupons.length, coupons });
  } catch (error) {
    const statusCode = error.statusCode || 500;
    res.status(statusCode).json({ message: error.message || 'Something went wrong' });
  }
};

const getCouponDetails = async (req, res) => {
  try {
    const coupon = await getCouponById(req.params.id);
    res.status(200).json({ coupon });
  } catch (error) {
    const statusCode = error.statusCode || 500;
    res.status(statusCode).json({ message: error.message || 'Something went wrong' });
  }
};

const listPendingCoupons = async (req, res) => {
  try {
    const coupons = await getPendingCoupons();
    res.status(200).json({ count: coupons.length, coupons });
  } catch (error) {
    const statusCode = error.statusCode || 500;
    res.status(statusCode).json({ message: error.message || 'Something went wrong' });
  }
};

const approve = async (req, res) => {
  try {
    const coupon = await approveCoupon(req.params.id);
    res.status(200).json({ message: 'Coupon approved', coupon });
  } catch (error) {
    const statusCode = error.statusCode || 500;
    res.status(statusCode).json({ message: error.message || 'Something went wrong' });
  }
};

const reject = async (req, res) => {
  try {
    const coupon = await rejectCoupon(req.params.id);
    res.status(200).json({ message: 'Coupon rejected', coupon });
  } catch (error) {
    const statusCode = error.statusCode || 500;
    res.status(statusCode).json({ message: error.message || 'Something went wrong' });
  }
};

module.exports = { uploadCoupon, listCoupons, getCouponDetails, listPendingCoupons, approve, reject };