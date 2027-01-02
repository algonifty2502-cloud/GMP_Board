import test from 'node:test';
import assert from 'node:assert/strict';
import api from '../api/notify.js';
import { events, messages, notes, notify, resetNotify, useDelivery, validSub } from '../lib/notify.js';
import { useStore } from '../lib/store.js';

const at = (t) => Date.parse(`2026-12-30T${t}:00+05:30`);
const row = (o) => ({ slug: 'ab-ipo', name: 'Ab', sme: false, price: 100, priceMin: 95, gmp: 12, why: {}, open: '2026-12-28', close: '2026-12-30', allotment: '2026-12-31', listing: '2027-01-04', allotted: false, listingPrice: null, ...o });
const kinds = (r, t) => events([r], at(t)).map((e) => e.kind);
const SUB = { endpoint: 'https://fcm.googleapis.com/fcm/send/abc', keys: { p256dh: 'k', auth: 'a' } };
/** The three tables, as far as these statements need them. */
function fake() {
  const note = new Map(), push = new Map(), secret = new Map(), ran = [];
  return { note, push, secret, ran, run: async (text, p = []) => {
    ran.push(text);
    if (/^insert into \w+_note/.test(text)) return JSON.parse(p[0]).filter((e) => !note.has(e.id) && note.set(e.id, { ...e, at: new Date() })).map((e) => ({ id: e.id }));
    if (/^select id, at/.test(text)) return [...note.values()]; if (/^select endpoint, keys from \w+_push where/.test(text)) return [...push.values()].filter((s) => s.endpoint === p[0]); if (/^select endpoint/.test(text)) return [...push.values()];
    if (/^insert into \w+_push/.test(text)) push.set(p[0], { endpoint: p[0], keys: JSON.parse(p[1]) }); if (/^delete from \w+_push where endpoint = any/.test(text)) for (const e of p[0]) push.delete(e); if (/^delete from \w+_push where endpoint = \$1/.test(text)) push.delete(p[0]);
    if (/^select value from \w+_secret/.test(text)) return secret.has('vapid') ? [{ value: secret.get('vapid') }] : []; if (/^insert into \w+_secret/.test(text) && !secret.has('vapid')) secret.set('vapid', JSON.parse(p[0]));
    return [];
  } };
}
test('events: each at its time and only from confirmed facts', () => {
  assert.deepEqual(kinds(row({}), '09:00'), ['close']); assert.deepEqual(kinds(row({}), '18:00'), [], 'not after bidding has ended'); assert.deepEqual(kinds(row({}), '07:30'), [], 'not at night');
  assert.deepEqual(kinds(row({ open: '2026-12-30', close: '2027-01-01' }), '10:00'), ['open']); assert.deepEqual(kinds(row({ open: '2027-01-05', close: '2027-01-07' }), '20:00'), ['soon']);
  const done = { close: '2026-12-24', allotment: '2026-12-28', allotted: true };
  assert.deepEqual(kinds(row({ ...done, listing: '2026-12-31' }), '22:00'), ['allot']); assert.deepEqual(kinds(row({ ...done, allotment: '2026-12-20', listing: null }), '22:00'), [], 'old news');
  assert.deepEqual(kinds(row({ ...done, listing: '2026-12-30' }), '09:00'), ['list']); assert.deepEqual(kinds(row({ ...done, allotted: false, listing: '2026-12-30' }), '09:00'), [], 'no listing without an allotment'); assert.deepEqual(kinds(row({ ...done, listing: '2026-12-30' }), '11:00'), [], 'without a confirmed price nothing is said');
  const p = events([row({ ...done, listing: '2026-12-30', listingPrice: 153, price: 142 })], at('11:00'))[0]; assert.deepEqual([p.title, p.body, p.url], ['Ab listed at ₹153', '+7.7% against the offer price of ₹142', '/ipo/ab-ipo']);
  assert.deepEqual(kinds(row({ why: { dates: 'x' } }), '09:00'), []); assert.equal(events([row({ ...done, listing: null })], at('20:00'))[0].url, '/allotment/ab-ipo');
});
test('messages: several IPOs of one kind make one message', () => {
  const l = events(['A', 'B', 'C'].map((name) => row({ name, slug: `${name}-ipo` })), at('09:00')), m = messages(l); assert.equal(m.length, 1); assert.deepEqual([m[0].title, m[0].body], ['3 IPOs close today', 'A, B, C']);
  assert.equal(messages(l.slice(0, 1))[0].title, 'A closes today');
});
test('notify: written and sent once, dead phones are forgotten, others stay', async () => {
  resetNotify(); const db = fake(), sent = []; useStore(db.run); for (const e of ['one', 'gone', 'busy']) db.push.set(e, { endpoint: e, keys: {} });
  useDelivery(async (s, text) => { if (s.endpoint === 'gone') throw Object.assign(new Error('x'), { statusCode: 410 }); if (s.endpoint === 'busy') throw Object.assign(new Error('x'), { statusCode: 500 }); sent.push(JSON.parse(text)); });
  assert.deepEqual(await notify([row({})], at('09:00')), { fresh: 1, sent: 1 }); assert.deepEqual(await notify([row({})], at('09:30')), { fresh: 0, sent: 0 });
  resetNotify(); assert.deepEqual(await notify([row({})], at('09:40')), { fresh: 0, sent: 0 }, 'another server does not send it again'); assert.equal(sent.length, 1); assert.deepEqual([...db.push.keys()], ['one', 'busy']);
  const n = await notes(); assert.equal(n.notes.length, 1); const asked = db.ran.length; await notes(); await notes(true); assert.equal(db.ran.length, asked, 'open apps do not wake the database'); assert.equal(n.key, db.secret.get('vapid').publicKey); assert.equal(JSON.stringify(n).includes(db.secret.get('vapid').privateKey), false, 'the private key stays on the server');
  assert.deepEqual(await notify([row({ slug: 'cd-ipo' })], NaN).catch(() => 'threw'), { fresh: 0, sent: 0, failed: true }); useStore(null); assert.deepEqual(await notes(true), { key: null, notes: [] });
});
test('only real push services are accepted', () => {
  assert.ok(validSub(SUB)); assert.ok(validSub({ ...SUB, endpoint: 'https://updates.push.services.mozilla.com/wpush/v2/x' })); assert.ok(validSub({ ...SUB, endpoint: 'https://web.push.apple.com/x' }));
  for (const endpoint of ['http://fcm.googleapis.com/x', 'https://localhost/x', 'https://fcm.googleapis.com.evil.test/x', 'https://evilpush.apple.com.test/', 'https://fcm.googleapis.com:8080/x', '', null]) assert.equal(validSub({ ...SUB, endpoint }), false, String(endpoint)); assert.equal(validSub({ endpoint: SUB.endpoint }), false);
});
test('notification endpoint: on, test, off, refusals', async () => {
  resetNotify(); const db = fake(); useStore(db.run); let sent = 0; useDelivery(async () => { sent++; });
  const call = async (body, o = {}) => { const out = {}; const res = { setHeader() {}, status: (c) => { out.code = c; return res; }, json: (b) => { out.body = b; } }; await api({ method: 'POST', headers: { host: 'app.test', ...o.headers }, body, ...o.req }, res); return out; };
  assert.deepEqual((await call({ action: 'on', sub: SUB })).body, { on: true }); assert.equal(db.push.size, 1); assert.deepEqual((await call({ action: 'test', endpoint: SUB.endpoint })).body, { sent: 1 }); assert.deepEqual((await call({ action: 'test', endpoint: 'https://x' })).body, { sent: 0 });
  assert.equal((await call({ action: 'on', sub: { ...SUB, endpoint: 'https://evil.test' } })).code, 400); assert.equal((await call('{')).code, 400); assert.equal((await call({ action: 'on', sub: SUB }, { headers: { origin: 'https://evil.test' } })).code, 403);
  assert.deepEqual((await call({ action: 'off', endpoint: SUB.endpoint })).body, { on: false }); assert.equal(db.push.size, 0); assert.equal((await call(undefined, { req: { method: 'GET' } })).code, 200); assert.equal(sent, 1); useStore(null);
});
