// Nothing is shown unless it has been checked. A figure that fails, or cannot be checked, becomes null
// and `why` says which: the app then writes "Data not available" in its place.
//
// What each kind of figure is checked against:
//   dates, price     NSE's own issue lists (NSE wins if a site differs)
//   listing price    NSE's daily price file; on the day itself, and for BSE SME, a second independent site
//   subscription     its own arithmetic, then the number of shares bid for at NSE or on a second site
//   GMP              no exchange publishes it, so nothing can confirm it: the site that was closest to real listing prices is used
import * as cheerio from 'cheerio';
import { isoDate, keyOf, num, spacedText } from './parse.js';
import { remember } from './store.js';

const MIN = 60_000, HOUR = 60 * MIN, DAY = 24 * HOUR;
const near = (a, b, share, least = 0) => a != null && b != null && Math.abs(a - b) <= Math.max(least, Math.abs(b) * share);
const nseDate = (s) => isoDate(String(s || '').replace(/^(\d{1,2})-([A-Za-z]{3})-(\d{4}).*$/, (_, d, m, y) => `${d} ${m[0].toUpperCase()}${m.slice(1).toLowerCase()} ${y}`));
export const bare = (name) => keyOf(String(name).replace(/\(.*?\)|\bindia\b/gi, ''));

