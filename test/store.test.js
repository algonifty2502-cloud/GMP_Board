import test from 'node:test';
import assert from 'node:assert/strict';
import { remember, restore, save, useStore } from '../lib/store.js';

/** A small stand-in for the database. */
function fake(rows = []) {
  const table = new Map(rows.map((r) => [`${r.bucket}|${r.key}`, r])), writes = [];
  const run = async (text, params) => {
    if (text.startsWith('select bucket')) return [...table.values()].filter((r) => r.bucket !== 'snapshot');
    if (text.startsWith('select value')) return [...table.values()].filter((r) => r.bucket === 'snapshot' && r.key === params[0]);
    if (text.startsWith('insert')) for (const r of JSON.parse(params[0])) { writes.push(r.key); table.set(`${r.bucket}|${r.key}`, r); }
    return [];
  };
  return { run, writes };
}
test('store: a new server gets what was checked, keeps its own newer entry, and writes only changes', async () => {
  const map = new Map([['a', { n: 2 }], ['skip', { bad: true }]]); remember('t', map, (_, v) => !v.bad);
  const db = fake([{ bucket: 't', key: 'a', value: { n: 1 } }, { bucket: 't', key: 'b', value: { n: 5 } }]); useStore(db.run);
  await restore(); assert.deepEqual([map.get('a'), map.get('b')], [{ n: 2 }, { n: 5 }]);
  await save(); assert.deepEqual(db.writes, ['a']); await save(); assert.deepEqual(db.writes, ['a'], 'nothing new, nothing written');
  map.set('b', { n: 6 }); await save(); assert.deepEqual(db.writes, ['a'], 'a small change waits, so that the database can sleep'); await save(true); assert.deepEqual(db.writes, ['a', 'b']);
  const news = new Map([['r', { why: 'x', at: 1, tries: 1 }]]); remember('n', news, undefined, true); map.set('b', { n: 7 }); await save(); assert.deepEqual(db.writes.slice(2), ['b', 'r'], 'a result is stored at once and takes the rest along');
  news.set('r', { why: 'x', at: 99, tries: 2 }); await save(); assert.equal(db.writes.length, 4, 'the same outcome again is no news'); news.set('r', { why: null, at: 99, tries: 2 }); await save(); assert.equal(db.writes.length, 5); useStore(null);
});
test('store: no database, or one that fails, never stops the app', async () => {
  useStore(null); assert.equal(await restore(), null); await save();
  const print = console.error, said = []; console.error = (...a) => said.push(a.join(' '));
  useStore(async () => { throw new Error('cannot reach postgresql://u:secret@h/db'); });
  await restore(); await save(true);
  console.error = print; useStore(null); assert.ok(said.length); assert.equal(said.some((s) => s.includes('secret')), false, 'the password is never printed');
});
