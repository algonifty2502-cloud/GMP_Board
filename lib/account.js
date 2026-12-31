// Login with Google, nothing else: no password is ever seen or stored. Google tells us who it is in a signed token; the browser then
// keeps a random key in a cookie that scripts cannot read, and the database only knows the hash of that key.
import crypto from 'node:crypto';
import { hasStore, sql, T } from './store.js';

const GOOGLE = 'https://accounts.google.com/o/oauth2/v2/auth', CERTS = 'https://www.googleapis.com/oauth2/v3/certs';
const DAYS = 400, AGE = DAYS * 86_400; // browsers allow a cookie at most this long; every visit starts it anew
// The app's public name at Google, not a secret: everyone who logs in sees it in the address. It only works with the address registered for it.
const PUBLIC_ID = '82596528726-d13rp8uj4rn7rte4vi0g61mkuksbv434.apps.googleusercontent.com';
const clientId = () => (process.env.GOOGLE_CLIENT_ID || (process.env.VERCEL_ENV === 'production' ? PUBLIC_ID : '')).trim();
export const enabled = () => /^[\w-]+\.apps\.googleusercontent\.com$/.test(clientId()) && hasStore();
const random = () => crypto.randomBytes(32).toString('base64url'), hash = (s) => crypto.createHash('sha256').update(s).digest('hex');
const same = (a, b) => typeof a === 'string' && typeof b === 'string' && a.length === b.length && crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));

export const cookies = (req) => Object.fromEntries(String(req.headers?.cookie || '').split(/;\s*/).filter(Boolean).map((c) => { const i = c.indexOf('='); return [c.slice(0, i), c.slice(i + 1)]; }));
const cookie = (name, value, age, extra) => `${name}=${value}; Max-Age=${age}; HttpOnly; Secure; ${extra}`;
const HOSTS = ['gmpboard.vercel.app', 'ipodarpan.in']; // both are entered at Google as return addresses
/** The address Google sends people back to: the one they came from, because the cookie of the click lies there. Unknown names are not taken over. */
export function callback(req) {
  const host = req.headers?.host || '';
  if (/^localhost:\d+$/.test(host)) return `http://${host}/api/auth`;
  return `https://${HOSTS.includes(host) ? host : HOSTS[0]}/api/auth`;
}
export const safeBack = (p) => (/^\/(?!\/)[a-z0-9/-]{0,150}$/.test(p || '') ? p : '/');

/** Where to send the browser, and the cookie that ties the answer to this very click. */
export function begin(req, back) {
  const state = random(), nonce = random();
  const url = `${GOOGLE}?${new URLSearchParams({ client_id: clientId(), redirect_uri: callback(req), response_type: 'id_token', response_mode: 'form_post', scope: 'openid email profile', state, nonce })}`;
  // The answer is a form sent from Google's page, so this one cookie has to be allowed on it. It lives ten minutes.
  return { url, cookie: cookie('gmp_go', `${state}.${nonce}.${Buffer.from(safeBack(back)).toString('base64url')}`, 600, 'Path=/api/auth; SameSite=None') };
}

let certs = { at: 0, keys: [] };
export function resetAccount() { certs = { at: 0, keys: [] }; ready = null; }
async function certFor(kid) {
  const find = () => certs.keys.find((k) => k.kid === kid);
  if (!find() || Date.now() - certs.at > 3_600_000) {
    const res = await fetch(CERTS, { signal: AbortSignal.timeout(8000) }); if (!res.ok) throw new Error(`certs HTTP ${res.status}`);
    certs = { at: Date.now(), keys: (await res.json()).keys || [] };
  }
  return find();
}
/** Returns what the token says, or throws. Everything is checked: signature, issuer, that it was made for this app, for this click, and just now. */
export async function readToken(token, nonce, now = Date.now()) {
  const [h, p, s] = String(token || '').split('.'), part = (x) => JSON.parse(Buffer.from(x || '', 'base64url'));
  const head = part(h), body = part(p); if (head.alg !== 'RS256') throw new Error('algorithm');
  const jwk = await certFor(head.kid); if (!jwk) throw new Error('unknown key');
  if (!crypto.verify('RSA-SHA256', Buffer.from(`${h}.${p}`), crypto.createPublicKey({ key: jwk, format: 'jwk' }), Buffer.from(s || '', 'base64url'))) throw new Error('signature');
  if (!['https://accounts.google.com', 'accounts.google.com'].includes(body.iss)) throw new Error('issuer');
  if (body.aud !== clientId()) throw new Error('audience'); if (!same(body.nonce, nonce)) throw new Error('nonce');
  if (!(body.exp * 1000 > now - 60_000 && body.iat * 1000 < now + 300_000)) throw new Error('time'); if (!body.sub) throw new Error('subject');
  return body;
}

