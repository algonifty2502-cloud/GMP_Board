import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import contact from '../api/contact.js';
import { useStore } from '../lib/store.js';
import { addresses } from '../api/sitemap.js';
import { PAGES } from '../lib/pages.js';
import { html, pages } from '../tools/pages.mjs';

const all = pages(), read = (f) => readFile(new URL(`../public/${f}`, import.meta.url), 'utf8');
test('pages: what is in public/ is what the texts say, and every link inside leads somewhere', async () => {
  const known = new Set(['/', '/guide', '/calendar', ...Object.keys(all).map((f) => `/${f.replace(/(\/index)?\.html$/, '')}`)]);
  for (const [f, t] of Object.entries(all)) { assert.equal((await read(f)).replace(/\r\n/g, '\n'), t, `${f}: run npm run pages`); for (const m of t.matchAll(/href="(\/[^".]*)"/g)) assert.ok(known.has(m[1]), `${f} → ${m[1]}`); assert.equal(/\*\*|\]\(|^\||undefined/m.test(t.split('<main>')[1].split('<script>')[0]), false, `${f}: a mark was left over`); }
});
test('sitemap: every page once, and only the IPO pages that exist', () => {
  assert.deepEqual([...PAGES].sort(), Object.keys(all).map((f) => `/${f.replace(/(\/index)?\.html$/, '')}`).sort(), 'run npm run pages');
  const a = addresses([{ slug: 'a-ipo', open: '2026-12-01', allotted: true }, { slug: 'b-ipo', open: null }, { slug: null }]); assert.equal(new Set(a).size, a.length); assert.deepEqual(a.filter((x) => x.includes('-ipo') && !x.startsWith('/guide')), ['/ipo/a-ipo', '/subscription/a-ipo', '/allotment/a-ipo', '/ipo/b-ipo']); assert.equal(a.some((x) => /^\/(pan|account|watchlist)/.test(x)), false);
});
test('pages: marks and dangerous characters', () => { assert.equal(html('a <b> & **c** [d](/e)\n- x\n- y'), '<p>a &lt;b&gt; &amp; <b>c</b> <a href="/e">d</a></p>\n<ul><li>x</li><li>y</li></ul>'); assert.equal(html('[x](javascript:alert(1))').includes('href'), false); });
test('contact: stored once, bad input and robots are not', async () => {
  const rows = []; useStore(async (q, p) => { if (q.startsWith('insert')) rows.push(p); return []; });
  const call = async (body, headers = {}) => { const out = {}; const res = { setHeader() {}, status: (c) => { out.code = c; return res; }, json: (b) => { out.body = b; } }; await contact({ method: 'POST', body, headers: { host: 'a.test', ...headers } }, res); return out.code; };
  assert.equal(await call({ message: 'Hello there', email: 'a@b.test' }), 200); assert.deepEqual(rows, [['Hello there', 'a@b.test']]);
  assert.equal(await call({ message: 'x' }), 400); assert.equal(await call({ message: 'Hello there', email: 'nope' }), 400); assert.equal(await call({ message: 'my PAN is ABCPE1234F' }), 400); assert.equal(await call({ message: 'Hello there', website: 'spam' }), 200); assert.equal(await call({ message: 'Hello there' }, { origin: 'https://evil.test' }), 403); assert.equal(rows.length, 1);
  for (let i = 0; i < 4; i++) await call({ message: 'Hello again' }); assert.equal(await call({ message: 'Hello again' }), 429); useStore(null);
});
