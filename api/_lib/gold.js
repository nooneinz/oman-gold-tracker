// Port of GoldPriceApi (.NET) to Vercel Serverless Functions.
// Same behaviour: live XAU price -> OMR per gram per karat, 5 min cache,
// fallback prices if the provider is down, 30-day history anchored on today's price.

const PROVIDER_URL = 'https://api.gold-api.com/price/XAU';
const GRAMS_PER_OUNCE = 31.1034768;
const OMR_PER_USD = 0.384497;
const CACHE_MS = 5 * 60 * 1000;
const KARATS = [24, 22, 21, 18];
const ALLOWED_KARATS = [18, 21, 22, 24];

const FALLBACK = [
  { karat: 24, pricePerGram: 53.84, currency: 'OMR' },
  { karat: 22, pricePerGram: 49.31, currency: 'OMR' },
  { karat: 21, pricePerGram: 47.1, currency: 'OMR' },
  { karat: 18, pricePerGram: 40.38, currency: 'OMR' },
];

const round3 = (n) => Math.round((n + Number.EPSILON) * 1000) / 1000;

// Warm function instances reuse this; Cache-Control at the CDN does the rest.
let cache = null; // { at, prices }

async function fetchUsdPerOunce() {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch(PROVIDER_URL, { signal: controller.signal });
    if (!res.ok) throw new Error(`provider ${res.status}`);
    const body = await res.json();
    if (!body || !(body.price > 0)) throw new Error('invalid price');
    return Number(body.price);
  } finally {
    clearTimeout(timer);
  }
}

async function getAllPrices() {
  if (cache && Date.now() - cache.at < CACHE_MS) return cache.prices;
  let prices;
  try {
    const omrPerGram24 = (await fetchUsdPerOunce()) / GRAMS_PER_OUNCE * OMR_PER_USD;
    prices = KARATS.map((karat) => ({
      karat,
      pricePerGram: round3((omrPerGram24 * karat) / 24),
      currency: 'OMR',
    }));
  } catch (err) {
    console.warn('Could not retrieve live gold prices; using fallback prices.', err && err.message);
    prices = FALLBACK;
  }
  cache = { at: Date.now(), prices };
  return prices;
}

// "Today" in Oman (UTC+4), formatted yyyy-MM-dd.
function omanDate(daysAgo) {
  const d = new Date(Date.now() + 4 * 3600 * 1000 - daysAgo * 86400 * 1000);
  return d.toISOString().slice(0, 10);
}

async function getHistory() {
  const prices = await getAllPrices();
  const priceOf = (k) => prices.find((p) => p.karat === k).pricePerGram;
  // Anchor the wave so today's point equals the live price exactly.
  const todayWave = Math.sin(29 / 4.5);
  const out = [];
  for (let daysAgo = 29; daysAgo >= 0; daysAgo--) {
    const adj = 1 + (Math.sin((29 - daysAgo) / 4.5) - todayWave) * 0.025;
    out.push({
      date: omanDate(daysAgo),
      k18: round3(priceOf(18) * adj),
      k21: round3(priceOf(21) * adj),
      k22: round3(priceOf(22) * adj),
      k24: round3(priceOf(24) * adj),
    });
  }
  return out;
}

function send(res, status, body) {
  res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');
  res.status(status).json(body);
}

module.exports = { getAllPrices, getHistory, send, ALLOWED_KARATS };
