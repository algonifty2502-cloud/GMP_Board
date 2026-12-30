import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { claim, isOwner, numbers, resetOwners, resetVisits, visit } from '../lib/visit.js';
import { useStore } from '../lib/store.js';

const id = (n) => String(n).padStart(32, '0'), NOW = Date.parse('2026-12-30T14:30:00Z');
test('visits: counted by device, a name only when it was just entered, a sign of life without the database', async () => {
  resetVisits(); const ran = []; useStore(async (q, p) => { ran.push([q, p]); return [{}]; });
  assert.equal(await visit({ id: id(1) }, NOW), true); assert.equal(ran.length, 0);
  await visit({ id: id(1), open: true, opens: 3, installed: true }, NOW); assert.deepEqual(ran.at(-1)[1], [id(1), null, null, 3, true]); assert.equal(/first = excluded/.test(ran.at(-1)[0]), false, 'an ordinary visit does not touch the name');
  await visit({ id: id(2), open: true, opens: -5, named: true, first: ' Asha ', last: '<b>' }, NOW); assert.deepEqual(ran.at(-1)[1], [id(2), 'Asha', null, 1, false]); assert.ok(/first = excluded/.test(ran.at(-1)[0]));
  for (const bad of [null, {}, { id: 'x' }, { id: "0'; drop" }]) assert.equal(await visit(bad, NOW), false);
  assert.equal((await numbers(NOW + 60_000)).now, 2); await visit({ id: id(2) }, NOW + 200_000); assert.equal((await numbers(NOW + 250_000)).now, 1, 'gone after three minutes'); useStore(null);
});
test('owner: one key, one time, one account', async () => {
  resetOwners(); const hash = (s) => crypto.createHash('sha256').update(s).digest('hex'); let key = { hash: hash('secret-key'), until: Date.now() + 1e6 }, owner = null;
  useStore(async (q, p = []) => { if (q.startsWith('delete')) { const hit = key && key.hash === p[0] && key.until > p[1]; if (hit) key = null; return hit ? [{ name: 'claim' }] : []; } if (q.startsWith('insert')) owner = JSON.parse(p[0]); if (q.startsWith('select')) return owner ? [{ value: owner }] : []; return []; });
  assert.equal(await isOwner('42'), false); assert.equal(await claim('42', 'wrong'), false); assert.equal(await claim('42', 'secret-key'), true); assert.equal(await isOwner('42'), true); assert.equal(await isOwner('43'), false); assert.equal(await claim('43', 'secret-key'), false, 'used up'); assert.equal(JSON.stringify(owner).includes('"42"'), false); useStore(null); resetOwners();
});
