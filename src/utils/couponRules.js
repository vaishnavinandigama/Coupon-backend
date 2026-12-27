// Expiry dates are stored as midnight UTC and stay valid through that day in India.
const startOfToday = () =>
  new Date(new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date()));

const escapeRegex = (text) => String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

module.exports = { startOfToday, escapeRegex };