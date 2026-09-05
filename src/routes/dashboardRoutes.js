const express = require('express');
const { sellerDashboard, buyerDashboard } = require('../controllers/dashboardController');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

router.get('/seller', protect, sellerDashboard);
router.get('/buyer', protect, buyerDashboard);

module.exports = router;