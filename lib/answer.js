// The list of IPOs as the app gets it. Several open phones and tabs share one read of the source sites, also when different servers answer them.
import { waitUntil } from '@vercel/functions';
import { notify } from './notify.js';
import { finishChecks, loadIpos } from './source.js';
import { publish, published } from './store.js';

const SHARE = 20_000;
const NAME = 'ipos:2'; // raise the number when the answer gets new fields, so that servers with older code do not mix in
export const checking = (d) => d.ipos.some((i) => Object.values(i.why || {}).includes('checking'));
const age = (d) => Date.now() - Date.parse(d.asOf);
let last = { at: -Infinity, job: null }, good = null; // good: the newest answer

async function load() {
  const data = await loadIpos();
  // The answer goes out now; Vercel keeps the server running until the remaining checks and messages are done.
  waitUntil(Promise.all([publish(NAME, data), finishChecks(), notify(data.ipos)]).catch(() => {}));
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
export async function answer() {
  if (!good || age(good) > 45_000) { const other = await published(NAME, 90); if (other && (!good || age(other) < age(good))) good = other; }
  if (!good || age(good) > 90_000 || (checking(good) && age(good) > 10_000)) return shared();
  if (age(good) > SHARE) waitUntil(shared().catch(() => {}));
  return good;
}
/** For the timed run: reads afresh, finishes every check, then sends what is new. */
export async function tick() {
  let data = await loadIpos(); await finishChecks(); if (checking(data)) data = await loadIpos();
  await publish(NAME, data); return notify(data.ipos);
}
