/*
  Vercel serverless: GET /api/us?symbols=AAPL,MSFT,...
  Live US stock quotes via Twelve Data. Needs TWELVEDATA_API_KEY in the project env.
*/
/* global process */
import { twelveQuotes } from '../lib/twelvedata.js';

export default async function handler(req, res) {
  const raw = (req.query && req.query.symbols) || '';
  const symbols = String(raw).split(',').map((s) => s.trim()).filter(Boolean).slice(0, 20);
  let data = {};
  try {
    data = await twelveQuotes(symbols, process.env.TWELVEDATA_API_KEY);
  } catch { /* empty -> frontend shows — */ }
  res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=300');
  res.status(200).json(data);
}
