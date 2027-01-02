// About, Contact and Privacy. The marks are explained in guides.mjs.
import { ads } from '../lib/ads.js';

/** The privacy page says what is true: with ad.show it describes the ads, without it there are none. */
export const siteFor = (ad) => ({
  author: 'Bhavya Butani', // the name under the guides; change it here and run npm run pages
  guides: 'Short, plain explanations of how IPOs work in India: applying, allotment, listing, and what the numbers on the way really mean.',
  pages: [
    { slug: 'about', icon: 'chart', icons: ['search', 'person', 'info', 'pen'], title: 'About IPO Darpan', lead: 'A small, free tool that shows IPOs in India and admits what it does not know.', text: `
IPO Darpan began under the name GMP Board, and with an annoyance: three websites, three different figures for the same IPO, and none of them said how sure it was. So this app compares sources before it shows a date, a price or a subscription figure, and writes "Data not available" where they cannot confirm it. How that works is described in [how we check our figures](/guide/how-ipo-darpan-checks-its-figures).
## What you find here
- Open, closed, allotted, listed and upcoming IPOs, mainboard and SME, with dates, price and subscription
- An allotment check for several PANs at once
- A calendar with IPO dates and market holidays, and notifications for your phone
- [Guides](/guide) that we write ourselves
## Who is behind it
IPO Darpan is developed by [Bhavya Butani and Miren Savani](/author) as an independent personal project. It does not belong to a broker, a registrar, an exchange or a company that sells shares, and it is not registered with SEBI. Nobody pays to appear in it.
## What it is not
It is not investment advice, and we recommend no IPO. The grey market premium in particular is an unofficial figure without any guarantee; please read [what GMP is](/guide/what-is-gmp) before you give it any weight.
## Mistakes
They happen. If a figure or an explanation is wrong, [tell us](/contact), best with a link to the right one. How we work is written down in our [editorial policy](/editorial-policy).` },
    { slug: 'author', icon: 'person', icons: ['chart', 'book', 'info', 'mail'], title: 'Bhavya Butani and Miren Savani', lead: 'The two people who develop IPO Darpan.', text: `
**Bhavya Butani** develops and runs IPO Darpan and is responsible for the guides. Every guide carries this name, so that you know who stands behind it and whom to ask.

**Miren Savani** develops IPO Darpan together with Bhavya.
## The project
IPO Darpan shows the dates, the GMP and the allotment of an IPO in one place, and says so when a figure cannot be confirmed. It is developed and paid for privately.
## How the guides are made
- Rules are looked up in texts of SEBI, the exchanges and the tax law, or in reports about them, before they are written down. Each guide shows the day of the last check.
- Drafts and code are written with the help of AI software. The responsibility for what is published stays with a person.
- Figures under "Our own figures" are counted from listings that IPO Darpan has recorded itself.
## What this is not
Not the work of a SEBI-registered adviser or research analyst. You will find no tips to buy or sell here, only explanations. More in the [disclaimer](/disclaimer).
## Questions and mistakes
Please use the [contact page](/contact). A hint with a link to the right source helps most.` },
    { slug: 'editorial-policy', icon: 'book', icons: ['search', 'chart', 'info', 'pen', 'server', 'shield'], title: 'Editorial policy', lead: 'Where our figures come from, how we check them, and what we do when something is wrong.', text: `
IPO Darpan shows facts about IPOs and explains them. We recommend nothing, and nobody can pay to be shown, hidden or described better.
## Where the figures come from
We do not collect these figures at the source ourselves. They come from websites that publish IPO data, and from the stock exchange. We do not list the single websites; what matters for you is how we check them.
- **Lists and dates:** compared with the issue lists of the exchange where the issue is known there
- **GMP:** one website. In our comparison with real listings it was the closest of those we tried.
- **Subscription and details:** compared with the exchange or a second website
- **Listing prices:** the daily file of the exchange or a second website
- **Allotment:** the registrar of the IPO
## How we check
Dates, prices, subscription and listing prices need a second source. If two sources differ, or one is missing, we write "Data not available" instead of choosing the nicer number. The method is described in [how IPO Darpan checks its figures](/guide/how-ipo-darpan-checks-its-figures).
## The GMP is different
The grey market premium is unofficial, and no authority confirms it. We show one figure with its time, call it what it is, and publish [how far it was off](/guide/was-the-gmp-right-december-2026).
## Guides
We write them ourselves, with the help of AI software, and check the rules against sources before publishing. The day of the last check stands on every guide. When rules change, the guide is changed or marked.
## Corrections
Report a mistake on the [contact page](/contact). We check it, correct it, and in the case of an important error say so on the page. Figures in the app update by themselves, usually every minute.
## Independence
IPO Darpan belongs to no broker, registrar or company that sells shares. ${ad.show ? 'Advertising is marked as such and has' : 'If advertising is added one day, it will be recognisable as such and will have'} no influence on figures or texts.` },
    { slug: 'disclaimer', icon: 'info', icons: ['info', 'chart', 'search', 'person', 'server', 'shield'], title: 'Disclaimer', lead: 'What you can expect from IPO Darpan, and what you cannot.', text: `
Please read this page before you use anything from IPO Darpan for a decision about money.
## No investment advice
IPO Darpan is not registered with SEBI as an investment adviser, research analyst or broker. Nothing here is a recommendation to apply for, buy, hold or sell a share. We do not know your situation. Ask a registered adviser if you are unsure.
## The GMP is unofficial
The grey market premium comes from private deals outside the exchanges. It can be wrong, out of date or made up, and it does not guarantee a listing price. SEBI has warned against relying on it. "Est. listing" is only the offer price plus the GMP.
## Figures can be wrong
We compare sources, but we cannot promise that every figure is complete, right and up to date. What counts is the prospectus, the exchange, the registrar and your demat account.
## You can lose money
An IPO can open and stay below its price. Past results, also those in our tables, say nothing certain about the next IPO. Decide for yourself, and only with money you can spare.
## Other websites
We link to pages of registrars, exchanges and news sites. We are not responsible for what they show or do. Names and logos of companies belong to their owners and are only used to say which IPO is meant.
## Tax and law
Explanations about tax and rules are simplified and can be out of date. They do not replace a chartered accountant or a lawyer.` },
    { slug: 'terms', icon: 'pen', icons: ['info', 'person', 'card', 'shield', 'server', 'key', 'pen'], title: 'Terms of use', lead: 'The few rules for using IPO Darpan, in plain language.', text: `
By using IPO Darpan you agree to these terms. If you do not agree, please do not use it. "We" means the person who runs IPO Darpan, named on the [author page](/author).
## What we offer
A free website with information about IPOs in India. You need no account. We may change, interrupt or end it at any time, and we do not promise that it is always available.
## What we ask of you
- Use the allotment check only for your own PAN, or for people who have asked you to do so.
- Do not try to disturb the service or get around its limits.
- Do not send us PANs, passwords or bank details.
## PAN and personal data
What is stored, where, and how you get rid of it is described on the [privacy page](/privacy).
## No advice, no guarantee
All information is provided as it is. It is no investment, tax or legal advice. Please read the [disclaimer](/disclaimer).
## Responsibility
The service is free. As far as the law allows, we are not liable for losses that come from using it, from wrong or late figures, or from an interruption. Liability that the law does not allow to be excluded stays as it is.
## Texts and figures
You may share links and quote short passages with the source. Copying whole guides or tables needs our permission. The rights in figures and names from other sources belong to those sources.
## Changes and law
We may change these terms; the current version is always on this page. The law of India applies. Last changed on 2 January 2027.` },
    { slug: 'contact', icon: 'mail', title: 'Contact', lead: 'A wrong figure, an idea, a question about the app? Write to us.', text: `
Please do not send PANs, passwords, bank details or application numbers. We cannot see or change an allotment: for that, the registrar of the IPO is the right address. It is listed under More Info.
## What helps us
- The name of the IPO and the figure that is wrong
- A link to a page that shows the right one
- For a problem with the app: your phone or browser`,
      extra: `
<form id="f" novalidate><label>Message<textarea id="m" maxlength="3000" required></textarea></label>
<label>Email <small>(only if you want an answer)</small><input id="e" type="email" maxlength="200" autocomplete="email"></label>
<label class="trap" aria-hidden="true">Leave this empty<input id="w" tabindex="-1" autocomplete="off"></label>
<button id="b">Send</button><p id="said" role="status"></p></form>`,
      script: `
<script>
(function () {
  var f = document.getElementById('f'), b = document.getElementById('b'), said = document.getElementById('said'), v = function (i) { return document.getElementById(i).value.trim(); };
  // The answer stands on the page; where notifications are on, it comes as one, too (same rules as tell() in app.html).
  function tell(mark, text) {
    said.textContent = text;
    try {
      var phone = /android|mobile|iphone|ipad|ipod/i.test(navigator.userAgent), app = matchMedia('(display-mode:standalone)').matches || navigator.standalone === true, on = localStorage.getItem('alerts') || localStorage.getItem('push');
      if (on === 'true' && window.Notification && Notification.permission === 'granted' && (!phone || app)) navigator.serviceWorker.ready.then(function (r) { return r.showNotification(mark + ' ' + text, { icon: '/icon-192.png', tag: 'did-contact', renotify: true, data: { url: '/contact', here: true } }); }).catch(function () {});
    } catch (x) { /* the text above is enough */ }
  }
  f.onsubmit = function (e) {
    e.preventDefault(); if (v('m').length < 5) { said.textContent = 'Please write a few words first.'; return; }
    if (/\\b[A-Z]{5}\\d{4}[A-Z]\\b/i.test(v('m'))) { said.textContent = 'There seems to be a PAN in your message. Please take it out.'; return; }
    b.disabled = true; said.textContent = 'Sending…';
    fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: v('m'), email: v('e'), website: v('w') }) })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.error); }); })
      .then(function () { f.reset(); tell('✅', 'Thank you. Your message has arrived.'); }, function (x) { tell('❌', x && x.message && x.message.length < 90 ? x.message : 'That did not work. Please try again.'); })
      .then(function () { b.disabled = false; });
  };
})();
</script>` },
    { slug: 'privacy', icon: 'shield', icons: ['person', 'chart', 'key', 'card', 'bell', ...(ad.show ? ['info'] : []), 'mail', 'server'], facts: [['PAN', 'Stored only on your device'], ['Password', 'We never see it'], ['Advertising', ad.show ? 'Only in the guides' : 'None'], ['Your account', 'Delete it at any time']], title: 'Privacy', lead: 'What is stored, where, and how you get rid of it.', text: `
IPO Darpan shows public information about IPOs in India. It works without an account. ${ad.show ? 'The guides carry advertising from Google; the app itself does not.' : 'It has no advertising, and passes nothing about you to others for advertising.'}
## Your name
- The first time you open the app, you can enter your name and surname, or skip this. A name that you enter is stored on your device and in our database, also without a login. You can change or remove it under Account; removing it there removes it from our database, too.
## Counting visits
- We count how many people use the app. For this, your device gets a random number. With it we store the days of the first and the last visit, how often the app was opened and whether it is installed. We do not store your IP address or what you look at.
## If you log in with Google
- We receive your name, email address and photo from Google. We never see your password.
- We store them with the name you entered and your watchlist, to show the same list on all your devices. We use them for nothing else and pass them to nobody.
- A cookie keeps you logged in on this device. It ends when you log out, or after about 400 days without a visit.
- Account, then Delete account, removes all of this from our database at once.
## PAN
- A PAN that you add is stored only on your device. It is not part of the account and is not in our database.
- Until January 2027 this app was called GMP Board and had another address. If you move your data from there, it goes from one page to the other inside your browser, not through our server. The copy at the old address stays in your browser until you clear the data of that site.
- To check an allotment, or to find the name for a PAN saved without one, the PAN is passed through our server to the registrar of the IPO. Our server does not store or record it.
## Notifications
- If you turn them on, we store the address that your browser gives us for messages, without your name. Turning them off removes it.
- Messages about what you do in the app, such as saving a PAN, are made on your device. They are not sent to us, and they never contain a PAN.
${ad.show ? `## Advertising
- Our guides show advertising from Google. Third party vendors, including Google, use cookies to serve ads based on your earlier visits to this or other websites.
- Google's advertising cookies enable it and its partners to serve ads to you based on your visit to this site and other sites on the internet.
- You can switch off personalised advertising in [Google's ad settings](https://adssettings.google.com/), and that of other vendors at [aboutads.info](https://www.aboutads.info/).
- There is no advertising in the app: not beside your PANs, the allotment, your account or your watchlist. We give advertisers no PAN, no name and no watchlist.
` : ''}## Messages to us
- What you write on the [contact page](/contact), and your email address if you give one, is stored so that we can read and answer it. It is deleted after a year.
## Where it is stored
The app runs on Vercel and its database at Neon. Vercel keeps technical records of visits, such as the IP address, for a short time.` },
  ],
});
export const site = siteFor(ads);
