// npm run ads -- ca-pub-1234567890123456   proves to AdSense that the site is ours (meta tag and ads.txt); nobody sees an ad yet
// npm run ads -- on 1111111111 2222222222  shows ads in the guides and changes the privacy page and the security header with it
// npm run ads -- off                       takes the ads away again
import { readFile, rm, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
const file = new URL('../content/ads.mjs', import.meta.url), txt = new URL('../public/ads.txt', import.meta.url), conf = new URL('../vercel.json', import.meta.url);
const { ads } = await import(file), [what, ...slots] = process.argv.slice(2), now = structuredClone(ads);
if (/^ca-pub-\d{16}$/.test(what || '')) now.client = what;
else if (what === 'on' && ads.client && slots.length === 2 && slots.every((s) => /^\d{6,12}$/.test(s))) { now.show = true; now.slots = slots; }
else if (what === 'off') now.show = false;
else { console.error('Use: npm run ads -- ca-pub-<16 digits>, then: npm run ads -- on <slot> <slot>, or: npm run ads -- off'); process.exit(1); }
await writeFile(file, (await readFile(file, 'utf8')).replace(/export const ads = .*;/, () => `export const ads = ${JSON.stringify(now)};`));
if (now.client) await writeFile(txt, `google.com, ${now.client.slice(3)}, DIRECT, f08c47fec0942fa0\n`); else await rm(txt, { force: true });
const v = JSON.parse(await readFile(conf, 'utf8')), csp = (s) => v.headers.find((h) => h.source === s).headers.find((h) => h.key === 'Content-Security-Policy'), { GUIDES, STRICT } = await import('./csp.mjs');
csp('/((?!guide/).*)').value = STRICT; csp('/guide/(.*)').value = now.show ? GUIDES : STRICT; await writeFile(conf, `${JSON.stringify(v, null, 2)}\n`);
execFileSync(process.execPath, [new URL('./pages.mjs', import.meta.url).pathname.replace(/^\/(\w:)/, '$1')], { stdio: 'inherit' });
console.log(now.show ? 'Ads are on in the guides.' : now.client ? 'The site can be verified. No ads are shown.' : 'No ads.');
