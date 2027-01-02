// The page as search engines get it.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { shell, stageOf, view } from '../lib/shell.js';

const html = fs.readFileSync(new URL('../public/app.html', import.meta.url), 'utf8'), NOW = Date.parse('2027-01-02T12:00:00+05:30');
const ipo = (o) => ({ key: 'ab', slug: 'ab-ipo', name: 'Ab', sme: false, price: 100, priceMin: 95, lot: 150, gmp: 12, open: '2026-12-28', close: '2026-12-30', allotment: '2026-12-31', listing: '2027-01-04', allotted: true, listingPrice: null, issueSize: '₹40 Cr', subs: { total: 12.5 }, registrar: 'KFin', why: {}, ...o });
const data = { asOf: '2027-01-02T06:30:00.000Z', ipos: [ipo({}), ipo({ key: 'cd', slug: 'cd-ipo', name: 'Cd </script><b>', allotted: false }), ipo({ key: 'ef', slug: 'ef-ipo', name: 'Ef', listing: '2026-12-30', listingPrice: 90 }), ipo({ key: 'gh', slug: 'gh-ipo', name: 'Gh', open: null, close: null, price: null, gmp: null, allotted: false, subs: null })] };
const get = (path, d = data) => { const r = shell(html, path, d, NOW), one = (re) => re.exec(r.html)?.[1]; return { ...r, title: one(/<title>([^<]*)/), canonical: one(/rel="canonical" href="([^"]*)/), robots: one(/name="robots" content="([^"]*)/), about: one(/id="about" content="([^"]*)/) }; };

test('each address has its own title, address and figures', () => {
  const a = get('/ipo/ab-ipo'); assert.equal(a.status, 200); assert.equal(a.title, 'Ab IPO GMP Today, Price, Dates and Listing · IPO Darpan'); assert.equal(a.canonical, 'https://ipodarpan.in/ipo/ab-ipo'); assert.match(a.robots, /^index/); assert.match(a.about, /₹95–100.*\+₹12 \(\+12\.0%\).*12\.5 times/); assert.match(a.html, /<dt>Registrar<\/dt><dd>KFin/);
  const all = ['/', '/upcoming', '/allotted-listed', '/calendar', '/ipo/ab-ipo', '/more-info/ab-ipo', '/subscription/ab-ipo', '/allotment/ab-ipo'].map((p) => get(p).title); assert.equal(new Set(all).size, all.length);
  assert.equal(get('/open-closed').canonical, 'https://ipodarpan.in/', 'the same page as /'); for (const s of ['ab', 'cd', 'ef']) assert.ok(get('/').html.includes(`href="/ipo/${s}-ipo"`)); assert.match(get('/upcoming').html, /Gh IPO<\/a>: dates not announced yet/); assert.match(get('/allotted-listed').html, /listed at ₹90 \(−10\.0%\)/);
});
test('personal pages and unknown IPOs are not listed; without data nothing is refused', () => {
  for (const p of ['/pan', '/watchlist', '/account', '/stats', '/notifications']) assert.equal(get(p).robots, 'noindex'); assert.deepEqual([get('/ipo/zz-ipo').status, get('/ipo/zz-ipo').robots], [404, 'noindex']);
  const off = get('/ipo/zz-ipo', null); assert.equal(off.status, 200); assert.match(off.robots, /^index/); assert.ok(off.html.includes('Getting live IPO data'));
});
test('names cannot break out of the page, and the figures inside can be read back', () => {
  const r = get('/'); assert.equal(r.html.includes('</script><b>'), false); assert.deepEqual(JSON.parse(/id="first">([^<]*)</.exec(r.html)[1]), data); assert.equal(/undefined|NaN/.test(view('/ipo/gh-ipo', data.ipos, NOW).body + view('/', data.ipos, NOW).body), false);
});
test('the stage is the one the app shows, and so are the titles', () => {
  const src = /^function stage\(i\) \{[\s\S]*?^\}/m.exec(html)[0], app = new Function('now', `const Date = { now: () => now }, at = (d, hm) => globalThis.Date.parse(d + 'T' + hm + ':00+05:30'), today = () => new globalThis.Date(now + 5.5 * 36e5).toISOString().slice(0, 10);\n${src}\nreturn stage;`);
  for (let t = Date.parse('2026-12-27T00:30:00+05:30'); t < Date.parse('2027-01-10T00:00:00+05:30'); t += 3.5 * 36e5) for (const o of [{}, { allotted: false }, { allotted: false, listing: null }, { allotment: null, allotted: false }, { listingPrice: 90 }, { open: null, close: null }, { open: null }]) assert.equal(stageOf(ipo(o), t), app(t)(ipo(o)), `${new Date(t).toISOString()} ${JSON.stringify(o)}`);
  for (const p of ['ipo', 'more-info', 'subscription', 'allotment']) assert.ok(html.includes(`'${view(`/${p}/ab-ipo`, data.ipos, NOW).title.replace('Ab IPO', '')}'`), p);
});
