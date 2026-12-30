// Small checks that every endpoint with a POST shares.
/** Counts calls of one visitor, only in memory: more than `most` within `window` ms is too many. */
export function limiter(most, window) {
  const seen = new Map();
  return (req, now = Date.now()) => {
    const who = String(req.headers?.['x-real-ip'] || req.socket?.remoteAddress || ''); if (seen.size > 5000) seen.clear();
    const times = (seen.get(who) || []).filter((t) => now - t < window); times.push(now); seen.set(who, times);
    return times.length > most;
  };
}
export async function bodyOf(req, most = 1000) {
  if (req.body !== undefined) return typeof req.body === 'string' ? JSON.parse(req.body) : req.body; // Vercel has read it already
  let text = ''; for await (const part of req) { text += part; if (text.length > most) throw new Error('too long'); }
  return JSON.parse(text);
}
export const foreign = (req) => { const { origin, host } = req.headers || {}; try { return !!origin && !!host && new URL(origin).host !== host; } catch { return true; } };
