// Live prices and news.
// /api/data            -> default stocks, BTC, ETH, SOL, XRP and news
// /api/data?syms=A,B   -> only quotes for those US stock tickers
const DEFAULTS = ['AAPL', 'TSLA', 'NVDA', 'GOOGL', 'MSFT', 'AMZN', 'META'];

async function quote(s, key, prices, q) {
  try {
    const r = await fetch('https://finnhub.io/api/v1/quote?symbol=' + s + '&token=' + key);
    const d = await r.json();
    if (d && d.c > 0) { prices[s] = d.c; q[s] = { o: d.o, h: d.h, l: d.l, pc: d.pc }; }
  } catch (e) {}
}

module.exports = async (req, res) => {
  const out = { prices: {}, q: {}, news: [], t: Date.now() };
  const key = process.env.FINNHUB_KEY;
  const syms = String(req.query.syms || '').split(',').filter((s) => /^[A-Z]{1,5}(\.[A-Z])?$/.test(s)).slice(0, 20);
  if (syms.length) {
    if (key) await Promise.all(syms.map((s) => quote(s, key, out.prices, out.q)));
  } else {
    try {
      const r = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,solana,ripple,binancecoin,dogecoin,cardano&vs_currencies=usd');
      const d = await r.json();
      if (d.bitcoin) out.prices.BTC = d.bitcoin.usd;
      if (d.ethereum) out.prices.ETH = d.ethereum.usd;
      if (d.solana) out.prices.SOL = d.solana.usd;
      if (d.ripple) out.prices.XRP = d.ripple.usd;
      if (d.binancecoin) out.prices.BNB = d.binancecoin.usd;
      if (d.dogecoin) out.prices.DOGE = d.dogecoin.usd;
      if (d.cardano) out.prices.ADA = d.cardano.usd;
    } catch (e) {}
    if (key) {
      await Promise.all(DEFAULTS.map((s) => quote(s, key, out.prices, out.q)));
      try {
        const r = await fetch('https://finnhub.io/api/v1/news?category=general&token=' + key);
        const d = await r.json();
        if (Array.isArray(d)) out.news = d.slice(0, 10).map((n) => n.headline).filter(Boolean);
      } catch (e) {}
    }
  }
  res.setHeader('Cache-Control', 's-maxage=30, stale-while-revalidate=60');
  res.status(200).json(out);
};
