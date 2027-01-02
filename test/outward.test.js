// The single websites behind the figures are not named in anything a visitor receives.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import sitemap from '../api/sitemap.js';
import { resetListings } from '../lib/listings.js';
import { NAMES, outward, outwardEvents, outwardInfo, outwardSubs } from '../lib/outward.js';
import { checksDone, loadEvents, loadIpos, loadSubscription, resetSource } from '../lib/source.js';
import { mockFetch } from './fixtures.js';

const NOW = Date.parse('2026-12-30T14:30:00+05:30'), pub = path.join(import.meta.dirname, '..', 'public');
test('no file that is sent to the browser names a source', () => {
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
  for (const f of walk(pub)) if (/\.(html|js|css|txt|webmanifest)$/.test(f)) { const t = fs.readFileSync(f, 'utf8'); assert.equal(NAMES.exec(t)?.[0], undefined, f); assert.equal(/our own (live )?data|we collect the data ourselves/i.test(t), false, `${f} says something untrue`); }
});
test('no answer of the server names a source, and nothing the app needs is lost', async () => {
  resetSource(); resetListings(); globalThis.fetch = mockFetch().f; await loadIpos(NOW); await checksDone(); const raw = await loadIpos(NOW + 1000), out = outward(raw), s = out.ipos.find((i) => i.name.startsWith('Supreet'));
  for (const x of [out, outwardEvents(await loadEvents(NOW)), outwardSubs(await loadSubscription('supreet-chemicals-ipo', NOW))]) assert.equal(NAMES.exec(JSON.stringify(x))?.[0], undefined);
  assert.match(s.logo, /^\/logo\/supreet-chemicals-ipo\?v=[0-9a-f]{6}$/); assert.equal('url' in s, false); assert.equal(s.alt, null); assert.equal(s.listingPrice, 153); assert.equal(out.errors, 0);
  assert.deepEqual(outward({ asOf: 'x', errors: ['a: b'], ipos: [{ slug: 'oyo-ipo', url: 'https://x.test/oravel-stays-ipo', why: { price: 'The price differs from NSE.' } }] }).ipos[0], { slug: 'oyo-ipo', logo: null, alt: 'oravel-stays-ipo', why: { price: 'The price differs from the exchange.' } });
  const info = { about: ['Makes cables.'], objects: [], strengths: [], risks: [], anchor: [], docs: [{ name: 'RHP', url: 'https://a.test/r.pdf' }], faqs: [{ q: 'What?', a: 'An IPO.' }, { q: 'Where?', a: "On IPO Ji's page." }] }; assert.deepEqual(outwardInfo(info).faqs, [info.faqs[0]]); assert.equal(outwardInfo(info).docs.length, 1);
});
test('logos: from our address, only pictures of IPOs on the list', async () => {
  const ask = async (slug, answer) => { const f = mockFetch().f; globalThis.fetch = (u, o) => (/\.png$/.test(String(u)) ? Promise.resolve(answer()) : f(u, o)); const o = { h: {} }; await sitemap({ url: `/api/sitemap?logo=${slug}`, headers: {} }, { setHeader(k, v) { o.h[k] = v; }, set statusCode(c) { o.code = c; }, end(b) { o.body = b; } }); return o; }, png = () => new Response(Buffer.from([1, 2, 3]), { headers: { 'content-type': 'image/png' } });
  const a = await ask('supreet-chemicals-ipo', png); assert.deepEqual([a.code, a.h['Content-Type'], a.body.length], [200, 'image/png', 3]); assert.equal((await ask('supreet-chemicals-ipo', () => new Response('<svg/>', { headers: { 'content-type': 'image/svg+xml' } }))).code, 404); assert.equal((await ask('..%2f..%2fx', png)).code, 404); assert.equal((await ask('unknown-ipo', png)).code, 404);
});
