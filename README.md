# IPO Darpan

Personal IPO tracker with GMP, subscription and dates. Installable web app (PWA) with a small Vercel backend.

## Deploy (Vercel only)
1. In Vercel: Add New → Project → import this GitHub repository. Framework preset: Other. No build command.
2. Under Environment Variables add `DATABASE_URL` with the connection string of the Neon database, then deploy. The table is made by itself on the first start.
3. Open the URL in Chrome on your phone → ⋮ → Add to Home screen → Install.

`public/` is served as it is and each file in `api/` becomes a function (Mumbai region, up to 60 s). No other server is needed; `server.js` is only for a local run.

Local run: copy `.env.example` to `.env`, fill in `DATABASE_URL`, then `npm install && npm start` and open http://localhost:3000. Tests: `npm test`.

## Data
Everything updates by itself; nothing is entered by hand. A figure is shown only after a check. Otherwise the app writes "Data not available" and the reason.

| Figure | Read from | Shown when |
| --- | --- | --- |
| Dates, offer price | ipoview.in, ipoji.com | NSE's issue list agrees; NSE's dates win. BSE-only issues: the two sites agree |
| Listing price | ipoji.com | NSE's daily price file agrees. On the day itself, and for BSE SME: ipowatch.in or ipoplatform.com agrees |
| Subscription | ipoji.com | the table adds up, and the shares bid for match NSE or ipoview.in |
| GMP | ipowiz.in only | always, with its time, up to 18 hours old. One figure, no range and no average. Chosen because it was closest to the real listing price in a test with 27 IPOs (30 December 2026) |
| Issue size | ipoji.com | number of shares × price gives the same amount (within 3%) |
| Company figures | chittorgarh.com and ipoji.com | a figure on both sites is the same on both |

- The rules are in `lib/verify.js`. GMP has no official source, so nothing can confirm it; the choice of the site is explained at the top of the GMP part.
- If ipoview.in fails, the list comes from mainboardgmp.com. Both appear to be run by the same people, so this is a backup and not counted as a check.
- One source only, not checked: company text, objects, peers, risks, contacts, allotment date, refund and demat dates, and company figures that only one of the two sites prints.
- Allotment chance is an estimate (applications ÷ winners) until the published result from chittorgarh.com replaces it.
- The open app asks every minute, after 15 seconds if something failed. Live figures older than 15 minutes disappear.
- What has been checked is kept in the Neon database (table `gmp_state`, 45 days), because Vercel's servers are short-lived. Without `DATABASE_URL` the app still works, but each new server checks everything again.
- Neon's free plan counts the hours in which the database is awake (it sleeps after 5 quiet minutes). So confirmed results are written at once and everything else at most every 30 minutes; open apps do not reach the database, except to log in, change the watchlist or open the bell.
- Optional: set `IPOGURU_API_KEY` (free key from ipoguru.in/developer/login) to add upcoming IPOs and the lower price band. That API has no GMP.

## If it stops loading
The app shows the error and tries again by itself.
- `HTTP 403`: that site refuses requests from Vercel. The figures it confirms show "Data not available".
- `page layout changed`: update the column names in `lib/parse.js` (GMP), `lib/listings.js` (subscription, allotment, listing) or `lib/verify.js` (checks).
- `store:` in the Vercel logs: the database did not answer; the app goes on without it.

## Addresses
Every page has its own link, which can be shared, reloaded and used with Back and Forward: `/upcoming`, `/open-closed`, `/allotted-listed`, `/watchlist`, `/pan`, `/calendar`, `/notifications`, `/account`, `/privacy`, and for one IPO `/ipo/<name>`, `/more-info/<name>`, `/subscription/<name>`, `/allotment/<name>`. `/` leads to the tab used last (`/open-closed` on the first visit). The chosen board and sort order are remembered on the device. All of them are `public/app.html`; a new address has to be added in `vercel.json`, `server.js`, `public/sw.js` and `PATHS`/`PAGES`/`PLAIN` in `app.html`.

## The two addresses
The app was called GMP Board and lived at gmpboard.vercel.app until January 2027. Both addresses serve the same files; `HOMES` at the top of `public/app.html` tells them apart.
- What people saved (PANs, results, watchlist, name) belongs to the old address in their browser. **Never redirect gmpboard.vercel.app on the server**: it would cut them off from it.
- The old address sends on only those who have nothing saved there or have moved already, and only if the new one answers. Everybody else sees a card with "Move now": the two pages talk through `postMessage`, and each accepts only the other's address. Where that is not possible (installed on an iPhone), a copy can be pasted. Nothing is deleted at the old address.
- To try it locally: http://127.0.0.1:3000 plays the old address, http://localhost:3000 the new one.

