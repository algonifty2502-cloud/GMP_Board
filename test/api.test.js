import test from 'node:test';
import assert from 'node:assert/strict';
import ipos from '../api/ipos.js';
import { publish, useStore } from '../lib/store.js';
import { mockFetch } from './fixtures.js';

const call = async () => { const out = { head: {} }; const res = { setHeader: (k, v) => { out.head[k] = v; }, status: (c) => { out.code = c; return res; }, json: (b) => { out.body = b; } }; await ipos({ url: '/api/ipos' }, res); return out; };
test('list endpoint: an error is not kept, a recent answer of another server is used, an old one is not', async () => {
  let row = null; const answers = async (text, p) => { if (text.startsWith('insert')) row = JSON.parse(p[0])[0]; return text.startsWith('select value') && row ? [{ value: row.value }] : []; };
  useStore(null); globalThis.fetch = mockFetch({ allDown: true }).f; const down = await call(); assert.deepEqual([down.code, down.head['Cache-Control']], [502, 'no-store']);
  useStore(answers); const ago = (ms) => ({ asOf: new Date(Date.now() - ms).toISOString(), ipos: [] });
  await publish('ipos:2', ago(120_000)); assert.equal((await call()).code, 502, 'two minutes old and nothing answers: an error, not old figures');
  await publish('ipos:2', ago(5000)); const ok = await call(); assert.deepEqual([ok.code, ok.body.ipos], [200, []]); assert.match(ok.head['Cache-Control'], /s-maxage=60/);
  await publish('ipos:2', { asOf: new Date().toISOString(), ipos: [{ why: { gmp: 'checking' } }] }); useStore(null);
});
