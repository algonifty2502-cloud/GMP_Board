// Local run: npm start → http://localhost:3000 (Vercel does not use this file)
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import ipos from './api/ipos.js';
import calendar from './api/calendar.js';
import subscription from './api/subscription.js';
import details from './api/details.js';
import allotment from './api/allotment.js';
import events from './api/events.js';
import notify from './api/notify.js';
import auth from './api/auth.js';
import me from './api/me.js';
import contact from './api/contact.js';
import sitemap from './api/sitemap.js';
import tick from './api/tick.js';

try { process.loadEnvFile(path.join(import.meta.dirname, '.env')); } catch { /* no .env: runs without the database */ }
const root = path.join(import.meta.dirname, 'public');
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css; charset=utf-8', '.txt': 'text/plain; charset=utf-8', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.jpg': 'image/jpeg', '.ico': 'image/x-icon' };
// The same protection as on Vercel, so that anything it blocks is noticed here first.
const rules = JSON.parse(readFileSync(path.join(import.meta.dirname, 'vercel.json'), 'utf8')).headers, guards = (p) => rules.find((h) => h.source === (p.startsWith('/guide/') ? '/guide/(.*)' : '/((?!guide/).*)')).headers.map((h) => ({ ...h, value: h.value.replace("img-src 'self'", "img-src 'self' http://localhost:*") })); // the move between two addresses is tried out between 127.0.0.1 and localhost
http.createServer(async (req, res) => {
  let p; try { p = new URL(req.url, 'http://x').pathname; } catch { res.statusCode = 400; return res.end(); }
  for (const h of guards(p)) res.setHeader(h.key, h.value);
  res.status = (c) => { res.statusCode = c; return res; };
  res.json = (o) => { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(o)); };
  if (p === '/api/ipos') return ipos(req, res);
  if (p === '/api/calendar') return calendar(req, res);
  if (p === '/api/subscription') return subscription(req, res);
  if (p === '/api/details') return details(req, res);
  if (p === '/api/allotment') return allotment(req, res);
  if (p === '/api/events') return events(req, res);
  if (p === '/api/notify') return notify(req, res);
  if (p === '/api/auth') return auth(req, res);
  if (p === '/api/me') return me(req, res);
  if (p === '/api/contact') return contact(req, res);
  if (p === '/sitemap.xml' || p.startsWith('/logo/')) return sitemap(req, res);
  if (p === '/api/tick') return tick(req, res);
  const page = p === '/' || /^\/(upcoming|open-closed|allotted-listed|watchlist|pan|calendar|notifications|account|stats|(ipo|more-info|subscription|allotment)\/[^/]+)$/.test(p); // as in vercel.json
  if (page) { req.url = `/api/sitemap?at=${encodeURIComponent(p)}`; return sitemap(req, res); }
  const file = path.join(root, p === '/guide' ? 'guide/index.html' : /^\/(privacy|about|contact|author|editorial-policy|disclaimer|terms|guide\/[a-z0-9-]+)$/.test(p) ? `${p}.html` : p);
  if (!file.startsWith(root + path.sep)) return res.status(403).end();
  try { const b = await readFile(file); res.setHeader('Content-Type', types[path.extname(file)] || 'application/octet-stream'); res.end(b); }
  catch { res.setHeader('Content-Type', types['.html']); res.status(404).end(await readFile(path.join(root, '404.html')).catch(() => 'Not found')); }
}).listen(process.env.PORT || 3000, () => console.log(`http://localhost:${process.env.PORT || 3000}`));
