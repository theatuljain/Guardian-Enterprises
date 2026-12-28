/*
  Local stand-in for the backend, used by `npm run dev` only (it is not part of the build).

  The website (localhost:5173) and the admin panel (admin.localhost:5173) are different
  browser origins, so they cannot share localStorage. Both call this API on the same dev
  server instead, and it keeps the data in `.data/*.json` (ignored by Git).

    GET  /api/content          -> { key: value, ... }   admin changes to the website
    POST /api/content          <- { key, value }        value null = back to the default
    GET  /api/leads            -> [lead, ...]
    POST /api/leads            <- lead

  When the real backend is ready, point VITE_API_URL at it with the same routes.
*/
import fs from 'node:fs';
import path from 'node:path';
/* global process */
import { yahooQuotes } from './lib/yahoo.js';
import { twelveQuotes } from './lib/twelvedata.js';
import { fundsLive } from './lib/mfapi.js';

const MAX_BODY = 200 * 1024;

export default function devApi() {
  let dir;
  const file = (name) => path.join(dir, `${name}.json`);
  const read = (name, empty) => {
    try { return JSON.parse(fs.readFileSync(file(name), 'utf8')); } catch { return empty; }
  };
  const write = (name, data) => {
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(file(name), JSON.stringify(data, null, 2));
  };

  const body = (req) => new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > MAX_BODY) reject(new Error('Body too large'));
    });
    req.on('end', () => {
      try { resolve(JSON.parse(raw || '{}')); } catch (e) { reject(e); }
    });
    req.on('error', reject);
  });

  const send = (res, status, data) => {
    res.statusCode = status;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify(data));
  };

  return {
    name: 'guardian-dev-api',
    apply: 'serve',
    configResolved(config) {
      dir = path.join(config.root, '.data');
    },
    configureServer(server) {
      server.middlewares.use('/api', async (req, res) => {
        const route = req.url.split('?')[0].replace(/\/$/, '');
        try {
          if (route === '/content' && req.method === 'GET') return send(res, 200, read('content', {}));
          if (route === '/content' && req.method === 'POST') {
            const { key, value } = await body(req);
            if (typeof key !== 'string' || !key) return send(res, 400, { error: 'key is required' });
            const all = read('content', {});
            if (value === null || value === undefined) delete all[key];
            else all[key] = value;
            write('content', all);
            return send(res, 200, { ok: true });
          }
          if (route === '/leads' && req.method === 'GET') return send(res, 200, read('leads', []));
          if (route === '/leads' && req.method === 'POST') {
            const lead = await body(req);
            write('leads', [...read('leads', []), lead]);
            return send(res, 201, { ok: true });
          }
          if (route === '/market' && req.method === 'GET') {
            const qs = new URLSearchParams(req.url.split('?')[1] || '');
            const symbols = (qs.get('symbols') || '').split(',').map((s) => s.trim()).filter(Boolean);
            return send(res, 200, await yahooQuotes(symbols));
          }
          if (route === '/us' && req.method === 'GET') {
            const qs = new URLSearchParams(req.url.split('?')[1] || '');
            const symbols = (qs.get('symbols') || '').split(',').map((s) => s.trim()).filter(Boolean);
            return send(res, 200, await twelveQuotes(symbols, process.env.TWELVEDATA_API_KEY));
          }
          if (route === '/funds' && req.method === 'GET') {
            const qs = new URLSearchParams(req.url.split('?')[1] || '');
            const codes = (qs.get('codes') || '').split(',').map((s) => s.trim()).filter(Boolean);
            return send(res, 200, await fundsLive(codes));
          }
          return send(res, 404, { error: 'Not found' });
        } catch {
          return send(res, 400, { error: 'Bad request' });
        }
      });
    },
  };
}
