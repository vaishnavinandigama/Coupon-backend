const Coupon = require('../models/Coupon');

// Put coupons back on sale if the buyer did not pay in time.
const releaseExpired = () =>
  Coupon.updateMany(
    { status: 'reserved', reservedUntil: { $lt: new Date() } },
    { $set: { status: 'approved' }, $unset: { reservedBy: 1, reservedUntil: 1 } }
  );

module.exports = { releaseExpired };
