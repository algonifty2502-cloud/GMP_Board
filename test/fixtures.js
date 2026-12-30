// Rows copied from what the live pages showed on 30 Dec 2026, about 2:30 pm IST. Markup is a reconstruction.
const R = [
  ['Conceptia Technologies', 'NSE SME', '+₹47 (+58.02%)', '2026-12-28', '2026-12-30', 81, 1600, 'Open'],
  ['Transline Technologies', 'NSE &amp; BSE', '+₹5 (+1.89%)', '2026-12-28', '2026-12-30', 265, 56, 'Open'],
  ['Shriram Food Industry', 'NSE &amp; BSE', '₹0', '2026-12-28', '2026-12-30', 57, 260, 'Open'],
  ['Oswal Cables', 'NSE &amp; BSE', '+₹4 (+3.77%)', '2026-12-28', '2026-12-30', 106, 141, 'Open'],
  ['Maharaja Polyfab', 'BSE SME', '₹0', '2026-12-22', '2026-12-24', 84, 1600, 'Closed'],
  ['Supreet Chemicals', 'NSE &amp; BSE', '+₹11 (+7.75%)', '2026-12-22', '2026-12-24', 142, 105, 'Closed'],
  ['Anjali Labtech', 'NSE &amp; BSE', '+₹270 (+50.09%)', '2026-12-18', '2026-12-22', 539, 27, 'Closed'],
  ['Carlsberg India', 'NSE &amp; BSE', '+₹90 (+21.18%)', '2026-12-17', '2026-12-21', 425, 35, 'Closed'],
];
const slug = (n) => n.toLowerCase().replace(/ /g, '-') + '-ipo';
const makeList = (R) => `<nav>x</nav><table><thead><tr><th></th><th><i>\uf19c</i>Company</th><th><i>\uf06d</i>GMP ↕</th><th>Open</th><th>Close</th><th>Price</th><th>Lot</th><th>Subs / Info</th><th>Status</th><th></th></tr></thead><tbody>${R.map((r) => `<tr><td><img src="/logos/none.png"></td><td><a href="/${slug(r[0])}">${r[0]}</a><div><i>\uf19c</i>${r[1]}</div></td><td><span><i>\uf201</i>${r[2].replace(' (', '<small>(')}</small></span></td><td>${r[3]}</td><td>${r[4]}</td><td>₹${r[5]}</td><td>${r[6]}</td><td>LIVE</td><td>${r[7]}</td><td></td></tr>`).join('')}</tbody></table>`;
export const listHtml = makeList(R);
export const detailHtml = (s, d) => `<body><div><span>Allotment</span></div><div>Close Date</div><div>30 Dec 2026</div><div>Allotment</div><div>${d[0]}</div><div>Upcoming</div><div>Listing Date</div><div>${d[1]}</div><div>QIB Portion</div><div>492800.00</div><div>Retail</div><div>867200.00</div><h3>Subscription</h3><p><span>Overall</span><span>${s[0]}×</span></p><p><span>QIB</span><span>${s[1]}×</span></p><p><span>NII</span><span>${s[2]}×</span></p><p><span>Retail</span><span>${s[3]}×</span></p></body>`;
// Day-wise tables as on ipoview.in on 30 Dec 2026 (classes and labels from the live Transline page; amounts column shortened).
const subRows = (rows) => rows.map(([k, v, offered = '—', bid = '—']) => `<tr><td>${k}</td><td>${v}</td><td>${offered}</td><td>${bid}</td></tr>`).join('');
const subTable = (rows) => `<div class="sub-tbl-wrap"><table class="sub-tbl"><thead><tr><th>Category</th><th>Sub (×)</th><th>Offered</th><th>Bid For</th></tr></thead><tbody>${subRows(rows)}</tbody></table></div>`;
const dayCard = ([n, date, rows]) => `<div class="dw-day"><div class="dw-hd"><span class="dw-badge">Day ${n}</span><span class="dw-date">${date}</span><span class="dw-fin">Day close</span></div>${subTable(rows)}</div>`;
export const dayRows = (qib, nii, retail, total) => [...(qib ? [['QIB', qib, '32,38,300', '31,50,112']] : []), ['NII / HNI (Total)', nii, '24,28,725', '5,42,21,776'], ['Retail Investors', retail, '56,67,025', '2,91,54,216'], ['Market Maker *', '1×'], ['Total **', total, '1,13,34,050', '8,65,26,104']];
export const dayWiseHtml = (days) => `<body><div>Allotment</div><div>TBA</div><div>Listing Date</div><div>TBA</div><div class="card"><div>Category-wise Subscription</div>${subTable(dayRows('—', '—', '—', '—'))}</div><div class="card"><div>Day-wise Subscription</div><div class="card-body">${days.map(dayCard).join('')}</div></div></body>`;
export const fallbackHtml = `<table><tr><th>Company</th><th>Type</th><th>Status</th><th>Issue Price</th><th>GMP</th><th>Est. Listing</th><th>Gain %</th><th>Close</th></tr><tr><td><a href="/ipo-details/oswal-cables">Oswal Cables</a></td><td>Mainboard</td><td>Open</td><td>₹106</td><td>₹+4</td><td>₹110</td><td>+3.8%</td><td>30 Dec 2026</td></tr><tr><td><a href="/x">Down Co</a></td><td>SME</td><td>Open</td><td>₹50</td><td>₹-3</td><td>₹47</td><td>-6%</td><td>30 Dec 2026</td></tr></table>`;
// ipoji.com cards, cut down from the live /ipo page of 30 Dec 2026. "Example Soon" is made up.
const card = (slug, name, open, close, badges, stats) => `<article class="card ipo-card" data-agent-href="/ipo/${slug}"><header><div class="ipo-card-logo"><img src="${slug.startsWith('supreet') ? 'https://media.example.test/s.png' : 'data:,x'}"></div><h3 class="ipo-card-name">${name}</h3><div class="ipo-card-date"><time datetime="${open}">x</time> – <time datetime="${close}">x</time></div><div class="ipo-card-badges-row">${badges.map((b) => `<span> ${b} </span>`).join('')}</div></header>${Object.entries(stats).map(([k, v]) => `<div class="ipo-card-body-stat"> <span class="ipo-card-secondary-label">${k}</span> <span class="ipo-card-body-value"> ${v} </span> </div>`).join('')}</article>`;
export const cardsHtml = `<body>${[
  card('conceptia-technologies-ipo', 'Conceptia Technologies IPO', '2026-12-28', '2026-12-30', ['NSE SME', 'Live'], { 'Offer Price': '₹77-81', 'Lot Size': '1600', Subscription: '818.41x' }),
  card('ndr-invit-trust-invit', 'NDR InvIT Trust InvIT Details', '2026-12-18', '2026-12-22', ['Mainboard', 'Allotment Out'], { 'Offer Price': '₹144-145' }),
  card('utazzo-services-ipo', 'Utazzo Services', '2050-01-01', '2050-01-01', ['BSE SME', 'Postponed'], { 'Offer Price': '₹63' }),
  card('sk-finance-ipo', 'SK Finance', '2050-01-01', '2050-01-01', ['BSE, NSE'], { 'Offer Price': '₹N/A' }),
  card('example-soon-ipo', 'Example Soon IPO', '2026-12-24', '2026-12-29', ['Mainboard', 'Allotment Out'], { 'Offer Price': '₹90-95', 'Lot Size': '150', Subscription: '3.5x' }),
  card('supreet-chemicals-ipo', 'Supreet Chemicals IPO', '2026-12-22', '2026-12-24', ['Mainboard'], { 'Listing Date': 'Dec 30, 2026', 'List Price': '153.0(NSE)', 'Offer Price': '₹134-142', Subscription: '45.24x' }),
  card('maharaja-polyfab-ipo', 'Maharaja Polyfab IPO', '2026-12-22', '2026-12-24', ['BSE SME'], { 'Listing Date': 'Dec 30, 2026', 'List Price': 'N/A', 'Offer Price': '₹84', Subscription: '1.42x' }),
].join('')}</body>`;
export const ipojiDetail = (allot, list, registrar, price) => `<body><ul><li class="step"><p>${allot}</p><p>Allotment Date</p><p>Completed</p></li></ul><p>Allotment Date</p><p>${allot}</p><div><p>Listing Date</p><p>${list}</p></div><dl>${price ? `<div><dt>List price</dt><dd>${price}</dd></div>` : ''}<div><dt>Registrar</dt> <dd>${registrar}</dd></div></dl></body>`;
// Figures from the live Supreet Chemicals page of 30 Dec 2026 (sub-rows such as FIIs shortened to one).
const table = (rows) => `<table>${rows.map((r, i) => `<tr>${r.map((c) => (i ? `<td> ${c} </td>` : `<th>${c}</th>`)).join('')}</tr>`).join('')}</table>`;
export const subscriptionHtml = `<body>${table([['Category', 'Offer', 'Applied', 'Times'], ['QIBs', '5633805', '163460850', '29.01'], ['NIIs', '4225352', '530669055', '125.59'], ['BNIIs (&gt;10L)', '2816902', '422260230', '149.9'], ['SNIIs (&lt;10L)', '1408450', '108408825', '76.97'], ['Retail', '9859154', '197866095', '20.07'], ['Total', '19718311', '891996000', '45.24'], ['Total Applications 17,66,887 approx.']])}${table([['Category', 'Reserve', 'Applied', 'Times'], ['BNIIs (&gt;10L)', '1,916', '58,472', '30.52'], ['Retail', '93,897', '16,36,820', '17.43'], ['Total Applications 17,66,887 approx.']])}${table([['Category', 'Offered', 'Demand', 'Times'], ['QIBs', '80', '2321.14', '29.01'], ['FIIs', '-', '711.42', '-'], ['NIIs', '60', '7535.5', '125.59'], ['BNIIs (&gt;10L)', '40', '5996.1', '149.9'], ['SNIIs (&lt;10L)', '20', '1539.41', '76.97'], ['Retail', '140', '2809.7', '20.07'], ['TOTAL', '280', '12666.34', '45.24']])}${table([['Category', 'Times (by applications)'], ['Retail', '17.43x']])}</body>`;
// Cut down from Chittorgarh's Supreet (main board) and Meta Tech Ventures (SME) pages, 30 Dec 2026.
export const boaMain = '<table><tr><th>Category</th><th colspan="3">QIB</th><th colspan="3">NII</th><th>Retail</th><th>Total</th></tr><tr><td>Ex. Anchor</td><td>Anchor Investor</td><td>Total QIB</td><td>Above ₹10L</td><td>Below ₹10L</td><td>Total NII</td></tr><tr><td>No. of applications</td><td>72</td><td>13</td><td>85</td><td>58,230</td><td>70,368</td><td>1,28,598</td><td>15,69,618</td><td>16,98,301</td></tr><tr><td>No. of allottees</td><td>72</td><td>13</td><td>85</td><td>1,916</td><td>958</td><td>2,874</td><td>93,896</td><td>96,855</td></tr></table>';
export const boaSme = '<table><tr><th>Details</th><th>NII</th><th>Retail</th><th>Total</th></tr><tr><td>No. of applications</td><td>9,910</td><td>21,991</td><td>31,901</td></tr><tr><td>No. of allottees</td><td>188</td><td>342</td><td>530</td></tr></table>';
// Structure of the live Oswal Cables pages of 30 Dec 2026 on ipoji.com and chittorgarh.com, with shortened, reworded text.
const box = (tag, title, body) => `<div class="premium-card"><div class="card-header"><${tag}>${title}</${tag}></div><div class="card-body">${body}</div></div>`;
export const infoHtml = `<main><p id="aboutCompany">Makes cables.<br><br>Based in Jaipur.</p>
<dl class="detail-list"><div><dt>Face value</dt><dd>₹5 Per Equity Share</dd></div><div><dt>Listing date</dt><dd>4 Jan 2027</dd></div><div><dt>Lead manager</dt><dd><span>Pantomath Capital</span><button class="lm-toggle-btn">Read more</button></dd></div></dl>
<div><h3 id="market-lot-size">Market Lot Size</h3><table><tr><th>Application</th><th>Lots</th></tr><tr><td>Retail (min)</td><td>1</td></tr></table></div>
<section><h2 id="ipo-financials-heading">Oswal Cables Financials</h2><div><table><tr><th></th><th>31-Mar-26</th></tr><tr><td>Revenue</td><td>626.47</td></tr></table></div></section>
<div><h4 id="val-earnings-title">Earnings</h4><dl><div><dt>EPS Pre IPO</dt><dd>₹1.53/-</dd></div><div><dt>EPS Post IPO</dt><dd>₹4.07/-</dd></div></dl></div>
<div><h4 id="val-returns-title">Returns</h4><dl><div><dt>ROE</dt><dd>21.05%</dd></div><div><dt>ROCE</dt><dd>N/A</dd></div></dl></div>
<div class="rounded-3"><div><span></span><span>Pre-Issue Holding</span></div><span>93%</span></div>
${box('h3', 'Oswal Cables Promoter(s)', '<p>Two promoters.</p>')}
${box('h2', 'Oswal Cables IPO Issue Objectives', '<dl><div><dt>•</dt><dd>New project - ₹178.74 Cr</dd></div><div><dt>•</dt><dd>General Corporate Purposes</dd></div><div><dt>•</dt><dd></dd></div></dl>')}
<div id="ipo-peers-comparison"><table><tr><th></th><th>P/E Ratio</th><th>Revenue(in Cr.)</th></tr><tr><td>Dynamic Cables</td><td>19.3</td><td>N/A</td></tr></table></div>
<div class="strength-item">Range: many products.</div><div class="weakness-item">Few customers.</div>
<div id="documents"><a href="https://example.test/RHP.pdf"><h4>RHP</h4></a><a href="javascript:alert(1)"><h4>DRHP</h4></a></div>
${box('h3', 'Contact Details', '<p><strong>Oswal Cables IPO</strong></p><p>0141 236 9420</p><p><a href="mailto:a@example.test">a@example.test</a></p><p><a href="https://example.test/">https://example.test/</a></p><p>G-8, Janpath, Jaipur, 302019</p>')}
<div id="faqs"><div class="acc-item"><button class="acc-btn"><span>What is it?</span></button><div class="acc-body"><p>An IPO.</p></div></div></div></main>`;
export const extraHtml = `<ol><li><a href="#">IPO Opens</a><time><span>28</span><span>Dec 2026</span></time></li><li><a href="#">Refunds</a><time>Fri, 1 Jan 2027</time></li><li><a href="#">Shares Credited</a><time>Fri, 1 Jan 2027</time></li></ol>
<table><tr><th>Period Ended</th><th>30 Sep 2026</th></tr><tr><td>Total Borrowing</td><td>314.13</td></tr><tr><td>Amount in ₹ Crore</td></tr></table>
<table><tr><th>KPI</th><th>Sep 30, 2026</th></tr><tr><td>ROE</td><td>24.33%</td></tr></table>
<table><tr><th>Category</th><th>Pre IPO</th><th>Post IPO</th></tr><tr><td>Promoter and Promoter Group</td><td>93%</td><td>75.04%</td></tr></table>`;
/* ---------- the sources used for checking; figures as on 30 Dec 2026 ---------- */
const nsePast = [
  { company: 'Supreet Chemicals Limited', symbol: 'SUPREET', ipoStartDate: '22-DEC-2026', ipoEndDate: '24-DEC-2026', issuePrice: '   142', priceRange: 'Rs.134 to Rs.142', listingDate: '30-DEC-2026' },
  { company: 'Anjali Labtech Limited', symbol: 'ANJALILAB', ipoStartDate: '18-DEC-2026', ipoEndDate: '22-DEC-2026', issuePrice: '539', priceRange: 'Rs.512 to Rs.539', listingDate: '28-DEC-2026' },
  { company: 'Carlsberg India Limited', symbol: 'CARLINDIA', ipoStartDate: '17-DEC-2026', ipoEndDate: '21-DEC-2026', issuePrice: '425', priceRange: 'Rs.404 to Rs.425', listingDate: '24-DEC-2026' },
];
const nseCurrent = [{ companyName: 'Conceptia Technologies Limited', symbol: 'CONCEPTIA', issueStartDate: '28-Dec-2026', issueEndDate: '30-Dec-2026', issuePrice: 'Rs.77 to Rs.81' }];
export const nseBids = { dataList: [{ category: 'Qualified Institutional Buyers(QIBs)', noOfSharesBid: '163460850' }, { category: 'Non Institutional Investors', noOfSharesBid: '530669055' }, { category: 'Individuals(Other than RIIs)', noOfSharesBid: '99' }, { category: 'Retail Individual Investors(RIIs)', noOfSharesBid: '197866935' }] };
const priceFile = (symbol, open) => ['SYMBOL, SERIES, DATE1, PREV_CLOSE, OPEN_PRICE', `${symbol}, EQ, x, 1, ${open}`, ...Array.from({ length: 120 }, (_, i) => `X${i}, EQ, x, 1, 5`)].join('\n');
export const quotesHtml = (rows, time = '2:20 PM') => `<body><p>Updated 30 December 2026, ${time} IST</p><table><tr><th>IPO</th><th>GMP</th><th>Issue price</th></tr>${rows.map(([n, g, p]) => `<tr><td><a>${n}</a> <span>Ongoing</span></td><td>${g}</td><td>₹${p}</td></tr>`).join('')}</table></body>`;
export const listedHtml = '<table><tr><th>Company</th><th>List Date</th><th>Issue Price</th><th>List Price</th></tr><tr><td>Supreet Chemicals</td><td>30 Dec 2026</td><td>₹142</td><td>₹153</td></tr></table>';
function checkSource(url, ok, { nseDown, quotes, listed }) {
  if (url.startsWith('https://www.nseindia.com') || url.startsWith('https://nsearchives')) {
    if (nseDown) return new Response('', { status: 403 });
    if (url.endsWith('ipo-current-issue')) return ok(JSON.stringify(nseCurrent));
    if (url.endsWith('public-past-issues')) return ok(JSON.stringify(nsePast));
    if (url.endsWith('symbol=SUPREET')) return ok(JSON.stringify(nseBids));
    if (url.includes('24122026')) return ok(priceFile('CARLINDIA', '509.00'));
    if (url.includes('28122026')) return ok(priceFile('ANJALILAB', '807.40'));
    return new Response('', { status: 404 });
  }
  if (url.startsWith('https://www.ipowiz.in')) {
    if (quotes === null) return new Response('', { status: 500 });
    if (url.endsWith('/supreet-chemicals-ipo')) return ok('<p>Last GMP <b>₹10.5</b> (7.4%)</p>');
    if (url.endsWith('/anjali-labtech-ipo')) return ok('<p>Last GMP <b>₹0</b> (0.0%)</p>');
    return url.endsWith('live-ipo-gmp') ? ok(quotesHtml(quotes || [['Conceptia Technologies', '₹45 +55.6%', 81], ['Transline Technologies', '₹60', 265], ['Shriram Food Industry', '₹0', 57]])) : new Response('', { status: 404 });
  }
  if (url.startsWith('https://ipowatch.in')) return listed === null ? new Response('', { status: 500 }) : ok(listed || listedHtml);
  if (url.startsWith('https://www.ipoplatform.com')) return new Response('', { status: 404 });
  return null;
}
export function mockFetch({ primaryDown = false, allDown = false, ipojiDown = false, dropped = [], page2 = false, emptyDetail = false, nseDown = false, quotes, listed, table } = {}) {
  const calls = [];
  const f = async (url) => {
    calls.push(String(url));
    const ok = (t) => new Response(t, { status: 200 });
    if (allDown) return new Response('', { status: 503 });
    const check = checkSource(String(url), ok, { nseDown, quotes, listed }); if (check) return check;
    if (url.startsWith('https://www.chittorgarh.com')) {
      if (url.endsWith('/ipo/supreet-chemicals-ipo/2598/')) return ok(extraHtml);
      if (url.includes('/ipo_subscription/supreet-chemicals-ipo/2598/')) return ok(boaMain);
      return url.includes('/ipo_dashboard.asp') ? ok('<a href="/ipo/supreet-chemicals-ipo/2598/">x</a>') : new Response('', { status: 500 });
    }
    if (url.startsWith('https://www.ipoji.com')) {
      if (ipojiDown) return new Response('', { status: 500 });
      if (url === 'https://www.ipoji.com/ipo') return ok(cardsHtml);
      if (url === 'https://www.ipoji.com/ipo-subscription/supreet-chemicals-ipo') return ok(table || subscriptionHtml);
      if (url === 'https://www.ipoji.com/ipo/upcoming-ipo') return ok(card('sk-finance-ipo', 'SK Finance', '2050-01-01', '2050-01-01', ['BSE, NSE'], { 'Offer Price': '₹N/A', 'Issue Size': '₹2200 Crores Approx' }));
      // Same dates and price as Anjali Labtech in the GMP list, under another name.
      if (url === 'https://www.ipoji.com/ipo/listed-ipo') return ok(card('other-name-ipo', 'Other Name', '2026-12-18', '2026-12-22', ['Mainboard', 'Listed'], { 'Offer Price': '₹512-539' }));
      if (url.endsWith('/other-name-ipo')) return ok(ipojiDetail('Dec 23, 2026', 'Dec 28, 2026', 'MUFG Intime India Pvt.Ltd.', '807.4(NSE)'));
      if (url.endsWith('/conceptia-technologies-ipo')) return ok(ipojiDetail('Dec 31, 2026', 'Jan 4, 2027', 'Integrated Registry Management Services Pvt.Ltd.'));
      if (url.endsWith('/supreet-chemicals-ipo')) return ok(ipojiDetail('Dec 28, 2026', 'Dec 30, 2026', 'MUFG Intime India Pvt.Ltd.', '153.0(NSE)'));
      if (url.endsWith('/carlsberg-india-ipo')) return ok(ipojiDetail('Dec 22, 2026', 'Dec 24, 2026', 'MUFG Intime India Pvt.Ltd.', '509.0(NSE)'));
      return new Response('', { status: 404 });
    }
    if (url === 'https://ipoview.in/') return primaryDown ? new Response('', { status: 403 }) : ok(makeList(R.filter((r) => !dropped.includes(r[0]))));
    if (url === 'https://ipoview.in/?page=2') return page2 ? ok(listHtml) : new Response('', { status: 404 });
    if (url.startsWith('https://mainboardgmp.com')) return ok(fallbackHtml);
    if (url.includes('supreet')) return ok(emptyDetail ? '<body>no table</body>' : dayWiseHtml([[3, '24 Dec 2026', dayRows('29.01×', '125.59×', '20.07×', '45.24×')]]));
    // Only Conceptia's four subscription figures were read from the real page.
    if (url.includes('conceptia')) return ok(detailHtml(['705.81', '93.91', '1321.72', '787.62'], ['31 Dec 2026', '04 Jan 2027']));
    return ok('<body>no figures</body>');
  };
  return { f, calls };
}
