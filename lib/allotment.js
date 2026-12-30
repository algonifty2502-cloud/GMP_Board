// What really happened at allotment: applications and allottees per category from the basis of allotment,
// as tabulated on chittorgarh.com (its robots.txt allows these pages to general clients).
import * as cheerio from 'cheerio';
import { num, spacedText } from './parse.js';
import { remember } from './store.js';

const SITE = 'https://www.chittorgarh.com';
const LISTS = ['/ipo/ipo_dashboard.asp', '/ipo/ipo_dashboard.asp?a=sme', '/'];
const MIN = 60_000;
const ids = new Map(); // slug → page id
let listedAt = -Infinity, listing = null; // listing: the lookup in progress, shared by requests that arrive together
const finals = new Map(); // slug → { at, data }
remember('ids', ids); remember('finals', finals, (_, v) => !!v.data);
export function resetAllotment() { ids.clear(); finals.clear(); listedAt = -Infinity; listing = null; }

/** Retail column of the table that has both "No. of applications" and "No. of allottees"; null while there is none. */
export function parseAllotment(html) {
  const $ = cheerio.load(html);
  for (const t of $('table').toArray()) {
    const rows = $(t).find('tr').toArray().map((tr) => $(tr).find('th,td').toArray().map((c) => spacedText($, c)));
    const row = (re) => rows.find((r) => re.test(r[0] || ''));
    const apps = row(/^no\. of applications/i), won = row(/^no\. of allottees/i);
    const heads = rows[0] || [], retail = heads.findIndex((h) => /^(retail|individual)/i.test(h));
    if (!apps || !won || retail < 0) continue;
    // QIB and NII headings span several columns, but nothing after Retail does: count from the right.
    const fromRight = heads.length - retail;
    const applications = num(apps[apps.length - fromRight]), allottees = num(won[won.length - fromRight]);
    if (apps.length === won.length && applications && allottees && allottees <= applications) return { applications, allottees };
  }
  return null;
}

/** Finds the page of any of the names the IPO goes by, e.g. fibe-ipo or social-worth-technologies-ipo. */
export async function findPage(slugs, getHtml, now, kind = 'ipo_subscription') {
  if (!slugs.some((s) => ids.has(s)) && now - listedAt > 60 * MIN) {
    listedAt = now;
    listing = Promise.all(LISTS.map(async (path) => {
      try {
        for (const m of (await getHtml(SITE + path, 7000)).matchAll(/\/ipo\/([a-z0-9-]+-ipo)\/(\d+)/g)) ids.set(m[1], m[2]);
      } catch { /* the other lists may still have it */ }
    }));
  }
  await listing;
  const slug = slugs.find((s) => ids.has(s));
  return slug ? `${SITE}/${kind}/${slug}/${ids.get(slug)}/` : null;
}

/** Final retail result, or null when it is not published or not found. Never throws: the estimate is still shown. */
export async function loadAllotment(slug, getHtml, now, alt = null) {
  const hit = finals.get(slug);
  if (hit && now - hit.at < (hit.data ? 24 * 60 : 10) * MIN) return hit.data;
  try {
    const page = await findPage([slug, alt].filter(Boolean), getHtml, now);
    const data = page ? parseAllotment(await getHtml(page, 7000)) : null;
    finals.set(slug, { at: now, data: data || hit?.data || null });
  } catch { finals.set(slug, { at: now, data: hit?.data || null }); }
  return finals.get(slug).data;
}
