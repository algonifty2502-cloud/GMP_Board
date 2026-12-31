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
const ICONS = {
  shield: '<path d="M12 3l7.5 2.8v5.4c0 4.7-3.1 8-7.5 9.8-4.4-1.8-7.5-5.1-7.5-9.8V5.8z"/><path d="m8.8 12 2.3 2.3 4.2-4.6"/>', person: '<circle cx="12" cy="8.5" r="3.8"/><path d="M4.8 20c.8-3.9 3.7-5.9 7.2-5.9s6.4 2 7.2 5.9"/>', chart: '<path d="M5 20v-6M10 20V9M15 20v-8M20 20V5"/>', key: '<circle cx="8" cy="15.5" r="4"/><path d="m11 12.5 8.5-8.5M16 7.5l2.5 2.5"/>', card: '<rect x="3.5" y="5.5" width="17" height="13" rx="3"/><path d="M3.5 10h17M7.5 14.5h4"/>',
  bell: '<path d="M6 10a6 6 0 0 1 12 0c0 5 2 6.5 2 6.5H4S6 15 6 10zM10 19.5a2.2 2.2 0 0 0 4 0"/>', mail: '<rect x="3.5" y="5.5" width="17" height="13" rx="3"/><path d="m4.5 7.5 7.5 5.5 7.5-5.5"/>', server: '<rect x="4" y="4.5" width="16" height="6.5" rx="2"/><rect x="4" y="13" width="16" height="6.5" rx="2"/><path d="M8 7.8h.1M8 16.3h.1"/>', search: '<circle cx="11" cy="11" r="6"/><path d="m15.5 15.5 4.5 4.5"/>', info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 7.8v.1"/>', pen: '<path d="m4.5 19.5 1-4.2L16.2 4.6a1.9 1.9 0 0 1 2.7 0l.5.5a1.9 1.9 0 0 1 0 2.7L8.7 18.5z"/>', book: '<path d="M12 6.5C10 5 7.5 4.5 4 4.5v13.5c3.5 0 6 .5 8 2 2-1.5 4.5-2 8-2V4.5c-3.5 0-6 .5-8 2zM12 6.5V20"/>',
};
const icon = (n) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n].replace(/(\d\.\d)00/g, '$1')}</svg>`;
/** The top of a page: what it is about, and for some pages the most important facts. */
const head = ({ title, lead, icon: n, facts }) => `<div class="head"><div class="say">${icon(n || 'book')}<div><h1>${esc(title)}</h1><p class="lead">${esc(lead)}</p></div></div>${facts ? `<ul class="facts">${facts.map(([k, v]) => `<li><b>${esc(k)}</b><span>${esc(v)}</span></li>`).join('')}</ul>` : ''}</div>`;
/** Every heading with its text in a box of its own. icons: one for each box. */
const boxes = (t, icons) => { const [first, ...rest] = t.split(/\n(?=<h2>)/); return `<div class="intro">${first}</div>\n<div class="boxes n${rest.length}">${rest.map((x, k) => `<section>${x.replace('<h2>', `<h2>${icon(icons[k])}`)}</section>`).join('\n')}</div>`; };
/** A guide: what is in it, the text, and what to read next. On narrow screens one below the other. */
const doc = (text, next) => { const toc = []; const body = text.replace(/<h2>(.*?)<\/h2>/g, (_, h) => { toc.push(h); return `<h2 id="p${toc.length}">${h}</h2>`; }); return `<div class="doc"><nav class="toc" aria-label="On this page"><b>On this page</b>${toc.map((h, k) => `<a href="#p${k + 1}">${h.replace(/<[^>]+>/g, '')}</a>`).join('')}</nav>\n<article>${body}</article>\n<aside><h2>Read on</h2><div class="cards">${next}</div></aside></div>`; };
const page = ({ title, lead, path, body, script = '' }) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)} · GMP Board</title><meta name="description" content="${esc(lead)}"><link rel="canonical" href="https://gmpboard.vercel.app${path}">
<link rel="icon" href="/icon-192.png"><link rel="stylesheet" href="/page.css">
<script>try{var t=localStorage.getItem('theme');if(t)document.documentElement.setAttribute('data-theme',t)}catch(e){}</script></head>
<body><header class="top"><div>${BACK}<a class="name" href="/">GMP Board</a><a href="/guide">Guides</a></div></header>${GO}
<main>
${body}
</main>
<footer><a href="/">Live IPOs</a><a href="/guide">Guides</a><a href="/about">About</a><a href="/contact">Contact</a><a href="/privacy">Privacy</a></footer>${script}
</body></html>
`;
const NOTE = '<p class="note">For education only, not investment advice. An IPO can lose money. Rules change: what counts is the prospectus of the IPO and what SEBI and the exchanges publish.</p>';
const card = (g) => `<a href="/guide/${g.slug}"><b>${esc(g.title)}</b><span>${esc(g.lead)}</span></a>`;

export function pages() {
  const all = { 'guide/index.html': page({ title: 'IPO guides', lead: site.guides, path: '/guide', body: `${head({ title: 'IPO guides', lead: site.guides })}<div class="cards">${guides.map(card).join('\n')}</div>` }) };
  guides.forEach((g, n) => { const next = [1, 2, 3, 4].map((k) => guides[(n + k) % guides.length]); all[`guide/${g.slug}.html`] = page({ ...g, path: `/guide/${g.slug}`, body: `${head(g)}\n${doc(`${html(g.text)}\n${NOTE}<p class="meta">Last checked on ${CHECKED}</p>`, next.map(card).join('\n'))}` }); });
  for (const p of site.pages) all[`${p.slug}.html`] = page({ ...p, path: `/${p.slug}`, body: `${head(p)}\n${p.extra ? `<div class="ask"><section>${html(p.text)}</section>${p.extra}</div>` : boxes(html(p.text), p.icons)}`, script: p.script });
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
