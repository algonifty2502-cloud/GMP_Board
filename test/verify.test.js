import test from 'node:test';
import assert from 'node:assert/strict';
import { parseSubscription, resetListings } from '../lib/listings.js';
import { checksDone, loadIpos, loadSubscription, resetSource } from '../lib/source.js';
import { arithmetic, liveGmp, parseQuotes, reconcile, sameBids, verifyFacts, withoutMaker } from '../lib/verify.js';
import { mockFetch, quotesHtml, subscriptionHtml } from './fixtures.js';

const NOW = Date.parse('2026-12-30T14:30:00+05:30');
const load = async (o) => { resetSource(); resetListings(); globalThis.fetch = mockFetch(o).f; await loadIpos(NOW); await checksDone(); const d = await loadIpos(NOW + 1000); return (n) => d.ipos.find((i) => i.name.startsWith(n)); };
const table = () => parseSubscription(subscriptionHtml).rows;

test('GMP: one figure from one site, with its time; never a range or a mixture', () => {
  const row = { name: 'Conceptia Technologies', key: 'conceptiatechnologies', gmp: 47, price: 81 }, q = parseQuotes(quotesHtml([['Conceptia Technologies', '₹52 +64.2%', 81], ['Other Things', '-₹3', 50]]));
  assert.deepEqual(liveGmp(row, q, NOW), { gmp: 52, at: '2026-12-30T08:50:00.000Z', why: null }, 'the older figure of the other site plays no part');
  const exact = parseQuotes(quotesHtml([['Oswal Cables', '₹1 +0.7%', 106]]) + '<script type="application/ld+json">{"name":"What is Oswal Cables IPO GMP today?","acceptedAnswer":{"@type":"Answer","text":"₹0.70 on the ₹106 issue price"}}</script>'); assert.equal(liveGmp({ name: 'Oswal Cables', key: 'oswalcables' }, exact, NOW).gmp, 0.7);
  assert.equal(liveGmp({ name: 'Other Things', key: 'otherthings' }, q, NOW).gmp, -3); assert.match(liveGmp({ name: 'New One', key: 'newone' }, q, NOW).why, /^No GMP/);
  assert.match(liveGmp(row, q, NOW + 20 * 3_600_000).why, /too old/); assert.match(liveGmp(row, null, NOW).why, /could not be read/);
});
test('GMP in the app: before and after listing', async () => {
  const by = await load(); assert.deepEqual(['Conceptia', 'Transline', 'Shriram', 'Supreet', 'Anjali'].map((n) => by(n).gmp), [45, 60, 0, 10.5, 0]); assert.ok(by('Conceptia').gmpAt); assert.equal(by('Supreet').gmpAt, null); assert.equal('gmpSeen' in by('Transline'), false);
  assert.match(by('Carlsberg').why.gmp, /^No GMP/, 'no page there');
});
test('subscription: the table has to add up', () => {
  assert.equal(arithmetic(table(), 142), null);
  const change = (key, field, v) => table().map((r) => (r.key === key ? { ...r, [field]: v } : r));
  assert.match(arithmetic(change('qib', 'times', 39.01), 142), /add up/); assert.match(arithmetic(change('retail', 'bids', 297866095), 142), /add up/);
  assert.match(arithmetic(change('total', 'times', null), 142), /incomplete/); assert.match(arithmetic(table(), 500), /add up/, 'amounts have to fit the price');
});
test('subscription: compared with NSE by shares bid for; a running issue gets room for the delay', () => {
  assert.equal(sameBids(table(), { qib: 163460850, nii: 530669055, retail: 197866935 }, true), true);
  assert.equal(sameBids(table(), { qib: 100000000 }, true), false); assert.equal(sameBids(table(), { qib: 150000000 }, true), false); assert.equal(sameBids(table(), { qib: 150000000 }, false), true); assert.equal(sameBids(table(), null, true), null);
});
test('subscription: a market maker counted as HNI is taken out (Apar Advertisers)', () => {
  const rows = [['qib', 475200, 2340800], ['nii', 360000, 5761600], ['bnii', 240000, 4281600], ['snii', 120000, 1480000], ['retail', 835200, 8867200], ['total', 1670400, 16969600]].map(([key, offered, bids]) => ({ key, offered, bids, times: Math.round(bids / offered * 100) / 100, amount: null }));
  const right = withoutMaker(rows, { qib: 2340800, nii: 5635200, retail: 8867200, maker: 126400 }, 75), of = (k) => right.find((r) => r.key === k);
  assert.deepEqual([of('nii').times, of('bnii').bids, of('total').times, of('snii').bids], [15.65, 4155200, 10.08, 1480000]); assert.equal(arithmetic(right, 75), null);
  assert.equal(withoutMaker(rows, { nii: 5761600, maker: 126400 }, 75), rows, 'nothing is changed when the figure was right');
});
test('subscription: wrong or unconfirmed figures never leave the server', async () => {
  resetSource(); resetListings(); globalThis.fetch = mockFetch({ table: subscriptionHtml.replaceAll('163460850', '263460850') }).f;
  const wrong = await loadSubscription('supreet-chemicals-ipo', NOW); assert.deepEqual([wrong.ok, wrong.rows, wrong.apps], [false, [], {}]); assert.match(wrong.why, /add up/);
  resetSource(); resetListings(); globalThis.fetch = mockFetch({ nseDown: true, emptyDetail: true }).f;
  const alone = await loadSubscription('supreet-chemicals-ipo', NOW); assert.equal(alone.ok, false); assert.match(alone.why, /confirmed just now/);
});
test('listing price: contradiction and missing second source → not available', async () => {
  const other = '<table><tr><th>Company</th><th>List Date</th><th>List Price</th></tr><tr><td>Supreet Chemicals</td><td>30 Dec 2026</td><td>₹160</td></tr></table>';
  let by = await load({ listed: other }); assert.deepEqual([by('Supreet').listingPrice, by('Supreet').why.listingPrice], [null, 'Two sources give different listing prices.']); assert.equal(by('Carlsberg').listingPrice, 509, 'the others are not affected');
  by = await load({ listed: null, nseDown: true }); assert.equal(by('Supreet').listingPrice, null); assert.match(by('Supreet').why.listingPrice, /not confirmed/);
});
test('dates and price: NSE wins; two sites that differ on a BSE issue → not available', () => {
  const nse = [{ symbol: 'AB', name: 'Ab Limited', open: '2026-12-22', close: '2026-12-24', listing: '2026-12-30', prices: [90, 95] }];
  const row = verifyFacts({ name: 'Ab', key: 'ab', open: '2026-12-21', close: '2026-12-24', listing: '2026-12-31', price: 95 }, nse); assert.deepEqual([row.open, row.listing, row.price, row.symbol], ['2026-12-22', '2026-12-30', 95, 'AB']);
  assert.equal(verifyFacts({ name: 'Ab', key: 'ab', close: '2026-12-24', price: 80 }, nse).price, null);
  const bse = verifyFacts({ name: 'Cd', key: 'cd', open: '2026-12-22', close: '2026-12-24', price: 50, lot: 100, other: { open: '2026-12-22', close: '2026-12-24', price: 55, lot: 100 } }, nse); assert.deepEqual([bse.price, bse.lot], [null, 100]); assert.match(bse.why.price, /different prices/);
});
test('company figures on which two sites differ are replaced by "Data not available"', () => {
  const info = { financials: { head: ['', '31-Mar-26'], rows: [['Revenue', '626.47'], ['Net Worth', '137.45']] }, kpis: { head: ['KPI', 'Value'], rows: [['ROE', '21.05%'], ['ROCE', '15.27%']] }, valuation: null, holding: { pre: '98.50%', post: '61.24%' } };
  const extra = { financials: { head: ['Period Ended', '31 Mar 2026'], rows: [['Total Income', '626.47'], ['NET Worth', '237.45'], ['EBITDA', '56.97']] }, kpis: { head: ['KPI', 'Sep 30, 2026', 'Mar 31, 2026'], rows: [['ROE', '24.33%', '21.05%'], ['ROCE', '13.53%', '99%']] }, valuation: null, holding: { pre: '83.72%', post: '61.24%' } };
  const x = reconcile(info, extra); assert.deepEqual(x.financials.rows, [['Total Income', '626.47'], ['NET Worth', 'Data not available'], ['EBITDA', '56.97']]);
  assert.deepEqual(x.kpis.rows, [['ROE', '24.33%', '21.05%'], ['ROCE', 'Data not available', 'Data not available']]); assert.deepEqual(x.holding, { pre: 'Data not available', post: '61.24%' }); assert.equal(reconcile(info, null), null);
});
test('all checking sources down: the IPOs are listed, no figure is shown unconfirmed', async () => {
  const by = await load({ nseDown: true, quotes: null, listed: null, emptyDetail: true });
  for (const n of ['Conceptia', 'Supreet', 'Carlsberg', 'Transline']) assert.deepEqual([by(n).gmp, by(n).listingPrice, by(n).subs], [null, null, null], n); assert.equal(by('Supreet').listing, '2026-12-30');
});
