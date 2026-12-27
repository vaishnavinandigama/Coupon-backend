// Turns "food under ₹200 expiring this week" into filters. Plain rules, no model yet.
const CATEGORIES = {
  food: ['food', 'restaurant', 'restaurants'],
  shopping: ['shopping'],
  travel: ['travel', 'flight', 'flights', 'hotel', 'hotels'],
  electronics: ['electronics', 'gadget', 'gadgets'],
  entertainment: ['entertainment', 'movie', 'movies'],
};
const PERIODS = { today: 0, tomorrow: 1, 'this week': 7, 'this month': 30 };
const FILLER = new Set(['coupon', 'coupons', 'deal', 'deals', 'offer', 'offers', 'code', 'codes',
  'show', 'find', 'me', 'for', 'the', 'a', 'an', 'on', 'in', 'with', 'and', 'off', 'expiring', 'expires']);

const parseQuery = (input) => {
  let text = String(input).toLowerCase();
  const result = { category: null, maxPrice: null, withinDays: null, keywords: [] };

  text = text.replace(/\b(?:under|below|less than|within)\s*(?:₹|rs\.?|inr)?\s*(\d+)/, (_, price) => {
    result.maxPrice = Number(price);
    return ' ';
  });

  text = text.replace(/\b(today|tomorrow|this week|this month)\b/, (_, period) => {
    result.withinDays = PERIODS[period];
    return ' ';
  });

  for (const word of text.split(/\s+/).filter(Boolean)) {
    const category = Object.keys(CATEGORIES).find((c) => CATEGORIES[c].includes(word));
    if (category && !result.category) result.category = category;
    else if (!FILLER.has(word)) result.keywords.push(word);
  }
  return result;
};

module.exports = parseQuery;