// Ranks coupons by meaning with a small free model that runs inside Node.
const MIN_SCORE = 0.27;

let modelPromise;
const loadModel = () => {
  if (!modelPromise) {
    modelPromise = import('@huggingface/transformers')
      .then(({ pipeline }) => pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2', { dtype: 'q8' }))
      .catch((error) => {
        modelPromise = undefined;
        throw error;
      });
  }
  return modelPromise;
};

const embed = async (text) => {
  const model = await loadModel();
  const output = await model(text, { pooling: 'mean', normalize: true });
  return Array.from(output.data);
};

const cache = new Map();
const describe = (c) => `${c.brand}. ${c.category}. ${c.discountValue}. ${c.termsAndConditions || ''}`;
const dot = (a, b) => a.reduce((sum, x, i) => sum + x * b[i], 0);

const rankByMeaning = async (words, coupons, embedText = embed) => {
  const query = await embedText(words.join(' '));
  const scored = [];

  for (const coupon of coupons) {
    const text = describe(coupon);
    if (!cache.has(text)) cache.set(text, await embedText(text));

    const exact = words.every((w) => text.toLowerCase().includes(w));
    const score = dot(query, cache.get(text));
    console.log(`search "${words.join(' ')}" -> ${coupon.brand}: ${score.toFixed(2)}${exact ? ' (word match)' : ''}`);

    if (exact || score >= MIN_SCORE) scored.push({ coupon, rank: score + (exact ? 1 : 0) });
  }

  return scored.sort((a, b) => b.rank - a.rank).map((s) => s.coupon);
};

module.exports = { rankByMeaning };