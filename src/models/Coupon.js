const mongoose = require('mongoose');

const couponSchema = new mongoose.Schema(
  {
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    code: {
      type: String,
      required: [true, 'Coupon code is required'],
      trim: true,
      select: false,
    },
    brand: {
      type: String,
      required: [true, 'Brand name is required'],
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: ['food', 'shopping', 'travel', 'electronics', 'entertainment', 'other'],
    },
    discountValue: {
      type: String,
      required: [true, 'Discount value is required'],
    },
    expiryDate: {
      type: Date,
      required: [true, 'Expiry date is required'],
    },
    termsAndConditions: {
      type: String,
      trim: true,
    },
    screenshotUrl: {
      type: String,
      required: [true, 'Screenshot proof is required'],
      select: false, // may show the code
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'reserved', 'sold', 'expired'],
      default: 'pending',
    },
    reservedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', select: false },
    reservedUntil: { type: Date, select: false },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: 0,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Coupon', couponSchema);