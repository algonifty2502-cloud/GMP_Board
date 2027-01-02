import crypto from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { answer } from '../lib/answer.js';
import { PAGES } from '../lib/pages.js';
import { SITE, shell } from '../lib/shell.js';

/** Addresses for search engines: the fixed pages, and those of every IPO that is on the list now. */
export function addresses(ipos) {
  const out = ['/', '/upcoming', '/allotted-listed', '/calendar', ...PAGES];
  for (const i of ipos) { if (!i.slug) continue; out.push(`/ipo/${i.slug}`); if (i.open) out.push(`/subscription/${i.slug}`); if (i.allotted) out.push(`/allotment/${i.slug}`); }
  return out;
}
/* ---------- the app's own pages, each with its title and figures (here because of the limit of twelve files in api/) ---------- */
const within = (job, ms) => { let t; return Promise.race([job, new Promise((_, no) => { t = setTimeout(no, ms, new Error('late')); })]).finally(() => clearTimeout(t)); };
const HOME = new URL(SITE).host; let file = null, kept = { at: -Infinity, data: null };
/** The list as /api/ipos gives it: on Vercel its answer is ready in the cache, so a page never waits for the source sites. */
async function lately(host, patient) {
  if (Date.now() - kept.at < 45_000) return kept.data;
  try {
    const data = process.env.VERCEL ? await within(fetch(`https://${host}/api/ipos?for=page`).then((r) => (r.ok ? r.json() : null)), patient ? 15_000 : 2500) : await within(answer(), 9000); if (data?.ipos?.length) kept = { at: Date.now(), data };
  } catch { /* the page works without it */ }
  return Date.now() - kept.at < 15 * 60_000 ? kept.data : null;
}
const ROBOT = /bot|crawl|spider|slurp|bing|facebookexternalhit|whatsapp|telegram|preview/i; // they can wait, and they come once
async function page(req, res, path) {
  file ||= await readFile(new URL('../public/app.html', import.meta.url), 'utf8'); let out = { status: 200, html: file }, data = null;
  try { data = await lately(/^(ipodarpan\.in|gmpboard\.vercel\.app)$/.test(req.headers?.host || '') ? req.headers.host : HOME, ROBOT.test(req.headers?.['user-agent'] || '')); out = shell(file, path, data); } catch (e) { console.error('page:', String(e.message).slice(0, 120)); }
  const tag = `"${crypto.createHash('sha1').update(out.html).digest('base64url')}"`;
  res.setHeader('Content-Type', 'text/html; charset=utf-8'); res.setHeader('ETag', tag); res.setHeader('Cache-Control', data ? 'public, max-age=0, s-maxage=60, stale-while-revalidate=86400' : 'public, max-age=0, s-maxage=5');
  if (out.status === 200 && req.headers?.['if-none-match'] === tag) { res.statusCode = 304; return res.end(); }
  res.statusCode = out.status; res.end(out.html);
}

// Reached as /sitemap.xml, and with ?at=… as every address of the app
export default async function handler(req, res) {
  const u = new URL(req.url || '/', 'http://x'), path = u.searchParams.get('at') || (/^\/(sitemap\.xml|api\/sitemap)$/.test(u.pathname) ? null : u.pathname); // after a rewrite Vercel may leave the first address in req.url
  if (path) return page(req, res, path.slice(0, 200));
  let ipos = []; try { ipos = (await lately(HOME, true))?.ipos || []; } catch { /* the fixed pages are better than nothing */ }
  res.setHeader('Content-Type', 'application/xml; charset=utf-8'); res.setHeader('Cache-Control', ipos.length ? 'public, max-age=0, s-maxage=3600, stale-while-revalidate=604800' : 'public, max-age=0, s-maxage=30'); res.statusCode = 200;
  res.end(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${addresses(ipos).map((p) => `<url><loc>${SITE}${p}</loc></url>`).join('\n')}\n</urlset>\n`);
}
