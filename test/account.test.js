import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import auth from '../api/auth.js';
import meApi from '../api/me.js';
import { callback, cleanName, cleanWatch, readToken, resetAccount, safeBack } from '../lib/account.js';
import { useStore } from '../lib/store.js';

const ID = '1234-abc.apps.googleusercontent.com', { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 }), other = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
const enc = (o) => Buffer.from(JSON.stringify(o)).toString('base64url'), now = () => Math.floor(Date.now() / 1000);
const sign = (body, key = privateKey, head = { alg: 'RS256', kid: 'k1' }) => { const t = `${enc(head)}.${enc(body)}`; return `${t}.${crypto.sign('RSA-SHA256', Buffer.from(t), key).toString('base64url')}`; };
const claims = (o) => ({ iss: 'https://accounts.google.com', aud: ID, sub: '42', nonce: 'n', iat: now(), exp: now() + 3600, email: 'a@example.test', email_verified: true, name: 'Asha <b>', picture: 'https://lh3.googleusercontent.com/a/x', ...o });
function setUp() {
  process.env.GOOGLE_CLIENT_ID = ID; resetAccount(); globalThis.fetch = async () => new Response(JSON.stringify({ keys: [{ ...publicKey.export({ format: 'jwk' }), kid: 'k1', alg: 'RS256' }] }));
  const user = new Map(), session = new Map();
  useStore(async (q, p = []) => {
    if (/^insert into \w+_user/.test(q)) user.set(p[0], { watch: [], ...user.get(p[0]), id: p[0], email: p[1], name: p[2], picture: p[3] }); if (/^insert into \w+_session/.test(q)) session.set(p[0], p[1]);
    if (/^select u\.id/.test(q)) { const u = user.get(session.get(p[0])); return u ? [{ ...u, old: false }] : []; } if (/^update \w+_user set watch/.test(q)) user.get(p[0]).watch = JSON.parse(p[1]); if (/^update \w+_user set first/.test(q)) Object.assign(user.get(p[0]), { first: p[1], last: p[2] });
    if (/^delete from \w+_session where hash/.test(q)) session.delete(p[0]); if (/^delete from \w+_user/.test(q)) { user.delete(p[0]); for (const [k, v] of session) if (v === p[0]) session.delete(k); } return [];
  });
  return { user, session };
}
const call = async (api, req) => { const out = { head: {} }; const res = { setHeader: (k, v) => { out.head[k] = v; }, status: (c) => { out.code = c; return res; }, json: (b) => { out.body = b; }, end() {} }; await api({ method: 'GET', url: '/', ...req, headers: { host: 'localhost:3000', ...req.headers } }, res); return out; };
const jar = (set) => [].concat(set || []).map((c) => c.split(';')[0]).filter((c) => !c.endsWith('=')).join('; ');

