import crypto from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { answer } from '../lib/answer.js';
import { outward } from '../lib/outward.js';
import { PAGES } from '../lib/pages.js';
import { SITE, shell } from '../lib/shell.js';
import { factsOf } from '../lib/source.js';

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
    const data = process.env.VERCEL ? await within(fetch(`https://${host}/api/ipos?for=page`).then((r) => (r.ok ? r.json() : null)), patient ? 15_000 : 2500) : outward(await within(answer(), 9000)); if (data?.ipos?.length) kept = { at: Date.now(), data };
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

/** The logo of an IPO under our own address. Only pictures, only of IPOs on our list, and no SVG, which could carry a script. */
async function picture(res, slug) {
  const no = (keep) => { res.setHeader('Cache-Control', `public, max-age=0, s-maxage=${keep}`); res.statusCode = 404; res.end(); };
  try {
    const row = /^[a-z0-9-]{1,100}-ipo$/.test(slug) ? await factsOf(slug) : null; if (!/^https:\/\//.test(row?.logo || '')) return no(3600);
    const r = await fetch(row.logo, { signal: AbortSignal.timeout(8000) }), type = (r.headers.get('content-type') || '').split(';')[0].trim(), data = Buffer.from(await r.arrayBuffer());
    if (!r.ok || !/^image\/(png|jpe?g|webp|gif|avif|x-icon|vnd\.microsoft\.icon)$/.test(type) || !data.length || data.length > 1_500_000) return no(3600);
    res.setHeader('Content-Type', type); res.setHeader('Cache-Control', 'public, max-age=604800, s-maxage=2592000, stale-while-revalidate=2592000'); res.statusCode = 200; res.end(data);
  } catch { no(60); }
}

// Reached as /sitemap.xml, as /logo/…, and with ?at=… as every address of the app
export default async function handler(req, res) {
  const u = new URL(req.url || '/', 'http://x'), path = u.searchParams.get('at') || (/^\/(sitemap\.xml|api\/sitemap)$/.test(u.pathname) ? null : u.pathname); // after a rewrite Vercel may leave the first address in req.url
  const pic = u.searchParams.get('logo') || /^\/logo\/([a-z0-9-]+)$/.exec(u.pathname)?.[1]; if (pic) return picture(res, pic);
  if (path) return page(req, res, path.slice(0, 200));
  let ipos = []; try { ipos = (await lately(HOME, true))?.ipos || []; } catch { /* the fixed pages are better than nothing */ }
  res.setHeader('Content-Type', 'application/xml; charset=utf-8'); res.setHeader('Cache-Control', ipos.length ? 'public, max-age=0, s-maxage=3600, stale-while-revalidate=604800' : 'public, max-age=0, s-maxage=30'); res.statusCode = 200;
  res.end(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${addresses(ipos).map((p) => `<url><loc>${SITE}${p}</loc></url>`).join('\n')}\n</urlset>\n`);
}
