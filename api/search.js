// Search all US stocks by name or ticker (Finnhub symbol search).
module.exports = async (req, res) => {
  const key = process.env.FINNHUB_KEY;
  const q = String(req.query.q || '').slice(0, 30);
  let out = [];
  if (key && q.length >= 2) {
    try {
      const r = await fetch('https://finnhub.io/api/v1/search?q=' + encodeURIComponent(q) + '&token=' + key);
      const d = await r.json();
      out = (d.result || [])
        .filter((x) => x.type === 'Common Stock' && /^[A-Z]{1,5}$/.test(x.symbol))
        .slice(0, 8)
        .map((x) => ({ id: x.symbol, n: x.description }));
    } catch (e) {}
  }
  res.setHeader('Cache-Control', 's-maxage=3600');
  res.status(200).json({ result: out });
};