test('token: only one that Google signed for this app, this click and now', async () => {
  setUp(); assert.equal((await readToken(sign(claims()), 'n')).sub, '42');
  for (const [name, t] of Object.entries({ signature: sign(claims(), other.privateKey), audience: sign(claims({ aud: 'x' })), issuer: sign(claims({ iss: 'https://evil.test' })), nonce: sign(claims({ nonce: 'm' })), time: sign(claims({ exp: now() - 900 })), algorithm: sign(claims(), privateKey, { alg: 'none', kid: 'k1' }), 'unknown key': sign(claims(), privateKey, { alg: 'RS256', kid: 'zz' }) })) await assert.rejects(readToken(t, 'n'), new RegExp(name));
  await assert.rejects(readToken('', 'n')); useStore(null);
});
test('login: there and back once, watchlist, logout, delete', async () => {
  const db = setUp(), start = await call(auth, { url: '/api/auth?back=/watchlist' }), to = new URL(start.head.Location);
  assert.deepEqual([start.code, to.origin, to.searchParams.get('client_id'), to.searchParams.get('redirect_uri')], [303, 'https://accounts.google.com', ID, 'http://localhost:3000/api/auth']);
  const q = to.searchParams, form = { state: q.get('state'), id_token: sign(claims({ nonce: q.get('nonce') })) }, answer = (o, cookie = jar(start.head['Set-Cookie'])) => call(auth, { method: 'POST', body: { ...form, ...o }, headers: { cookie } });
  for (const bad of [await answer({}, ''), await answer({ state: 'x' }), await answer({ id_token: sign(claims({ nonce: 'other' })) }), await answer({ id_token: undefined, error: 'access_denied' })]) { assert.equal(bad.head.Location, '/account'); assert.equal(db.session.size, 0); }
  const back = await answer({}); assert.equal(back.head.Location, '/watchlist'); const cookie = jar(back.head['Set-Cookie']); assert.match(back.head['Set-Cookie'][0], /HttpOnly; Secure; Path=\/; SameSite=Lax/); assert.equal([...db.session.keys()].some((k) => cookie.includes(k)), false, 'the database does not hold the key itself');
  const me = await call(meApi, { headers: { cookie } }); assert.deepEqual([me.body.user.name, me.body.user.email, me.body.user.watch], ['Asha b', 'a@example.test', []]); assert.notEqual(me.body.user.id, '42');
  const post = (body, headers = {}) => call(meApi, { method: 'POST', body, headers: { cookie, ...headers } });
  assert.deepEqual((await post({ action: 'watch', watch: ['abc', 'abc', '<x>', 5] })).body.watch, ['abc']); assert.deepEqual((await call(meApi, { headers: { cookie } })).body.user.watch, ['abc']);
  assert.deepEqual((await post({ action: 'name', first: ' Asha  Ben ', last: 'પટેલ' })).body, { first: 'Asha Ben', last: 'પટેલ' }); const named = (await call(meApi, { headers: { cookie } })).body.user; assert.deepEqual([named.first, named.last, named.name], ['Asha Ben', 'પટેલ', 'Asha b']);
  assert.deepEqual((await post({ action: 'name', first: 'Asha', last: '' })).body, { first: 'Asha', last: '' }, 'both parts are optional'); assert.equal((await post({ action: 'name', first: 'Asha', last: 'x1' })).code, 400); assert.equal((await call(meApi, { method: 'POST', body: { action: 'name', first: 'A', last: 'B' } })).code, 401);
  assert.equal((await post({ action: 'watch', watch: 'x' })).code, 400); assert.equal((await post({ action: 'delete' }, { origin: 'https://evil.test' })).code, 403); assert.equal((await call(meApi, { method: 'POST', body: { action: 'watch', watch: [] } })).code, 401);
  await post({ action: 'logout' }); assert.equal((await call(meApi, { headers: { cookie } })).body.user, null); assert.equal(db.user.size, 1);
  const again = jar((await answer({})).head['Set-Cookie']); assert.deepEqual((await call(meApi, { headers: { cookie: again } })).body.user.watch, ['abc'], 'the list is still there after the next login');
  await call(meApi, { method: 'POST', body: { action: 'delete' }, headers: { cookie: again } }); assert.deepEqual([db.user.size, db.session.size], [0, 0]); useStore(null);
});
test('login is hidden without a client ID; odd addresses are not followed', async () => {
  setUp(); delete process.env.GOOGLE_CLIENT_ID; assert.deepEqual((await call(meApi, {})).body, { enabled: false, user: null }); assert.equal((await call(auth, { url: '/api/auth' })).head.Location, '/account');
  process.env.VERCEL_ENV = 'production'; assert.equal((await call(meApi, {})).body.enabled, true, 'the live site needs no setting'); delete process.env.VERCEL_ENV; useStore(null);
  assert.deepEqual(['/watchlist', '//evil.test', 'https://evil.test', '/a\nb', null].map(safeBack), ['/watchlist', '/', '/', '/', '/']); assert.deepEqual(['evil.test', 'ipodarpan.in', 'gmpboard.vercel.app', 'ipodarpan.in.evil.test'].map((host) => callback({ headers: { host } })), ['gmpboard.vercel.app', 'ipodarpan.in', 'gmpboard.vercel.app', 'gmpboard.vercel.app'].map((h) => `https://${h}/api/auth`)); assert.equal(cleanWatch(null), null);
  assert.deepEqual(["D'Souza", 'Mary-Ann', 'S. K.', 'राम', '', 'x1', '<b>', 'a@b', 'a'.repeat(41), null].map(cleanName), ["D'Souza", 'Mary-Ann', 'S. K.', 'राम', null, null, null, null, null, null]);
});
