import { cleanName, cleanWatch, clearMe, current, enabled, forget, leave, saveName, saveWatch } from '../lib/account.js';
import { bodyOf, foreign, limiter } from '../lib/guard.js';

const tooMany = limiter(200, 10 * 60_000);
// GET → { enabled, user }. POST { action: 'watch', watch: [...] } | { action: 'name', first, last } | { action: 'logout' } | { action: 'delete' }
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (req.method === 'GET') { const me = enabled() ? await current(req) : null; if (me?.renew) res.setHeader('Set-Cookie', me.renew); return res.status(200).json({ enabled: enabled(), user: me ? me.user : null }); }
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
