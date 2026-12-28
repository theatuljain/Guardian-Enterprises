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
