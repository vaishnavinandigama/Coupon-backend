const { rankByMeaning } = require('../utils/semanticSearch');
const cloudinary = require('../config/cloudinary');
const Coupon = require('../models/Coupon');
const { startOfToday, escapeRegex } = require('../utils/couponRules');
const parseQuery = require('../utils/parseQuery');
const { releaseExpired } = require('../utils/reservations');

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

  if (couponDraft.expiryDate < startOfToday()) {
    const error = new Error('This coupon has already expired');
    error.statusCode = 400;
    throw error;
  }

  const duplicate = await Coupon.exists({
    brand: { $regex: `^${escapeRegex(couponDraft.brand)}$`, $options: 'i' },
    code: couponDraft.code,
    status: { $in: ['pending', 'approved', 'reserved', 'sold'] },
  });
  if (duplicate) {
    const error = new Error('This coupon has already been listed');
    error.statusCode = 409;
    throw error;
  }

  couponDraft.screenshotUrl = await uploadToCloudinary(fileBuffer);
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

const getCoupons = async ({ category, brand, search, sortBy }) => {
  const filter = { status: 'approved', expiryDate: { $gte: startOfToday() } };
  let words = [];

  await releaseExpired();

  if (category) {
    filter.category = category;
  }

  if (brand) {
    filter.brand = { $regex: escapeRegex(brand), $options: 'i' };
  }

  if (search) {
    const { category: found, maxPrice, withinDays, keywords } = parseQuery(search);
    words = keywords;

    if (found && !category) {
      filter.category = found;
    }
    if (maxPrice !== null) {
      filter.price = { $lte: maxPrice };
    }
    if (withinDays !== null) {
      filter.expiryDate.$lte = new Date(startOfToday().getTime() + withinDays * 86400000);
    }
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
  if (!words.length) {
    return coupons;
  }

  try {
    const ranked = await rankByMeaning(words, coupons);
    // Keep the chosen sort order if there is one, otherwise show best matches first.
    return sortBy ? coupons.filter((c) => ranked.includes(c)) : ranked;
  } catch (error) {
    console.error('Meaning search failed, using word match:', error.message);
    return coupons.filter((c) => {
      const text = `${c.brand} ${c.discountValue} ${c.termsAndConditions || ''}`.toLowerCase();
      return words.every((w) => text.includes(w));
    });
  }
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

const getPendingCoupons = async () => {
  return Coupon.find({ status: 'pending' }).select('+code +screenshotUrl');
};

const approveCoupon = async (couponId) => {
  const coupon = await getCouponById(couponId);

  if (coupon.expiryDate < startOfToday()) {
    const error = new Error('Cannot approve an expired coupon');
    error.statusCode = 400;
    throw error;
  }

  coupon.status = 'approved';
  await coupon.save();

  return coupon;
};

const rejectCoupon = async (couponId) => {
  const coupon = await getCouponById(couponId);
  coupon.status = 'rejected';
  await coupon.save();

  return coupon;
};

module.exports = { createCoupon, getCoupons, getCouponById, getPendingCoupons, approveCoupon, rejectCoupon };