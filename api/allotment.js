import { checkAllotment, PAN } from '../lib/check.js';
import { bodyOf, foreign, limiter } from '../lib/guard.js';
import { factsOf } from '../lib/source.js';

// POST { slug, pan } → { status, applied, allotted, name }. The PAN comes in the body, never in the address, because addresses end up in logs.
const tooMany = limiter(150, 10 * 60_000); // only against misuse

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST' });
  if (foreign(req)) return res.status(403).json({ error: 'Not from this app' });
  let slug, pan;
  try { ({ slug, pan } = await bodyOf(req)); } catch { return res.status(400).json({ error: 'Unreadable request' }); }
  if (!/^[a-z0-9-]{1,100}-ipo$/.test(slug || '') || !PAN.test(pan || '')) return res.status(400).json({ error: 'Check the PAN' });
  if (tooMany(req)) return res.status(429).json({ error: 'Too many checks. Please wait a few minutes.' });
  try {
    const row = await factsOf(slug); if (!row) return res.status(404).json({ error: 'Unknown IPO' });
    res.status(200).json(await checkAllotment(row, pan));
  } catch { res.status(502).json({ error: 'The allotment could not be checked just now.' }); }
}
