// Vercel serverless function: returns live prices and news.
// Crypto comes from CoinGecko (no key needed).
// Stocks and news come from Finnhub (needs FINNHUB_KEY in Vercel settings).
const STOCKS = ['AAPL', 'TSLA', 'NVDA', 'GOOGL', 'MSFT', 'AMZN', 'META'];

module.exports = async (req, res) => {
  const out = { prices: {}, news: [], t: Date.now() };
  try {
    const r = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,solana,ripple&vs_currencies=usd');
    const d = await r.json();
    if (d.bitcoin) out.prices.BTC = d.bitcoin.usd;
    if (d.ethereum) out.prices.ETH = d.ethereum.usd;
    if (d.solana) out.prices.SOL = d.solana.usd;
    if (d.ripple) out.prices.XRP = d.ripple.usd;
  } catch (e) {}
  const key = process.env.FINNHUB_KEY;
  if (key) {
    await Promise.all(STOCKS.map(async (s) => {
      try {
        const r = await fetch('https://finnhub.io/api/v1/quote?symbol=' + s + '&token=' + key);
        const d = await r.json();
        if (d && d.c > 0) out.prices[s] = d.c;
      } catch (e) {}
    }));
    try {
      const r = await fetch('https://finnhub.io/api/v1/news?category=general&token=' + key);
      const d = await r.json();
      if (Array.isArray(d)) out.news = d.slice(0, 10).map((n) => n.headline).filter(Boolean);
    } catch (e) {}
  }
  res.setHeader('Cache-Control', 's-maxage=30, stale-while-revalidate=60');
  res.status(200).json(out);
};
