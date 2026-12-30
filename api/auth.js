import { begin, clearGo, enabled, finish } from '../lib/account.js';
import { limiter } from '../lib/guard.js';

const tooMany = limiter(40, 10 * 60_000);
async function formOf(req) {
  if (req.body !== undefined) return typeof req.body === 'string' ? Object.fromEntries(new URLSearchParams(req.body)) : req.body || {}; // Vercel has read it already
  let text = ''; for await (const part of req) { text += part; if (text.length > 20_000) throw new Error('too long'); }
  return Object.fromEntries(new URLSearchParams(text));
}
// GET ?back=/watchlist → Google. Google answers with a POST to the same address → back into the app, logged in.
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store'); res.setHeader('Referrer-Policy', 'no-referrer');
  const go = (where, cookie) => { if (cookie) res.setHeader('Set-Cookie', cookie); res.setHeader('Location', where); res.status(303).end(); };
  if (!enabled() || tooMany(req)) return go('/account');
  if (req.method === 'GET') { const s = begin(req, new URL(req.url, 'http://x').searchParams.get('back')); return go(s.url, s.cookie); }
  if (req.method !== 'POST') return res.status(405).end();
  try { const r = await finish(req, await formOf(req)); go(r.back, r.cookies); } catch (e) { console.error('login:', String(e.message).slice(0, 80).replace(/postgres\S*/g, '(database)')); go('/account', clearGo); }
}
