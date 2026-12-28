/*
  Market data used by the Stocks page and the stock lead form.
  loadNiftyTop() fetches live prices from our /api/market (Yahoo Finance) for the
  Nifty top-10 symbols and merges them onto the sample list (keeping name, logo,
  weight, sector). If the API is unavailable, the sample numbers are shown instead.
*/
import { niftyTop10 } from '../data/markets';
import { fetchQuotes } from './market';

let cache = niftyTop10;
let loaded = false;

export async function loadNiftyTop() {
  if (loaded) return cache;
  const quotes = await fetchQuotes(niftyTop10.map((s) => `${s.symbol}.NS`));
  cache = niftyTop10.map((s) => {
    const q = quotes[`${s.symbol}.NS`];
    return q && q.price != null
      ? { ...s, ltp: q.price, close: q.prevClose ?? s.close }
      : s;
  });
  loaded = true;
  return cache;
}

export const getStock = (symbol) => cache.find((s) => s.symbol === symbol) || null;

export const dayChange = (s) => {
  const value = s.ltp - s.close;
  return { value, pct: (value / s.close) * 100 };
};
