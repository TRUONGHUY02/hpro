// Live futures prices (gold, silver, oil, natural gas, copper, S&P 500 E-mini).
// Uses Yahoo Finance's public chart data. No key needed. It is an unofficial source,
// so it can be slow or blocked at times; the game then keeps using simulated prices.
const MAP = { GOLD: 'GC=F', SILVER: 'SI=F', OIL: 'CL=F', NATGAS: 'NG=F', COPPER: 'HG=F', ES: 'ES=F' };

async function one(id, sym, out) {
  try {
    const r = await fetch(
      'https://query1.finance.yahoo.com/v8/finance/chart/' + encodeURIComponent(sym) + '?interval=1m&range=1d',
      { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; TraderSim/1.0)' } }
    );
    const d = await r.json();
    const m = d && d.chart && d.chart.result && d.chart.result[0] && d.chart.result[0].meta;
    if (m && m.regularMarketPrice > 0) {
      out.prices[id] = m.regularMarketPrice;
      out.q[id] = { pc: m.chartPreviousClose || m.previousClose, h: m.regularMarketDayHigh, l: m.regularMarketDayLow };
    } else {
      out.err[id] = 'HTTP ' + r.status;
    }
  } catch (e) {
    out.err[id] = String((e && e.message) || e);
  }
}

module.exports = async (req, res) => {
  const out = { prices: {}, q: {}, err: {} };
  await Promise.all(Object.keys(MAP).map((id) => one(id, MAP[id], out)));
  res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=120');
  res.status(200).json(out);
};
