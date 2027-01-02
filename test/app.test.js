import test from 'node:test';
import assert from 'node:assert/strict';
import { gmpValue, isoDate, parseList } from '../lib/parse.js';
import { checksDone, loadDetails, loadIpos, loadSubscription, resetSource } from '../lib/source.js';
import subscription from '../api/subscription.js';
import { parseAllotment, resetAllotment } from '../lib/allotment.js';
import { brief, parseExtra, parseInfo, resetDetails } from '../lib/details.js';
import details from '../api/details.js';
import { addListings, allotmentUrl, parseCards, parseListingDetail, parseSubscription, resetListings, sizeText } from '../lib/listings.js';
import { boaMain, boaSme, cardsHtml, ipojiDetail, extraHtml, fallbackHtml, infoHtml, listHtml, mockFetch, subscriptionHtml } from './fixtures.js';

const NOW = Date.parse('2026-12-30T14:30:00+05:30');
/** Loads twice, with the background checks finished in between, as an open app does. */
async function settled(now = NOW) { await loadIpos(now); await checksDone(); return loadIpos(now + 1000); }
const fresh = () => { resetSource(); resetListings(); };
test('GMP formats: positive, negative, zero, unquoted', () => {
  assert.equal(gmpValue('+₹47 (+58.02%)'), 47);
  assert.equal(gmpValue('₹+1,270.5'), 1270.5);
  assert.equal(gmpValue('₹-3'), -3);
  assert.equal(gmpValue('-₹3 (-6%)'), -3);
  assert.equal(gmpValue('₹0'), 0);
  assert.equal(gmpValue('—'), null);
  assert.equal(gmpValue('- (-)'), null);
});
test('dates', () => { assert.equal(isoDate('Dec 30, 2026'), '2026-12-30'); assert.equal(isoDate('Dec 30'), null); assert.equal(isoDate('04 Jan 2027'), '2027-01-04'); assert.equal(isoDate('TBA'), null); });
test('primary list', () => {
  const r = parseList(listHtml, 'https://ipoview.in/');
  assert.equal(r.length, 8);
  assert.deepEqual([r[0].name, r[0].sme, r[0].gmp, r[0].price, r[0].lot, r[0].close], ['Conceptia Technologies', true, 47, 81, 1600, '2026-12-30']);
  assert.equal(r[1].exchange, 'NSE & BSE');
});
test('fallback list with a negative GMP', () => assert.deepEqual(parseList(fallbackHtml, 'https://mainboardgmp.com/').map((r) => r.gmp), [4, -3]));
test('load: facts joined; a second load asks again only for what changes', async () => {
  fresh(); const m = mockFetch(); globalThis.fetch = m.f; const d = await settled();
  assert.deepEqual([d.ipos[0].slug, d.ipos[0].allotment, d.ipos[0].listing], ['conceptia-technologies-ipo', '2026-12-31', '2027-01-04']);
  const before = m.calls.length; await loadIpos(NOW + 60_000); const again = m.calls.slice(before);
  assert.equal(again.filter((u) => u === 'https://ipoview.in/').length, 1, 'GMP is always read afresh');
  assert.equal(again.some((u) => /supreet|past-issues|sec_bhavdata/.test(u)), false, 'what cannot change any more comes from memory');
});
test('primary blocked → fallback; both down → error, never empty data', async () => {
  globalThis.fetch = mockFetch({ primaryDown: true }).f;
  const d = await loadIpos(NOW);
  assert.equal(d.source, 'mainboardgmp.com'); assert.match(d.errors[0], /403/);
  globalThis.fetch = mockFetch({ allDown: true }).f;
  await assert.rejects(loadIpos(NOW), /503/);
});
test('listing cards: InvITs, and postponed issues are left out, undated ones have no dates', () => {
  const c = parseCards(cardsHtml);
  assert.deepEqual(c.map((x) => x.slug), ['conceptia-technologies-ipo', 'sk-finance-ipo', 'example-soon-ipo', 'supreet-chemicals-ipo', 'maharaja-polyfab-ipo']);
  assert.deepEqual([c[0].logo, c[3].logo], [null, 'https://media.example.test/s.png']);
  const [sk] = c.splice(1, 1);
  assert.deepEqual([sk.open, sk.close, sk.price, sk.allotted], [null, null, null, false]);
  assert.deepEqual([c[0].key, c[0].sme, c[0].priceMin, c[0].price, c[0].allotted, c[0].listingPrice], ['conceptiatechnologies', true, 77, 81, false, null]);
  assert.deepEqual([c[1].allotted, c[1].listing], [true, null]);
  assert.deepEqual([c[2].listing, c[2].listingPrice, c[2].listingExchange], ['2026-12-30', 153, 'NSE']);
  assert.deepEqual([c[3].priceMin, c[3].price, c[3].listing, c[3].listingPrice], [null, 84, '2026-12-30', null], 'listed, price not out yet');
});
test('issue size: one short form for everything the source writes', () => {
  const want = { '₹435 Cr': '₹435 Cr', '₹3672.8 Cr': '₹3,672.8 Cr', 'Approx 3500 Crores': '₹3,500 Cr approx', '₹7,600 Crores Approx.': '₹7,600 Cr approx', '₹960 Crores Fresh + 17.86 Crore shares OFS': '₹960 Cr + OFS', 'Rs. 500 crore and an offer for sale of 14 crore equity shares from selling shareholders': '₹500 Cr + OFS', '99,74,61,456 shares (agg. up to ₹[.] Cr)': '99.75 Cr shares', '66,80,56,100 shares of ₹2(agg. up to ₹[.] Cr)': '66.81 Cr shares', '74,45,000 shares (agg. up to ₹[.] Cr)': '74.45 lakh shares', '': null, 'TBA': null, '₹[.] Cr': null };
  for (const [k, v] of Object.entries(want)) assert.equal(sizeText(k), v, k);
});
test('listing cards: a planned listing date is not an allotment', () => {
  const card = (status, badge) => `<article data-agent-href="/ipo/ab-ipo" data-ipo-status="${status}"><div class="ipo-card-badges-row"><span>${badge}</span></div><h3>Ab IPO</h3><time datetime="2026-12-28"></time><time datetime="2026-12-30"></time><div class="ipo-card-body-stat"><span>Listing Date</span><span>Jan 4, 2027</span></div></article>`;
  assert.deepEqual([['current', 'Mainboard'], ['current', 'Mainboard Allotment Out'], ['listed', 'Mainboard']].map((x) => parseCards(card(...x))[0].allotted), [false, true, true]);
});
test('listing detail and registrar links', () => {
  assert.deepEqual(parseListingDetail(ipojiDetail('Dec 28, 2026', 'Dec 30, 2026', 'MUFG Intime India Pvt.Ltd.', '153.0(NSE)')), { allotment: '2026-12-28', listing: '2026-12-30', registrar: 'MUFG Intime India Pvt.Ltd.', listingPrice: 153, listingExchange: 'NSE', size: null, shares: null });
  const z = parseListingDetail('<div>Issue size ₹429.07 Cr</div><li>Total issue size</li><li>1,61,91,500 shares (aggregating up to ₹429.07 crore)</li>'); assert.deepEqual([z.size, z.shares], [429.07, 16191500]);
  assert.match(allotmentUrl('Bigshare Services Pvt.Ltd.'), /bigshareonline/);
  assert.match(allotmentUrl(null), /bseindia/, 'unknown registrar → BSE');
});
test('load: listing price, last GMP and total appear once they are confirmed', async () => {
  fresh(); globalThis.fetch = mockFetch().f; const d = await settled(), by = (n) => d.ipos.find((i) => i.name.startsWith(n));
  const s = by('Supreet'); assert.deepEqual([s.listingPrice, s.listingCheckedBy, s.gmp, s.subs, s.allotment, s.allotted], [153, 'IPO Watch', 10.5, { total: 45.24 }, '2026-12-28', true]);
  const c = by('Carlsberg'); assert.deepEqual([c.listingPrice, c.listingCheckedBy, c.listing], [509, 'NSE', '2026-12-24']);
  assert.deepEqual([by('Conceptia').priceMin, by('Conceptia').price, by('Conceptia').allotted], [77, 81, false]);
  const e = by('Example'); assert.deepEqual([e.gmp, e.allotted, e.subs, e.why.gmp], [null, true, null, 'No GMP has been quoted.'], 'shown, without unconfirmed figures');
});
test('closed IPO that drops off the source list stays; an open one does not', async () => {
  fresh(); globalThis.fetch = mockFetch().f; await settled();
  globalThis.fetch = mockFetch({ dropped: ['Supreet Chemicals', 'Oswal Cables'] }).f;
  const d = await loadIpos(NOW + 60_000), by = (n) => d.ipos.find((i) => i.name.startsWith(n));
  assert.equal(by('Supreet').gmp, 10.5); assert.equal(by('Oswal'), undefined);
});
test('upcoming IPOs without dates are included once, with issue size', async () => {
  resetSource(); resetListings(); globalThis.fetch = mockFetch().f;
  const d = await loadIpos(NOW);
  assert.deepEqual(d.ipos.filter((i) => i.name === 'SK Finance').map((i) => [i.open, i.gmp, i.issueSize]), [[null, null, '₹2,200 Cr approx']]);
});
test('same IPO under another name is matched by dates and price, not shown twice', async () => {
  fresh(); globalThis.fetch = mockFetch().f; const d = await settled();
  assert.equal(d.ipos.find((i) => i.name === 'Anjali Labtech').listingPrice, 807.4);
  assert.equal(d.ipos.some((i) => i.name === 'Other Name'), false);
});
test('subscription page: shares, amounts and applications joined by category', () => {
  const s = parseSubscription(subscriptionHtml), row = (k) => s.rows.find((r) => r.key === k);
  assert.deepEqual(s.rows.map((r) => r.key), ['qib', 'nii', 'bnii', 'snii', 'retail', 'total']);
  assert.deepEqual(row('bnii'), { key: 'bnii', label: 'BNIIs (>10L)', offered: 2816902, bids: 422260230, times: 149.9, amount: 5996.1 });
  assert.deepEqual([row('total').times, row('total').amount], [45.24, 12666.34]);
  assert.deepEqual([s.apps.retail, s.totalApps], [{ count: 1636820, times: 17.43 }, 1766887]);
});
test('subscription endpoint: good, unknown and unsafe names', async () => {
  const call = async (slug) => { const out = {}; const res = { setHeader() {}, status: (c) => { out.code = c; return res; }, json: (b) => { out.body = b; } }; await subscription({ url: `/api/subscription?slug=${encodeURIComponent(slug)}` }, res); return out; };
  fresh(); const m = mockFetch(); globalThis.fetch = m.f; const good = await call('supreet-chemicals-ipo');
  assert.deepEqual([good.code, good.body.ok, good.body.checkedBy, good.body.rows.length], [200, true, 'NSE', 6]); assert.equal((await call('nothing-here-ipo')).code, 502);
  const before = m.calls.length; for (const bad of ['', '../profile', 'x-ipo?y=1', 'http://evil.test/a-ipo']) assert.equal((await call(bad)).code, 400);
  assert.equal(m.calls.length, before, 'bad names never reach a source');
});
test('final allotment: retail column on main board and SME tables', () => {
  assert.deepEqual(parseAllotment(boaMain), { applications: 1569618, allottees: 93896 });
  assert.deepEqual(parseAllotment(boaSme), { applications: 21991, allottees: 342 });
  assert.equal(parseAllotment(boaMain.replace(/No\. of allottees/, 'x')), null, 'not published yet');
});
test('final allotment: only after allotment, shared lookup, and a failure leaves the estimate', async () => {
  resetListings(); resetAllotment(); const m = mockFetch(); globalThis.fetch = m.f;
  assert.equal((await loadSubscription('supreet-chemicals-ipo', NOW)).final, null);
  assert.equal(m.calls.some((u) => u.includes('chittorgarh')), false);
  const both = await Promise.all([1, 2].map(() => loadSubscription('supreet-chemicals-ipo', NOW, true)));
  assert.deepEqual(both.map((d) => d.final?.allottees), [93896, 93896], 'requests that arrive together both get it');
  assert.equal((await loadSubscription('supreet-chemicals-ipo', NOW, true)).final.applications, 1569618);
  resetAllotment(); resetListings(); globalThis.fetch = m.f;
  const { loadAllotment } = await import('../lib/allotment.js');
  const page = (u) => m.f(u).then((r) => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.text(); });
  assert.equal((await loadAllotment('other-name-ipo', page, NOW, 'supreet-chemicals-ipo')).allottees, 93896, 'found under its other name');
  resetAllotment(); globalThis.fetch = async (u) => (String(u).includes('chittorgarh') ? new Response('', { status: 500 }) : m.f(u));
  const d = await loadSubscription('supreet-chemicals-ipo', NOW, true);
  assert.deepEqual([d.final, d.apps.retail.times], [null, 17.43]);
});
test('requests that arrive together share one read of the sources', async () => {
  resetSource(); resetListings(); const m = mockFetch(); globalThis.fetch = m.f;
  const { default: ipos } = await import('../api/ipos.js');
  const call = async () => { let body; const res = { setHeader() {}, status: () => res, json: (b) => { body = b; } }; await ipos({}, res); return body; };
  const [a, b] = await Promise.all([call(), call()]);
  assert.equal(a.ipos.length, b.ipos.length);
  assert.equal(m.calls.filter((u) => u === 'https://ipoview.in/').length, 1);
});
test('more information: every section of the main source', () => {
  const d = parseInfo(infoHtml);
  assert.deepEqual(d.about, ['Makes cables.', 'Based in Jaipur.']);
  assert.deepEqual(d.details, [['Face value', '₹5 Per Equity Share'], ['Lead manager', 'Pantomath Capital']]);
  assert.deepEqual([d.lots.rows, d.financials.rows, d.kpis.rows], [[['Retail (min)', '1']], [['Revenue', '626.47']], [['ROE', '21.05%']]]);
  assert.deepEqual(d.valuation.rows, [['EPS (₹)', '₹1.53', '₹4.07']]);
  assert.deepEqual([d.holding, d.promoters], [{ pre: '93%', post: null }, 'Two promoters.']);
  assert.deepEqual(d.objects, [{ text: 'New project', amount: '₹178.74 Cr' }, { text: 'General Corporate Purposes', amount: null }]);
  assert.deepEqual(d.peers, { head: ['', 'P/E Ratio'], rows: [['Dynamic Cables', '19.3']] }, 'a column without values is dropped');
  assert.deepEqual([d.strengths, d.risks], [['Range: many products.'], ['Few customers.']]);
  assert.deepEqual(d.docs, [{ name: 'RHP', url: 'https://example.test/RHP.pdf' }], 'only web links');
  assert.deepEqual(d.company, { name: 'Oswal Cables', phone: '0141 236 9420', email: 'a@example.test', website: 'https://example.test/', address: 'G-8, Janpath, Jaipur, 302019' });
  assert.deepEqual([d.registrar, d.reservation, d.faqs], [null, null, [{ q: 'What is it?', a: 'An IPO.' }]]);
});
test('more information: second source', () => {
  const x = parseExtra(extraHtml);
  assert.deepEqual([x.refund, x.credit, x.holding], ['2027-01-01', '2027-01-01', { pre: '93%', post: '75.04%' }]);
  assert.deepEqual([x.financials.rows, x.kpis.rows, x.valuation], [[['Total Borrowing', '314.13']], [['ROE', '24.33%']], null]);
  assert.equal(parseExtra('<p>x</p>'), null);
});
test('more information endpoint: kept in memory, missing second source is null, unsafe names refused', async () => {
  resetDetails(); resetAllotment(); const m = mockFetch(), calls = [];
  globalThis.fetch = async (u) => { calls.push(String(u)); return String(u).endsWith('ipoji.com/ipo/supreet-chemicals-ipo') ? new Response(infoHtml) : m.f(u); };
  assert.equal((await loadDetails('supreet-chemicals-ipo', NOW)).faqs.length, 1);
  assert.equal((await loadDetails('supreet-chemicals-ipo', NOW, true)).extra.refund, '2027-01-01');
  assert.equal((await loadDetails('unknown-ipo', NOW, true)).extra, null);
  const before = calls.length; await loadDetails('supreet-chemicals-ipo', NOW + 60_000);
  assert.equal(calls.length, before);
  let code; const res = { setHeader() {}, status: (c) => { code = c; return res; }, json() {} };
  await details({ url: '/api/details?slug=../bids' }, res); assert.equal(code, 400);
  await details({ url: '/api/details?slug=a-ipo&alt=http://x' }, res); assert.equal(code, 400);
  await details({ url: '/api/details?slug=nothing-here-ipo' }, res); assert.equal(code, 502);
});
test('page 2 adds older closed IPOs', async () => {
  fresh(); globalThis.fetch = mockFetch({ dropped: ['Carlsberg India'], page2: true }).f; const d = await settled();
  assert.deepEqual(d.ipos.filter((i) => i.name === 'Carlsberg India').map((i) => i.listingPrice), [509]);
});
test('listing source down: the list still loads and confirmed listings stay', async () => {
  fresh(); globalThis.fetch = mockFetch().f; await settled();
  globalThis.fetch = mockFetch({ ipojiDown: true }).f; const kept = await loadIpos(NOW + 600_000);
  assert.equal(kept.ipos.find((i) => i.name.startsWith('Supreet')).listingPrice, 153); assert.match(kept.errors[0], /ipoji/);
  fresh(); const cold = await settled(); assert.deepEqual([cold.listingsOk, cold.ipos.length, cold.ipos[0].gmp, cold.ipos[0].subs], [false, 8, 45, null]);
});
test('brief: the facts on the card of an IPO without dates', () => {
  const b = brief({ about: ['Incorporated in 1994, SK Finance Limited is a lender.', 'It works in 11 states.'], details: [['Issue price', 'To be announced'], ['Face value', '₹1 Per Equity Share'], ['Retail Portion', '35%'], ['Listing at', 'BSE, NSE'], ['Registrar', 'Kfin Technologies Limited'], ['Lead manager', 'Kotak Mahindra Capital Company Limited, Jefferies India Private Limited,, JM Financial Ltd.']], docs: [{ name: 'DRHP' }] });
  assert.deepEqual(b, { about: 'SK Finance Limited is a lender. It works in 11 states.', since: '1994', retail: '35%', at: 'BSE, NSE', face: '₹1', registrar: 'KFin Tech', managers: ['Kotak Mahindra Capital', 'Jefferies', 'JM Financial'], draft: true });
  assert.deepEqual(brief({ about: [], details: [['Retail Portion', 'To be announced']], docs: [] }), { about: null, since: null, retail: null, at: null, face: null, registrar: null, managers: [], draft: false });
});
test('a listed IPO without dates never stands among the upcoming ones', async () => {
  const card = (key, more) => ({ key, slug: `${key}-ipo`, name: key, sme: true, open: null, close: null, price: null, ...more });
  const rows = await addListings([], { cards: [card('new', {}), card('old', { price: 75, listingPrice: 80 }), card('done', { allotted: true })] }, async () => { throw new Error('offline'); }, Date.now());
  assert.deepEqual(rows.map((r) => r.key), ['new']);
});
