const express = require('express');
const { uploadCoupon, listCoupons, getCouponDetails } = require('../controllers/couponController');
const { protect } = require('../middlewares/authMiddleware');
const upload = require('../middlewares/uploadMiddleware');

const router = express.Router();

router.post('/', protect, upload.single('screenshot'), uploadCoupon);
router.get('/', listCoupons);
router.get('/:id', getCouponDetails);

module.exports = router;