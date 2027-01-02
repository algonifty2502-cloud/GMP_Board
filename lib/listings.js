// Allotment and listing facts from ipoji.com's public pages (its robots.txt allows every crawler; ipoview.in shows these as TBA).
import * as cheerio from 'cheerio';
import { clean, isoDate, keyOf, num, spacedText } from './parse.js';
import { remember } from './store.js';
import { onlyTables, textOf } from './verify.js';

const SITE = 'https://www.ipoji.com';
const MIN = 60_000;
const LIST_TTL = 2 * MIN;
const SIDE_TTL = 30 * MIN;
let list = null; // { at, cards }
const side = new Map(); // path → { at, cards }: longer lists that change slowly
const details = new Map(); // slug → { at, data }
remember('details', details); remember('side', side, (_, v) => v.cards.length > 0);
export function resetListings() { list = null; side.clear(); details.clear(); subPages.clear(); }

/** Official "check allotment" pages. For registrars in lib/check.js the app asks by itself. */
const REGISTRARS = [
  [/mufg|link ?intime/i, 'https://in.mpms.mufg.com/Initial_Offer/public-issues.html'],
  [/kfin/i, 'https://ipostatus.kfintech.com/'],
  [/bigshare/i, 'https://ipo.bigshareonline.com/IPO_Status.html'],
  [/skyline/i, 'https://www.skylinerta.com/ipo.php'],
  [/purva/i, 'https://www.purvashare.com/investor-service/ipo-query'],
  [/cameo/i, 'https://ipo.cameoindia.com/'],
  [/maashitla/i, 'https://maashitla.com/allotment-status/public-issues'],
  [/integrated registry/i, 'https://www.integratedregistry.in/IRMS_V2/IPOListing.aspx'],
];
export const allotmentUrl = (registrar) =>
  REGISTRARS.find(([re]) => re.test(registrar || ''))?.[1] || 'https://www.bseindia.com/investors/appli_check.aspx';

/** "807.4(NSE)" → { listingPrice: 807.4, listingExchange: 'NSE' }; "N/A" or 0 → nulls */
function listPrice(s) {
  const price = num(s) || null;
  return { listingPrice: price, listingExchange: (price && /\((NSE|BSE)\)/.exec(s)?.[1]) || null };
}

/** The size of an issue in one short form: "₹2,200 Cr approx", "₹960 Cr + OFS", or "74.45 lakh shares" while the price is open. Null when there is no figure. */
export function sizeText(raw) {
  const s = String(raw || ''), inr = (n) => n.toLocaleString('en-IN', { maximumFractionDigits: 2 });
  const money = /([\d,]*\d(?:\.\d+)?)\s*(?:cr\b\.?|crores?\b)(?!\s*(?:equity\s*)?shares)/i.exec(s), amount = money && num(money[1]);
  if (amount) return `₹${inr(amount)} Cr${/offer for sale|\bOFS\b/i.test(s) ? ' + OFS' : ''}${/approx/i.test(s) ? ' approx' : ''}`;
  const shares = num(/([\d,]*\d)\s*(?:equity\s*)?shares/i.exec(s)?.[1]); if (!shares) return null;
  return shares >= 1e7 ? `${inr(shares / 1e7)} Cr shares` : shares >= 1e5 ? `${inr(shares / 1e5)} lakh shares` : `${inr(shares)} shares`;
}
/** The /ipo page: one card per current, upcoming and recently listed IPO. Announced issues without dates get open/close null. */
export function parseCards(html) {
  const $ = cheerio.load(html);
  return $('article[data-agent-href^="/ipo/"]').toArray().flatMap((el) => {
    const a = $(el);
    const slug = a.attr('data-agent-href').slice(5);
    const [open, close] = a.find('time').toArray().map((t) => isoDate($(t).attr('datetime')));
    const badges = spacedText($, a.find('.ipo-card-badges-row'));
    // InvITs and REITs are not IPOs. Undated issues carry a 2050 placeholder or sit in the "upcoming" group.
    if (!slug.endsWith('-ipo') || /postponed|withdrawn/i.test(badges)) return [];
    const undated = open >= '2050' || (!open && a.attr('data-ipo-status') === 'upcoming');
    if (!undated && (!open || !close)) return [];
    const stat = {};
    a.find('.ipo-card-body-stat').each((_, s) => {
      stat[spacedText($, $(s).children().eq(0)).toLowerCase()] = spacedText($, $(s).children().eq(1));
    });
    const name = clean(spacedText($, a.find('h3').first()).replace(/\s+IPO$/i, '').replace(/\s*\(([^()]*?)\s*(?:IPO)?\)/i, ' ($1)')); // "Imagine Marketing(boAt IPO)"
    const band = (stat['offer price'] || '').split(/[-–]/).map(num);
    const listing = isoDate(stat['listing date']);
    const logo = a.find('.ipo-card-logo img').attr('src') || '';
    return [{
      slug, key: keyOf(name), name, sme: /sme/i.test(badges), logo: /^https:\/\//.test(logo) ? logo : null, open: undated ? null : open, close: undated ? null : close,
      issueSize: sizeText(stat['issue size']),
      priceMin: band.length > 1 ? band[0] : null, price: band.at(-1) ?? null, lot: num(stat['lot size']),
      total: num(stat.subscription), listing, ...listPrice(stat['list price'] || ''),
      allotted: /allotment out|listed/i.test(badges) || a.attr('data-ipo-status') === 'listed', // never from a date: a planned day can pass without a result
    }];
  });
}

