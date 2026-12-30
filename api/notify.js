import { bodyOf, foreign, limiter } from '../lib/guard.js';
import { notes, sendTest, subscribe, unsubscribe, validSub } from '../lib/notify.js';

const tooMany = limiter(20, 10 * 60_000);

// GET → { key, notes } for the bell. POST { action: 'on', sub } | { action: 'off' | 'test', endpoint } for messages to this phone.
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (req.method === 'GET') { const d = await notes(/[?&]fresh=1/.test(req.url || '')); res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=60'); return res.status(200).json(d); }
    if (req.method !== 'POST') return res.status(405).json({ error: 'Use GET or POST' });
    if (foreign(req)) return res.status(403).json({ error: 'Not from this app' });
    let b; try { b = await bodyOf(req, 3000); } catch { b = null; }
    const ok = b && (b.action === 'on' ? validSub(b.sub) : ['off', 'test'].includes(b.action) && typeof b.endpoint === 'string' && b.endpoint.length < 1000);
    if (!ok) return res.status(400).json({ error: 'Unreadable request' });
    if (tooMany(req)) return res.status(429).json({ error: 'Please wait a few minutes.' });
    if (b.action === 'on') { await subscribe(b.sub); return res.status(200).json({ on: true }); }
    if (b.action === 'off') { await unsubscribe(b.endpoint); return res.status(200).json({ on: false }); }
    res.status(200).json({ sent: await sendTest(b.endpoint) });
  } catch { res.setHeader('Cache-Control', 'no-store'); res.status(502).json({ error: 'The notifications could not be reached just now.' }); }
}
