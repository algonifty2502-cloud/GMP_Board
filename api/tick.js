import { tick } from '../lib/answer.js';

// Called by Vercel's timer (see "crons" in vercel.json), so that messages go out while nobody has the app open.
// Anyone may call it: it only does what opening the app does, and at most once a minute.
let last = -Infinity;
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (Date.now() - last < 60_000) return res.status(200).json({ skipped: true });
  last = Date.now();
  try { res.status(200).json(await tick(/^vercel-cron/.test(req.headers?.['user-agent'] || '') ? 'timer' : 'visitor')); } catch { last = -Infinity; res.status(502).json({ error: 'The sources did not answer' }); }
}
