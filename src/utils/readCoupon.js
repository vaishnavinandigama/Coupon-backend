// Reads a coupon screenshot with free OCR, then picks out fields with simple rules.
const os = require('os');

const BRANDS = {
  "Domino's": ['domino', 'food'], Swiggy: ['swiggy', 'food'], Zomato: ['zomato', 'food'],
  Nike: ['nike', 'shopping'], Myntra: ['myntra', 'shopping'], Ajio: ['ajio', 'shopping'],
  Amazon: ['amazon', 'shopping'], Flipkart: ['flipkart', 'shopping'],
  MakeMyTrip: ['makemytrip', 'travel'], Uber: ['uber', 'travel'],
  Croma: ['croma', 'electronics'], BookMyShow: ['bookmyshow', 'entertainment'],
};
const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

const toDate = (day, month, year) => {
  const date = new Date(Date.UTC(year, month - 1, day));
  const valid = date.getUTCDate() === Number(day) && date.getUTCMonth() === month - 1;
  return valid ? date.toISOString().slice(0, 10) : '';
};

const findExpiry = (text) => {
  let m = text.match(/\b(\d{1,2})[/-](\d{1,2})[/-](20\d\d)\b/); // 31/01/2027 (day first)
  if (m) return toDate(m[1], Number(m[2]), m[3]);
  m = text.match(/\b(\d{1,2})(?:st|nd|rd|th)?\s+([a-z]{3,9}),?\s+(20\d\d)\b/i); // 31 Jan 2027
  if (m) return toDate(m[1], MONTHS.indexOf(m[2].slice(0, 3).toLowerCase()) + 1 || 99, m[3]);
  return '';
};

const parseCoupon = (text) => {
  const flat = String(text).replace(/\s+/g, ' ');
  const plain = flat.toLowerCase().replace(/[^a-z]/g, '');
  const brand = Object.keys(BRANDS).find((name) => plain.includes(BRANDS[name][0])) || '';
  const discount = flat.match(/(\d{1,2}\s?%|(?:₹|rs\.?)\s?\d+)\s*off/i);
  // The code must be in capitals, so ordinary words after "code" are ignored.
  const code = flat.match(/\b(?:[Cc][Oo][Dd][Ee]|[Uu][Ss][Ee])\s*[:\-]?\s*([A-Z0-9]{4,20})\b/);

  return {
    brand,
    category: brand ? BRANDS[brand][1] : '',
    discountValue: discount ? discount[0] : '',
    code: code ? code[1] : '',
    expiryDate: findExpiry(flat),
  };
};

let workerPromise;
const getWorker = () => {
  if (!workerPromise) {
    const { createWorker } = require('tesseract.js');
    workerPromise = createWorker('eng', 1, {
      cachePath: os.tmpdir(), // keeps the language file out of the project
      errorHandler: (error) => console.error('OCR:', error), // a bad image must not crash the server
    }).catch((error) => {
      workerPromise = undefined;
      throw error;
    });
  }
  return workerPromise;
};

const readCoupon = async (imageBuffer) => {
  const worker = await getWorker();
  const { data } = await worker.recognize(imageBuffer);
  return parseCoupon(data.text);
};

module.exports = { readCoupon, parseCoupon };