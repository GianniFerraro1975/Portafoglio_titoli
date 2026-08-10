const https = require('https');

function getJson(url) {
  return new Promise((resolve, reject) => {
    const request = https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0 PortafoglioLive/1.0', Accept: 'application/json' } }, response => {
      let body = '';
      response.on('data', chunk => body += chunk);
      response.on('end', () => {
        try {
          if (response.statusCode < 200 || response.statusCode >= 300) return reject(new Error(`Provider HTTP ${response.statusCode}`));
          resolve(JSON.parse(body));
        } catch { reject(new Error('Risposta del provider non valida')); }
      });
    });
    request.setTimeout(8000, () => request.destroy(new Error('Timeout del provider')));
    request.on('error', reject);
  });
}

module.exports = async function handler(req, res) {
  const query = String(req.query.query || '').trim().toUpperCase();
  const requestedSymbol = String(req.query.symbol || '').trim();
  if (!query && !requestedSymbol) return res.status(400).json({ error: 'ISIN o simbolo mancante' });
  try {
    let symbol = requestedSymbol;
    let description = '';
    if (!symbol) {
      const search = await getJson(`https://query2.finance.yahoo.com/v1/finance/search?q=${encodeURIComponent(query)}&quotesCount=10&newsCount=0`);
      const candidates = (search.quotes || []).filter(item => item.symbol && ['EQUITY', 'ETF', 'MUTUALFUND', 'BOND'].includes(item.quoteType));
      const preferred = candidates.find(item => ['.MI', '.PA', '.DE', '.AS', '.L'].some(suffix => item.symbol.endsWith(suffix))) || candidates[0];
      if (!preferred) return res.status(404).json({ error: 'Titolo non trovato sul provider secondario' });
      symbol = preferred.symbol;
      description = preferred.longname || preferred.shortname || '';
    }
    const chart = await getJson(`https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?range=1d&interval=5m`);
    const result = chart.chart?.result?.[0];
    const meta = result?.meta || {};
    const closes = (result?.indicators?.quote?.[0]?.close || []).filter(value => Number.isFinite(value));
    const price = Number(meta.regularMarketPrice || closes.at(-1));
    if (!(price > 0)) return res.status(404).json({ error: 'Quotazione non disponibile sul provider secondario' });
    res.setHeader('Cache-Control', 's-maxage=120, stale-while-revalidate=300');
    return res.status(200).json({ c: price, symbol, currency: meta.currency || null, description, provider: 'Yahoo Finance', marketState: meta.marketState || null });
  } catch (error) {
    console.error('[api/market] provider error', { query, requestedSymbol, error: String(error) });
    return res.status(502).json({ error: error.message || 'Provider secondario non disponibile' });
  }
};

