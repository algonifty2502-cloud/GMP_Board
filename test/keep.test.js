// What must not get lost: the last GMP, confirmed figures, the key behind a star; and what must not stay: a postponed IPO in the calendar.
import test from 'node:test';
import assert from 'node:assert/strict';
import { resetListings } from '../lib/listings.js';
import { checksDone, loadEvents, loadIpos, loadSubscription, resetSource } from '../lib/source.js';
import { lastGmp, officialIssues, resetVerify, verifySubscription } from '../lib/verify.js';
import { mockFetch } from './fixtures.js';

const NOW = Date.parse('2026-12-30T14:30:00+05:30'), at = (t) => Date.parse(`${t}:00+05:30`);
const fresh = (o) => { resetSource(); resetListings(); globalThis.fetch = mockFetch(o).f; };
const settled = async (now) => { await loadIpos(now); await checksDone(); return loadIpos(now + 1000); };
/** Answers of some addresses replaced, the rest as in the fixtures. */
const but = (change) => { const f = mockFetch().f; globalThis.fetch = async (u, o) => change(String(u)) || f(u, o); };

test('last GMP: a page that does not name it yet is asked again, and is believed only days later', async () => {
  resetVerify(); const row = { slug: 'ab-ipo', listing: '2027-01-04' }; let page = '<p>Live GMP</p>'; const get = async () => page;
  assert.equal((await lastGmp(row, get, at('2027-01-04T10:30'))).open, true); page = '<p>Last GMP ₹52</p>';
  assert.deepEqual(await lastGmp(row, get, at('2027-01-04T10:40')), { gmp: 52, why: null });
  resetVerify(); page = '<p>nothing</p>'; const r = await lastGmp(row, get, at('2027-01-09T10:30')); assert.equal(r.open, undefined); assert.match(r.why, /^No GMP/);
});
test('listing morning: the GMP shown before stays until the page of the IPO names the last one', async () => {
  fresh(); await settled(NOW); await settled(at('2026-12-31T08:00')); but((u) => (/ipowiz\.in\/ipo\//.test(u) ? new Response('<p>Live GMP</p>') : null));
  const by = (d) => d.ipos.find((i) => i.name.startsWith('Conceptia')), before = by(await settled(at('2027-01-04T01:00'))), after = by(await settled(at('2027-01-04T10:05')));
  assert.equal(before.listed, false); assert.equal(after.listed, true); assert.equal(after.gmp, 45); assert.equal(after.why.gmp, undefined);
});
test('subscription: final figures that were confirmed stay when the sites do not answer', async () => {
  fresh(); await settled(NOW); const a = await loadSubscription('supreet-chemicals-ipo', NOW + 2000); assert.equal(a.ok, true);
  globalThis.fetch = async () => new Response('', { status: 503 }); const b = await loadSubscription('supreet-chemicals-ipo', NOW + 30 * 3_600_000); assert.equal(b.ok, true); assert.deepEqual(b.rows, a.rows);
});
test('subscription: a second site that is silent is not a contradiction', async () => {
  resetVerify(); const rows = [{ key: 'retail', offered: 100, bids: 200, times: 2 }, { key: 'total', offered: 100, bids: 200, times: 2 }];
  const ask = (second) => verifySubscription(rows, { symbol: 'AB', price: null, final: true, second: async () => second }, async () => JSON.stringify({ dataList: [{ category: 'Retail Individual Investors(RIIs)', noOfSharesBid: '500' }] }), NOW);
  assert.match((await ask(null)).why, /just now/); assert.match((await ask([])).why, /differ from the exchange/);
});
test('NSE answers with something that is not a list: the app goes on', async () => {
  resetVerify(); assert.equal(await officialIssues(async () => '{"message":"busy"}', NOW), null);
  fresh(); but((u) => (/nseindia\.com\/api\/(ipo-current|public-past)/.test(u) ? new Response('{"message":"busy"}') : null)); const d = await loadIpos(NOW); assert.equal(d.source, 'ipoview.in'); assert.ok(d.ipos.length > 5);
});
/** The list page and the card page without one IPO, or with another name for it. */
const changed = (edit) => { const f = mockFetch().f; globalThis.fetch = async (u, o) => { const r = await f(u, o); return /^https:\/\/(ipoview\.in\/$|www\.ipoji\.com\/ipo$)/.test(String(u)) ? new Response(edit(await r.text())) : r; }; };
test('the key of an IPO stays when a site changes its name', async () => {
  fresh(); const old = (await settled(NOW)).ipos.find((i) => i.name.startsWith('Conceptia')); changed((t) => t.replace('>Conceptia Technologies<', '>Conceptia Tech AI<'));
  const now = (await loadIpos(NOW + 5 * 60_000)).ipos.filter((i) => i.name.startsWith('Conceptia')); assert.deepEqual(now.map((i) => [i.name, i.key]), [['Conceptia Tech AI', old.key]]);
});
test('a postponed IPO leaves the calendar', async () => {
  fresh(); await settled(NOW); const has = async () => (await loadEvents(NOW)).ipos.some((i) => i.slug === 'conceptia-technologies-ipo'); assert.equal(await has(), true);
  changed((t) => t.replace(/<tr>(?:(?!<\/tr>).)*Conceptia(?:(?!<\/tr>).)*<\/tr>/, '').replace(/<article[^>]*conceptia(?:(?!<\/article>).)*<\/article>/, '')); await loadIpos(NOW + 5 * 60_000); assert.equal(await has(), false);
});
test('many questions about an IPO that does not exist read the sources once', async () => {
  fresh(); let n = 0; const f = mockFetch().f; globalThis.fetch = (u, o) => { if (String(u) === 'https://ipoview.in/') n++; return f(u, o); };
  await Promise.all(['a', 'b', 'c'].map((x) => assert.rejects(loadSubscription(`${x}-ipo`, NOW)))); await assert.rejects(loadSubscription('d-ipo', NOW)); assert.equal(n, 1);
});
test('main list down: the other site only knows when an IPO closes, the day on which it opens is not lost', async () => {
  const at0 = at('2026-12-27T12:00'), only = '<table><tr><th>Company</th><th>Type</th><th>Issue Price</th><th>GMP</th><th>Close</th></tr><tr><td><a href="/x">Conceptia Technologies</a></td><td>SME</td><td>₹81</td><td>—</td><td>30 Dec 2026</td></tr></table>';
  for (const warm of [true, false]) { // with a memory of the main list, and on a server that has just started
    fresh(); if (warm) await settled(at0); const f = mockFetch().f; globalThis.fetch = async (u, o) => (/^https:\/\/ipoview\.in/.test(String(u)) ? new Response('', { status: 503 }) : /^https:\/\/mainboardgmp\.com/.test(String(u)) ? new Response(only) : f(u, o));
    const r = (await loadIpos(at0 + 5 * 60_000)).ipos.filter((i) => i.slug === 'conceptia-technologies-ipo'); assert.deepEqual(r.map((i) => [i.open, i.close]), [['2026-12-28', '2026-12-30']], warm ? 'warm' : 'fresh');
  }
});
