import { answer, checking } from '../lib/answer.js';

export default async function handler(req, res) {
  try {
    const data = await answer();
    // Vercel's cache answers repeat calls. While some checks are still running the answer is only kept for a moment.
    // ?for=page is asked by api/sitemap.js: an older answer at once is better there than a page without figures, and it is renewed meanwhile.
    res.setHeader('Cache-Control', /[?&]for=page/.test(req.url || '') ? 'public, max-age=0, s-maxage=60, stale-while-revalidate=86400' : checking(data) ? 'public, max-age=0, s-maxage=10' : 'public, max-age=0, s-maxage=60, stale-while-revalidate=60');
    res.status(200).json(data);
  } catch (e) {
    res.setHeader('Cache-Control', 'no-store');
    res.status(502).json({ error: e.message });
  }
}
