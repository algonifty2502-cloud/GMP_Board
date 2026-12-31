// About, Contact and Privacy. The marks are explained in guides.mjs.
export const site = {
  guides: 'Short, plain explanations of how IPOs work in India: applying, allotment, listing, and what the numbers on the way really mean.',
  pages: [
    { slug: 'about', icon: 'chart', icons: ['search', 'person', 'info', 'pen'], title: 'About GMP Board', lead: 'A small, free tool that shows IPOs in India and admits what it does not know.', text: `
GMP Board began with an annoyance: three websites, three different figures for the same IPO, and none of them said how sure it was. So this app compares sources before it shows a date, a price or a subscription figure, and writes "Data not available" where they cannot confirm it. How that works is described in [how we check our figures](/guide/how-gmp-board-checks-its-figures).
## What you find here
- Open, closed, allotted, listed and upcoming IPOs, mainboard and SME, with dates, price and subscription
- An allotment check for several PANs at once
- A calendar with IPO dates and market holidays, and notifications for your phone
- [Guides](/guide) that we write ourselves
## Who is behind it
GMP Board is an independent personal project. It does not belong to a broker, a registrar, an exchange or a company that sells shares, and it is not registered with SEBI. Nobody pays to appear in it.
## What it is not
It is not investment advice, and we recommend no IPO. The grey market premium in particular is an unofficial figure without any guarantee; please read [what GMP is](/guide/what-is-gmp) before you give it any weight.
## Mistakes
They happen. If a figure or an explanation is wrong, [tell us](/contact), best with a link to the right one.` },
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
  // The answer stands on the page; where notifications are on, it comes as one, too (same rules as tell() in index.html).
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
    { slug: 'privacy', icon: 'shield', icons: ['person', 'chart', 'key', 'card', 'bell', 'mail', 'server'], facts: [['PAN', 'Stored only on your device'], ['Password', 'We never see it'], ['Advertising', 'None in the app'], ['Your account', 'Delete it at any time']], title: 'Privacy', lead: 'What is stored, where, and how you get rid of it.', text: `
GMP Board shows public information about IPOs in India. It works without an account, has no advertising, and passes nothing about you to others for advertising.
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
- To check an allotment, or to find the name for a PAN saved without one, the PAN is passed through our server to the registrar of the IPO. Our server does not store or record it.
## Notifications
- If you turn them on, we store the address that your browser gives us for messages, without your name. Turning them off removes it.
- Messages about what you do in the app, such as saving a PAN, are made on your device. They are not sent to us, and they never contain a PAN.
## Messages to us
- What you write on the [contact page](/contact), and your email address if you give one, is stored so that we can read and answer it. It is deleted after a year.
## Where it is stored
The app runs on Vercel and its database at Neon. Vercel keeps technical records of visits, such as the IP address, for a short time.` },
  ],
};