let ready = null;
const tables = () => ready ||= (async () => {
  await sql(`create table if not exists ${T}_user (id text primary key, email text, name text, picture text, watch jsonb not null default '[]', at timestamptz not null default now())`);
  await sql(`alter table ${T}_user add column if not exists first text, add column if not exists last text`); // as the person writes it, Google's own name stays beside it
  await sql(`create table if not exists ${T}_session (hash text primary key, user_id text not null references ${T}_user (id) on delete cascade, seen_at timestamptz not null default now())`);
})().catch((e) => { ready = null; throw e; });
const text = (s, max) => (typeof s === 'string' ? s.replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, max) : '') || null;
const photo = (u) => { try { const x = new URL(u); return x.protocol === 'https:' && /(^|\.)googleusercontent\.com$/.test(x.hostname) ? x.href.slice(0, 500) : null; } catch { return null; } };

/** Google's answer → { back, cookies }. Throws when anything does not fit. */
export async function finish(req, form) {
  const [state, nonce, back] = String(cookies(req).gmp_go || '').split('.'); if (!state || !same(form.state, state)) throw new Error('state');
  const who = await readToken(form.id_token, nonce); await tables();
  await sql(`insert into ${T}_user (id, email, name, picture) values ($1, $2, $3, $4) on conflict (id) do update set email = excluded.email, name = excluded.name, picture = excluded.picture`, [who.sub, who.email_verified ? text(who.email, 200) : null, text(who.name, 100), photo(who.picture)]);
  const key = random(); await sql(`insert into ${T}_session (hash, user_id) values ($1, $2)`, [hash(key), who.sub]);
  await sql(`delete from ${T}_session where seen_at < now() - make_interval(days => $1)`, [DAYS]);
  return { back: safeBack(Buffer.from(back || '', 'base64url').toString()), cookies: [cookie('gmp_me', key, AGE, 'Path=/; SameSite=Lax'), clearGo] };
}
export const clearGo = cookie('gmp_go', '', 0, 'Path=/api/auth; SameSite=None'), clearMe = cookie('gmp_me', '', 0, 'Path=/; SameSite=Lax');

/** The logged-in person or null; `renew` is the same cookie with a fresh date, once a day. */
export async function current(req) {
  const key = cookies(req).gmp_me; if (!key || !hasStore()) return null;
  await tables(); const h = hash(key);
  const u = (await sql(`select u.id, u.email, u.name, u.picture, u.watch, u.first, u.last, s.seen_at < now() - interval '1 day' as old from ${T}_session s join ${T}_user u on u.id = s.user_id where s.hash = $1 and s.seen_at > now() - make_interval(days => $2)`, [h, DAYS]))[0]; if (!u) return null;
  if (u.old) await sql(`update ${T}_session set seen_at = now() where hash = $1`, [h]);
  return { key: u.id, hash: h, renew: u.old ? cookie('gmp_me', key, AGE, 'Path=/; SameSite=Lax') : null, user: { id: hash(u.id).slice(0, 12), email: u.email, name: u.name, picture: u.picture, watch: u.watch, first: u.first || null, last: u.last || null } };
}
/** IPO keys as the app makes them; anything else is dropped. */
export const cleanWatch = (l) => (Array.isArray(l) ? [...new Set(l.filter((k) => typeof k === 'string' && /^[a-z0-9]{1,100}$/.test(k)))].slice(0, 300) : null);
/** One part of a name, in any script: 1 to 40 characters without digits and signs that names do not have. */
export const cleanName = (s) => { const t = typeof s === 'string' ? s.replace(/\s+/g, ' ').trim() : ''; return t && t.length <= 40 && !/[\d<>{}[\]()@#$%^&*_=+|\\/~`"!?;:\u0000-\u001f]/.test(t) ? t : null; };
export const saveName = (me, first, last) => sql(`update ${T}_user set first = $2, last = $3 where id = $1`, [me.key, first, last]);
export const saveWatch = (me, list) => sql(`update ${T}_user set watch = $2::jsonb where id = $1`, [me.key, JSON.stringify(list)]);
export const leave = (me) => sql(`delete from ${T}_session where hash = $1`, [me.hash]);
/** Removes the person, the watchlist and every login on every device. */
export const forget = (me) => sql(`delete from ${T}_user where id = $1`, [me.key]);
