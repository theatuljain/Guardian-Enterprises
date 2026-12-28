/*
  Shared market-data helper (server-side only — never imported by the frontend).
  Used by the Vercel function (api/market.js) and the local dev API (dev-api.js).

  Fetches quotes from Yahoo Finance's public chart endpoint — free, no key, no account.
  Yahoo symbols: Indian stocks end in ".NS" (e.g. RELIANCE.NS), indices start with "^"
  (e.g. ^NSEI = NIFTY 50, ^BSESN = SENSEX). Data is delayed (~15 min) — fine for display.
*/
const UA = { 'User-Agent': 'Mozilla/5.0' };

async function one(symbol) {
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?interval=1d&range=1d`;
  const res = await fetch(url, { headers: UA });
  if (!res.ok) return null;
  const d = await res.json();
  const m = d?.chart?.result?.[0]?.meta;
  if (!m || m.regularMarketPrice == null) return null;
  return {
    price: m.regularMarketPrice,
    prevClose: m.previousClose ?? m.chartPreviousClose ?? null,
  };
}

/** Returns { "RELIANCE.NS": { price, prevClose }, ... } for the symbols that resolved. */
export async function yahooQuotes(symbols) {
  const out = {};
  await Promise.all(
    symbols.map(async (s) => {
      try {
        const q = await one(s);
        if (q) out[s] = q;
      } catch { /* skip this symbol */ }
    }),
  );
  return out;
}
