// "More information": everything about one IPO. ipoji.com has the bulk; chittorgarh.com adds refund and demat dates,
// EBITDA, borrowings, two-period KPIs and the promoter holding.
import * as cheerio from 'cheerio';
import { findPage } from './allotment.js';
import { clean, isoDate, spacedText } from './parse.js';

const MIN = 60_000;
const blank = (s) => !s || /^(n\/?a|-|–|—|null|tba)$/i.test(s);
const web = (u) => { try { const x = new URL(clean(u)); return /^https?:$/.test(x.protocol) ? x.href : null; } catch { return null; } };

/** <table> → { head, rows }. Columns and rows without any value are dropped; null when nothing is left. */
function tableOf($, el) {
  const all = $(el).find('tr').toArray().map((tr) => $(tr).find('th,td').toArray().map((c) => spacedText($, c)));
  const head = all[0] || [];
  let rows = all.slice(1).filter((r) => r.length === head.length && !blank(r[0]) && r.slice(1).some((c) => !blank(c)));
  const keep = head.map((_, i) => i === 0 || rows.some((r) => !blank(r[i])));
  rows = rows.map((r) => r.filter((_, i) => keep[i]).map((c) => (blank(c) ? '–' : c)));
  return rows.length ? { head: head.filter((_, i) => keep[i]), rows } : null;
}
const pairs = ($, dl) => $(dl).find('dt').toArray()
  .map((dt) => [spacedText($, dt), spacedText($, $(dt).nextAll('dd').first())]).filter(([k, v]) => k && !blank(v));

function contact($, body) {
  const out = { name: null, phone: null, email: null, website: null, address: null };
  body.find('p').each((_, p) => {
    const t = spacedText($, p), href = $(p).find('a').attr('href') || '';
    if (!t) return;
    if ($(p).find('strong').length) out.name ??= clean(t.replace(/\s+IPO$/i, ''));
    else if (/^mailto:/i.test(href) || /^\S+@\S+\.\S+$/.test(t)) out.email ??= t;
    else if (web(href)) out.website ??= web(href);
    else if (/^[+\d][\d\s\-/,()+]{6,}$/.test(t)) out.phone ??= t;
    else if (!blank(t)) out.address ??= t;
  });
  return out.phone || out.email || out.website || out.address ? out : null;
}

export function parseInfo(html) {
  const $ = cheerio.load(html);
  $('.lm-toggle-btn').remove();
  const heading = (re) => $('main h2, main h3, main h4').filter((_, e) => re.test(spacedText($, e))).first();
  const body = (re) => heading(re).closest('.card-header').next();
  const lines = (el) => { el.find('br').replaceWith('\n'); return el.text().split(/\n+/).map(clean).filter((t) => !blank(t)); };
  const near = (id, tag) => { // the first such element in the smallest box around the heading
    let p = $(`#${id}`);
    for (let i = 0; i < 5 && p.length; i++, p = p.parent()) if (p.find(tag).length) return p.find(tag).first();
    return $();
  };
  const vals = (id) => ($(`#${id}`).length ? pairs($, near(id, 'dl')) : []);

  const earn = Object.fromEntries(vals('val-earnings-title').map(([k, v]) => [k.toLowerCase(), v.replace('/-', '')]));
  const kpi = [...vals('val-returns-title'), ...vals('val-fundamentals-title')];
  const valuation = [['EPS (₹)', earn['eps pre ipo'], earn['eps post ipo']], ['P/E (x)', earn['p/e pre ipo'], earn['p/e post ipo']]].filter((r) => r[1] || r[2]);
  const held = (label) => {
    const el = $('main span').filter((_, e) => spacedText($, e) === label).last();
    return el.length ? spacedText($, el.parent().next()) || null : null;
  };
  return {
    about: lines($('#aboutCompany').first()),
    details: $('dl.detail-list').first().length ? pairs($, $('dl.detail-list').first()).filter(([k]) => !/^listing date$/i.test(k)) : [],
    lots: $('#market-lot-size').length ? tableOf($, near('market-lot-size', 'table')) : null,
    reservation: tableOf($, $('#ipo-reservation table').first()),
    financials: $('#ipo-financials-heading').length ? tableOf($, near('ipo-financials-heading', 'table')) : null,
    kpis: kpi.length ? { head: ['KPI', 'Value'], rows: kpi } : null,
    valuation: valuation.length ? { head: ['', 'Pre IPO', 'Post IPO'], rows: valuation.map((r) => r.map((c) => c || '–')) } : null,
    holding: { pre: held('Pre-Issue Holding'), post: held('Post-Issue Holding') },
    promoters: spacedText($, body(/promoter\(s\)$/i)) || null,
    objects: body(/issue objectives$/i).find('dd').toArray().map((d) => spacedText($, d)).filter((t) => !blank(t)).map((t) => {
      const m = t.match(/^(.*?)\s+-\s+(₹[\d,.]+\s*Cr\.?)$/i);
      return m ? { text: m[1], amount: m[2] } : { text: t, amount: null };
    }),
    peers: tableOf($, $('#ipo-peers-comparison table').first()),
    strengths: $('.strength-item').toArray().map((e) => spacedText($, e)).filter(Boolean),
    risks: $('.weakness-item').toArray().map((e) => spacedText($, e)).filter(Boolean),
    anchor: lines(body(/anchor investors$/i).find('p').first()),
    docs: $('#documents a[href]').toArray().map((a) => ({ name: spacedText($, a), url: web($(a).attr('href')) })).filter((d) => d.name && d.url),
    company: contact($, body(/^contact details$/i)),
    registrar: contact($, body(/^registrar contact details$/i)),
    faqs: $('#faqs .acc-item').toArray().map((e) => ({ q: spacedText($, $(e).find('.acc-btn')), a: spacedText($, $(e).find('.acc-body')) })).filter((f) => f.q && f.a),
  };
}

