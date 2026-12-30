// How many people use the app: a random number for each device, counted when the app is opened. No IP address, no PAN, nothing about what is looked at.
// "Right now" lives in memory only, so that open apps do not keep the database awake.
import crypto from 'node:crypto';
import { cleanName } from './account.js';
import { hasStore, sql, T } from './store.js';

const live = new Map(), HERE = 3 * 60_000; // device → last sign of life; open apps send one every two minutes
let ready = null;
export function resetVisits() { live.clear(); ready = null; }
const table = () => ready ||= sql(`create table if not exists ${T}_visitor (id text primary key, first text, last text, opens int not null default 1, installed boolean not null default false, at timestamptz not null default now(), seen_at timestamptz not null default now())`).catch((e) => { ready = null; throw e; });
const here = (now) => { for (const [k, t] of live) if (now - t > HERE) live.delete(k); return live.size; };

/** b: { id, open, opens, installed, named, first, last }. Without `open` it is only a sign of life. Returns false when it makes no sense. */
export async function visit(b, now = Date.now()) {
  if (!b || !/^[a-f0-9]{32}$/.test(b.id || '')) return false;
  if (live.size > 20_000) here(now); live.set(b.id, now); if (!b.open || !hasStore()) return true;
  const part = (s) => (typeof s === 'string' && s.trim() ? cleanName(s) : null), opens = Math.min(100_000, Math.max(1, Math.floor(Number(b.opens)) || 1));
  await table(); // a name is only touched when the person has just entered, changed or removed it
  await sql(`insert into ${T}_visitor (id, first, last, opens, installed) values ($1, $2, $3, $4, $5) on conflict (id) do update set seen_at = now(), opens = greatest(${T}_visitor.opens, excluded.opens), installed = ${T}_visitor.installed or excluded.installed${b.named ? ', first = excluded.first, last = excluded.last' : ''}`, [b.id, b.named ? part(b.first) : null, b.named ? part(b.last) : null, opens, !!b.installed]);
  return true;
}
/** Everything for the owner's page. Days are those of India. */
export async function numbers(now = Date.now()) {
  await table(); const day = `date_trunc('day', now() at time zone 'Asia/Kolkata') at time zone 'Asia/Kolkata'`, count = async (q) => { try { return (await sql(q))[0]?.n ?? 0; } catch { return 0; } };
  const [v, logins, phones, names, days] = await Promise.all([
    sql(`select count(*)::int as total, count(*) filter (where seen_at >= ${day})::int as today, count(*) filter (where at >= ${day})::int as fresh, count(*) filter (where seen_at > now() - interval '7 days')::int as week, count(*) filter (where installed)::int as installed, count(*) filter (where first is not null or last is not null)::int as named, min(at) as since from ${T}_visitor`),
    count(`select count(*)::int as n from ${T}_user`), count(`select count(*)::int as n from ${T}_push`),
    sql(`select first, last, opens, installed, at, seen_at from ${T}_visitor where first is not null or last is not null order by seen_at desc limit 200`),
    sql(`select to_char(at at time zone 'Asia/Kolkata', 'YYYY-MM-DD') as day, count(*)::int as n from ${T}_visitor where at > now() - interval '14 days' group by 1 order by 1`),
  ]);
  return { now: here(now), ...v[0], logins, phones, names, days };
}

/* ---------- who may see it ---------- */
const hash = (s) => crypto.createHash('sha256').update(s).digest('hex');
const known = new Set(); // owners this server has seen; a "no" is never remembered, it may change the next second
export function resetOwners() { known.clear(); }
const secrets = () => sql(`create table if not exists ${T}_secret (name text primary key, value jsonb not null)`);
export async function isOwner(id) {
  const h = hash(id); if (known.has(h)) return true;
  await secrets(); if (!((await sql(`select value from ${T}_secret where name = 'owner'`))[0]?.value || []).includes(h)) return false;
  known.add(h); return true;
}
/** Turns the logged-in account into the owner, once, with a key that was made for it (npm run owner). */
export async function claim(id, key) {
  await secrets(); const c = (await sql(`delete from ${T}_secret where name = 'claim' and value->>'hash' = $1 and (value->>'until')::bigint > $2 returning name`, [hash(String(key || '')), Date.now()]))[0]; if (!c) return false;
  await sql(`insert into ${T}_secret (name, value) values ('owner', $1::jsonb) on conflict (name) do update set value = ${T}_secret.value || excluded.value`, [JSON.stringify([hash(id)])]); return true;
}
