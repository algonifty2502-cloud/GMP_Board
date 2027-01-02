// What we work out ourselves for one IPO, in plain sentences: what the smallest application costs, how the demand compares, how far the GMP
// was off lately. Only arithmetic with figures that have passed the checks; no opinion and no recommendation.
const inr = (n) => `₹${Math.round(Math.abs(n)).toLocaleString('en-IN')}`, pct = (p) => `${p > 0 ? '+' : p < 0 ? '−' : ''}${Math.abs(p).toFixed(1)}%`, times = (n) => n.toLocaleString('en-IN', { maximumFractionDigits: 2 });
const gain = (r) => (r.listingPrice && r.price ? (r.listingPrice / r.price - 1) * 100 : null), said = (r) => (r.gmp != null && r.price ? r.gmp / r.price * 100 : null);
const up = (g) => g > .5, down = (g) => g < -.5; // within half a percent an opening counts as unchanged, as in our guides

export function insights(row, all) {
  const out = [], others = all.filter((r) => r !== row && r.key !== row.key), listed = others.filter((r) => gain(r) != null), mine = gain(row);
  const shares = row.lot ? row.lot * (row.sme ? 2 : 1) : null, cost = shares && row.price ? shares * row.price : null;
  if (cost) {
    const most = row.sme ? 0 : Math.floor(200_000 / (row.lot * row.price));
    if (mine == null) out.push(`The smallest application is ${row.sme ? 'two lots' : 'one lot'} of together ${shares.toLocaleString('en-IN')} shares for ${inr(cost)}.`.replace('one lot of together', 'one lot of') + (most > 1 ? ` Up to ${most} lots count as a retail application.` : '') + ` An opening 20% below the price would cost ${inr(cost * .2)}.`);
    else out.push(Math.abs(mine) <= .5 ? `The smallest application of ${inr(cost)} was worth about the same at the opening.` : `The smallest application of ${inr(cost)} ${mine > 0 ? 'gained' : 'lost'} ${inr(shares * (row.listingPrice - row.price))} at the opening, before charges and tax.`);
  }
  const total = row.subs?.total, rivals = others.filter((r) => r.subs?.total != null && r.close && row.close && r.close <= row.close);
  if (total != null && rivals.length >= 8) { const less = rivals.filter((r) => r.subs.total < total).length; const part = (n) => (n === rivals.length ? `all ${n}` : `${n} of the ${rivals.length}`); out.push(`It was subscribed ${times(total)} times, ${less * 2 >= rivals.length ? `more than ${part(less)}` : `less than ${part(rivals.length - less)}`} other IPOs on our list that had closed by then.`); }
  if (mine != null) {
    if (said(row) != null) out.push(`The last GMP pointed to ${pct(said(row))} and it opened at ${pct(mine)}: ${(Math.abs(Math.round(mine * 10) - Math.round(said(row) * 10)) / 10).toFixed(1)} percentage points apart.`);
    if (listed.length >= 8) { const better = listed.filter((r) => gain(r) > mine).length; out.push(`Of the ${listed.length + 1} listed IPOs on our list, ${better} opened with a better result.`); }
  } else {
    const known = listed.filter((r) => said(r) != null), plus = known.filter((r) => said(r) > 0);
    if (row.gmp != null && known.length >= 8) out.push(`For the last ${known.length} listed IPOs on our list, the last GMP was ${(known.reduce((s, r) => s + Math.abs(gain(r) - said(r)), 0) / known.length).toFixed(1)} percentage points away from the real opening on average.${plus.length >= 5 ? ` Of the ${plus.length} with a positive GMP, ${plus.filter((r) => up(gain(r))).length} opened higher.` : ''}`);
    const same = listed.filter((r) => !!r.sme === !!row.sme);
    if (row.open && same.length >= 5) out.push(`Of the last ${same.length} ${row.sme ? 'SME' : 'mainboard'} IPOs, ${same.filter((r) => up(gain(r))).length} opened higher and ${same.filter((r) => down(gain(r))).length} lower.`);
  }
  return out;
}
