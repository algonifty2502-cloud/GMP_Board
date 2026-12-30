// The list of IPOs as the app gets it. Several open phones and tabs share one read of the source sites: Vercel's cache keeps the answer
// for a minute, and behind it one server serves many visitors. The database is not used for this, so that it can sleep.
import { waitUntil } from '@vercel/functions';
import { notify } from './notify.js';
import { finishChecks, loadIpos } from './source.js';
import { remember, save } from './store.js';

const SHARE = 20_000;
export const checking = (d) => d.ipos.some((i) => Object.values(i.why || {}).includes('checking'));
const age = (d) => Date.now() - Date.parse(d.asOf);
let last = { at: -Infinity, job: null }, good = null; // good: the newest answer

async function load() {
  const data = await loadIpos();
  // The answer goes out now; Vercel keeps the server running until the remaining checks and messages are done.
  waitUntil(Promise.all([finishChecks(), notify(data.ipos)]).catch(() => {}));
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
  if (!good || age(good) > 90_000 || (checking(good) && age(good) > 10_000)) return shared();
  if (age(good) > SHARE) waitUntil(shared().catch(() => {}));
  return good;
}
const runs = new Map(); remember('runs', runs); // when the timer last came, to see that it does
/** For the timed run: reads afresh, finishes every check, then sends what is new. */
export async function tick(by) {
  let data = await loadIpos(); await finishChecks(); if (checking(data)) data = await loadIpos();
  const done = await notify(data.ipos); runs.set('tick', { at: Date.now(), by, ...done }); await save(true); return done;
}
