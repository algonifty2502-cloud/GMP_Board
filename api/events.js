import { outwardEvents } from '../lib/outward.js';
import { loadEvents } from '../lib/source.js';

// Dates for the calendar: IPOs of about the last year and the exchange's holidays. The current ones come with /api/ipos.
export default async function handler(req, res) {
  try {
    const data = await loadEvents();
    res.setHeader('Cache-Control', data.complete ? 'public, max-age=0, s-maxage=1800, stale-while-revalidate=3600' : 'no-store');
    res.status(200).json(outwardEvents(data));
  } catch (e) { res.setHeader('Cache-Control', 'no-store'); res.status(502).json({ error: 'The dates could not be read just now.' }); }
}
