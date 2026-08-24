const express = require('express');
const { uploadCoupon } = require('../controllers/couponController');
const { protect } = require('../middlewares/authMiddleware');
const upload = require('../middlewares/uploadMiddleware');

const router = express.Router();

router.post('/', protect, upload.single('screenshot'), uploadCoupon);

module.exports = router;