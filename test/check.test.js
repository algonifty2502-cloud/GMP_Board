import test from 'node:test';
import assert from 'node:assert/strict';
import allotment from '../api/allotment.js';
import { checkAllotment, PAN, parseBigshare, parseKfin, parseMufg, parseSkyline, holder, resetChecks } from '../lib/check.js';
import { allotmentUrl, resetListings } from '../lib/listings.js';
import { resetSource } from '../lib/source.js';
import { useStore } from '../lib/store.js';
import { mockFetch } from './fixtures.js';

const NOBODY = 'AAAPZ0000A'; // number 0000 is never given out
const mufgRow = (shares, allot) => `<NewDataSet><Table><NAME1>SOME ONE</NAME1><SHARES>${shares}</SHARES><ALLOT>${allot}</ALLOT></Table></NewDataSet>`;
const json = (v) => new Response(JSON.stringify(v), { status: 200 });

test('PAN format', () => { for (const p of [NOBODY, 'ABCPE1234F']) assert.ok(PAN.test(p)); for (const p of ['', 'abcpe1234f', 'ABCDE1234F', 'ABCPE12345', 'ABCPE1234FX']) assert.equal(PAN.test(p), false, p); });
test('MUFG: allotted, not allotted, several applications, nothing found, message', () => {
  assert.deepEqual(parseMufg(mufgRow('105', '105')), { status: 'allotted', allotted: 105, applied: 105, name: 'Some One' });
  assert.deepEqual(parseMufg(mufgRow('1,050', '0')), { status: 'not', allotted: 0, applied: 1050, name: 'Some One' });
  assert.deepEqual(parseMufg(mufgRow('100', '0') + mufgRow('100', '100')), { status: 'allotted', allotted: 100, applied: 200, name: 'Some One' });
  assert.deepEqual(parseMufg('<NewDataSet />'), { status: 'none' }); assert.deepEqual(parseMufg('<NewDataSet><Table1><Msg>Token expired</Msg></Table1></NewDataSet>'), { status: 'error' });
  assert.deepEqual(parseMufg(mufgRow('100', '')), { status: 'error', name: 'Some One' }, 'an unreadable figure is never "not allotted"');
});
test('Bigshare and KFin answers', () => {
  assert.equal(parseBigshare({ Status: 'OK', APPLIED: '1600', ALLOTED: '1600' }).status, 'allotted'); assert.equal(parseBigshare({ Status: 'OK', APPLIED: '1600', ALLOTED: 'NON-ALLOTTE' }).status, 'not');
  assert.equal(parseBigshare({ Status: 'NOTFOUND' }).status, 'none'); assert.equal(parseBigshare({ Status: 'RATELIMIT' }).status, 'busy'); assert.equal(parseBigshare({ Status: 'OK', ALLOTED: 'SOMETHING NEW' }).status, 'error');
  assert.equal(parseBigshare({ Status: 'OK', MatchCount: 2, APPLIED: '1', ALLOTED: '0', Records: [{ APPLIED: '10', ALLOTED: '0' }, { APPLIED: '10', ALLOTED: '10' }] }).allotted, 10);
  assert.deepEqual(parseKfin({ data: [{ App_Shares: '50', All_Shares: '0' }] }), { status: 'not', allotted: 0, applied: 50 }); assert.equal(parseKfin([{ App_Shares: 50, All_Shares: 50 }]).status, 'allotted'); assert.equal(parseKfin({ message: 'x' }).status, 'error');
});
test('holder: names are tidied, anything else is no name', () => {
  assert.deepEqual(['RAMESH  K. PATEL', "D'SOUZA MARY", 'PATEL RAMESH (HUF)', 'RA***H PA**L'].map(holder), ['Ramesh K. Patel', "D'souza Mary", 'Patel Ramesh (HUF)', 'Ra***H Pa**L']);
  for (const x of ['', null, undefined, '-', 'N/A 12', '<b>x</b>', 'X']) assert.equal(holder(x), null, String(x));
  assert.equal(parseBigshare({ Status: 'OK', APPLIED: '10', ALLOTED: '10', Name: 'MEENA SHAH' }).name, 'Meena Shah'); assert.equal(parseKfin([{ App_Shares: 5, All_Shares: 0, Name: 'RAJ MEHTA' }]).name, 'Raj Mehta');
});
test('Skyline: read only when the column is unmistakable; the Integrated link leads to the public page', () => {
  const page = (head, ...rows) => `<div class="tablediv"><table class="searchapp"><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table></div>`, head = ['Name', 'Shares Applied', 'Application Amount', 'Shares Alloted', 'Amount Adjusted', 'Reason for Non Allotment'];
  assert.deepEqual(parseSkyline(page(head, ['ANJU R SHAH', '1,200', '1,29,600', '1,200', '1,29,600', ''])), { status: 'allotted', allotted: 1200, applied: 1200, name: 'Anju R Shah' });
  assert.deepEqual(parseSkyline(page(head, ['X', '1200', '129600', '0', '0', 'Lottery'])), { status: 'not', allotted: 0, applied: 1200 });
  assert.equal(parseSkyline('<p class="error_message"> No record found.<br></p>').status, 'none'); assert.equal(parseSkyline(page(head, ['X', '1200', '', '', '', ''])).status, 'error');
  assert.equal(parseSkyline(page(['Name', 'Status'], ['X', 'Allotted'])).status, 'error'); assert.equal(parseSkyline('<p>Maintenance</p>').status, 'error');
  assert.equal(allotmentUrl('Integrated Registry Management Services Pvt.Ltd.'), 'https://www.integratedregistry.in/IRMS_V2/IPOListing.aspx');
});
test('check: right company, not published yet, gone, other registrar, registrar down', async () => {
  resetChecks(); const sent = [];
  globalThis.fetch = async (u, o) => {
    u = String(u); if (u.endsWith('GetDetails')) return json({ d: '<Table><company_id>7</company_id><companyname>Supreet Chemicals Limited - IPO</companyname></Table><Table><company_id>8</company_id><companyname>Other Limited - IPO</companyname></Table>' });
    if (u.endsWith('generateToken')) return json({ d: 'abc' }); if (u.endsWith('SearchOnPan')) { sent.push(JSON.parse(o.body)); return json({ d: mufgRow('105', '105') }); }
    return new Response('', { status: 503 });
  };
  const row = { name: 'Supreet Chemicals', registrar: 'MUFG Intime India Pvt.Ltd.', allotted: true };
  assert.equal((await checkAllotment(row, NOBODY)).status, 'allotted'); assert.deepEqual([sent[0].clientid, sent[0].PAN], ['7', NOBODY]);
  assert.equal((await checkAllotment({ ...row, name: 'Oswal Cables', allotted: false }, NOBODY)).status, 'waiting'); assert.equal((await checkAllotment({ ...row, name: 'Old Company' }, NOBODY)).status, 'gone');
  assert.equal((await checkAllotment({ ...row, registrar: 'Purva Sharegistry' }, NOBODY)).status, 'manual'); assert.equal(sent.length, 1, 'the PAN is only sent when the IPO is on the list');
  assert.equal((await checkAllotment({ ...row, registrar: 'Bigshare Services' }, NOBODY)).status, 'busy');
});
test('endpoint: checks its input, refuses other sites, and never stores the PAN', async () => {
  const call = async (body, o = {}) => { const out = {}; const res = { setHeader() {}, status: (c) => { out.code = c; return res; }, json: (b) => { out.body = b; } }; await allotment({ method: 'POST', headers: { host: 'app.test', ...o.headers }, body, ...o.req }, res); return out; };
  resetSource(); resetListings(); resetChecks(); const written = [], printed = [], print = console.error; console.error = console.log = (...a) => printed.push(a.join(' '));
  useStore(async (text, p) => { written.push(text + JSON.stringify(p || '')); return []; });
  const m = mockFetch(); globalThis.fetch = (u, o) => (String(u).includes('mufg') ? Promise.resolve(json({ d: '<x/>' })) : m.f(u, o));
  const ok = await call({ slug: 'supreet-chemicals-ipo', pan: NOBODY }); assert.equal(ok.code, 200); assert.deepEqual(Object.keys(ok.body), ['status']);
  assert.equal((await call({ slug: 'supreet-chemicals-ipo', pan: 'x' })).code, 400); assert.equal((await call({ slug: '../x', pan: NOBODY })).code, 400); assert.equal((await call('{')).code, 400);
  assert.equal((await call({}, { req: { method: 'GET' } })).code, 405); assert.equal((await call({ slug: 'a-ipo', pan: NOBODY }, { headers: { origin: 'https://evil.test' } })).code, 403);
  let last; for (let i = 0; i < 152; i++) last = await call({ slug: 'supreet-chemicals-ipo', pan: NOBODY }); assert.equal(last.code, 429);
  console.error = print; useStore(null); assert.equal([...written, ...printed].some((s) => s.includes(NOBODY)), false);
});
