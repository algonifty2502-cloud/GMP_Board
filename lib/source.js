import { parseList } from './parse.js';
import { gmpQuotes, holidays, lastGmp, liveGmp, officialFor, officialIssues, parseBids, reconcile, resetVerify, verifyFacts, verifyListingPrice, verifySubscription } from './verify.js';
import { loadAllotment } from './allotment.js';
import { brief, loadExtra, loadInfo } from './details.js';
import { addListings, loadCards, loadSubs } from './listings.js';
import { insights } from './insight.js';
import { remember, restore, save } from './store.js';

const PRIMARY = 'https://ipoview.in/';
const FALLBACK = 'https://mainboardgmp.com/ipo-gmp';
const MIN = 60_000;
const HISTORY_DAYS = 21;
const pages = new Map(); // page number → { at, rows }
const seen = new Map(); // key → last row with a GMP, for closed IPOs that drop off the source's first pages
export function resetSource() { pages.clear(); seen.clear(); latest.clear(); results.clear(); lastQuotes.clear(); confirmedSubs.clear(); bidsElsewhere.clear(); briefs.clear(); liveQuotes.clear(); keys.clear(); learned = { at: -Infinity, job: null }; resetVerify(); }

async function getHtml(url, timeout = 9000) {
  const res = await fetch(url, {
    headers: { 'User-Agent': 'Mozilla/5.0 (compatible; gmp-board/1.0; personal use)', Accept: 'text/html' },
    signal: AbortSignal.timeout(timeout),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.text();
}

const istToday = (now) => new Date(now + 5.5 * 60 * MIN).toISOString().slice(0, 10);
const daysBetween = (a, b) => (Date.parse(b) - Date.parse(a)) / 86_400_000;

/** The first page holds the open IPOs and only 10 closed ones, so older closed ones come from pages 2 and 3 and from memory. */
async function withHistory(rows, now) {
  for (const n of [2, 3]) { // one after the other: the site refuses bursts
    const p = pages.get(n) || { at: -Infinity, rows: [] };
    if (now - p.at < 10 * MIN) { pages.set(n, p); continue; }
    p.at = now; pages.set(n, p);
    try { p.rows = parseList(await getHtml(`${PRIMARY}?page=${n}`), PRIMARY); } catch { p.at = now - 9 * MIN; /* page 1 is enough; ask again in a minute */ }
  }
  const today = istToday(now), all = new Map(rows.map((r) => [r.key, r]));
  for (const r of [...[2, 3].flatMap((n) => pages.get(n).rows), ...seen.values()]) if (r.close && r.close < today && !all.has(r.key)) all.set(r.key, { ...r });
  for (const [k, r] of all) {
    if (r.close && daysBetween(r.close, today) > HISTORY_DAYS) { all.delete(k); seen.delete(k); } else seen.set(k, { ...r });
  }
  return [...all.values()];
}

/** The second site gives no dates for older IPOs, and only the closing date for coming ones. What the main site has said about them before still holds: without it a listed IPO would look like a new one. */
function fromMemory(rows, now) {
  const today = istToday(now), keys = new Set(rows.map((r) => r.key));
  for (const r of rows) { const old = seen.get(r.key); if (old && (!r.close || (!r.open && r.close === old.close))) for (const k of ['open', 'close', 'price', 'priceMin', 'lot', 'exchange', 'url']) r[k] ??= old[k] ?? null; }
  for (const old of seen.values()) if (!keys.has(old.key) && old.close && daysBetween(old.close, today) <= HISTORY_DAYS) rows.push({ ...old });
  return rows;
}

/* ---------- checking (the rules are in verify.js) ---------- */

const CHECKING = 'checking'; // the app writes "Checking…" for this one
const keys = new Map(); // slug → { key, at }: the key under which people have starred an IPO, whatever the sites call it later
const latest = new Map(); // slug → row as last shown, so that the subscription page is checked with the same facts
const results = new Map(); // key → what the checks of a closed IPO said
const confirmedSubs = new Map(); // slug → { at, data }: the last confirmed table
const bidsElsewhere = new Map(); // url → { at, out }

async function secondBids(row, final, now) {
  if (!row.url || !row.url.startsWith(PRIMARY)) return [];
  const hit = bidsElsewhere.get(row.url); if (hit && now - hit.at < (final ? 24 * 60 : 5) * MIN) return hit.out;
  try { const out = parseBids(await getHtml(row.url)); if (out.length) bidsElsewhere.set(row.url, { at: now, out }); return out; } catch { return null; }
}
/** The subscription table of one IPO, or { ok: false, why } when it does not pass. */
async function checkedSubs(row, now) {
  const final = row.close < istToday(now), good = confirmedSubs.get(row.slug), settled = final && good && istToday(good.at) > row.close; let data; // settled: confirmed after the last day of bidding
  if (settled && now - good.at < 24 * 60 * MIN) return good.data;
  try { data = await loadSubs(row.slug, getHtml, now); } catch { data = null; }
  if (data && !final && now - Date.parse(data.asOf) > 10 * MIN) data = null; // the site has not answered for a while
  const verdict = data ? await verifySubscription(data.rows, { symbol: row.symbol, price: row.price, final, second: () => secondBids(row, final, now) }, getHtml, now) : { ok: false, why: 'The figures could not be read just now.' };
  if (verdict.ok) { const sure = { ...data, rows: verdict.rows, ok: true, checkedBy: verdict.by, why: null }; confirmedSubs.set(row.slug, { at: now, data: sure }); return sure; }
  // Final figures that were confirmed once stay, and a short outage does not take away what was confirmed minutes ago.
  if (settled || (good && now - good.at < 10 * MIN && /just now/.test(verdict.why))) return good.data;
  return { asOf: new Date(now).toISOString(), ok: false, checkedBy: null, why: verdict.why, rows: [], apps: {}, totalApps: null };
}
const totalOf = (d) => d.rows.find((r) => r.key === 'total')?.times ?? null;

/** Closed IPOs change no more: each is checked once, in the background, a few at a time. */
async function checkClosed(row, issues, today) {
  const now = Date.now(), old = results.get(row.key), again = old && old.price === row.listingPrice, r = { price: row.listingPrice, why: {}, tries: again ? old.tries + 1 : 1, at: now };
  const subs = row.slug ? await checkedSubs(row, now) : { ok: false, rows: [], why: 'No subscription page was found.' }; r.total = subs.ok ? totalOf(subs) : null; if (!subs.ok) r.why.subs = subs.why;
  const copy = await verifyListingPrice({ ...row, why: {} }, issues, getHtml, now, today); r.listingPrice = copy.listingPrice; r.exchange = copy.listingExchange; r.by = copy.listingCheckedBy || null; if (copy.why.listingPrice) r.why.listingPrice = copy.why.listingPrice;
  r.done = (subs.ok || !/just now/.test(subs.why)) && !(row.listingPrice != null && r.listingPrice == null);
  results.set(row.key, r);
}
const lastQuotes = new Map(); // key → { gmp, why, open, at }: the last GMP before listing
const liveQuotes = new Map(); // key → { gmp, at }: the newest GMP from before listing, shown until the page of the IPO names the last one
const briefs = new Map(); // slug → { at, v }: a few facts about IPOs without dates
let working = null, quoting = null, reading = null;
export const checksDone = () => Promise.all([working, quoting, reading]);
for (const [name, map] of Object.entries({ seen, latest, confirmedSubs, bidsElsewhere, liveQuotes, keys })) remember(name, map);
remember('results', results, undefined, true); remember('lastGmp', lastQuotes, undefined, true); remember('briefs', briefs, undefined, true);
let finishing = null;
/** Waits for the background checks and stores every few seconds what they found, so that nothing is lost if the server is stopped. */
export function finishChecks() {
  return finishing ||= (async () => {
    for (let done = false; !done;) { let t; done = await Promise.race([checksDone().then(() => true), new Promise((r) => { t = setTimeout(r, 4000, false); })]); clearTimeout(t); await save(); }
  })().finally(() => { finishing = null; });
}
/** One page at a time: these pages are slow, and nothing else waits for them. */
function quoteInBackground(rows) {
  const queue = rows.filter((row) => { const q = lastQuotes.get(row.key); return row.listed && row.slug && (!q || (q.open && Date.now() - q.at > 5 * MIN)); });
  if (quoting || !queue.length) return;
  const run = async () => { for (const row of queue) { const g = await lastGmp(row, getHtml, Date.now()).catch(() => ({ gmp: null, why: 'The GMP could not be read just now.', open: true })); lastQuotes.set(row.key, { ...g, at: Date.now() }); } };
  quoting = run().finally(() => { quoting = null; });
}
/** The pages of IPOs without dates, two at a time and each only every second day; after a failure again in an hour. */
function readInBackground(rows) {
  const queue = rows.filter((r) => { const b = briefs.get(r.slug); return !b || Date.now() - b.at > 2880 * MIN; }).map((r) => r.slug); if (reading || !queue.length) return;
  const worker = async () => { for (let s = queue.shift(); s; s = queue.shift()) try { briefs.set(s, { at: Date.now(), v: brief(await loadInfo(s, getHtml, Date.now())) }); } catch { briefs.set(s, { at: Date.now() - 2820 * MIN, v: briefs.get(s)?.v || null }); } };
  reading = Promise.all([worker(), worker()]).finally(() => { reading = null; });
}
function checkInBackground(rows, issues, today) {
  const due = (row) => { const r = results.get(row.key); return !r || r.price !== row.listingPrice || r.listed !== row.listed || (!r.done && Date.now() - r.at > (r.tries < 3 ? 1 : Math.min(r.tries, 12) * 5) * MIN); };
  const queue = rows.filter(due).sort((a, b) => String(b.listing || b.close).localeCompare(String(a.listing || a.close)));
  if (working || !queue.length) return working;
  const worker = async () => {
    for (let row = queue.shift(); row; row = queue.shift()) {
      try { await checkClosed(row, issues, today); } catch { results.set(row.key, { price: row.listingPrice, why: { subs: 'The figures could not be read just now.' }, tries: 1, at: Date.now() }); }
      results.get(row.key).listed = row.listed;
    }
  };
  working = Promise.all([worker(), worker(), worker()]).finally(() => { working = null; });
  return working;
}

/** Replaces everything that is not confirmed by null, with the reason in `why`. */
async function verifyAll(rows, now) {
  const today = istToday(now), [issues, quotes] = await Promise.all([officialIssues(getHtml, now), gmpQuotes(getHtml, now)]);
  for (const row of rows) { row.why = {}; verifyFacts(row, issues); row.listed = !!row.listing && now >= Date.parse(`${row.listing}T10:00:00+05:30`); delete row.other; if (row.slug) latest.set(row.slug, { ...row }); }
  const closed = new Set(rows.filter((r) => r.close && r.close < today)), running = new Set(rows.filter((r) => r.close && r.close >= today && r.open && r.open <= today && r.slug));
  quoteInBackground([...closed].map((r) => ({ ...r })).sort((a, b) => String(b.listing).localeCompare(String(a.listing))));
  const undated = rows.filter((r) => !r.open && r.slug); readInBackground(undated); for (const r of undated) { const b = briefs.get(r.slug)?.v; if (b) r.brief = b; }
  const patience = results.size ? null : new Promise((done) => { setTimeout(done, 1500).unref?.(); }); // only a fresh server waits a moment for the first answers
  await Promise.all([
    Promise.race([checkInBackground([...closed].map((r) => ({ ...r })), issues, today), patience]),
    ...[...running].map(async (row) => { const d = await checkedSubs(row, now); row.subs = d.ok ? { total: totalOf(d) } : null; if (!d.ok) row.why.subs = d.why; }),
  ]);
  for (const row of rows) {
    if (closed.has(row)) {
      const r = results.get(row.key), known = r && r.price === row.listingPrice && r.listed === row.listed;
      row.subs = known && r.total != null ? { total: r.total } : null; if (!row.subs) row.why.subs = known ? r.why.subs : CHECKING;
      if (row.listingPrice == null) { if (row.listed) row.why.listingPrice = 'The listing price is not published yet.'; }
      else if (known) { row.listingPrice = r.listingPrice; row.listingExchange = r.exchange; row.listingCheckedBy = r.by; if (r.why.listingPrice) row.why.listingPrice = r.why.listingPrice; }
      else { row.listingPrice = null; row.listingExchange = null; row.why.listingPrice = CHECKING; }
      if (row.listed) {
        const q = row.slug ? lastQuotes.get(row.key) : { gmp: null, why: 'No GMP has been quoted.' }, live = !q || q.open ? liveQuotes.get(row.key) : null;
        row.gmp = live ? live.gmp : q ? q.gmp : null; row.gmpAt = null; if (row.gmp == null) row.why.gmp = q ? q.why : CHECKING; continue;
      }
    } else if (!running.has(row)) row.subs = null;
    const g = liveGmp(row, quotes, now); row.gmp = g.gmp; row.gmpAt = g.at; if (g.why) row.why.gmp = g.why; else if (closed.has(row)) liveQuotes.set(row.key, { gmp: g.gmp, at: g.at });
  }
  return rows;
}

/** One row for each IPO, always under the same key: a new name, or the other list site, must not lose anybody's star. */
function settle(rows, now) {
  const bySlug = new Map(), out = [];
  for (const r of rows) {
    const twin = r.slug && bySlug.get(r.slug); if (twin) { for (const k in r) twin[k] ??= r[k]; continue; }
    if (r.slug) { bySlug.set(r.slug, r); const old = keys.get(r.slug); if (!old || now - old.at > 15 * 24 * 60 * MIN) keys.set(r.slug, { key: old?.key || latest.get(r.slug)?.key || r.key, at: now }); r.key = keys.get(r.slug).key; }
    out.push(r);
  }
  return out;
}
/** An IPO that was to come and is on no list any more (postponed, withdrawn) leaves the calendar, too. */
function strike(rows, now) {
  const here = new Set(rows.map((r) => r.slug)), today = istToday(now);
  for (const [slug, r] of latest) if (!here.has(slug) && !r.gone && r.close && r.close >= today) latest.set(slug, { ...r, gone: true });
}

export async function loadIpos(now = Date.now()) {
  await restore();
  const errors = [], started = Date.now(); // details stop early if the sites are slow
  const cardsJob = loadCards(getHtml, now); // never rejects
  officialIssues(getHtml, now); gmpQuotes(getHtml, now); // ask early: verifyAll shares these answers
  for (const url of [PRIMARY, FALLBACK]) {
    const host = new URL(url).hostname;
    try {
      let rows = parseList(await getHtml(url), url);
      if (!rows.length) throw new Error('page layout changed, no rows found');
      rows = url === PRIMARY ? await withHistory(rows, now) : fromMemory(rows, now);
      const listings = await cardsJob;
      if (listings.error) errors.push(listings.error);
      const ipos = await verifyAll(settle(await addListings(rows, listings, getHtml, now, started + 14_000), now), now);
      if (url === PRIMARY && listings.ok && !listings.error) strike(ipos, now);
      for (const r of ipos) if (r.slug && r.open) r.notes = insights(r, ipos);
      return { asOf: new Date(now).toISOString(), source: host, listingsOk: listings.ok, errors, ipos };
    } catch (e) {
      errors.push(`${host}: ${e.message}`);
    }
  }
  throw new Error(errors.join(' | '));
}

/** extra = true reads only the slower second source, so the page can open before it arrives. */
export const loadDetails = async (slug, now = Date.now(), extra = false, alt = null) => {
  if (!extra) return loadInfo(slug, getHtml, now);
  await restore();
  // Without the main page there is nothing to compare with, so the second source is not shown either.
  const [info, more] = await Promise.all([loadInfo(slug, getHtml, now).catch(() => null), loadExtra(slug, getHtml, now, alt)]);
  return { extra: info && reconcile(info, more) };
};

let learned = { at: -Infinity, job: null };
/** A fresh server reads the list before it knows an IPO. Asked for one that does not exist, it does so at most once a minute. */
async function learn(slug, now) {
  await restore(); if (latest.has(slug)) return;
  if (Date.now() - learned.at > MIN) { const mine = learned = { at: Date.now(), job: loadIpos(now) }; mine.job.catch(() => { if (learned === mine) learned.at = -Infinity; }); }
  await learned.job;
}
/** Name, registrar and dates of one IPO as last shown, or undefined. */
export async function factsOf(slug) { await learn(slug); return latest.get(slug); }

/** The checked table. With allotted = true the published allotment result is added as `final` (null while there is none). */
export async function loadSubscription(slug, now = Date.now(), allotted = false, alt = null) {
  await learn(slug, now);
  const row = latest.get(slug); if (!row || !row.close) throw new Error('No confirmed facts about this IPO yet');
  const [data, final] = await Promise.all([checkedSubs(row, now), allotted ? loadAllotment(slug, getHtml, now, alt) : null]);
  // The allotment result has one source; it must at least fit the applications that were counted.
  const est = data.apps?.retail?.count, fits = final && (!est || (final.applications > est * .65 && final.applications < est * 1.5));
  return { ...data, final: fits ? final : null };
}

/** Past dates for the calendar: what the app itself has shown in the last weeks (with allotment dates), and NSE's own list for the time before. */
export async function loadEvents(now = Date.now()) {
  await restore(); const [issues, off] = await Promise.all([officialIssues(getHtml, now), holidays(getHtml, now)]);
  const mine = [...latest.values()].filter((r) => r.open && !r.gone && !r.why?.dates), known = new Set(mine.map((r) => officialFor(r, issues)?.symbol).filter(Boolean));
  const own = mine.map(({ slug, name, sme, open, close, allotment, listing, logo }) => ({ slug, name, sme: !!sme, open, close, allotment: allotment || null, listing: listing || null, logo: logo || null }));
  const nse = (issues || []).filter((o) => o.open && o.close && !known.has(o.symbol) && /equity|sme/i.test(o.type || '')).map((o) => { known.add(o.symbol); return { slug: null, name: String(o.name).replace(/\s+(limited|ltd)\.?$/i, ''), sme: /sme/i.test(o.type), open: o.open, close: o.close, allotment: null, listing: o.listing, logo: null }; });
  return { asOf: new Date(now).toISOString(), complete: !!issues && !!off, ipos: [...own, ...nse], holidays: off || [] };
}

/** Optional: price band, upcoming issues and dates from IPO Guru's official API (no GMP there). */
export async function loadCalendar(key) {
  const boards = await Promise.all(['mainboard-ipos', 'sme-ipos'].map(async (b) => {
    const res = await fetch(`https://www.ipoguru.in/api/v3/${b}?limit=20`, {
      headers: { 'X-API-KEY': key }, signal: AbortSignal.timeout(9000),
    });
    if (!res.ok) throw new Error(`IPO Guru HTTP ${res.status}`);
    return (await res.json()).data.map((d) => ({
      name: d.name, sme: b === 'sme-ipos', status: d.status, open: d.open_date, close: d.close_date,
      allotment: d.allotment_date, listing: d.listing_date, priceMin: d.price_min, price: d.price_max,
      lot: d.lot_size, listingPrice: d.listing_price,
    }));
  }));
  return boards.flat();
}