## Calendar and notifications
- Calendar: current IPOs from the checked list, about a year of older ones and the market holidays from NSE (`/api/events`). NSE publishes no allotment dates, so older IPOs have none.
- Events (`lib/notify.js`): dates announced, opens, closes, allotment out, lists today, listed at a price. Only confirmed facts. Each is written once to the table `gmp_note` (45 days) and shown behind the bell.
- Messages to phones use Web Push. The key pair is made on the first start and kept in `gmp_secret`; addresses of phones are in `gmp_push` (no name, no PAN). Several IPOs of one kind make one message.
- What the user does is answered by `tell()` in `public/app.html` (worked, failed, or a note): on a phone with the app installed as a notification of the phone, on a phone without it as a card in the app, on a computer as a card and a notification of the system. Without permission, or if the system refuses, the card is shown. The device makes these itself; no PAN may be put into them. Small hints (`toast()`) stay in the app.
- Vercel's timer calls `/api/tick` twice an hour from 8:30 am to 11:30 pm IST (30 daily jobs, because the free plan allows each job once a day, at any minute of its hour). Every opening of the app does the same check.
- A local run uses tables of its own, named `gmp_dev_…`: it never messages real phones and never writes into the live data.

## Login
- Google only and optional. The client ID is in `lib/account.js` (it is public); `GOOGLE_CLIENT_ID` overrides it, and a local run shows the login only when that is set. In Google Cloud: Google Auth Platform → Clients → Web application, authorised redirect URIs `https://ipodarpan.in/api/auth` and `https://gmpboard.vercel.app/api/auth` (for a local run also `http://localhost:3000/api/auth`), audience External and published. Only the client ID is needed, no secret.
- `lib/account.js` checks Google's signed token and sets a cookie for 400 days that every visit renews. Tables: `gmp_user` (name, email, photo, watchlist) and `gmp_session` (hashes only).
- The first visit on a device shows a welcome screen once: login, and name and surname, all optional. A name stays in the browser; with a login they are also in `gmp_user` (`first`, `last`). Guides, About, Contact and Privacy do not show it.
- An account keeps the watchlist the same on all devices. PANs are never part of it.

## Advertising (off)
- There is none. The switch is `npm run ads -- ca-pub-…` (proves to AdSense that the site is ours), then `npm run ads -- on <slot> <slot>`, and `npm run ads -- off`. It changes `content/ads.mjs`, `public/ads.txt`, the privacy page, the security header of `/guide/` and the guides together. Commit the result.
- Ads are only meant for the guides. The app holds PANs in the browser, so it must never load a script of an advertiser.
- Before switching on: written permission of the data sources, and a hosting plan that allows commercial use.

## Guides and plain pages
- Texts are in `content/` (`extra.mjs` holds the second part of each guide), the page frame in `tools/pages.mjs`, the style in `public/page.css`. After a change run `npm run pages` and commit the result: Vercel runs no build step.
- Rules in the guides were checked on the date in `content/guides.mjs`. Open point: SEBI has approved lowering the smallest SME application to ₹1 lakh; once it is in force, change `mainboard-vs-sme-ipo`, `ipo-investor-categories`, `how-ipo-allotment-works` and the "2 lots" on SME cards.
- Messages from `/contact` are in the Neon table `gmp_message` (one year).

## Guides and policy pages
- Guides: `content/guides.mjs` and `content/more-guides.mjs`; About, Contact, Privacy, Terms, Disclaimer, Editorial policy and Author: `content/site.mjs` (the author's name is there, too). `npm run pages` writes the HTML files, the sitemap follows by itself.
- The guides under "Our own figures" are a fixed snapshot of 30 listings (15 to 30 December 2026). Count again from the recorded listings before changing a figure.
- When a rule changes, correct the guide and its `checked` date.

## Visitors and the install notice
- `lib/visit.js`: each device has a random number. The database (`gmp_visitor`) hears of it once a day, and when a name or the installation is new; "right now" is kept in memory only and is approximate. No IP address is stored.
- `/stats` shows the numbers and names to the owner only. `npm run owner` prints a link that makes the logged-in account the owner; it works once, for two days.
- Vercel's free plan allows twelve files in `api/`, and there are twelve. Visits and numbers therefore go through `/api/me?do=…`; put new endpoints there, too.
- Phones are offered to install the app on the first visit, after a login and on every tenth visit, never inside the installed app.

## Look and movement
- `public/app.html` is the whole app. `public/motion.js` holds the 3D chart (plain WebGL, no library) and all animation. The app works without it, and on slow phones or with "reduce motion" switched on it uses a light version by itself.
- Wide screens show the disclaimer in the footer. Phones show the same text once per visit as a notice (remembered in `sessionStorage`, so a refresh does not repeat it).
- Both files avoid JavaScript newer than ES2018, so that phones from 2018 on can open the page.
- `design-backup/` keeps the earlier designs and is not published.

## Limits
- The GMP change marker (▲▼) and history are recorded on your phone, only from the times you open the app.
- Closing time is assumed to be 5 pm IST.
- Allotment by PAN is asked at the registrar's own public page (`lib/check.js`): MUFG Intime, Bigshare, KFin and Skyline. These are not official interfaces and can change at any time. Purva, Cameo and Integrated ask for a CAPTCHA and others are not built in: there the app copies the PAN and opens the official page.
- PANs and results are stored only in the browser (`localStorage`). `/api/allotment` passes a PAN on in the request body; it does not store or log it. The registrar's answer contains the holder's name; the app puts it on a PAN that was saved without one. If no answer has named it yet, the app asks for up to six recent IPOs, most subscribed first.
- The whole site may appear in search engines (since 30 December 2026), except the personal pages (watchlist, PAN, notifications, account). `/sitemap.xml` lists the pages of the current IPOs by itself. To hide the site again: `X-Robots-Tag: noindex` for `/(.*)` in `vercel.json`.