const memory = new Map(); // key → { at, data }
export function resetVerify() { memory.clear(); confirmed.clear(); }
/** Just the tables of a big page: reading the rest would cost most of the time. */
export const onlyTables = (html) => (html.match(/<table\b[\s\S]*?<\/table>/gi) || []).join('');
/** Text of a big page without building its whole tree. */
export const textOf = (html) => html.replace(/<(script|style|svg)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<!--[\s\S]*?-->/g, '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;|&#160;/g, ' ').replace(/&#8377;|&#x20b9;/gi, '₹').replace(/\s+/g, ' ');
/** Keeps an answer for `ttl`. A failed read keeps the older answer for at most `grace`, then counts as unknown (null). */
const asked = new Map(); // reads in progress: whoever asks meanwhile gets the same answer
function kept(key, ttl, now, load, grace = 0) {
  const hit = memory.get(key);
  if (hit && now - hit.at < ttl) return hit.data;
  if (hit?.failed && now - hit.failed < MIN) return hit.data;
  if (!asked.has(key)) asked.set(key, read(key, hit, now, load, grace).finally(() => asked.delete(key)));
  return asked.get(key);
}
async function read(key, hit, now, load, grace) {
  try {
    const data = await load(); memory.set(key, { at: now, data }); return data;
  } catch {
    const data = hit?.data && now - hit.at < grace ? hit.data : null;
    memory.set(key, { at: hit?.at ?? -Infinity, data, failed: now }); return data;
  }
}

/* ---------- NSE ---------- */

const NSE = 'https://www.nseindia.com/api/';
/** An answer that is not a list (NSE sometimes sends an error message) counts as no answer. */
const listOf = (text) => { const l = JSON.parse(text); if (!Array.isArray(l)) throw new Error('not a list'); return l; };
/** All issues NSE knows: [{ symbol, name, open, close, listing, prices }], or null when NSE cannot be reached. */
export async function officialIssues(getHtml, now) {
  const [running, past] = await Promise.all([
    kept('nse:current', 10 * MIN, now, async () => listOf(await getHtml(`${NSE}ipo-current-issue`, 6000)), 6 * HOUR),
    kept('nse:past', 60 * MIN, now, async () => listOf(await getHtml(`${NSE}public-past-issues`, 8000)).slice(0, 400).map(({ company, symbol, ipoStartDate, ipoEndDate, issuePrice, priceRange, listingDate, securityType }) => ({ company, symbol, ipoStartDate, ipoEndDate, issuePrice, priceRange, listingDate, securityType })), DAY), // about a year and more
  ]);
  if (!running && !past) return null;
  const prices = (s) => (String(s || '').replace(/,/g, '').match(/\d+(?:\.\d+)?/g) || []).map(Number);
  return [
    ...(running || []).map((r) => ({ symbol: r.symbol, name: r.companyName, open: nseDate(r.issueStartDate), close: nseDate(r.issueEndDate), listing: null, prices: prices(r.issuePrice) })),
    ...(past || []).map((r) => ({ symbol: r.symbol, name: r.company, open: nseDate(r.ipoStartDate), close: nseDate(r.ipoEndDate), listing: nseDate(r.listingDate), type: r.securityType || '', prices: [...prices(r.priceRange), ...prices(r.issuePrice)] })),
  ];
}
/** Days on which the exchange is closed, besides weekends: [{ day, name }], or null when NSE does not answer. */
/** NSE only lists the running year. So each year has an answer of its own: in the first days of January the old one must not stay. */
export async function holidays(getHtml, now) {
  const year = new Date(now + 5.5 * HOUR).getUTCFullYear(), before = memory.get(`nse:holidays:${year - 1}`)?.data || memory.get('nse:holidays')?.data || [], list = await holidaysOf(year, getHtml, now);
  return list ? [...before.filter((h) => h.day < `${year}`), ...list] : before.length ? before : null;
}
const holidaysOf = (year, getHtml, now) => kept(`nse:holidays:${year}`, 7 * DAY, now, async () => {
  const list = (JSON.parse(await getHtml(`${NSE}holiday-master?type=trading`, 6000)).CM || []).map((h) => ({ day: nseDate(h.tradingDate), name: String(h.description || '').replace(/\*/g, '').trim() })).filter((h) => h.day && h.name);
  if (!list.some((h) => h.day.startsWith(`${year}`))) throw new Error('no holidays'); return list;
}, 60 * DAY);
/** By name, or by the same dates and price when that points to exactly one issue. */
export function officialFor(row, issues) {
  if (!issues) return null;
  const same = issues.filter((o) => bare(o.name) === bare(row.name) && (!row.close || !o.close || Math.abs(Date.parse(o.close) - Date.parse(row.close)) < 40 * DAY));
  if (same.length) return same.find((o) => o.listing) || same[0];
  const facts = row.price ? issues.filter((o) => o.open === row.open && o.close === row.close && o.prices.includes(row.price)) : [];
  return new Set(facts.map((o) => o.symbol)).size === 1 ? facts[0] : null;
}

/** Shares bid for in each category at the exchange. */
async function officialBids(symbol, final, getHtml, now) {
  return kept(`nse:bids:${symbol}:${final}`, final ? DAY : MIN, now, async () => {
    const list = JSON.parse(await getHtml(`${NSE}ipo-active-category?symbol=${encodeURIComponent(symbol)}`, 6000)).dataList || [], out = {};
    for (const r of list) {
      const key = /^qualified inst/i.test(r.category) ? 'qib' : /^non[- ]?institutional investors$/i.test(r.category.trim()) ? 'nii' : /^(retail|individual) (individual )?(investor|bidder)/i.test(r.category) ? 'retail' : null;
      if (key && Number(r.noOfSharesBid) > 0) out[key] = Number(r.noOfSharesBid);
    }
    if (!Object.keys(out).length) throw new Error('no bids');
    return out;
  }, final ? DAY : 5 * MIN);
}

/** Opening price of the first trading day from NSE's daily file (published in the evening). */
async function officialListingPrice(symbol, day, getHtml, now) {
  const [y, m, d] = day.split('-');
  const file = await kept(`nse:prices:${day}`, 30 * DAY, now, async () => {
    const lines = (await getHtml(`https://nsearchives.nseindia.com/products/content/sec_bhavdata_full_${d}${m}${y}.csv`, 9000)).split('\n').map((l) => l.split(',').map((c) => c.trim()));
    const out = {}; for (const l of lines) if (/^(EQ|BE|BZ|SM|ST|SZ)$/.test(l[1]) && Number(l[4]) > 0) out[l[0]] = Number(l[4]);
    if (Object.keys(out).length < 100) throw new Error('not a price file');
    return out;
  });
  return file?.[symbol] ?? null;
}

/* ---------- a second site for listing prices ---------- */

export function parseListedElsewhere(html) {
  const $ = cheerio.load(html), out = [];
  $('table').each((_, t) => {
    const rows = $(t).find('tr').toArray().map((tr) => $(tr).find('th,td').toArray().map((c) => spacedText($, c)));
    const head = (rows[0] || []).map((h) => h.toLowerCase()), c = ['company', 'list date', 'list price'].map((h) => head.indexOf(h));
    if (c.includes(-1)) return;
    for (const r of rows.slice(1)) { const listing = isoDate(r[c[1]]), price = num(r[c[2]]); if (listing && price) out.push({ name: bare(r[c[0]]), listing, price }); }
  });
  return out;
}
const listedElsewhere = (getHtml, now) => kept('ipowatch', 5 * MIN, now, async () => {
  const rows = parseListedElsewhere(await getHtml('https://ipowatch.in/ipo-grey-market-premium-latest-ipo-gmp/', 7000));
  if (!rows.length) throw new Error('page layout changed'); return rows;
}, DAY);
const confirmed = new Map(); // key → listing price that was confirmed once; it never changes afterwards
remember('confirmed', confirmed, undefined, true); remember('memory', memory, (key, v) => !!v.data && !key.startsWith('nse:prices:')); // a price file is big and only read once

/** Dates, price and lot of one row. NSE's word is final. */
export function verifyFacts(row, issues) {
  const o = officialFor(row, issues); row.why = row.why || {};
  if (o) {
    row.symbol = o.symbol;
    for (const k of ['open', 'close', 'listing']) if (o[k]) row[k] = o[k];
    if (row.price && o.prices.length && !o.prices.some((p) => near(p, row.price, .001))) { row.price = null; row.priceMin = null; row.why.price = 'The price differs from the exchange.'; }
  } else if (row.other) { // not an NSE issue: the two sites have to agree
    if (row.price && row.other.price && row.price !== row.other.price) { row.price = null; row.priceMin = null; row.why.price = 'Two sources give different prices.'; }
    if ((row.open && row.other.open && row.open !== row.other.open) || (row.close && row.other.close && row.close !== row.other.close)) row.why.dates = 'Two sources give different dates.';
  }
  if (row.lot && row.other?.lot && row.lot !== row.other.lot) { row.lot = null; row.why.lot = 'Two sources give different lot sizes.'; }
  return row;
}
/** The listing price needs a second source that agrees; without one it stays unavailable. */
export async function verifyListingPrice(row, issues, getHtml, now, today) {
  const o = officialFor(row, issues); row.why = row.why || {};
  if (row.listingPrice == null) return row;
  const id = `${row.key}|${row.listing}|${row.listingPrice}`;
  if (confirmed.has(id)) { row.listingCheckedBy = confirmed.get(id); return row; }
  let by = null, differs = false;
  if (o && row.listing && row.listing < today) { // the file of a day comes out that evening
    const p = await officialListingPrice(o.symbol, row.listing, getHtml, now);
    if (p != null) { if (near(p, row.listingPrice, .001, .06)) by = 'NSE'; else differs = true; }
  }
  if (!by && !differs) {
    const second = await listedElsewhere(getHtml, now), names = [bare(row.name), row.key];
    const r = second?.find((x) => x.listing === row.listing && (names.includes(x.name) || names.some((n) => n.startsWith(x.name) && x.name.length > 6)));
    if (r) { if (near(r.price, row.listingPrice, .001, .06)) by = 'IPO Watch'; else differs = true; }
  }
  if (!by && !differs && row.slug) {
    const p = await kept(`platform:${row.slug}`, 30 * DAY, now, async () => {
      const price = num(textOf(await firstPage('https://www.ipoplatform.com/ipo/', row, getHtml, 9000)).match(/listed at a listing price of ₹? ?([\d,.]+?)\.? against/)?.[1]); if (!price) throw new Error('no price'); return price;
    });
    if (p != null) { if (near(p, row.listingPrice, .001, .06)) by = 'IPOPlatform'; else differs = true; }
  }
  if (by) { confirmed.set(id, by); row.listingCheckedBy = by; } else { row.listingPrice = null; row.listingExchange = null; row.why.listingPrice = differs ? 'Two sources give different listing prices.' : 'The listing price is not confirmed by a second source yet.'; }
  return row;
}

/* ---------- GMP ---------- */

// One site, one figure, never a mixture. On 30 December 2026 the last quotes of three sites were compared with the real prices of 27 IPOs:
// ipowiz.in missed by 5.3% of the offer price on average, ipomaster.net by 5.5%. ipoview.in was nearer than ipowiz.in in only one of the
// seven cases in which the two differed. ipowiz.in also refreshes through the day and says when.
const WIZ = 'https://www.ipowiz.in/';
/** Its list: { at, quotes: [{ name, gmp, price }] }. Its page states when it was updated. */
export function parseQuotes(html) {
  const $ = cheerio.load(html), quotes = []; $('script,style').remove();
  const m = spacedText($, 'body').match(/Updated (\d{1,2} [A-Z][a-z]+ \d{4}), (\d{1,2}):(\d{2}) ([AP]M) IST/);
  const at = m ? Date.parse(`${isoDate(m[1])}T${String((Number(m[2]) % 12) + (m[4] === 'PM' ? 12 : 0)).padStart(2, '0')}:${m[3]}:00+05:30`) : null;
  $('table').each((_, t) => {
    const rows = $(t).find('tr').toArray().map((tr) => $(tr).find('th,td').toArray()), head = (rows[0] || []).map((h) => spacedText($, h).toLowerCase()), g = head.indexOf('gmp'), p = head.indexOf('issue price');
    if (g < 0 || p < 0) return;
    for (const r of rows.slice(1)) if (r.length === head.length) quotes.push({ name: bare(spacedText($, $(r[0]).find('a').first()) || spacedText($, r[0])), text: bare(spacedText($, r[0])), gmp: gmpOf(spacedText($, r[g])), price: num(spacedText($, r[p])) });
  });
  // The table rounds to whole rupees; the questions and answers in the page's data have the exact figure.
  for (const m of html.matchAll(/"What is ([^"]{2,90}?) IPO GMP today\?"[^{]{0,40}\{[^}]{0,60}?"text":\s*"([-−]?\s?₹\s?[-−]?[\d,.]*\d) on the/g)) { const q = quotes.find((x) => x.name === bare(m[1])), exact = gmpOf(m[2]); if (q && q.gmp != null && exact != null && Math.abs(q.gmp - exact) <= 1) q.gmp = exact; }
  return { at, quotes };
}
const gmpOf = (t) => { const m = t.match(/([-−]?)\s?₹\s?([-−]?)\s?([\d,]+(?:\.\d+)?)/); return m ? Number(m[3].replace(/,/g, '')) * (m[1] || m[2] ? -1 : 1) : null; };
export const gmpQuotes = (getHtml, now) => kept('wiz:list', 3 * MIN, now, async () => {
  const q = parseQuotes(await getHtml(`${WIZ}ipo-grey-market-premium-live-ipo-gmp`, 8000)); if (!q.at) throw new Error('page layout changed'); return q;
}, 18 * HOUR); // when the site does not answer, the last list stays; its own time is shown

