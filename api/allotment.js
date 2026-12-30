import { checkAllotment, PAN } from '../lib/check.js';
import { factsOf } from '../lib/source.js';

// POST { slug, pan } → { status, applied, allotted, name }. The PAN comes in the body, never in the address, because addresses end up in logs.
const WINDOW = 10 * 60_000, MOST = 150;
const seen = new Map(); // visitor → times of the last checks; only against misuse, only in memory
function tooMany(who, now) {
  if (seen.size > 5000) seen.clear();
  const times = (seen.get(who) || []).filter((t) => now - t < WINDOW); times.push(now); seen.set(who, times);
  return times.length > MOST;
}
async function bodyOf(req) {
  if (req.body !== undefined) return typeof req.body === 'string' ? JSON.parse(req.body) : req.body; // Vercel has read it already
  let text = ''; for await (const part of req) { text += part; if (text.length > 1000) throw new Error('too long'); }
  return JSON.parse(text);
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST' });
  const { origin, host } = req.headers || {};
  if (origin && host && new URL(origin).host !== host) return res.status(403).json({ error: 'Not from this app' });
  let slug, pan;
  try { ({ slug, pan } = await bodyOf(req)); } catch { return res.status(400).json({ error: 'Unreadable request' }); }
  if (!/^[a-z0-9-]{1,100}-ipo$/.test(slug || '') || !PAN.test(pan || '')) return res.status(400).json({ error: 'Check the PAN' });
  if (tooMany(String(req.headers?.['x-real-ip'] || req.socket?.remoteAddress || ''), Date.now())) return res.status(429).json({ error: 'Too many checks. Please wait a few minutes.' });
  try {
    const row = await factsOf(slug); if (!row) return res.status(404).json({ error: 'Unknown IPO' });
    res.status(200).json(await checkAllotment(row, pan));
  } catch { res.status(502).json({ error: 'The allotment could not be checked just now.' }); }
}
