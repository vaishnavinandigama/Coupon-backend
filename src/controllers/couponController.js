const { createCoupon } = require('../services/couponService');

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

module.exports = { uploadCoupon };