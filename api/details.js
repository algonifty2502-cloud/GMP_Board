import { outwardInfo } from '../lib/outward.js';
import { loadDetails } from '../lib/source.js';

export default async function handler(req, res) {
  const query = new URL(req.url, 'http://x').searchParams;
  const slug = query.get('slug') || '', alt = query.get('alt'), ok = (s) => /^[a-z0-9-]{1,100}-ipo$/.test(s);
  if (!ok(slug) || (alt && !ok(alt))) {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(400).json({ error: 'Unknown IPO' });
  }
  try {
    const data = await loadDetails(slug, Date.now(), query.get('extra') === '1', alt);
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=600, stale-while-revalidate=600');
    res.status(200).json(outwardInfo(data));
  } catch (e) {
    res.setHeader('Cache-Control', 'no-store');
    res.status(502).json({ error: e.message });
  }
}
