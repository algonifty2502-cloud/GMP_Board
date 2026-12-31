// Writes the plain pages into public/ (npm run pages). They are kept in the repository, because Vercel runs no build step.
import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { CHECKED, guides } from '../content/guides.mjs';
import { site } from '../content/site.mjs';

const out = new URL('../public/', import.meta.url);
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const inline = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\[([^\]]+)\]\(((?:https:\/|\/)[^)\s]+)\)/g, (_, t, u) => `<a href="${u}"${u.startsWith('/') ? '' : ' rel="noopener"'}>${t}</a>`);
/** The few marks explained in content/guides.mjs. */
export function html(text) {
  const parts = []; let kind = '';
  for (const line of text.trim().split('\n')) {
    const now = line.startsWith('## ') ? 'h' : line.startsWith('- ') ? 'ul' : line.startsWith('|') ? 'table' : 'p';
    if ((now === 'ul' || now === 'table') && now === kind) parts.at(-1).l.push(line); else parts.push({ k: now, l: [line] }); kind = now;
  }
  const cells = (l, t) => `<tr>${l.split('|').slice(1, -1).map((c) => `<${t}>${inline(c.trim())}</${t}>`).join('')}</tr>`;
  return parts.map(({ k, l }) => (k === 'h' ? `<h2>${inline(l[0].slice(3))}</h2>` : k === 'ul' ? `<ul>${l.map((x) => `<li>${inline(x.slice(2))}</li>`).join('')}</ul>` : k === 'table' ? `<div class="tbl" tabindex="0"><table>${cells(l[0], 'th')}${l.slice(1).map((x) => cells(x, 'td')).join('')}</table></div>` : `<p>${inline(l[0])}</p>`)).join('\n');
}
/** Goes to the page before, if that was one of ours; otherwise the link leads to the app. */
const BACK = `<a class="back" id="back" href="/" aria-label="Back"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg><span>Back</span></a>`;
const GO = `<script>document.getElementById('back').onclick=function(e){if(history.length>1&&document.referrer.indexOf(location.origin+'/')===0){e.preventDefault();history.back()}}</script>`;
/** Every heading with its text in a box of its own, for pages that use the whole width. */
const boxes = (t) => { const [first, ...rest] = t.split(/\n(?=<h2>)/); return `${first}\n<div class="boxes">${rest.map((x) => `<section>${x}</section>`).join('\n')}</div>`; };
const page = ({ title, lead, path, body, script = '', wide }) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)} · GMP Board</title><meta name="description" content="${esc(lead)}"><link rel="canonical" href="https://gmpboard.vercel.app${path}">
<link rel="icon" href="/icon-192.png"><link rel="stylesheet" href="/page.css">
<script>try{var t=localStorage.getItem('theme');if(t)document.documentElement.setAttribute('data-theme',t)}catch(e){}</script></head>
<body${wide ? ' class="wide"' : ''}><header class="top"><div>${BACK}<a class="name" href="/">GMP Board</a><a href="/guide">Guides</a></div></header>${GO}
<main>
${body}
</main>
<footer><a href="/">Live IPOs</a><a href="/guide">Guides</a><a href="/about">About</a><a href="/contact">Contact</a><a href="/privacy">Privacy</a></footer>${script}
</body></html>
`;
const NOTE = '<p class="note">For education only, not investment advice. An IPO can lose money. Rules change: what counts is the prospectus of the IPO and what SEBI and the exchanges publish.</p>';
const card = (g) => `<a href="/guide/${g.slug}"><b>${esc(g.title)}</b><span>${esc(g.lead)}</span></a>`;

export function pages() {
  const all = { 'guide/index.html': page({ title: 'IPO guides', lead: site.guides, path: '/guide', body: `<h1>IPO guides</h1><p class="lead">${esc(site.guides)}</p><div class="cards">${guides.map(card).join('\n')}</div>` }) };
  guides.forEach((g, n) => { const next = [1, 2, 3, 4].map((k) => guides[(n + k) % guides.length]); all[`guide/${g.slug}.html`] = page({ ...g, path: `/guide/${g.slug}`, body: `<article><h1>${esc(g.title)}</h1><p class="lead">${esc(g.lead)}</p>\n${html(g.text)}\n${NOTE}<p class="meta">Last checked on ${CHECKED}</p></article>\n<h2>Read on</h2><div class="cards">${next.map(card).join('\n')}</div>` }); });
  for (const p of site.pages) all[`${p.slug}.html`] = page({ ...p, path: `/${p.slug}`, body: `<h1>${esc(p.title)}</h1><p class="lead">${esc(p.lead)}</p>\n${p.wide ? boxes(html(p.text)) : html(p.text)}${p.extra || ''}`, script: p.script });
  return all;
}
export const list = (all) => `// Written by tools/pages.mjs\nexport const PAGES = ${JSON.stringify(Object.keys(all).map((f) => `/${f.replace(/(\/index)?\.html$/, '')}`), null, 2)};\n`;
if (process.argv[1]?.endsWith('pages.mjs')) {
  const all = pages(); await mkdir(new URL('guide/', out), { recursive: true });
  for (const f of await readdir(new URL('guide/', out))) if (!all[`guide/${f}`]) await rm(new URL(`guide/${f}`, out)); // a guide that no longer exists
  for (const [f, t] of Object.entries(all)) await writeFile(new URL(f, out), t);
  await writeFile(new URL('../lib/pages.js', import.meta.url), list(all)); // for the sitemap
  console.log(`${Object.keys(all).length} pages, ${(await readFile(new URL('page.css', out))).length} bytes of style`);
}
