// Allotment of one PAN, asked at the registrar that handles the IPO, in the same way as its own public page does it.
// A PAN is only passed on: neither it nor the holder's name is stored, cached or printed here. The name goes back to the
// device that sent the PAN, so that the reader sees whose card it is; the registrar's own page shows it in the same way.
// Only registrars whose page asks for nothing but the PAN. Where a CAPTCHA has to be solved, the reader opens the official page.
import crypto from 'node:crypto';
import * as cheerio from 'cheerio';
import { spacedText } from './parse.js';
import { bare } from './verify.js';

const AGENT = 'Mozilla/5.0 (compatible; gmp-board/1.0; personal use)', MIN = 60_000;
export const PAN = /^[A-Z]{3}[ABCFGHJLPT][A-Z]\d{4}[A-Z]$/; // the fourth letter is the kind of holder, P for a person
const plainName = (s) => bare(String(s).replace(/\s+-\s+.*$/, '').replace(/\b(limited|ltd|ipo|fpo)\b\.?/gi, ''));

async function ask(url, options = {}) {
  const res = await fetch(url, { ...options, headers: { 'User-Agent': AGENT, ...options.headers }, signal: AbortSignal.timeout(15_000) });
  if (!res.ok) throw Object.assign(new Error(`HTTP ${res.status}`), { status: res.status });
  return res.text();
}
const post = async (url, body) => JSON.parse(await ask(url, { method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' }, body: JSON.stringify(body) })).d;
const whole = (v) => { const n = Number(String(v ?? '').replace(/,/g, '').trim() || NaN); return Number.isFinite(n) ? n : null; };
/** "RAMESH K PATEL" → "Ramesh K Patel"; null when it does not look like a name. */
export function holder(s) {
  const t = String(s ?? '').replace(/\s+/g, ' ').trim(); if (!/^[a-z*][a-z* .,'&()/-]{1,79}$/i.test(t) || !/[a-z]{2}/i.test(t)) return null;
  return t.toLowerCase().replace(/(^|[^a-z'])([a-z])/g, (_, a, b) => a + b.toUpperCase()).replace(/\bHuf\b/g, 'HUF');
}
/** [{ applied, allotted, name }] → one answer. A figure that cannot be read is never turned into "not allotted". */
export function verdict(rows) {
  if (!rows.length) return { status: 'none' };
  const name = rows.map((r) => holder(r.name)).find(Boolean), who = name ? { name } : {};
  if (rows.some((r) => r.allotted == null)) return { status: 'error', ...who };
  const sum = (k) => rows.reduce((s, r) => s + (r[k] || 0), 0), allotted = sum('allotted');
  return { status: allotted > 0 ? 'allotted' : 'not', allotted, applied: sum('applied') || null, ...who };
}

/* ---------- MUFG Intime ---------- */
const MUFG = 'https://in.mpms.mufg.com/Initial_Offer/IPO.aspx/';
const unescape = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;|&#39;/g, "'").replace(/&amp;/g, '&');
const tables = (xml, name) => [...String(xml || '').matchAll(new RegExp(`<${name}>([\\s\\S]*?)</${name}>`, 'g'))].map((m) => Object.fromEntries([...m[1].matchAll(/<(\w+)>([^<]*)<\/\1>/g)].map((f) => [f[1], unescape(f[2])])));
const mufg = {
  list: async () => tables(await post(`${MUFG}GetDetails`, {}), 'Table').map((r) => ({ id: r.company_id, name: r.companyname })),
  async check(id, pan) {
    const key = Buffer.from('8080808080808080'), c = crypto.createCipheriv('aes-128-cbc', key, key); // the page wraps its session token like this
    const token = c.update(String(await post(`${MUFG}generateToken`, {})), 'utf8', 'base64') + c.final('base64');
    const xml = await post(`${MUFG}SearchOnPan`, { clientid: id, PAN: pan, IFSC: '', CHKVAL: '1', token });
    return parseMufg(xml);
  },
};
export function parseMufg(xml) {
  if (tables(xml, 'Table1').some((r) => r.Msg)) return { status: 'error' };
  return verdict(tables(xml, 'Table').map((r) => ({ applied: whole(r.SHARES), allotted: whole(r.ALLOT), name: r.NAME1 })));
}

/* ---------- Bigshare ---------- */
const BIG = 'https://ipo.bigshareonline.com/';
const bigshare = {
  list: async () => [...((await ask(`${BIG}IPO_Status.html`)).match(/<select[^>]*id="ddlCompany"[\s\S]*?<\/select>/i)?.[0] || '').matchAll(/<option[^>]*value="(\d+)"[^>]*>([^<]+)/gi)].map((m) => ({ id: m[1], name: unescape(m[2]) })),
  check: async (id, pan) => parseBigshare(await post(`${BIG}Data.aspx/FetchIpodetails`, { Applicationno: '', Company: id, SelectionType: 'PN', PanNo: pan, txtcsdl: '', txtDPID: '', txtClId: '', ddlType: '0', lang: 'en' })),
};
export function parseBigshare(d) {
  if (!d || d.Status === 'RATELIMIT' || d.Status === 'WARMING') return { status: 'busy' };
  if (d.Status === 'NOTFOUND') return { status: 'none' };
  if ((d.Status && d.Status !== 'OK') || /please enter/i.test(d.DPID || '')) return { status: 'error' };
  const rows = Array.isArray(d.Records) && d.Records.length ? d.Records : [d];
  return verdict(rows.map((r) => ({ applied: whole(r.APPLIED), allotted: /^non[- ]?allot|^not allot/i.test(String(r.ALLOTED || '').trim()) ? 0 : whole(r.ALLOTED), name: r.Name })));
}

/* ---------- KFin ---------- */
const KFIN = 'https://ipostatus.kfintech.com/';
const kfin = {
  async list() { // the list is part of the page's script
    const file = /src="\.?\/?(static\/js\/main\.\w+\.js)"/.exec(await ask(KFIN))?.[1]; if (!file) throw new Error('page layout changed');
    const m = /JSON\.parse\('(\[\{"clientId":[\s\S]*?\}\])'\)/.exec(await ask(KFIN + file)); if (!m) throw new Error('page layout changed');
    return JSON.parse(m[1].replace(/\\'/g, "'")).map((r) => ({ id: String(r.clientId), name: r.name }));
  },
  async check(id, pan) {
    try { return parseKfin(JSON.parse(await ask('https://0uz601ms56.execute-api.ap-south-1.amazonaws.com/prod/api/query?type=pan', { headers: { reqparam: pan, client_id: id } }))); } catch (e) { if (e.status === 404) return { status: 'none' }; throw e; }
  },
};
export function parseKfin(j) {
  const rows = Array.isArray(j) ? j : j?.data; if (!Array.isArray(rows)) return { status: 'error' };
  return verdict(rows.map((r) => ({ applied: whole(r.App_Shares), allotted: whole(r.All_Shares), name: r.Name })));
}

/* ---------- Skyline ---------- */
const SKY = 'https://www.skylinerta.com/';
const skyline = {
  list: async () => [...((await ask(`${SKY}ipo.php`)).match(/<select[^>]*id="company"[\s\S]*?<\/select>/i)?.[0] || '').matchAll(/<option[^>]*value="(\d+)"[^>]*>([^<]+)/gi)].map((m) => ({ id: m[1], name: unescape(m[2]).replace(/\(inactive\)/i, '') })),
  async check(id, pan) { // the form of a company carries a token that belongs to its session
    const send = (fields, cookie) => fetch(`${SKY}display_application.php`, { method: 'POST', headers: { 'User-Agent': AGENT, 'Content-Type': 'application/x-www-form-urlencoded', ...(cookie && { Cookie: cookie }) }, body: new URLSearchParams(fields).toString(), signal: AbortSignal.timeout(15_000) })
      .then((r) => { if (!r.ok) throw Object.assign(new Error(`HTTP ${r.status}`), { status: r.status }); return r; });
    const form = await send({ company: id }), token = /name="csrf_token"[^>]*value="(\w+)"/.exec(await form.text())?.[1]; if (!token) throw new Error('page layout changed');
    const cookie = form.headers.getSetCookie().map((c) => c.split(';')[0]).join('; ');
    return parseSkyline(await (await send({ client_id: '', application_no: '', pan, csrf_token: token, company: id, action: 'search' }, cookie)).text());
  },
};
/** Only a table with exactly one "shares allotted" column is read; anything else counts as not checked. */
export function parseSkyline(html) {
  if (/class="error_message"[^>]*>\s*No record found/i.test(html)) return { status: 'none' };
  const $ = cheerio.load(html);
  for (const t of $('table').toArray()) {
    const rows = $(t).find('tr').toArray().map((tr) => $(tr).find('th,td').toArray().map((c) => spacedText($, c))), head = rows[0] || [];
    const find = (re) => head.flatMap((h, i) => (re.test(h) && !/amount|value|date|reason|price/i.test(h) ? [i] : [])), won = find(/allott?ed/i), asked = find(/applied/i), who = head.findIndex((h) => /name/i.test(h) && !/company|bank|father/i.test(h)); if (won.length !== 1) continue;
    const found = rows.slice(1).filter((r) => r.length === head.length); if (found.length) return verdict(found.map((r) => ({ allotted: whole(r[won[0]]), applied: asked.length === 1 ? whole(r[asked[0]]) : null, name: r[who] })));
  }
  return { status: 'error' };
}

/* ---------- */
const SITES = [[/mufg|link ?intime/i, 'mufg', mufg], [/bigshare/i, 'bigshare', bigshare], [/kfin/i, 'kfin', kfin], [/skyline/i, 'skyline', skyline]];
const siteOf = (registrar) => SITES.find(([re]) => re.test(registrar || ''));
/** Can the app ask this registrar itself? */
export const canCheck = (registrar) => !!siteOf(registrar);

const lists = new Map(), lines = new Map(); // site → { at, job } and site → last request in the queue
export function resetChecks() { lists.clear(); lines.clear(); }
function companies(id, site) {
  const hit = lists.get(id); if (hit && Date.now() - hit.at < 10 * MIN) return hit.job;
  const job = site.list().then((l) => { if (!l.length) throw new Error('empty list'); return l; }); lists.set(id, { at: Date.now(), job }); job.catch(() => lists.delete(id));
  return job;
}
/** One request at a time for each registrar. */
function queued(id, run) {
  const job = (lines.get(id) || Promise.resolve()).then(run, run); lines.set(id, job.catch(() => {}));
  return job;
}
/** { status: 'allotted' | 'not' | 'none' | 'waiting' | 'gone' | 'manual' | 'busy' | 'error', applied, allotted, name } */
export async function checkAllotment(row, pan) {
  const [, id, site] = siteOf(row.registrar) || []; if (!site) return { status: 'manual' };
  try {
    const mine = plainName(row.name), all = await companies(id, site), exact = all.filter((c) => plainName(c.name) === mine);
    const hits = exact.length ? exact : all.filter((c) => { const n = plainName(c.name); return n.length > 7 && mine.length > 7 && (n.startsWith(mine) || mine.startsWith(n)); });
    if (hits.length !== 1) return { status: row.allotted ? 'gone' : 'waiting' }; // two names that fit are as good as none
    return await queued(id, () => site.check(hits[0].id, pan));
  } catch (e) { return { status: e.status === 429 || e.status === 503 ? 'busy' : 'error' }; }
}
