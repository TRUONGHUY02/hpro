// Live forex rates from Twelve Data (free plan: 8 requests a minute, 800 a day).
// The answer is cached for 15 minutes so many players share one request.
const MAP = { 'EUR/USD': 'EURUSD', 'GBP/USD': 'GBPUSD', 'USD/JPY': 'USDJPY', 'AUD/USD': 'AUDUSD', 'USD/CAD': 'USDCAD', 'EUR/GBP': 'EURGBP', 'EUR/JPY': 'EURJPY', 'GBP/JPY': 'GBPJPY' };

module.exports = async (req, res) => {
  const out = { prices: {} };
  const key = process.env.TWELVEDATA_KEY;
  if (key) {
    try {
      const syms = Object.keys(MAP).map(encodeURIComponent).join(',');
      const r = await fetch('https://api.twelvedata.com/price?symbol=' + syms + '&apikey=' + key);
      const d = await r.json();
      for (const k of Object.keys(MAP)) {
        const v = d[k] && Number(d[k].price);
        if (v > 0) out.prices[MAP[k]] = v;
      }
    } catch (e) {}
  }
  res.setHeader('Cache-Control', 's-maxage=900, stale-while-revalidate=1800');
  res.status(200).json(out);
};
