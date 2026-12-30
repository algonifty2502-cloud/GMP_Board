import { tick } from '../lib/answer.js';
import { publish, published } from '../lib/store.js';

// Called by Vercel's timer (see "crons" in vercel.json), so that messages go out while nobody has the app open.
// Anyone may call it: it only does what opening the app does, and at most once a minute.
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (await published('tick', 60)) return res.status(200).json({ skipped: true });
    await publish('tick', { at: Date.now() });
    res.status(200).json(await tick());
  } catch { res.status(502).json({ error: 'The sources did not answer' }); }
}