export const GMP_MAX_AGE = 18 * HOUR; // quotes rest overnight
const NONE = 'No GMP has been quoted.';
/** Before listing: { gmp, at, why } from the list. */
export function liveGmp(row, list, now) {
  if (!list) return { gmp: null, at: null, why: 'The GMP could not be read just now.' };
  if (now - list.at > GMP_MAX_AGE) return { gmp: null, at: null, why: 'The latest GMP is too old.' };
  const names = [bare(row.name), row.key], q = list.quotes.find((x) => names.includes(x.name)) || list.quotes.find((x) => names.some((n) => n.length > 5 && x.text.startsWith(n)));
  return !q || q.gmp == null ? { gmp: null, at: null, why: NONE } : { gmp: q.gmp, at: new Date(list.at).toISOString(), why: null };
}
/** Pages of one IPO under any of its names; the first that exists. */
const slugs = (row) => [...new Set([row.slug, String(row.url || '').split('/').pop()])].filter((x) => x && x.endsWith('-ipo'));
async function firstPage(base, row, getHtml, ms) { let error; for (const x of slugs(row)) try { return await getHtml(`${base}${x}`, ms); } catch (e) { error = e; if (!/404/.test(e.message)) break; } throw error; }
/** After listing: the last quote before listing, from the IPO's own page. open = true: it could not be read, or is not on the page yet; ask again. */
export async function lastGmp(row, getHtml, now) {
  let early = false; // in the first days "nothing there" does not mean "never quoted", so it is not remembered
  const text = await kept(`wiz:${row.slug}`, 30 * DAY, now, async () => {
    let page; try { page = await firstPage(`${WIZ}ipo/`, row, getHtml, 20_000); } catch (e) { if (/404/.test(e.message)) return ''; throw e; }
    const m = textOf(page).match(/Last GMP\s*([-−]?\s?₹\s?[-−]?\s?[\d,.]+)/); if (!m && now - Date.parse(row.listing) < 4 * DAY) { early = true; throw new Error('not yet'); } return m ? m[1] : '';
  });
  if (text == null) return { gmp: null, why: early ? NONE : 'The GMP could not be read just now.', open: true };
  const gmp = text ? gmpOf(text) : null; return { gmp, why: gmp == null ? NONE : null };
}

