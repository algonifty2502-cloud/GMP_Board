import { bodyOf, foreign, limiter } from '../lib/guard.js';
import { hasStore, sql, T } from '../lib/store.js';

const tooMany = limiter(5, 60 * 60_000);
let ready = null;
const table = () => ready ||= sql(`create table if not exists ${T}_message (id bigserial primary key, at timestamptz not null default now(), message text not null, email text)`).catch((e) => { ready = null; throw e; });
const clean = (s, max) => (typeof s === 'string' ? s.replace(/[\u0000-\u0009\u000b-\u001f]/g, ' ').trim().slice(0, max) : '');

// POST { message, email }. To read them: in Neon, table gmp_message.
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST' });
  if (foreign(req)) return res.status(403).json({ error: 'Not from this site' });
  let b; try { b = await bodyOf(req, 15_000); } catch { b = null; }
  const message = clean(b?.message, 3000), email = clean(b?.email, 200);
  if (message.length < 5) return res.status(400).json({ error: 'Please write a few words first.' });
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: 'This email address does not look right.' });
  if (/\b[A-Z]{5}\d{4}[A-Z]\b/i.test(message)) return res.status(400).json({ error: 'Please take the PAN out of your message.' });
  if (b.website) return res.status(200).json({ ok: true }); // a field that people do not see: only robots fill it in
  if (tooMany(req)) return res.status(429).json({ error: 'That is enough for now. Please try again later.' });
  try {
    if (!hasStore()) throw new Error('no database'); await table();
    await sql(`insert into ${T}_message (message, email) values ($1, $2)`, [message, email || null]); await sql(`delete from ${T}_message where at < now() - interval '1 year'`);
    res.status(200).json({ ok: true });
  } catch { res.status(502).json({ error: 'That did not work. Please try again.' }); }
}
