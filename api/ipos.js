import { waitUntil } from '@vercel/functions';
import { finishChecks, loadIpos } from '../lib/source.js';
import { publish, published } from '../lib/store.js';

// Several open phones and tabs share one read of the source sites, also when different servers answer them.
const SHARE = 20_000;
const NAME = 'ipos:2'; // raise the number when the answer gets new fields, so that servers with older code do not mix in
const checking = (d) => d.ipos.some((i) => Object.values(i.why || {}).includes('checking'));
let last = { at: -Infinity, job: null }, good = null; // good: the newest answer

const age = (d) => Date.now() - Date.parse(d.asOf);

async function load() {
  const data = await loadIpos();
  // The answer goes out now; Vercel keeps the server running until the remaining checks are done and stored.
  waitUntil(Promise.all([publish(NAME, data), finishChecks()]).catch(() => {}));
  return data;
}
/** One read at a time, at most one every 20 s. A failure is not shared onwards. */
function shared() {
  if (Date.now() - last.at >= SHARE) {
    const mine = last = { at: Date.now(), job: load() };
    mine.job.then((d) => { good = d; }, () => { if (last === mine) last = { at: -Infinity, job: null }; });
  }
  return last.job;
}
/** An answer from the last minute goes out at once, and a newer one is read meanwhile for the next request. */
async function answer() {
  if (!good || age(good) > 45_000) { const other = await published(NAME, 90); if (other && (!good || age(other) < age(good))) good = other; }
  if (!good || age(good) > 90_000 || (checking(good) && age(good) > 10_000)) return shared();
  if (age(good) > SHARE) waitUntil(shared().catch(() => {}));
  return good;
}

export default async function handler(req, res) {
  try {
    const data = await answer();
    // Vercel's cache answers repeat calls. While some checks are still running the answer is only kept for a moment.
    res.setHeader('Cache-Control', checking(data) ? 'public, max-age=0, s-maxage=10' : 'public, max-age=0, s-maxage=60, stale-while-revalidate=60');
    res.status(200).json(data);
  } catch (e) {
    res.setHeader('Cache-Control', 'no-store');
    res.status(502).json({ error: e.message });
  }
}
