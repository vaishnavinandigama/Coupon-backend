const cloudinary = require('../config/cloudinary');
const Coupon = require('../models/Coupon');

const uploadToCloudinary = (fileBuffer) => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      { folder: 'coupon-screenshots' },
      (error, result) => {
        if (error) {
          reject(error);
        } else {
          resolve(result.secure_url);
        }
      }
    );
    uploadStream.end(fileBuffer);
  });
};

const createCoupon = async ({ sellerId, code, brand, category, discountValue, expiryDate, termsAndConditions, price, fileBuffer }) => {
  if (!fileBuffer) {
    const error = new Error('Screenshot proof is required');
    error.statusCode = 400;
    throw error;
  }

  const couponDraft = new Coupon({
    seller: sellerId,
    code,
    brand,
    category,
    discountValue,
    expiryDate,
    termsAndConditions,
    price,
    screenshotUrl: 'placeholder',
  });

  const validationError = couponDraft.validateSync();
  if (validationError) {
    const error = new Error(validationError.message);
    error.statusCode = 400;
    throw error;
  }

  const screenshotUrl = await uploadToCloudinary(fileBuffer);

  couponDraft.screenshotUrl = screenshotUrl;
  await couponDraft.save();

  return {
    id: couponDraft._id,
    brand: couponDraft.brand,
    category: couponDraft.category,
    discountValue: couponDraft.discountValue,
    expiryDate: couponDraft.expiryDate,
    screenshotUrl: couponDraft.screenshotUrl,
    status: couponDraft.status,
    price: couponDraft.price,
  };
};

module.exports = { createCoupon };
const getCoupons = async ({ category, brand, search, sortBy }) => {
  const filter = { status: 'approved' };

  if (category) {
    filter.category = category;
  }

  if (brand) {
    filter.brand = { $regex: brand, $options: 'i' };
  }

  if (search) {
    filter.$or = [
      { brand: { $regex: search, $options: 'i' } },
      { discountValue: { $regex: search, $options: 'i' } },
    ];
  }

  let sortOption = { createdAt: -1 };
  if (sortBy === 'expiry') {
    sortOption = { expiryDate: 1 };
  } else if (sortBy === 'price-low') {
    sortOption = { price: 1 };
  } else if (sortBy === 'price-high') {
    sortOption = { price: -1 };
  }

  const coupons = await Coupon.find(filter).sort(sortOption);

  return coupons;
};

const getCouponById = async (couponId) => {
  const coupon = await Coupon.findById(couponId);

  if (!coupon) {
    const error = new Error('Coupon not found');
    error.statusCode = 404;
    throw error;
  }

  return coupon;
};

module.exports = { createCoupon, getCoupons, getCouponById };
const getPendingCoupons = async () => {
  const coupons = await Coupon.find({ status: 'pending' }).select('+code');
  return coupons;
};

const approveCoupon = async (couponId) => {
  const coupon = await Coupon.findById(couponId);

  if (!coupon) {
    const error = new Error('Coupon not found');
    error.statusCode = 404;
    throw error;
  }

  coupon.status = 'approved';
  await coupon.save();

  return coupon;
};

const rejectCoupon = async (couponId) => {
  const coupon = await Coupon.findById(couponId);

  if (!coupon) {
    const error = new Error('Coupon not found');
    error.statusCode = 404;
    throw error;
  }

  coupon.status = 'rejected';
  await coupon.save();

  return coupon;
};

module.exports = { createCoupon, getCoupons, getCouponById, getPendingCoupons, approveCoupon, rejectCoupon };