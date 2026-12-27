const crypto = require('crypto');

// Test keys only, so this project can never take real money by accident.
const getKeys = () => {
  const id = process.env.RAZORPAY_KEY_ID;
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!id || !secret || !id.startsWith('rzp_test_')) {
    const error = new Error('Razorpay test keys are not set');
    error.statusCode = 500;
    throw error;
  }
  return { id, secret };
};

const createRazorpayOrder = async (rupees) => {
  const { id, secret } = getKeys();
  const response = await fetch('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString('base64')}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ amount: Math.round(rupees * 100), currency: 'INR' }), // paise
  });
  const data = await response.json();
  if (!response.ok) {
    const error = new Error(data.error?.description || 'Could not start the payment');
    error.statusCode = 502;
    throw error;
  }
  return { keyId: id, razorpayOrderId: data.id, amount: data.amount, currency: data.currency };
};

const isValidSignature = (orderId, paymentId, signature) => {
  const expected = crypto.createHmac('sha256', getKeys().secret).update(`${orderId}|${paymentId}`).digest('hex');
  const a = Buffer.from(expected);
  const b = Buffer.from(String(signature));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
};

module.exports = { createRazorpayOrder, isValidSignature };
