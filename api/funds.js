/*
  Vercel serverless: GET /api/funds?codes=120828,118825,...
  Live mutual-fund NAV + returns via mfapi.in (free, no key). Cached for an hour.
*/
import { fundsLive } from '../lib/mfapi.js';

export default async function handler(req, res) {
  const raw = (req.query && req.query.codes) || '';
  const codes = String(raw).split(',').map((s) => s.trim()).filter(Boolean).slice(0, 20);
  let data = {};
  try {
    data = await fundsLive(codes);
  } catch { /* empty -> frontend shows — */ }
  res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate=86400');
  res.status(200).json(data);
}
