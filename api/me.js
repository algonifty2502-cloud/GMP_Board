import { cleanName, cleanWatch, clearMe, current, enabled, forget, leave, saveName, saveWatch } from '../lib/account.js';
import { bodyOf, foreign, limiter } from '../lib/guard.js';
import { claim, isOwner, numbers, visit } from '../lib/visit.js';

const tooMany = limiter(200, 10 * 60_000), tooManyVisits = limiter(1500, 10 * 60_000); // many phones share one address of their mobile network
// Vercel's free plan allows twelve files in api/, so ?do=visit, ?do=stats and ?do=claim live here, too. They also share this server's memory.
// GET → { enabled, user }. POST { action: 'watch', watch: [...] } | { action: 'name', first, last } | { action: 'logout' } | { action: 'delete' }
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store'); const what = new URL(req.url || '/', 'http://x').searchParams.get('do');
  try {
    if (what) return await other(what, req, res);
    if (req.method === 'GET') { const me = enabled() ? await current(req) : null; if (me?.renew) res.setHeader('Set-Cookie', me.renew); return res.status(200).json({ enabled: enabled(), user: me ? { ...me.user, owner: await isOwner(me.key).catch(() => false) } : null }); }
    if (req.method !== 'POST') return res.status(405).json({ error: 'Use GET or POST' });
    if (foreign(req)) return res.status(403).json({ error: 'Not from this app' });
    if (tooMany(req)) return res.status(429).json({ error: 'Please wait a few minutes.' });
    let b; try { b = await bodyOf(req, 40_000); } catch { b = null; }
    const me = await current(req), watch = b?.action === 'watch' ? cleanWatch(b.watch) : null;
    const part = (s) => (s === '' || s == null ? '' : cleanName(s)), first = part(b?.first), last = part(b?.last); // empty is allowed, nonsense (null) is not
    if (!b || !['watch', 'name', 'logout', 'delete'].includes(b.action) || (b.action === 'watch' && !watch) || (b.action === 'name' && (first === null || last === null))) return res.status(400).json({ error: 'Unreadable request' });
    if (b.action === 'name') { if (!me) return res.status(401).json({ error: 'Please log in again.' }); await saveName(me, first || null, last || null); return res.status(200).json({ first, last }); }
    if (b.action === 'watch') { if (!me) return res.status(401).json({ error: 'Please log in again.' }); await saveWatch(me, watch); return res.status(200).json({ watch }); }
    if (me) await (b.action === 'delete' ? forget(me) : leave(me));
    res.setHeader('Set-Cookie', clearMe); res.status(200).json({ user: null });
  } catch { res.status(502).json({ error: 'The account could not be reached just now.' }); }
}

async function other(what, req, res) {
  if (what === 'stats' && req.method === 'GET') { const me = await current(req); if (!me || !await isOwner(me.key)) return res.status(403).json({ error: 'Only for the owner of this app.' }); return res.status(200).json(await numbers()); }
  if (req.method !== 'POST') return res.status(405).json({ error: 'Not here' });
  if (foreign(req)) return res.status(403).json({ error: 'Not from this app' });
  let b; try { b = await bodyOf(req, 1500); } catch { b = null; }
  if (what === 'visit') { if (tooManyVisits(req)) return res.status(429).json({ error: 'Too many' }); return await visit(b) ? res.status(200).json({ ok: true }) : res.status(400).json({ error: 'Unreadable request' }); }
  if (what === 'claim') { if (tooMany(req)) return res.status(429).json({ error: 'Too many' }); const me = await current(req); if (!me) return res.status(401).json({ error: 'Please log in first.' }); return await claim(me.key, b?.key) ? res.status(200).json({ owner: true }) : res.status(403).json({ error: 'This link has been used or is too old.' }); }
  return res.status(400).json({ error: 'Unreadable request' });
}
