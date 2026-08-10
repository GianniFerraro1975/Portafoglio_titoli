const https = require('https');

module.exports = async function handler(req, res) {
  const symbol = String(req.query.symbol || '').trim().toUpperCase();
  const search = String(req.query.search || '').trim().toUpperCase();
  const token = String(req.headers['x-finnhub-token'] || '').trim();
  if ((!symbol && !search) || !token) return res.status(400).json({ error: 'Simbolo o API key mancante' });

  const endpoint = search
    ? `https://finnhub.io/api/v1/search?q=${encodeURIComponent(search)}&token=${encodeURIComponent(token)}`
    : `https://finnhub.io/api/v1/quote?symbol=${encodeURIComponent(symbol)}&token=${encodeURIComponent(token)}`;
  https.get(endpoint, apiRes => {
    let body = '';
    apiRes.on('data', chunk => body += chunk);
    apiRes.on('end', () => {
      try {
        const quote = JSON.parse(body);
        if (apiRes.statusCode !== 200 || quote.error) return res.status(apiRes.statusCode || 502).json({ error: quote.error || 'Provider non disponibile' });
        res.setHeader('Cache-Control', 'no-store');
        return res.status(200).json(quote);
      } catch {
        return res.status(502).json({ error: 'Risposta del provider non valida' });
      }
    });
  }).on('error', () => res.status(502).json({ error: 'Impossibile contattare il provider' }));
};

