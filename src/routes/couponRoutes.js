const express = require('express');
const { uploadCoupon, extractCoupon, listCoupons, getCouponDetails, listPendingCoupons, approve, reject } = require('../controllers/couponController');
const { protect } = require('../middlewares/authMiddleware');
const { isAdmin } = require('../middlewares/adminMiddleware');
const upload = require('../middlewares/uploadMiddleware');

const router = express.Router();

router.post('/', protect, upload.single('screenshot'), uploadCoupon);
router.post('/extract', protect, upload.single('screenshot'), extractCoupon);
router.get('/pending', protect, isAdmin, listPendingCoupons);
router.get('/', listCoupons);
router.get('/:id', getCouponDetails);
router.patch('/:id/approve', protect, isAdmin, approve);
router.patch('/:id/reject', protect, isAdmin, reject);

module.exports = router;