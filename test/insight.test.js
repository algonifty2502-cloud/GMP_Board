import test from 'node:test';
import assert from 'node:assert/strict';
import { insights } from '../lib/insight.js';
import { pages } from '../tools/pages.mjs';
import { GUIDES, STRICT } from '../tools/csp.mjs';
import { extra } from '../content/extra.mjs';
import { ads } from '../content/ads.mjs';
import { holidays, resetVerify } from '../lib/verify.js';
import fs from 'node:fs';

const ipo = (n, o) => ({ key: `k${n}`, slug: `k${n}-ipo`, name: `K${n}`, sme: false, price: 100, lot: 150, gmp: 5, open: '2026-12-20', close: '2026-12-22', listingPrice: 110, subs: { total: n }, ...o });
const old = Array.from({ length: 10 }, (_, n) => ipo(n + 1, n < 2 ? { listingPrice: 90 } : {}));
test('own analysis before the listing: cost, demand, and how far the GMP was off', () => {
  const t = insights(ipo(50, { listingPrice: null, close: '2026-12-30', gmp: 12, subs: { total: 7.5 } }), old);
  assert.deepEqual(t, ['The smallest application is one lot of 150 shares for ₹15,000. Up to 13 lots count as a retail application. An opening 20% below the price would cost ₹3,000.', 'It was subscribed 7.5 times, more than 7 of the 10 other IPOs on our list that had closed by then.', 'For the last 10 listed IPOs on our list, the last GMP was 7.0 percentage points away from the real opening on average. Of the 10 with a positive GMP, 8 opened higher.', 'Of the last 10 mainboard IPOs, 8 opened higher and 2 lower.']);
});
test('own analysis after the listing, for SME lots, and without figures', () => {
  const t = insights(ipo(60, { listingPrice: 90, gmp: 2, subs: null }), old); assert.deepEqual(t, ['The smallest application of ₹15,000 lost ₹1,500 at the opening, before charges and tax.', 'The last GMP pointed to +2.0% and it opened at −10.0%: 12.0 percentage points apart.', 'Of the 11 listed IPOs on our list, 8 opened with a better result.']);
  assert.match(insights(ipo(61, { sme: true, listingPrice: null, gmp: null, subs: null, lot: 1600, price: 81 }), [])[0], /^The smallest application is two lots of together 3,200 shares for ₹2,59,200\. An opening/); assert.deepEqual(insights(ipo(62, { price: null, lot: null, gmp: null, subs: null, listingPrice: null }), []), []);
  assert.equal(/undefined|NaN|recommend|should/.test(old.map((r) => insights(r, old).join()).join()), false);
});
test('advertising: nowhere while it is off; switched on only in the guides, with the privacy page saying so', () => {
  assert.equal(ads.show, false); const off = pages(); for (const [f, t] of Object.entries(off)) assert.equal(/adsbygoogle|googlesyndication/.test(t), false, f); assert.match(off['privacy.html'], /has no advertising/);
  const on = pages({ client: 'ca-pub-0000000000000000', show: true, slots: ['111111', '222222'] }); for (const [f, t] of Object.entries(on)) assert.equal((t.match(/class="ad"/g) || []).length, f.startsWith('guide/') && f !== 'guide/index.html' ? 2 : 0, f);
  assert.match(on['privacy.html'], /use cookies to serve ads/); assert.doesNotMatch(on['privacy.html'], /has no advertising/); assert.equal(/adsbygoogle/.test(fs.readFileSync(new URL('../public/app.html', import.meta.url), 'utf8')), false, 'the app itself never loads it');
  const v = JSON.parse(fs.readFileSync(new URL('../vercel.json', import.meta.url), 'utf8')), csp = (s) => v.headers.find((h) => h.source === s).headers[0].value; assert.equal(csp('/((?!guide/).*)'), STRICT); assert.equal(csp('/guide/(.*)'), STRICT); assert.notEqual(GUIDES, STRICT);
});
test('every guide has its second part, and none is short', () => {
  for (const [f, t] of Object.entries(pages())) if (f.startsWith('guide/') && f !== 'guide/index.html') { assert.ok(extra[f.slice(6, -5)], f); const words = t.split('<article>')[1].split('</article>')[0].replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length; assert.ok(words > 430, `${f} ${words}`); }
});
test('market holidays: the list of last year does not hide the new one', async () => {
  resetVerify(); let list = [{ tradingDate: '25-Dec-2026', description: 'Christmas' }]; const get = async () => JSON.stringify({ CM: list }), at = (t) => Date.parse(t);
  assert.deepEqual((await holidays(get, at('2026-12-30T10:00:00+05:30'))).map((h) => h.day), ['2026-12-25']); list = [{ tradingDate: '26-Jan-2027', description: 'Republic Day' }];
  assert.deepEqual((await holidays(get, at('2027-01-02T10:00:00+05:30'))).map((h) => h.day), ['2026-12-25', '2027-01-26']);
});