/* ---------- subscription ---------- */

/** Does the table add up? Returns null when it does, otherwise what is wrong. */
export function arithmetic(rows, price) {
  const get = (k) => rows.find((r) => r.key === k), total = get('total');
  if (!total || total.times == null || !total.bids) return 'The figures are incomplete.';
  for (const r of rows) {
    if (r.times == null || !r.offered || r.bids == null) return 'The figures are incomplete.';
    if (!near(r.bids / r.offered, r.times, .01, .02)) return 'The figures do not add up.';
    if (price && r.amount != null && !near(r.bids * price / 1e7, r.amount, .02, .06)) return 'The figures do not add up.';
  }
  const parts = rows.filter((r) => !['total', 'bnii', 'snii'].includes(r.key));
  if (!near(parts.reduce((s, r) => s + r.bids, 0), total.bids, .01) || !near(parts.reduce((s, r) => s + r.offered, 0), total.offered, .01)) return 'The figures do not add up.';
  const big = get('bnii'), small = get('snii'), nii = get('nii');
  if (big && small && nii && !near(big.bids + small.bids, nii.bids, .02)) return 'The figures do not add up.';
  return null;
}
/** Compares shares bid for, category by category. Bids only grow, and sites refresh at different moments, so a running issue gets more room. */
export function sameBids(rows, other, final) {
  const keys = ['qib', 'nii', 'retail'].filter((k) => other?.[k] && rows.some((r) => r.key === k)); if (!keys.length) return null;
  return keys.every((k) => { const mine = rows.find((r) => r.key === k).bids; return final ? near(mine, other[k], .01) : mine >= other[k] * .8 && mine <= other[k] * 1.35; });
}
/** The "Category | Sub | Offered | Bid For" tables of an ipoview.in page (one per day and a summary), fullest first: [{ qib, nii, retail, maker }]. */
export function parseBids(html) {
  const $ = cheerio.load(onlyTables(html)), out = [];
  $('table').each((_, t) => {
    const rows = $(t).find('tr').toArray().map((tr) => $(tr).find('th,td').toArray().map((c) => spacedText($, c))), bid = (rows[0] || []).findIndex((h) => /^bid for$/i.test(h)), one = {}; if (bid < 0) return;
    for (const r of rows.slice(1)) { const k = /^(qib|nii|retail|market maker)\b/i.exec(r[0] || '')?.[1].toLowerCase(), n = num(r[bid]); if (k && n) one[k === 'market maker' ? 'maker' : k] = n; }
    if (one.nii || one.retail || one.qib) out.push(one);
  });
  const sum = (b) => (b.qib || 0) + (b.nii || 0) + (b.retail || 0);
  return out.sort((a, b) => sum(b) - sum(a)).slice(0, 3);
}
/**
 * ipoji.com counts the market maker's reserved shares as HNI bids in some SME issues. When taking exactly those shares out
 * gives the other site's HNI figure, they do not belong there: HNI, HNI above ₹10 lakh and the total are put right.
 */
