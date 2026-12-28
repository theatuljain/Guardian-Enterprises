/*
  Frontend helper: fetches live quotes from our own /api/market (Yahoo-backed).
  Returns { symbol: { price, prevClose } } for the symbols that resolved, or {} on failure.
  The server caches, so calling this is cheap. Components fall back to sample data on {}.
*/
export async function fetchQuotes(symbols) {
  const list = (symbols || []).filter(Boolean);
  if (!list.length) return {};
  try {
    const q = list.map(encodeURIComponent).join(',');
    const res = await fetch(`/api/market?symbols=${q}`);
    if (!res.ok) return {};
    return await res.json();
  } catch {
    return {};
  }
}

/** Live US stock quotes (Twelve Data): { SYM: { price, pct, name } }. */
export async function fetchUs(symbols) {
  const list = (symbols || []).filter(Boolean);
  if (!list.length) return {};
  try {
    const res = await fetch(`/api/us?symbols=${list.map(encodeURIComponent).join(',')}`);
    if (!res.ok) return {};
    return await res.json();
  } catch {
    return {};
  }
}

/** Live mutual-fund NAV + returns (mfapi): { code: { nav, date, r1, r3, r5 } }. */
export async function fetchFunds(codes) {
  const list = (codes || []).filter(Boolean);
  if (!list.length) return {};
  try {
    const res = await fetch(`/api/funds?codes=${list.join(',')}`);
    if (!res.ok) return {};
    return await res.json();
  } catch {
    return {};
  }
}
