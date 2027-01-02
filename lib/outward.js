// What leaves the server. The app shows figures and says whether they were confirmed; it does not name the single websites behind them
// (decision of the owner, 2 January 2027). Nothing untrue is put in their place: no text may claim that the figures are our own.
import crypto from 'node:crypto';

export const NAMES = /ipo\s?ji\b|ipoji|ipo\s?view|ipowiz|ipo\s?watch|ipo\s?platform|chittorgarh|mainboardgmp|investorgain/i;
const plain = (t) => String(t).replace(/\bNSE\b/g, 'the exchange'), tail = (u) => /([a-z0-9-]+-ipo)$/.exec(u || '')?.[1] || null;
/** Our own address for a logo. The short mark at its end changes when the picture does, so that it can be kept for long. */
const logo = (r) => (r.logo && r.slug ? `/logo/${r.slug}?v=${crypto.createHash('sha1').update(r.logo).digest('hex').slice(0, 6)}` : null);

export function outward(data) {
  return { asOf: data.asOf, listingsOk: data.listingsOk, errors: data.errors.length, ipos: data.ipos.map(({ url, listingCheckedBy, symbol, ...r }) => ({ ...r, logo: logo(r), alt: tail(url) !== r.slug ? tail(url) : null, why: Object.fromEntries(Object.entries(r.why || {}).map(([k, v]) => [k, plain(v)])) })) };
}
export const outwardEvents = (data) => ({ ...data, ipos: data.ipos.map((r) => ({ ...r, logo: logo(r) })) });
export const outwardSubs = ({ checkedBy, ...d }) => ({ ...d, checked: !!checkedBy, why: d.why ? plain(d.why) : d.why });
/** Questions and papers that only lead to another website are left out. */
export function outwardInfo(d) {
  const fine = (x) => !NAMES.test(JSON.stringify(x)); if (!d.faqs) return d;
  return { ...d, about: d.about.filter(fine), objects: d.objects.filter(fine), strengths: d.strengths.filter(fine), risks: d.risks.filter(fine), anchor: d.anchor.filter(fine), faqs: d.faqs.filter(fine), docs: d.docs.filter(fine) };
}
