// Tells people what happens to an IPO: a list that the app shows behind the bell, and a push message to every phone that asked for it.
// Events come only from rows that passed the checks. Each event is written once; whoever writes it sends it, so nobody gets it twice.
import { generateVAPIDKeys, sendNotification } from 'web-push';
import { announce } from './indexnow.js';
import { hasStore, sql, T } from './store.js';

const SITE = 'https://ipodarpan.in'; // only tells the push services who sends
const HOSTS = /^(fcm\.googleapis\.com|([\w-]+\.)*push\.services\.mozilla\.com|([\w-]+\.)*push\.apple\.com|([\w-]+\.)*notify\.windows\.com)$/;
const rs = (n) => `₹${n.toLocaleString('en-IN')}`, share = (p) => `${p > 0 ? '+' : p < 0 ? '−' : ''}${Math.abs(p).toFixed(1)}%`;
const short = (d) => new Date(`${d}T12:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const days = (a, b) => (Date.parse(b) - Date.parse(a)) / 86_400_000;

/** What is worth a message at this moment: [{ id, kind, name, title, body, url }]. */
export function events(rows, now) {
  const ist = new Date(now + 5.5 * 3_600_000), today = ist.toISOString().slice(0, 10), hour = ist.getUTCHours(), out = [];
  for (const r of rows) {
    if (!r.slug || r.why?.dates) continue;
    const band = r.price ? `${r.priceMin && r.priceMin !== r.price ? `₹${r.priceMin}–${r.price}` : rs(r.price)}` : null, gmp = r.gmp && r.price ? `GMP ${share(r.gmp / r.price * 100)}` : null;
    const add = (kind, on, title, body, url) => out.push({ id: `${kind}:${r.slug}:${on}`, kind, name: r.name, title, body: body.filter(Boolean).join(' · '), url });
    if (r.open && r.open > today) add('soon', r.open, `${r.name}: dates are out`, [`Opens ${short(r.open)}${r.close ? `, closes ${short(r.close)}` : ''}`, band], `/ipo/${r.slug}`);
    if (r.open === today && hour >= 8 && hour < 17) add('open', today, `${r.name} opens today`, [band && `Offer price ${band}`, r.close && `closes ${short(r.close)}`, gmp], `/ipo/${r.slug}`);
    if (r.close === today && hour >= 8 && hour < 17) add('close', today, `${r.name} closes today`, ['Last day to apply, until 5 pm', r.subs?.total && `subscribed ${r.subs.total.toLocaleString('en-IN')}×`, gmp], `/subscription/${r.slug}`);
    if (r.allotted && r.allotment && r.allotment <= today && days(r.allotment, today) <= 4 && !(r.listing && r.listing <= today)) add('allot', r.allotment, `${r.name}: allotment is out`, ['Tap to see who got shares'], `/allotment/${r.slug}`);
    if (r.listing === today && r.allotted && hour >= 8 && hour < 10) add('list', today, `${r.name} lists today`, ['Trading starts at 10 am', band && `offer price ${rs(r.price)}`, gmp], `/ipo/${r.slug}`);
    if (r.listing === today && r.listingPrice != null) add('price', today, `${r.name} listed at ${rs(r.listingPrice)}`, [r.price && `${share((r.listingPrice / r.price - 1) * 100)} against the offer price of ${rs(r.price)}`], `/ipo/${r.slug}`);
  }
  return out;
}
const MANY = { soon: ['Dates are out for # IPOs', '/upcoming'], open: ['# IPOs open today', '/open-closed'], close: ['# IPOs close today', '/open-closed'], allot: ['Allotment is out for # IPOs', '/allotted-listed'], list: ['# IPOs list today', '/allotted-listed'], price: ['# IPOs listed today', '/allotted-listed'] };
/** One message for each kind, so that four IPOs on one day do not ring four times. */
export function messages(list) {
  return Object.keys(MANY).flatMap((kind) => {
    const l = list.filter((e) => e.kind === kind); if (!l.length) return [];
    if (l.length === 1) return [{ title: l[0].title, body: l[0].body, url: l[0].url, tag: l[0].id }];
    return [{ title: MANY[kind][0].replace('#', l.length), body: l.map((e) => (kind === 'price' ? `${e.name} ${e.body.split(' ')[0]}` : e.name)).join(', '), url: MANY[kind][1], tag: l.map((e) => e.id).join('|').slice(0, 200) }];
  });
}

let ready = null, keys = null;
export function resetNotify() { ready = null; keys = null; done.clear(); shelf = { at: -Infinity, data: null }; }
const tables = () => ready ||= Promise.all([
  sql(`create table if not exists ${T}_note (id text primary key, at timestamptz not null default now(), kind text not null, title text not null, body text not null, url text not null)`),
  sql(`create table if not exists ${T}_push (endpoint text primary key, keys jsonb not null, at timestamptz not null default now(), failed int not null default 0)`),
  sql(`create table if not exists ${T}_secret (name text primary key, value jsonb not null)`),
]).catch((e) => { ready = null; throw e; });
/** The pair that proves to the push services who is sending. Made once and kept in the database; only the public half leaves the server. */
async function vapid() {
  if (keys) return keys;
  await tables(); const read = async () => (await sql(`select value from ${T}_secret where name = 'vapid'`))[0]?.value;
  let pair = await read();
  if (!pair) { await sql(`insert into ${T}_secret (name, value) values ('vapid', $1::jsonb) on conflict do nothing`, [JSON.stringify(generateVAPIDKeys())]); pair = await read(); }
  return keys = pair;
}
let deliver = (sub, text, options) => sendNotification(sub, text, options);
/** For tests. */
export function useDelivery(fn) { deliver = fn; }

async function send(subs, message) {
  const { publicKey, privateKey } = await vapid(), text = JSON.stringify(message); let ok = 0; const gone = [], bad = [], well = [];
  for (let i = 0; i < subs.length; i += 25) {
    await Promise.all(subs.slice(i, i + 25).map(async (s) => {
      try { await deliver({ endpoint: s.endpoint, keys: s.keys }, text, { TTL: 6 * 3600, timeout: 8000, vapidDetails: { subject: SITE, publicKey, privateKey } }); ok++; if (s.failed) well.push(s.endpoint); } catch (e) { (e.statusCode === 404 || e.statusCode === 410 ? gone : bad).push(s.endpoint); }
    }));
  }
  if (well.length) await sql(`update ${T}_push set failed = 0 where endpoint = any($1)`, [well]); // only failures in a row count
  if (bad.length) await sql(`update ${T}_push set failed = failed + 1 where endpoint = any($1)`, [bad]);
  if (gone.length || bad.length) await sql(`delete from ${T}_push where endpoint = any($1) or failed > 30`, [gone]); // switched off in the browser, or dead for long
  return ok;
}

const done = new Set(); // events this server has already seen written
/** Writes the new events and sends them. Returns how many of each. Never throws: the list of IPOs does not depend on it. */
export async function notify(rows, now = Date.now()) {
  if (!hasStore()) return { fresh: 0, sent: 0 };
  try {
    const list = events(rows, now).filter((e) => !done.has(e.id)); if (!list.length) return { fresh: 0, sent: 0 };
    await tables();
    const written = new Set((await sql(`insert into ${T}_note (id, kind, title, body, url) select id, kind, title, body, url from jsonb_to_recordset($1::jsonb) as x(id text, kind text, title text, body text, url text) on conflict (id) do nothing returning id`, [JSON.stringify(list)])).map((r) => r.id));
    for (const e of list) done.add(e.id);
    const fresh = list.filter((e) => written.has(e.id)); if (fresh.length) shelf.at = -Infinity; if (!fresh.length) return { fresh: 0, sent: 0 };
    await announce(['/', '/upcoming', '/allotted-listed', ...fresh.map((e) => e.url), ...fresh.map((e) => e.url.replace(/^\/\w+\//, '/ipo/'))]); // something has changed on these pages
    const subs = await sql(`select endpoint, keys, failed from ${T}_push`); let sent = 0;
    if (subs.length) for (const m of messages(fresh)) sent += await send(subs, m);
    await sql(`delete from ${T}_note where at < now() - interval '45 days'`);
    return { fresh: fresh.length, sent };
  } catch (e) { console.error('notify:', String(e.message).slice(0, 200).replace(/postgres\S*/g, '(database)')); return { fresh: 0, sent: 0, failed: true }; }
}
let shelf = { at: -Infinity, data: null }; // the list as last read: open apps ask every few minutes, the database shall not
/** For the bell: { key, notes } with the newest first. fresh = true (the bell was opened, or a message came) looks again after a minute, otherwise after half an hour. */
export async function notes(fresh = false) {
  if (!hasStore()) return { key: null, notes: [] };
  if (!shelf.data || Date.now() - shelf.at > (fresh ? 60_000 : 30 * 60_000)) shelf = { at: Date.now(), data: await readNotes() };
  return shelf.data;
}
async function readNotes() {
  await tables(); const [{ publicKey }, list] = await Promise.all([vapid(), sql(`select id, at, kind, title, body, url from ${T}_note where at > now() - interval '30 days' order by at desc, id limit 100`)]);
  return { key: publicKey, notes: list.map((n) => ({ ...n, at: new Date(n.at).toISOString() })) };
}

const text = (s, max) => typeof s === 'string' && s.length > 0 && s.length <= max;
/** Only addresses of the known push services: the server must not be made to call anything else. */
export function validSub(s) {
  try { const u = new URL(s.endpoint); return text(s.endpoint, 1000) && u.protocol === 'https:' && !u.port && HOSTS.test(u.hostname) && text(s.keys?.p256dh, 200) && text(s.keys?.auth, 100); } catch { return false; }
}
export async function subscribe(s) {
  await tables();
  await sql(`insert into ${T}_push (endpoint, keys) values ($1, $2::jsonb) on conflict (endpoint) do update set keys = excluded.keys, failed = 0`, [s.endpoint, JSON.stringify({ p256dh: s.keys.p256dh, auth: s.keys.auth })]);
}
export async function unsubscribe(endpoint) { await tables(); await sql(`delete from ${T}_push where endpoint = $1`, [endpoint]); }
export async function sendTest(endpoint) {
  await tables(); const subs = await sql(`select endpoint, keys from ${T}_push where endpoint = $1`, [endpoint]);
  return subs.length ? send(subs, { title: 'Notifications work', body: 'You will hear when an IPO opens, closes, is allotted or lists.', url: '/notifications', tag: 'test' }) : 0;
}
