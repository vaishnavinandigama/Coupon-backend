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