export function withoutMaker(rows, other, price) {
  const nii = rows.find((r) => r.key === 'nii'), maker = other?.maker; if (!nii || !maker || !other.nii) return rows;
  if (Math.abs(nii.bids - maker - other.nii) >= Math.abs(nii.bids - other.nii) || !near(nii.bids - maker, other.nii, .01)) return rows;
  return rows.map((r) => {
    if (!['nii', 'bnii', 'total'].includes(r.key) || r.bids < maker) return r;
    const bids = r.bids - maker; return { ...r, bids, times: Math.round(bids / r.offered * 100) / 100, amount: r.amount == null ? null : Math.round((price ? bids * price / 1e7 : r.amount * bids / r.bids) * 100) / 100 };
  });
}
/** ipo: { symbol, price, final, second } where second reads the bids of the other site. Returns { ok, by, why, rows }. */
export async function verifySubscription(raw, ipo, getHtml, now) {
  const no = (why) => ({ ok: false, by: null, why, rows: [] }), wrong = arithmetic(raw, ipo.price); if (wrong) return no(wrong);
  const nse = ipo.symbol ? await officialBids(ipo.symbol, ipo.final, getHtml, now) : null;
  if (sameBids(raw, nse, ipo.final)) return { ok: true, by: 'NSE', why: null, rows: raw };
  const read = ipo.second ? await ipo.second() : [], tables = read || []; // null: the other site did not answer
  // An issue that is still running is compared with the fullest table; a closed one may match any, the summary there is sometimes built differently.
  let last = no(nse && read ? 'The figures differ from the exchange.' : 'The figures could not be confirmed just now.');
  for (const other of ipo.final ? tables : tables.slice(0, 1)) { last = compare(raw, nse, other, ipo); if (last.ok) return last; }
  return last;
}
function compare(raw, nse, other, ipo) {
  const no = (why) => ({ ok: false, by: null, why, rows: [] }), rows = withoutMaker(raw, other, ipo.price);
  // NSE itself lists the market maker under HNI in SME issues.
  if (nse && (sameBids(rows, nse, ipo.final) || (other?.maker && nse.nii && sameBids(rows, { ...nse, nii: nse.nii - other.maker }, ipo.final)))) return { ok: true, by: 'NSE', why: null, rows };
  if (nse) return no('The figures differ from the exchange.');
  const same = sameBids(rows, other, ipo.final); if (same) return { ok: true, by: 'IPOView', why: null, rows };
  return no(same === false ? 'Two sources give different figures.' : 'The figures could not be confirmed just now.');
}