export function parseListingDetail(html) {
  const text = textOf(html);
  const date = (label) => isoDate(text.match(new RegExp(`\\b${label} ([A-Z][a-z]{2,8} \\d{1,2}, \\d{4})`))?.[1]);
  const fact = (label) => textOf(html.match(new RegExp(`<dt[^>]*>\\s*${label}\\s*</dt>\\s*<dd[^>]*>([\\s\\S]*?)</dd>`, 'i'))?.[1] || '').trim() || null;
  return {
    allotment: date('Allotment Date'), listing: date('Listing Date'),
    registrar: fact('registrar'), ...listPrice(fact('list price') || ''),
    size: num(text.match(/\bIssue size ₹ ?([\d,.]+\d) ?Cr/i)?.[1]), shares: num(text.match(/\bTotal issue size ([\d,]+) shares/i)?.[1]),
  };
}

const CATEGORIES = [
  ['qib', /^QIB/i], ['nii', /^NII/i], ['bnii', /^B-?NII/i], ['snii', /^S-?NII/i], ['retail', /^(retail|individual)/i],
  ['employee', /^employee/i], ['shareholder', /^share ?holder/i], ['total', /^total$/i],
];

/**
 * The /ipo-subscription/ page. Three tables share the category names: shares (Offer), applications (Reserve), ₹ crore (Offered).
 * Returns { rows: [{ key, label, offered, bids, times, amount }], apps: { key: { count, times } }, totalApps }.
 */
export function parseSubscription(html) {
  const $ = cheerio.load(onlyTables(html));
  const rows = [], apps = {}, amount = {};
  let totalApps = null;
  $('table').each((_, t) => {
    const trs = $(t).find('tr').toArray().map((tr) => $(tr).find('th,td').toArray().map((c) => spacedText($, c)));
    const kind = (trs[0]?.[1] || '').toLowerCase();
    if ((trs[0]?.[0] || '').toLowerCase() !== 'category' || !['offer', 'reserve', 'offered'].includes(kind)) return;
    for (const c of trs.slice(1)) {
      if (/^total applications/i.test(c.join(' '))) { totalApps ??= num(c.join(' ')); continue; }
      if (c.length < 4) continue;
      const key = CATEGORIES.find(([, re]) => re.test(c[0]))?.[0] || c[0].toLowerCase();
      if (kind === 'offer') rows.push({ key, label: c[0], offered: num(c[1]), bids: num(c[2]), times: num(c[3]) });
      else if (kind === 'reserve') apps[key] = { count: num(c[2]), times: num(c[3]) };
      else amount[key] = num(c[2]);
    }
  });
  return { rows: rows.map((r) => ({ ...r, amount: amount[r.key] ?? null })), apps, totalApps };
}

const subPages = new Map(); // slug → { at, data }
export async function loadSubs(slug, getHtml, now) {
  const hit = subPages.get(slug);
  if (hit && now - hit.at < MIN) return hit.data;
  try {
    const parsed = parseSubscription(await getHtml(`${SITE}/ipo-subscription/${slug}`));
    if (!parsed.rows.length) throw new Error('no subscription figures on the page yet');
    const data = { asOf: new Date(now).toISOString(), ...parsed };
    subPages.set(slug, { at: now, data });
    return data;
  } catch (e) {
    if (hit) return hit.data; // its asOf tells how old it is
    throw e;
  }
}

async function getDetail(slug, getHtml, now) {
  const hit = details.get(slug);
  // Once listed with a price nothing changes any more; before that, dates can still move.
  const ttl = hit?.data.listingPrice ? 24 * 60 * MIN : hit?.missing ? 6 * 60 * MIN : 30 * MIN;
  if (hit && now - hit.at < ttl && (hit.missing || 'size' in hit.data)) return hit.data; // entries from before the issue size was read are read again
  try {
    const data = parseListingDetail(await getHtml(`${SITE}/ipo/${slug}`, 6000));
    details.set(slug, { at: now, data });
    return data;
  } catch (e) {
    if (/HTTP 404/.test(e.message)) details.set(slug, { at: now, data: {}, missing: true });
    return hit?.data || {};
  }
}

async function sideCards(path, getHtml, now) {
  const hit = side.get(path);
  if (hit && now - hit.at < SIDE_TTL) return hit.cards;
  let cards = hit?.cards || [];
  try { cards = parseCards(await getHtml(SITE + path, 6000)); } catch { /* the main list still works */ }
  side.set(path, { at: now, cards });
  return cards;
}

