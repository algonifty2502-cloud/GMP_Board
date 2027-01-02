import { keyOf } from '../lib/parse.js';
import { loadCalendar } from '../lib/source.js';

export default async function handler(req, res) {
  const key = process.env.IPOGURU_API_KEY;
  if (!key) {
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=3600');
    return res.status(200).json({ enabled: false, ipos: [] });
  }
  try {
    const ipos = (await loadCalendar(key)).map((i) => ({ key: keyOf(i.name), ...i }));
    // 2 calls per refresh × 4 a day ≈ 240 a month; the free plan allows 300.
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=21600');
    res.status(200).json({ enabled: true, credit: { text: 'Calendar data by', name: 'IPO Guru', url: 'https://www.ipoguru.in/' }, ipos }); // the service asks for this line wherever its data is shown
  } catch (e) {
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=1800');
    res.status(200).json({ enabled: true, error: e.message, ipos: [] });
  }
}