/* ---------- company figures ---------- */

const MONTHS = 'janfebmaraprmayjunjulaugsepoctnovdec';
function period(head) {
  const a = /(\d{1,2})[-\s]([A-Za-z]{3})[a-z]*[-\s](\d{2,4})/.exec(head), b = /([A-Za-z]{3})[a-z]*\s(\d{1,2}),\s(\d{4})/.exec(head), m = a ? [a[2], a[3]] : b ? [b[1], b[3]] : null;
  return m ? `${m[1].slice(-2)}-${MONTHS.indexOf(m[0].toLowerCase()) / 3}` : null;
}
const NAMES = { revenue: 'totalincome', reservessurplus: 'reservesandsurplus', totalborrowings: 'totalborrowing', pricebook: 'pbx', profitaftertaxpat: 'profitaftertax' };
const plain = (s) => { const k = String(s).toLowerCase().replace(/[^a-z]/g, ''); return NAMES[k] || k; };
const figure = (s) => { const m = String(s ?? '').replace(/,/g, '').match(/[-−]?\s?₹?\s?[-−]?\d+(?:\.\d+)?/); return m ? Number(m[0].replace(/[^\d.]/g, '')) * (/[-−]/.test(m[0]) ? -1 : 1) : null; };
export const NA = 'Data not available';

/** Two sites, one company: every figure both of them print must agree, otherwise its place says so. */
export function reconcile(info, extra) {
  if (!extra) return extra;
  const out = structuredClone(extra), cells = (t, byPeriod) => { const map = {}; t?.rows.forEach((r) => t.head.forEach((h, i) => { if (i) (map[plain(r[0]) + (byPeriod ? `|${period(h)}` : '')] ||= []).push(figure(r[i])); })); return map; };
  const money = cells(info.financials, true);
  out.financials?.rows.forEach((r) => out.financials.head.forEach((h, i) => { const other = i && money[`${plain(r[0])}|${period(h)}`]; if (other && other[0] != null && figure(r[i]) != null && !near(figure(r[i]), other[0], .01, .06)) r[i] = NA; }));
  const kpi = cells(info.kpis);
  out.kpis?.rows.forEach((r) => { const other = kpi[plain(r[0])]?.[0], mine = r.slice(1).map(figure); if (other != null && mine.some((v) => v != null) && !mine.some((v) => near(v, other, .01, .06))) for (let i = 1; i < r.length; i++) r[i] = NA; });
  out.valuation?.rows.forEach((r) => { const other = info.valuation?.rows.find((x) => plain(x[0]).slice(0, 2) === plain(r[0]).slice(0, 2)); if (other) for (const i of [1, 2]) if (figure(r[i]) != null && figure(other[i]) != null && !near(figure(r[i]), figure(other[i]), .01, .06)) r[i] = NA; });
  if (out.holding) for (const k of ['pre', 'post']) if (figure(out.holding[k]) != null && figure(info.holding?.[k]) != null && !near(figure(out.holding[k]), figure(info.holding[k]), 0, .6)) out.holding[k] = NA;
  return out;
}
