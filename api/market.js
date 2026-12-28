/*
  Vercel serverless function: GET /api/market?symbols=RELIANCE.NS,^NSEI,...
  Returns live(ish) quotes from Yahoo Finance as { symbol: { price, prevClose } }.
  Cached at Vercel's edge so many visitors share one upstream fetch (rate-limit safe).
*/
import { yahooQuotes } from '../lib/yahoo.js';

export default async function handler(req, res) {
  const raw = (req.query && req.query.symbols) || '';
  const symbols = String(raw).split(',').map((s) => s.trim()).filter(Boolean).slice(0, 50);
  let data = {};
  try {
    data = await yahooQuotes(symbols);
  } catch { /* return empty on failure; frontend falls back to sample */ }
  res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=300');
  res.status(200).json(data);
}