export function parseExtra(html) {
  const $ = cheerio.load(html);
  const out = { refund: null, credit: null, financials: null, kpis: null, valuation: null, holding: null };
  $('li').each((_, li) => {
    const when = $(li).find('time').first();
    if (!when.length) return;
    const label = spacedText($, $(li).find('a').first()), date = isoDate(spacedText($, when));
    if (/^refunds$/i.test(label)) out.refund ??= date;
    else if (/^shares credited$/i.test(label)) out.credit ??= date;
  });
  $('table').each((_, t) => {
    const first = spacedText($, $(t).find('tr').first().find('th,td').first()).toLowerCase();
    if (first === 'period ended') out.financials ??= tableOf($, t);
    else if (first === 'kpi') out.kpis ??= tableOf($, t);
    else if (first === 'valuation metric') out.valuation ??= tableOf($, t);
    else if (first === 'category') {
      const table = tableOf($, t), i = table?.head.indexOf('Pre IPO'), j = table?.head.indexOf('Post IPO');
      const row = table?.rows.find((r) => /^promoter/i.test(r[0]));
      if (row && i > 0 && j > 0) out.holding ??= { pre: row[i], post: row[j] };
    }
  });
  return Object.values(out).some(Boolean) ? out : null;
}

const COMPANY = /[,.\s]*(?:\(.*?\)|\b(?:ltd|limited|pvt|private|co|company|india|technologies|services|advisors?|corporate)\b)[.,\s]*/gi;
const short = (s) => clean(String(s || '').replace(COMPANY, ' ')).replace(/^kfin$/i, 'KFin Tech').replace(/^jm /i, 'JM ').replace(/^motilal oswal.*/i, 'Motilal Oswal').replace(/^link intime$/i, 'MUFG Intime'); // Link Intime has a new name
/** The few facts for the card of an IPO that has no dates yet, from its page: what the company does, since when, and who handles the issue. */
export function brief(d) {
  const get = (k) => { const v = (d.details.find(([x]) => x.toLowerCase() === k) || [])[1]; return v && !/announced/i.test(v) ? clean(v) : null; };
  const all = clean((d.about || []).slice(0, 2).join(' ')), since = /\b(?:incorporated|established|founded|started|formed)\b[^.]{0,45}?\b((?:19|20)\d\d)\b/i.exec(all.slice(0, 260));
  let about = all.replace(/^(?:incorporated|established|founded)\s+(?:in|on)\s+(?:[A-Z][a-z]+\s+)?(?:\d{1,2},\s*)?(?:19|20)\d\d,\s*/i, ''); about = about.charAt(0).toUpperCase() + about.slice(1);
  if (about.length > 190) about = about.slice(0, 190).replace(/\s+\S*$/, '').replace(/[,;:\s]+$/, '') + '…';
  const managers = String(get('lead manager') || '').split(/,+/).map(short).filter((x) => x.length > 2);
  return { about: about || null, since: since ? since[1] : null, retail: get('retail portion'), at: get('listing at'), face: (/₹\s?[\d.]+/.exec(get('face value') || '') || [])[0] || null, registrar: short(get('registrar')) || null, managers, draft: (d.docs || []).some((x) => /^drhp$/i.test(x.name)) };
}

const cache = new Map(); // 'info:' or 'extra:' + slug → { at, data }
export function resetDetails() { cache.clear(); }
async function cached(key, ttl, now, load) {
  const hit = cache.get(key);
  if (hit && now - hit.at < ttl) return hit.data;
  try {
    const data = await load();
    cache.set(key, { at: now, data });
    return data;
  } catch (e) {
    if (hit) return hit.data;
    throw e;
  }
}

export const loadInfo = (slug, getHtml, now) => cached(`info:${slug}`, 30 * MIN, now, async () => {
  const data = parseInfo(await getHtml(`https://www.ipoji.com/ipo/${slug}`));
  if (!data.details.length && !data.about.length) throw new Error('page layout changed, no details found');
  return { asOf: new Date(now).toISOString(), ...data };
});

/** Null when the IPO has no page there. Never throws: the main information stands on its own. */
export const loadExtra = (slug, getHtml, now, alt = null) => cached(`extra:${slug}`, 60 * MIN, now, async () => {
  const page = await findPage([slug, alt].filter(Boolean), getHtml, now, 'ipo');
  return page ? parseExtra(await getHtml(page, 9000)) : null;
}).catch(() => null);
