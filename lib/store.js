// What has been checked is kept in a Postgres database (Neon), so that a new server knows it at once: on Vercel every
// server is short-lived. Without DATABASE_URL, or when the database does not answer, everything works from memory alone.
import { neon } from '@neondatabase/serverless';

// Tables for people (messages, accounts). The computer at home and test runs have their own, so that they never touch real ones.
export const T = process.env.VERCEL_ENV === 'production' ? 'gmp' : 'gmp_dev';
const maps = new Map(); // bucket → { map, keep }
const sent = new Map(); // bucket|key → JSON as last stored
const KEEP_DAYS = 45;
let query = null, looked = false, restoring = null;

/** Registers a Map whose entries are to survive a restart. keep(key, value) = false leaves an entry out. */
export function remember(bucket, map, keep = () => true) { maps.set(bucket, { map, keep }); }
/** For tests: run(text, params) → rows, or null for no database. */
export function useStore(run) { query = run; looked = true; restoring = null; sent.clear(); }

function db() {
  if (looked) return query;
  looked = true; const url = process.env.DATABASE_URL; if (!url) return null;
  try { const sql = neon(url); query = (text, params = []) => sql.query(text, params, { fetchOptions: { signal: AbortSignal.timeout(5000) } }); } catch (e) { report(e); }
  return query;
}
/** For lib/notify.js, which has tables of its own. Throws when the database does not answer. */
export const hasStore = () => !!db();
export async function sql(text, params = []) { const run = db(); if (!run) throw new Error('no database'); return run(text, params); }
const report = (e) => console.error('store:', String(e.message).replace(/postgres\S*/g, '(database)')); // never prints the connection string

/** Once per server: makes the table if needed and fills the registered maps. What the server already knows wins. */
export function restore() {
  const run = db(); if (!run) return null;
  return restoring ||= (async () => {
    try {
      await run('create table if not exists gmp_state (bucket text not null, key text not null, value jsonb not null, updated_at timestamptz not null default now(), primary key (bucket, key))');
      for (const { bucket, key, value } of await run("select bucket, key, value from gmp_state where bucket <> 'snapshot'")) {
        const m = maps.get(bucket); if (!m) continue;
        if (!m.map.has(key)) { m.map.set(key, value); sent.set(`${bucket}|${key}`, JSON.stringify(value)); }
      }
      await run('delete from gmp_state where updated_at < now() - make_interval(days => $1)', [KEEP_DAYS]);
    } catch (e) { report(e); restoring = null; }
  })();
}
/** Writes what changed since the last time. */
export async function save() {
  const run = db(); if (!run) return;
  const rows = [], marks = [];
  for (const [bucket, { map, keep }] of maps) for (const [key, value] of map) {
    if (!keep(key, value)) continue;
    const json = JSON.stringify(value), id = `${bucket}|${key}`; if (sent.get(id) === json) continue;
    rows.push({ bucket, key, value }); marks.push([id, json]);
  }
  if (rows.length && await put(rows)) for (const [id, json] of marks) sent.set(id, json);
}
async function put(rows) {
  try {
    await db()(`insert into gmp_state (bucket, key, value) select bucket, key, value from jsonb_to_recordset($1::jsonb) as x(bucket text, key text, value jsonb)
      on conflict (bucket, key) do update set value = excluded.value, updated_at = now()`, [JSON.stringify(rows)]);
    return true;
  } catch (e) { report(e); return false; }
}
/** One finished answer, shared by all servers for a few seconds so that the source sites are not asked twice. */
export async function publish(name, value) { if (db()) await put([{ bucket: 'snapshot', key: name, value }]); }
export async function published(name, seconds) {
  const run = db(); if (!run) return null;
  await restore(); // makes the table on the very first start
  try { return (await run("select value from gmp_state where bucket = 'snapshot' and key = $1 and updated_at > now() - make_interval(secs => $2)", [name, seconds]))[0]?.value ?? null; } catch (e) { report(e); return null; }
}
