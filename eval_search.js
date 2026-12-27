const { rankByMeaning } = require('./src/utils/semanticSearch');

const coupons = [
  { brand: "Domino's", category: 'food', discountValue: '50% off', termsAndConditions: 'Valid on medium and large pizzas' },
  { brand: 'Swiggy', category: 'food', discountValue: '₹100 off', termsAndConditions: 'Food delivery orders above ₹299' },
  { brand: 'Nike', category: 'shopping', discountValue: '20% off', termsAndConditions: 'Shoes and sportswear' },
  { brand: 'MakeMyTrip', category: 'travel', discountValue: '₹500 off', termsAndConditions: 'Domestic flight bookings' },
];

const FOOD = ["Domino's", 'Swiggy'];
// [search, acceptable top results]; an empty list means nothing should show
const tests = [
  ['pizza', ["Domino's"]], ['swiggy', ['Swiggy']], ['shoes', ['Nike']], ['nike', ['Nike']],
  ['flight', ['MakeMyTrip']], ['sneakers', ['Nike']], ['footwear', ['Nike']], ['gym clothes', ['Nike']],
  ['burger', FOOD], ['dinner', FOOD], ['hungry', FOOD], ['airplane', ['MakeMyTrip']],
  ['plane ticket', ['MakeMyTrip']], ['vacation', ['MakeMyTrip']],
  ['laptop', []], ['headphones', []], ['furniture', []], ['medicine', []], ['train', []], ['books', []],
];

const wordMatch = (words) => coupons.filter((c) => {
  const text = `${c.brand} ${c.category} ${c.discountValue} ${c.termsAndConditions}`.toLowerCase();
  return words.every((w) => text.includes(w));
});

const correct = (results, expected) =>
  expected.length ? expected.includes(results[0]?.brand) : results.length === 0;

(async () => {
  const print = console.log;
  console.log = () => {}; // hide the per-coupon score lines
  let plain = 0;
  let meaning = 0;
  for (const [query, expected] of tests) {
    const words = query.split(' ');
    const results = await rankByMeaning(words, coupons);
    plain += correct(wordMatch(words), expected) ? 1 : 0;
    if (correct(results, expected)) meaning += 1;
    else print(`MISS "${query}": got ${results[0]?.brand || 'nothing'}`);
  }
  print(`Word match:     ${plain}/${tests.length}`);
  print(`Meaning search: ${meaning}/${tests.length}`);
})();