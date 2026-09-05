const express = require('express');
const { createOrder, myPurchases, mySales } = require('../controllers/orderController');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

router.post('/', protect, createOrder);
router.get('/my-purchases', protect, myPurchases);
router.get('/my-sales', protect, mySales);

module.exports = router;