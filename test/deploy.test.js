// What .vercelignore leaves out is not there online. A function that imports such a file works here and answers 500 on Vercel (it happened on 2 January 2027).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = path.join(import.meta.dirname, '..'), left = fs.readFileSync(path.join(root, '.vercelignore'), 'utf8').split(/\r?\n/).filter((l) => l && !l.startsWith('#'));
test('everything the functions import is really sent to Vercel', () => {
  const seen = new Set(), walk = (f) => {
    if (seen.has(f)) return; seen.add(f); const rel = path.relative(root, f).split(path.sep).join('/');
    assert.equal(left.some((l) => rel === l || rel.startsWith(`${l}/`)), false, `${rel} is in .vercelignore`); assert.ok(fs.existsSync(f), rel);
    for (const m of fs.readFileSync(f, 'utf8').matchAll(/(?:from|import\(|new URL\()\s*'(\.{1,2}\/[^']+)'/g)) { const to = path.join(path.dirname(f), m[1]); if (/\.m?js$/.test(to)) walk(to); else assert.ok(fs.existsSync(to), `${rel} reads ${m[1]}`); }
  };
  const api = fs.readdirSync(path.join(root, 'api')); assert.ok(api.length <= 12, 'twelve functions are the limit'); for (const f of api) walk(path.join(root, 'api', f)); assert.ok(seen.size > 15);
});
