/*
  Twelve Data quotes (US stocks) — server-side only. Needs TWELVEDATA_API_KEY.
  Free plan covers US markets (real-time). Returns { SYM: { price, pct, name } }.
*/
export async function twelveQuotes(symbols, key) {
  if (!symbols.length || !key) return {};
  const url = `https://api.twelvedata.com/quote?symbol=${symbols.join(',')}&apikey=${key}`;
  const res = await fetch(url);
  if (!res.ok) return {};
  const d = await res.json();
  const pick = (q) =>
    q && q.close != null && !q.code
      ? { price: Number(q.close), pct: Number(q.percent_change), name: q.name }
      : null;
  const out = {};
  if (symbols.length === 1) {
    const v = pick(d);
    if (v) out[symbols[0]] = v;
  } else {
    for (const s of symbols) {
      const v = pick(d[s]);
      if (v) out[s] = v;
    }
  }
  return out;
}
