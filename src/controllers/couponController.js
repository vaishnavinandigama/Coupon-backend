const { createCoupon, getCoupons, getCouponById, getPendingCoupons, approveCoupon, rejectCoupon } = require('../services/couponService');
const { readCoupon } = require('../utils/readCoupon');

const sendError = (res, error) => {
  res.status(error.statusCode || 500).json({ message: error.message || 'Something went wrong' });
};

const uploadCoupon = async (req, res) => {
  try {
    const { code, brand, category, discountValue, expiryDate, termsAndConditions, price } = req.body;

    if (!code || !brand || !category || !discountValue || !expiryDate || !price) {
      return res.status(400).json({ message: 'Missing required coupon fields' });
    }

    const coupon = await createCoupon({
      sellerId: req.user._id,
      code,
      brand,
      category,
      discountValue,
      expiryDate,
      termsAndConditions,
      price,
      fileBuffer: req.file ? req.file.buffer : null,
    });

    res.status(201).json({ message: 'Coupon submitted for verification', coupon });
  } catch (error) {
    sendError(res, error);
  }
};

const extractCoupon = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Screenshot is required' });
    }
    res.status(200).json({ fields: await readCoupon(req.file.buffer) });
  } catch (error) {
    console.error('Auto-fill failed:', error.message || error);
    res.status(422).json({ message: 'Could not read this screenshot' });
  }
};

const listCoupons = async (req, res) => {
  try {
    const { category, brand, search, sortBy } = req.query;
    const coupons = await getCoupons({ category, brand, search, sortBy });
    res.status(200).json({ count: coupons.length, coupons });
  } catch (error) {
    sendError(res, error);
  }
};

const getCouponDetails = async (req, res) => {
  try {
    const coupon = await getCouponById(req.params.id);
    res.status(200).json({ coupon });
  } catch (error) {
    sendError(res, error);
  }
};

const listPendingCoupons = async (req, res) => {
  try {
    const coupons = await getPendingCoupons();
    res.status(200).json({ count: coupons.length, coupons });
  } catch (error) {
    sendError(res, error);
  }
};

const approve = async (req, res) => {
  try {
    const coupon = await approveCoupon(req.params.id);
    res.status(200).json({ message: 'Coupon approved', coupon });
  } catch (error) {
    sendError(res, error);
  }
};

const reject = async (req, res) => {
  try {
    const coupon = await rejectCoupon(req.params.id);
    res.status(200).json({ message: 'Coupon rejected', coupon });
  } catch (error) {
    sendError(res, error);
  }
};

module.exports = { uploadCoupon, extractCoupon, listCoupons, getCouponDetails, listPendingCoupons, approve, reject };