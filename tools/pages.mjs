// Writes the plain pages into public/ (npm run pages). They are kept in the repository, because Vercel runs no build step.
import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { CHECKED, guides as first } from '../content/guides.mjs';
import { more } from '../content/more-guides.mjs';
import { EXTENDED, extra } from '../content/extra.mjs';
import { ads } from '../lib/ads.js';
import { siteFor } from '../content/site.mjs';

const out = new URL('../public/', import.meta.url), SITE = 'https://ipodarpan.in';
/** The shelves of the guide page, in this order. Guides without a shelf of their own are listed here. */
const SHELVES = [['start', 'Basics', 'What an IPO is and who takes part'], ['apply', 'Applying', 'From the first click to the approved mandate'], ['allot', 'Allotment', 'How the draw works and how to see the result'], ['read', 'Judging an IPO', 'What the papers and the numbers tell you'], ['data', 'Our own figures', 'Counted from the listings that IPO Darpan recorded'], ['money', 'Money and listing', 'Listing day, blocked money, tax'], ['safe', 'Stay safe', 'Tricks, risks and a checklist']];
const ON = { 'how-to-apply-for-an-ipo': 'apply', 'price-band-lot-size-cut-off': 'apply', 'ipo-investor-categories': 'apply', 'how-ipo-allotment-works': 'allot', 'check-ipo-allotment-status': 'allot', 'ipo-refund-and-blocked-money': 'money', 'ipo-listing-day': 'money', 'how-to-read-a-prospectus': 'read', 'what-subscription-numbers-mean': 'read', 'was-the-gmp-right-december-2026': 'data', 'ipo-scams': 'safe', 'kostak-and-subject-to-sauda': 'safe', 'pre-ipo-unlisted-shares': 'safe', 'ipo-checklist': 'safe' };
const guides = [...first, ...more].map((g) => ({ ...g, group: ON[g.slug] || g.group || 'start', text: g.text.trimEnd() + (extra[g.slug] || '') }));
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const inline = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\[([^\]]+)\]\(((?:https:\/|\/)[^)\s]+)\)/g, (_, t, u) => `<a href="${u}"${u.startsWith('/') ? '' : ' rel="noopener"'}>${t}</a>`);
/** The few marks explained in content/guides.mjs. */
export function html(text) {
  const parts = []; let kind = '';
  for (const line of text.trim().split('\n')) {
    const now = line.startsWith('## ') ? 'h' : line.startsWith('- ') ? 'ul' : line.startsWith('|') ? 'table' : 'p';
    if ((now === 'ul' || now === 'table') && now === kind) parts.at(-1).l.push(line); else parts.push({ k: now, l: [line] }); kind = now;
  }
  const cells = (l, t) => `<tr>${l.split('|').slice(1, -1).map((c) => `<${t}${t === 'td' && /^[+−₹]?[₹\d][\d.,%]*$/.test(c.trim()) ? ' class="n"' : ''}>${inline(c.trim())}</${t}>`).join('')}</tr>`;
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
/** What search engines read about a page. */
const about = (o) => `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', ...o }).replace(/</g, '\\u003c')}</script>`;
const ORG = { '@type': 'Organization', name: 'IPO Darpan', url: SITE, logo: `${SITE}/icon-512.png` };
const day = (s) => new Date(`${s} UTC`).toISOString().slice(0, 10);
const frame = ({ title, lead, path, body, script = '', data, hidden, ad = ads }) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)} · IPO Darpan</title><meta name="description" content="${esc(lead)}">${hidden ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${SITE}${path}">`}
<meta property="og:site_name" content="IPO Darpan"><meta property="og:type" content="${path.startsWith('/guide/') ? 'article' : 'website'}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(lead)}"><meta property="og:url" content="${SITE}${path}"><meta property="og:image" content="${SITE}/share.jpg"><meta property="og:image:type" content="image/jpeg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="IPO Darpan: GMP, subscription and allotment check"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/icon-192.png"><link rel="stylesheet" href="/page.css">${data ? `\n${about(data)}` : ''}${ad.client ? `\n<meta name="google-adsense-account" content="${ad.client}">` : ''}${ad.show && path.startsWith('/guide/') ? `\n<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ad.client}" crossorigin="anonymous"></script>` : ''}
<script>try{var t=localStorage.getItem('theme');if(t)document.documentElement.setAttribute('data-theme',t)}catch(e){}</script></head>
<body><header class="top"><div>${BACK}<a class="name" href="/">IPO Darpan</a><a href="/guide">Guides</a></div></header>${GO}
<main>
${body}
</main>
<footer><a href="/">Live IPOs</a><a href="/guide">Guides</a><a href="/about">About</a><a href="/author">Author</a><a href="/editorial-policy">Editorial policy</a><a href="/disclaimer">Disclaimer</a><a href="/terms">Terms</a><a href="/privacy">Privacy</a><a href="/contact">Contact</a></footer>${script}
</body></html>
`;
const NOTE = '<p class="note">For education only, not investment advice. An IPO can lose money. Rules change: what counts is the prospectus of the IPO and what SEBI and the exchanges publish.</p>';
const card = (g) => `<a href="/guide/${g.slug}"><b>${esc(g.title)}</b><span>${esc(g.lead)}</span></a>`;

/** One place for an ad: marked, with its room kept free so that the text does not jump. Two in each guide: inside the text and at its end. */
const adBox = (ad, n) => (ad.show ? `<div class="ad"><small>Advertisement</small><ins class="adsbygoogle" style="display:block" data-ad-client="${ad.client}" data-ad-slot="${ad.slots[n]}" data-ad-format="auto" data-full-width-responsive="true"></ins><script>(adsbygoogle=window.adsbygoogle||[]).push({})</script></div>` : '');
/** Between two sections, in the middle of the text, never beside a button or a table. */
const withAds = (body, ad) => { if (!ad.show) return body; const parts = body.split(/(?=<h2>)/), at = Math.ceil(parts.length / 2); return [...parts.slice(0, at), adBox(ad, 0), ...parts.slice(at), adBox(ad, 1)].join('\n'); };

export function pages(ad = ads) {
  const site = siteFor(ad), AUTHOR = { '@type': 'Person', name: site.author, url: `${SITE}/author` }, page = (o) => frame({ ...o, ad });
  const all = { 'guide/index.html': page({ title: 'IPO guides', lead: site.guides, path: '/guide', body: `${head({ title: 'IPO guides', lead: site.guides })}${SHELVES.map(([k, t, s]) => `<section class="shelf" id="${k}"><h2>${t}</h2><p>${s}</p><div class="cards">${guides.filter((g) => g.group === k).map(card).join('\n')}</div></section>`).join('\n')}`, data: { '@type': 'CollectionPage', name: 'IPO guides', description: site.guides, url: `${SITE}/guide`, publisher: ORG } }) };
  guides.forEach((g, n) => { const own = guides.filter((x) => x.group === g.group), at = own.indexOf(g), rest = [...own.slice(at + 1), ...own.slice(0, at)], next = [...rest, ...guides.filter((x) => x.group !== g.group && x !== g).slice(n % 9)].slice(0, 4), checked = g.checked || CHECKED; all[`guide/${g.slug}.html`] = page({ ...g, path: `/guide/${g.slug}`, data: { '@type': 'Article', headline: g.title, description: g.lead, dateModified: day(extra[g.slug] ? EXTENDED : checked), datePublished: day(CHECKED), author: AUTHOR, publisher: ORG, mainEntityOfPage: `${SITE}/guide/${g.slug}` }, body: `${head(g)}\n${doc(`<p class="by">By <a href="/author">${esc(site.author)}</a> · Rules last checked on ${checked}${extra[g.slug] ? ` · Extended on ${EXTENDED}` : ''}</p>\n${withAds(html(g.text), ad)}\n${NOTE}`, next.map(card).join('\n'))}` }); });
  for (const p of site.pages) all[`${p.slug}.html`] = page({ ...p, path: `/${p.slug}`, data: p.slug === 'author' ? { '@type': 'ProfilePage', mainEntity: AUTHOR } : null, body: `${head(p)}\n${p.extra ? `<div class="ask"><section>${html(p.text)}</section>${p.extra}</div>` : boxes(html(p.text), p.icons)}`, script: p.script });
  return all;
}
/** What Vercel answers for an address that does not exist. Not one of the pages in the sitemap. */
export const lost = () => frame({ title: 'This page does not exist', lead: 'The address may have a typing mistake, or the page has moved.', path: '/404', hidden: true, body: `${head({ title: 'This page does not exist', lead: 'The address may have a typing mistake, or the page has moved.', icon: 'search' })}<div class="cards"><a href="/"><b>Live IPOs</b><span>GMP, subscription, allotment and listing</span></a><a href="/calendar"><b>IPO calendar</b><span>What opens, closes and lists on which day</span></a><a href="/guide"><b>IPO guides</b><span>Applying, allotment and listing in plain words</span></a><a href="/contact"><b>Contact</b><span>Tell us about a broken link</span></a></div>` });
export const list = (all) => `// Written by tools/pages.mjs\nexport const PAGES = ${JSON.stringify(Object.keys(all).map((f) => `/${f.replace(/(\/index)?\.html$/, '')}`), null, 2)};\n`;
if (process.argv[1]?.endsWith('pages.mjs')) {
  const all = pages(); await mkdir(new URL('guide/', out), { recursive: true });
  for (const f of await readdir(new URL('guide/', out))) if (!all[`guide/${f}`]) await rm(new URL(`guide/${f}`, out)); // a guide that no longer exists
  for (const [f, t] of Object.entries(all)) await writeFile(new URL(f, out), t);
  await writeFile(new URL('404.html', out), lost());
  await writeFile(new URL('../lib/pages.js', import.meta.url), list(all)); // for the sitemap
  console.log(`${Object.keys(all).length} pages, ${(await readFile(new URL('page.css', out))).length} bytes of style`);
}
