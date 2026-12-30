import { answer } from '../lib/answer.js';
import { PAGES } from '../lib/pages.js';

const SITE = 'https://gmpboard.vercel.app';
/** Addresses for search engines: the fixed pages, and those of every IPO that is on the list now. */
export function addresses(ipos) {
  const out = ['/', '/upcoming', '/allotted-listed', '/calendar', ...PAGES];
  for (const i of ipos) { if (!i.slug) continue; out.push(`/ipo/${i.slug}`); if (i.open) out.push(`/subscription/${i.slug}`); if (i.allotted) out.push(`/allotment/${i.slug}`); }
  return out;
}
// Reached as /sitemap.xml
export default async function handler(req, res) {
  let ipos = []; try { ipos = (await answer()).ipos; } catch { /* the fixed pages are better than nothing */ }
  res.setHeader('Content-Type', 'application/xml; charset=utf-8'); res.setHeader('Cache-Control', ipos.length ? 'public, max-age=0, s-maxage=3600' : 'no-store'); res.statusCode = 200;
  res.end(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${addresses(ipos).map((p) => `<url><loc>${SITE}${p}</loc></url>`).join('\n')}\n</urlset>\n`);
}
