// The page as a search engine, or a browser before its first request, gets it: public/app.html with the title, the description and the
// figures of the very address that was asked for. The app then draws over it. Robots without JavaScript see nothing else.
import { ads } from './ads.js';

export const SITE = 'https://ipodarpan.in';
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const rs = (n) => `${n < 0 ? '−' : ''}₹${Math.abs(n).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
const day = (d) => new Date(`${d}T12:00:00Z`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
const share = (p) => `${p > 0 ? '+' : p < 0 ? '−' : ''}${Math.abs(p).toFixed(1)}%`;
const at = (d, hm) => Date.parse(`${d}T${hm}:00+05:30`), ist = (now) => new Date(now + 5.5 * 36e5).toISOString().slice(0, 10);

/** The same rule as stage() in public/app.html; test/shell.test.js compares the two. */
export function stageOf(i, now) {
  const out = i.allotted || i.listingPrice != null;
  if (!i.close || (i.open && now < at(i.open, '10:00'))) return 'Upcoming';
  if (now < at(i.close, '17:00')) return i.open ? 'Open' : 'Upcoming';
  if (i.listing && now >= at(i.listing, '10:00') && (out || now > at(i.listing, '10:00') + 3 * 864e5)) return i.listing === ist(now) ? 'Listed today' : 'Listed';
  return out ? 'Allotment out' : i.allotment && now >= at(i.allotment, '10:00') ? 'Allotment due' : 'Closed';
}
const band = (i) => (!i.price ? null : i.priceMin && i.priceMin !== i.price ? `₹${i.priceMin}–${i.price}` : rs(i.price));
const gmp = (i) => (i.gmp == null ? null : `${i.gmp > 0 ? '+' : ''}${rs(i.gmp)}${i.price ? ` (${share(i.gmp / i.price * 100)})` : ''}`);
const gain = (i) => (i.listingPrice && i.price ? share((i.listingPrice / i.price - 1) * 100) : null);
const facts = (i, now) => [['Status', stageOf(i, now)], [stageOf(i, now).startsWith('Listed') ? 'Last GMP' : 'GMP today', gmp(i) || 'Not quoted'], ['Price band', band(i)], ['Lot size', i.lot && `${i.lot.toLocaleString('en-IN')} shares`], ['Issue size', i.issueSize], ['Opens', i.open && day(i.open)], ['Closes', i.close && day(i.close)], ['Allotment', i.allotment && day(i.allotment)], ['Listing', i.listing && day(i.listing)], ['Listing price', i.listingPrice && `${rs(i.listingPrice)}${gain(i) ? ` (${gain(i)})` : ''}`], ['Subscription', i.subs?.total != null && `${i.subs.total.toLocaleString('en-IN')} times`], ['Registrar', i.registrar], ['Type', i.sme ? 'SME' : 'Mainboard']].filter(([, v]) => v);
const line = (i) => `<li><a href="/ipo/${esc(i.slug)}">${esc(i.name)} IPO</a>: ${esc([i.gmp != null && `GMP ${gmp(i)}`, band(i) && `price ${band(i)}`, i.open && i.close && `${day(i.open)} to ${day(i.close)}`, i.subs?.total != null && `subscribed ${i.subs.total.toLocaleString('en-IN')} times`, i.listingPrice && `listed at ${rs(i.listingPrice)}${gain(i) ? ` (${gain(i)})` : ''}`].filter(Boolean).join(', ') || 'dates not announced yet')}</li>`;
const list = (title, l) => (l.length ? `<section><h2>${title} <small>${l.length}</small></h2><ul>${l.map(line).join('')}</ul></section>` : '');
const late = (k) => (a, b) => String(b[k] || '').localeCompare(String(a[k] || ''));

const PRIVATE = /^\/(watchlist|pan|notifications|account|stats)$/;
const KINDS = {
  ipo: (i) => [`${i.name} IPO GMP Today, Price, Dates and Listing`, 'GMP, price and dates'],
  'more-info': (i) => [`${i.name} IPO Details: Financials, Objects, Lot Size`, 'details'],
  subscription: (i) => [`${i.name} IPO Subscription Status Today`, 'subscription status'],
  allotment: (i) => [`${i.name} IPO Allotment Status: Check by PAN`, 'allotment status'],
};
/** What one address is about: { title, about, body, path, hide, lost, crumbs }. ipos = null: the list is not at hand just now. */
export function view(path, ipos, now = Date.now()) {
  const all = (ipos || []).filter((i) => i.slug), by = (...s) => all.filter((i) => s.includes(stageOf(i, now)));
  const [, kind, slug] = /^\/(ipo|more-info|subscription|allotment)\/([^/]+)$/.exec(path) || [];
  if (kind) {
    const i = all.find((x) => x.slug === slug || x.key === slug);
    if (!i) return { title: 'IPO GMP, Subscription and Allotment Status', about: null, body: '', path, hide: !!ipos, lost: !!ipos };
    const [title, what] = KINDS[kind](i), s = stageOf(i, now), rows = facts(i, now);
    const words = `${i.name} IPO is ${i.sme ? 'an SME' : 'a mainboard'} issue${i.issueSize ? ` of ${i.issueSize}` : ''}${i.open ? `, open from ${day(i.open)} to ${day(i.close)}` : '. The dates are not announced yet'}${band(i) ? ` at ${band(i)} a share` : ''}.${i.gmp != null ? ` ${s.startsWith('Listed') ? 'The last GMP before listing was' : 'The GMP today is'} ${gmp(i)}.` : ''}${i.subs?.total != null ? ` It was subscribed ${i.subs.total.toLocaleString('en-IN')} times.` : ''}${i.listingPrice ? ` It listed at ${rs(i.listingPrice)}${gain(i) ? `, ${gain(i)} against the offer price` : ''}.` : ''}`;
    const extra = kind === 'allotment' ? `<p>The result comes from the registrar${i.registrar ? `, ${esc(i.registrar)}` : ''}. Save the PANs of your family once and see who got shares.</p>` : '';
    const others = Object.keys(KINDS).filter((k) => k !== kind && (k === 'ipo' || k === 'more-info' || (i.open && s !== 'Upcoming' && (k === 'subscription' || i.allotted))));
    return { title, about: `${words} ${kind === 'allotment' ? 'Check the allotment by PAN.' : 'See GMP, dates, subscription and allotment.'}`.slice(0, 300), path: `/${kind}/${i.slug}`, crumbs: [[s === 'Upcoming' ? 'Upcoming IPOs' : 'IPO GMP today', s === 'Upcoming' ? '/upcoming' : '/'], [`${i.name} IPO`, `/ipo/${i.slug}`]],
      body: `<section><h2>${esc(i.name)} IPO: ${what}</h2><p>${esc(words)}</p>${extra}<dl>${rows.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}</dl>${i.notes?.length ? `<h3>Worked out by IPO Darpan</h3><ul>${i.notes.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}<p>${others.map((k) => `<a href="/${k}/${esc(i.slug)}">${esc(KINDS[k](i)[0])}</a>`).join(' · ')}</p></section>` };
  }
  const month = new Date(now + 5.5 * 36e5).toLocaleDateString('en-IN', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  if (path === '/upcoming') return { title: `Upcoming IPOs ${month.slice(-4)}: Dates, Price Band and GMP`, about: 'All upcoming mainboard and SME IPOs in India with opening date, price band, lot size, issue size and GMP as soon as they are known.', path, body: list('Upcoming IPOs', by('Upcoming').sort((a, b) => String(a.open || '9').localeCompare(String(b.open || '9')))) };
  if (path === '/allotted-listed') return { title: 'IPO Allotment Status and Listing Price Today', about: 'Check the IPO allotment status by PAN and see at what price each IPO was listed, compared with its offer price and its last GMP.', path, body: list('Allotment is out', by('Allotment out')) + list('Listed IPOs', by('Listed today', 'Listed').sort(late('listing'))) };
  if (path === '/calendar') return { title: `IPO Calendar ${month}: Open, Close, Allotment and Listing Dates`, about: `Which IPO opens, closes, is allotted or lists on which day in ${month}, with the market holidays.`, path, body: `<section><h2>IPO calendar, ${month}</h2><ul>${all.filter((i) => i.open).sort(late('open')).map((i) => `<li><a href="/ipo/${esc(i.slug)}">${esc(i.name)} IPO</a>: ${esc([['opens', i.open], ['closes', i.close], ['allotment', i.allotment], ['listing', i.listing]].filter(([, d]) => d).map(([k, d]) => `${k} ${day(d)}`).join(', '))}</li>`).join('')}</ul></section>` };
  if (PRIVATE.test(path)) return { title: { '/watchlist': 'Watchlist', '/pan': 'My PAN cards', '/notifications': 'Notifications', '/account': 'Account', '/stats': 'Visitors' }[path], about: null, body: '', path, hide: true };
  const near = [...by('Open'), ...by('Allotment due', 'Closed'), ...by('Allotment out'), ...by('Upcoming').filter((i) => i.open)];
  return { title: 'IPO GMP Today, Subscription and Allotment Status', about: `Live IPO GMP today${near.length ? ` for ${near.slice(0, 3).map((i) => i.name).join(', ')} and more` : ''}: subscription, allotment check by PAN and listing price of mainboard and SME IPOs in India.`, path: '/',
    body: `<section><h2>IPO GMP today</h2><p>IPO Darpan shows the grey market premium (GMP), subscription, allotment and listing price of every mainboard and SME IPO in India. Dates, prices and subscription are compared with a second source.</p></section>${list('Open IPOs', by('Open'))}${list('Waiting for the allotment', by('Allotment due', 'Closed'))}${list('Allotment is out', by('Allotment out'))}${list('Opening soon', by('Upcoming').filter((i) => i.open))}${list('Recently listed', by('Listed today', 'Listed').sort(late('listing')).slice(0, 10))}` };
}
/** data: the answer of /api/ipos, or null. Returns { status, html }. */
export function shell(html, path, data, now = Date.now()) {
  const v = view(path, data?.ipos || null, now), put = (from, to) => { if (!from.test(html)) throw new Error(`app.html changed: ${from}`); html = html.replace(from, () => to); };
  const title = `${esc(v.title)} · IPO Darpan`, url = `${SITE}${v.path}`;
  put(/<title>[^<]*<\/title>/, `<title>${title}</title>\n<link rel="canonical" href="${esc(url)}"><meta property="og:url" content="${esc(url)}"><meta name="robots" content="${v.hide ? 'noindex' : 'index,follow,max-image-preview:large'}">${ads.client ? `<meta name="google-adsense-account" content="${esc(ads.client)}">` : ''}${v.crumbs ? `\n<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: v.crumbs.map(([name, p], n) => ({ '@type': 'ListItem', position: n + 1, name, item: SITE + p })) }).replace(/</g, '\\u003c')}</script>` : ''}`);
  put(/<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${esc(v.title)}">`);
  if (v.about) { put(/(<meta name="description" id="about" content=")[^"]*"/, `<meta name="description" id="about" content="${esc(v.about)}"`); put(/<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${esc(v.about)}">`); }
  if (v.body) put(/<!--out-->[\s\S]*?<!--\/out-->/, `<div class="plain">${v.body}</div>`);
  if (data) {
    const some = data.ipos.filter((i) => i.slug && i.open).sort(late('open')).slice(0, 8);
    put(/<!--ipos-->/, `<p class="links ipos">${some.map((i) => `<a href="/ipo/${esc(i.slug)}">${esc(i.name)} IPO</a>`).join('')}</p>`);
    put(/<!--first-->/, `<script type="application/json" id="first">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`); // saves the first visitor the wait
  }
  return { status: v.lost ? 404 : 200, html };
}
