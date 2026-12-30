import * as cheerio from 'cheerio';

const MONTHS = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
export const clean = (s) => (s || '').replace(/[\uE000-\uF8FF]/g, ' ').replace(/\s+/g, ' ').trim();

/** Visible text with a space between nodes, so "GMP" + "₹5" never fuse together. */
export function spacedText($, el) {
  const out = [];
  const walk = (n) => {
    if (n.type === 'text') out.push(n.data);
    else if (n.children && !['script', 'style', 'noscript'].includes(n.name)) n.children.forEach(walk);
  };
  $(el).toArray().forEach(walk);
  return clean(out.join(' '));
}

/** First number in a string. No digits means "not quoted" (null), never 0. */
export function num(s) {
  const m = clean(s).replace(/,/g, '').match(/\d+(?:\.\d+)?/);
  return m ? Number(m[0]) : null;
}

/** "+₹47 (+58%)" → 47, "₹-5" → -5, "—" → null */
export function gmpValue(s) {
  const head = clean(s).split('(')[0].replace(/,/g, '');
  const m = head.match(/\d+(?:\.\d+)?/);
  if (!m) return null;
  return /[-−–]/.test(head.slice(0, m.index)) ? -Number(m[0]) : Number(m[0]);
}

export function isoDate(s) {
  const t = clean(s);
  if (/^\d{4}-\d{2}-\d{2}$/.test(t)) return t;
  const us = t.match(/^([A-Za-z]{3})[a-z]*\s+(\d{1,2}),\s*(\d{4})$/); // "Dec 30, 2026"
  const m = us ? [t, us[2], us[1], us[3]] : t.match(/(\d{1,2})\s+([A-Za-z]{3})[a-z]*\s+(\d{4})/);
  const mo = m && MONTHS[m[2].toLowerCase()];
  return mo ? `${m[3]}-${String(mo).padStart(2, '0')}-${m[1].padStart(2, '0')}` : null;
}

export const keyOf = (name) =>
  clean(name).toLowerCase().replace(/\b(ipo|limited|ltd)\b/g, '').replace(/[^a-z0-9]/g, '');

/** Reads every table that has Company + GMP columns, matching columns by header, not position. */
export function parseList(html, baseUrl) {
  const $ = cheerio.load(html);
  const rows = [];
  $('table').each((_, table) => {
    const heads = $(table).find('tr').first().find('th,td').toArray()
      .map((h) => spacedText($, h).toLowerCase().replace(/[^a-z% ]/g, '').trim());
    const col = (...names) => heads.findIndex((h) => names.includes(h));
    const c = {
      name: col('company', 'ipo', 'ipo name'), gmp: col('gmp'), open: col('open'), close: col('close'),
      price: col('price', 'issue price'), lot: col('lot'), type: col('type'),
    };
    if (c.name < 0 || c.gmp < 0) return;
    $(table).find('tr').slice(1).each((__, tr) => {
      const td = $(tr).find('td').toArray();
      if (td.length < heads.length) return;
      const cell = (i) => (i < 0 ? '' : spacedText($, td[i]));
      const link = $(td[c.name]).find('a[href]').first();
      const name = clean(link.length ? spacedText($, link) : cell(c.name));
      if (!name) return;
      const abs = (u) => { try { const x = new URL(u, baseUrl); return /^https?:$/.test(x.protocol) ? x.href : null; } catch { return null; } };
      const exchange = clean(cell(c.name).replace(name, ''));
      rows.push({
        key: keyOf(name), name,
        exchange: exchange || null,
        sme: exchange ? /sme|emerge/i.test(exchange) : /sme/i.test(cell(c.type)),
        gmp: gmpValue(cell(c.gmp)),
        price: num(cell(c.price)), lot: num(cell(c.lot)),
        open: isoDate(cell(c.open)), close: isoDate(cell(c.close)),
        logo: abs($(tr).find('img').first().attr('src') || 'x:'),
        url: abs(link.attr('href') || 'x:'),
      });
    });
  });
  return [...new Map(rows.map((r) => [r.key, r])).values()];
}
