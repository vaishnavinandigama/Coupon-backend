const express = require('express');
const { createOrder, verifyOrder, cancelOrder, myPurchases, mySales } = require('../controllers/orderController');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

router.post('/', protect, createOrder);
router.post('/verify', protect, verifyOrder);
router.post('/cancel', protect, cancelOrder);
router.get('/my-purchases', protect, myPurchases);
router.get('/my-sales', protect, mySales);

module.exports = router;