/** Returns { ok, cards, older, error }: cards are shown, older ones only help to match names. A failed refresh falls back to the last good list. */
export async function loadCards(getHtml, now) {
  const [main, upcoming, ...listed] = await Promise.all([
    mainCards(getHtml, now), sideCards('/ipo/upcoming-ipo', getHtml, now), sideCards('/ipo/listed-ipo', getHtml, now), sideCards('/sme-ipo/listed-ipo', getHtml, now),
  ]);
  const older = listed.flat();
  // Undated issues are on both lists, but only the upcoming list has their size.
  const inUpcoming = new Set(upcoming.map((c) => c.slug)), cards = main.cards.filter((c) => c.open || !inUpcoming.has(c.slug));
  const known = new Set(cards.map((c) => c.slug));
  return { ...main, cards: [...cards, ...upcoming.filter((c) => !known.has(c.slug))], older };
}

async function mainCards(getHtml, now) {
  if (list && now - list.at < LIST_TTL) return { ok: true, cards: list.cards };
  try {
    const cards = parseCards(await getHtml(`${SITE}/ipo`));
    if (!cards.length) throw new Error('page layout changed, no IPOs found');
    list = { at: now, cards };
    return { ok: true, cards };
  } catch (e) {
    return { ok: !!list, cards: list?.cards || [], error: `www.ipoji.com: ${e.message}` };
  }
}

/** Adds allotment and listing facts to the GMP rows, plus any dated IPO the GMP source does not have. */
export async function addListings(rows, { cards, older = [] }, getHtml, now, deadline = Infinity) {
  const slugOf = (r) => (r.url ? new URL(r.url).pathname.split('/').pop() : null);
  const pool = [...older, ...cards]; // later entries win in the maps below
  const byKey = new Map(pool.map((c) => [c.key, c])), bySlug = new Map(pool.map((c) => [c.slug, c]));
  // The sites sometimes use different names (Oravel Stays / OYO). Same dates and price, and only one such IPO → same IPO.
  const byFacts = (r) => {
    if (!r.open || !r.close || !r.price) return undefined;
    const same = (x) => x.open === r.open && x.close === r.close && x.price === r.price;
    const hits = [...bySlug.values()].filter(same);
    return hits.length === 1 && rows.filter(same).length === 1 ? hits[0] : undefined;
  };
  const jobs = rows.map((row) => {
    const slug = slugOf(row), card = bySlug.get(slug) || byKey.get(row.key) || byFacts(row);
    return { row, card, slug: card?.slug || (slug?.endsWith('-ipo') ? slug : null) };
  });
  const used = new Set(jobs.map((j) => j.card).filter(Boolean));
  for (const card of cards) {
    if (used.has(card)) continue;
    const { key, name, sme, open, close, priceMin, price, lot } = card;
    const row = { key, name, exchange: null, sme, gmp: null, price, priceMin, lot, open, close, logo: null, url: null };
    rows.push(row); jobs.push({ row, card, slug: card.slug });
  }
  const recent = jobs.filter((j) => j.slug && j.row.close && now - Date.parse(j.row.close) < 22 * 24 * 60 * MIN);
  for (let i = 0; i < recent.length && Date.now() < deadline; i += 6) {
    await Promise.all(recent.slice(i, i + 6).map(async (j) => { j.detail = await getDetail(j.slug, getHtml, now); }));
  }
  for (const { row, card, slug, detail = {} } of jobs) {
    // The list is refreshed every 2 minutes and the detail page less often, so the list wins.
    for (const k of ['allotment', 'listing', 'listingPrice', 'listingExchange', 'registrar']) row[k] = card?.[k] ?? detail[k] ?? row[k] ?? null;
    row.issueSize = card?.issueSize ?? (detail.size ? sizeText(`${detail.size} Cr`) : null);
    // The number of shares times the price has to give the same amount.
    const crore = num(row.issueSize), sum = detail.shares && row.price ? detail.shares * row.price / 1e7 : null; if (row.open && crore && sum && Math.abs(sum - crore) > crore * .03) row.issueSize = null;
    row.logo ??= card?.logo ?? null;
    // The closing date alone would make a coming IPO look open: what is missing is taken from the card, if the two mean the same dates.
    if (!row.open && card?.open && card.close && (!row.close || row.close === card.close)) for (const k of ['open', 'close', 'price', 'priceMin', 'lot']) row[k] ??= card[k] ?? null;
    if (card?.priceMin && card.price === row.price) row.priceMin ??= card.priceMin;
    row.allotted = !!(card?.allotted || row.listingPrice);
    row.allotmentUrl = allotmentUrl(row.registrar);
    row.slug = card || detail.allotment ? slug : null; // has pages on ipoji.com
    if (card && row.url) row.other = { open: card.open, close: card.close, price: card.price, lot: card.lot }; // for comparison in verify.js
  }
  // Listed or allotted, but nobody says when it was open: such a row would stand among the upcoming ones, so it is left out until the dates are back.
  return rows.filter((r) => r.close || !(r.allotted || r.listing || r.listingPrice != null));
}
