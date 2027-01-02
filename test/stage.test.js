// The rule for the tabs lives in the page itself; it is taken from there and run with a fixed clock.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const html = fs.readFileSync(new URL('../public/app.html', import.meta.url), 'utf8');
const stage = /^function stage\(i\) \{[\s\S]*?^\}/m.exec(html)[0], tabs = /^const WAITING = .*$/m.exec(html)[0];
const run = new Function('now', `const Date = { now: () => now }, at = (d, hm) => globalThis.Date.parse(d + 'T' + hm + ':00+05:30'), today = () => new globalThis.Date(now + 5.5 * 36e5).toISOString().slice(0, 10);
${stage}\n${tabs}\nreturn (i) => { const s = stage(i); return [s, WAITING.includes(s) ? 'open' : DONE.includes(s) ? 'listed' : 'upcoming']; };`);
const ipo = { open: '2026-12-28', close: '2026-12-30', allotment: '2026-12-31', listing: '2027-01-04', allotted: false, listingPrice: null };
const where = (t, o) => run(Date.parse(`${t}:00+05:30`))({ ...ipo, ...o });

test('an IPO leaves the Open/Closed tab only when its allotment is really out', () => {
  assert.deepEqual(where('2026-12-27T12:00'), ['Upcoming', 'upcoming']); assert.deepEqual(where('2026-12-30T12:00'), ['Open', 'open']); assert.deepEqual(where('2026-12-30T18:00'), ['Closed', 'open']);
  assert.deepEqual(where('2026-12-31T11:00'), ['Allotment due', 'open'], 'the day alone proves nothing'); assert.deepEqual(where('2027-01-02T20:00'), ['Allotment due', 'open'], 'late');
  assert.deepEqual(where('2026-12-29T12:00', { open: null }), ['Upcoming', 'upcoming'], 'the closing date alone does not open an IPO'); assert.deepEqual(where('2026-12-28T09:59'), ['Upcoming', 'upcoming']); assert.deepEqual(where('2026-12-28T10:00'), ['Open', 'open']);
  assert.deepEqual(where('2026-12-31T20:20', { allotted: true }), ['Allotment out', 'listed']); assert.deepEqual(where('2026-12-30T20:20', { allotted: true }), ['Allotment out', 'listed'], 'a day early');
  assert.deepEqual(where('2027-01-04T11:00'), ['Allotment due', 'open'], 'the day of listing has come, but nobody has confirmed the allotment');
  assert.deepEqual(where('2027-01-04T11:00', { allotted: true }), ['Listed today', 'listed']); assert.deepEqual(where('2027-01-05T11:00', { listingPrice: 90 }), ['Listed', 'listed']);
  assert.deepEqual(where('2027-01-20T11:00'), ['Listed', 'listed'], 'long ago'); assert.deepEqual(where('2027-01-02T11:00', { allotment: null, listing: null }), ['Closed', 'open']);
});
