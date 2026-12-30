import test from 'node:test';
import assert from 'node:assert/strict';
import ipos from '../api/ipos.js';
import { useStore } from '../lib/store.js';
import { mockFetch } from './fixtures.js';

const call = async () => { const out = { head: {} }; const res = { setHeader: (k, v) => { out.head[k] = v; }, status: (c) => { out.code = c; return res; }, json: (b) => { out.body = b; } }; await ipos({ url: '/api/ipos' }, res); return out; };
test('list endpoint: an error is not kept, a good answer is shared for a while', async () => {
  useStore(null); globalThis.fetch = mockFetch({ allDown: true }).f; const down = await call(); assert.deepEqual([down.code, down.head['Cache-Control']], [502, 'no-store']);
  const m = mockFetch(); globalThis.fetch = m.f; const ok = await call(); assert.deepEqual([ok.code, ok.body.ipos.length > 5], [200, true]); assert.match(ok.head['Cache-Control'], /s-maxage=/);
  const before = m.calls.filter((u) => u === 'https://ipoview.in/').length; await call(); assert.equal(m.calls.filter((u) => u === 'https://ipoview.in/').length, before);
});
