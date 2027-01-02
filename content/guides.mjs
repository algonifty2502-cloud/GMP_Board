// The guides. Plain text with a few marks: "## " heading, "- " list, "| a | b |" table (first row is the head), **bold**, [text](address).
// Rules change: check them against the sources before changing the date. Run "npm run pages" afterwards.
export const CHECKED = '30 December 2026';
export const guides = [
{ slug: 'what-is-gmp', title: 'What is GMP in an IPO?', lead: 'The grey market premium is the price at which people privately trade IPO shares before they list. It is a rumour with a number attached.', text: `
Before an IPO lists, no exchange trades its shares. Some people still agree on deals among themselves, by phone or chat. The amount they pay on top of the offer price is called the **grey market premium**, or GMP.

If the offer price is ₹100 and the GMP is ₹20, somebody is said to be paying ₹120. People read this as a guess that the share will list near ₹120, which would be a gain of 20%.
## Why the number is weak
- There is no order book. Nobody can look up how many shares were traded, or whether there was a trade at all.
- A few people with a lot to gain can quote a high figure to make an IPO look wanted.
- Two websites can show different figures for the same IPO at the same hour, because each asks other dealers.
- For small IPOs there is often no quote at all. A site then prints ₹0, which looks like "no premium expected" but only means "nobody said anything".
## What SEBI says
On 16 December 2026 SEBI [told the exchanges, brokers and other regulated firms](https://taxguru.in/sebi/advisory-publication-dissemination-information-relating-grey-market-premium.html) not to publish or spread GMP. It calls the figure unofficial and not authenticated, and warns that it can create misleading expectations. The advisory speaks to regulated firms, but the reason behind it is worth knowing for everyone: no authority stands behind a GMP.
## A sensible way to use it
Treat the GMP as mood, not as a forecast. A high and steady figure from several sources tells you that people are excited. It does not tell you what the company is worth, and it can be gone by listing day. Read the [prospectus](/guide/how-to-read-a-prospectus), look at [who is subscribing](/guide/what-subscription-numbers-mean), and only apply for a share that you would also be content to hold.` },
{ slug: 'was-the-gmp-right-december-2026', title: 'Was the GMP right? 29 IPOs in December 2026', lead: 'We compared the last GMP before listing with the real opening price. The answer depends very much on whether two sources agreed.', text: `
IPO Darpan stores the last GMP before each listing and the confirmed listing price. Between 15 and 30 December 2026, 29 IPOs listed. This is a small sample, so read it as an observation and not as a law.
## When two sources agreed
For 11 IPOs, two sites that do not belong together quoted nearly the same GMP. On average the listing was **4.2 percentage points** away from it, and 8 of the 11 were within 5 points.
| IPO | GMP said | It listed at |
| Anjali Labtech | +50.3% | +49.8% |
| Atomberg Technologies | +39.0% | +30.7% |
| Mehta Hitech Industries | +10.8% | +12.5% |
| Supreet Chemicals | +7.4% | +7.7% |
| Ujin Pharma | +4.2% | +8.5% |
| Appl Containers | +2.7% | +3.8% |
| Krishna Buildspace | +2.6% | +2.2% |
| Social Worth Technologies | +1.7% | −0.6% |
| Svatantra Microfin | +1.4% | +1.8% |
| Sagar Defence Engineering | +1.0% | +7.1% |
| Govindah Nutrition (SME) | +0.6% | −20.0% |
The one big miss was the only SME IPO in this group.
## When the sources did not agree
For 7 IPOs only one site had a quote, or the two were far apart. Four of these were SME IPOs. **Three of those four listed well below the offer price**: Meta Tech Ventures (−20.0%), Ecofuel Systems (−16.7%) and Dasra Healthcare (−7.2%), although at least one site had promised a gain. Apar Advertisers rose by 6.7%.
The other three were larger issues. Lalbaba Engineering (+25.6%) and Carlsberg India (+19.8%) did list with a gain, Sillverton Industries slipped by 1.4%.
## When nobody quoted anything
For 11 IPOs there was no quote at all. Three opened higher, three exactly at the offer price and five lower. The worst was Hotel Polo Towers with −10.4%.
## What we take from it
- One lonely GMP figure for a small IPO is close to worthless.
- High subscription is no protection. Meta Tech Ventures was subscribed 64 times and still opened 20% down.
- Two weeks prove nothing about the next IPO. They only show how often the crowd was wrong, even in a calm month.` },
{ slug: 'how-ipo-darpan-checks-its-figures', title: 'How IPO Darpan checks its figures', lead: 'Dates, prices and subscription need a second source. The GMP comes from the site that was closest to real listings.', text: `
Most IPO sites copy numbers from one another, and a mistake travels with them. We try to do it differently: a figure is only shown when a second source agrees that does not belong to the first. The GMP is the one exception.
| Figure | It is checked against |
| Dates and offer price | The issue lists of the National Stock Exchange |
| Listing price | NSE's daily price file; on the day itself, and for issues on BSE only, a second website |
| Subscription | Its own arithmetic, then the bids at NSE or a second website |
| GMP | Cannot be confirmed by anyone. We take it from one site, see below |
| Company figures | Two websites that publish them separately |
## What the labels mean
- **Data not available:** no source confirmed the figure, or the last update is too old.
- **Not quoted yet:** nobody has named a GMP for this IPO.
- **₹0:** the source lists the IPO without a premium. This often means that nobody trades it, so it is not a forecast.
- **The time beside the GMP:** when the source last updated its list.
## Where the GMP comes from
There is no official GMP, so we tested the sites that publish one. For 27 IPOs that listed in December 2026 we compared the last figure with the real opening price. [ipowiz.in](https://www.ipowiz.in/) came closest, with an average miss of 5.3% of the offer price. We show its figure only, and do not mix it with others. It is still a guess: some IPOs opened 20% away from it.
## A real example
For some SME IPOs, a widely read site counted the shares reserved for the market maker as if wealthy investors had asked for them. That made the subscription look higher than it was. For Apar Advertisers it said 10.16 times, while the bids add up to 10.08 times. Our check noticed that the difference was exactly the market maker's 1,26,400 shares, and shows the corrected figure.
## What we cannot check
Company descriptions, contact details, and allotment and refund dates come from one source. The chance of allotment is our own estimate until the official result is out. If you find a mistake, please [tell us](/contact).` },
{ slug: 'how-ipo-allotment-works', title: 'How IPO allotment works', lead: 'For small applications it is a lottery with one rule: as many people as possible should get one lot.', text: `
When more shares are asked for than offered, somebody has to go without. How that is decided depends on the size of your application.
## Retail investors: up to ₹2 lakh
In a mainboard IPO, every retail applicant is to get at least one lot, if there are enough shares. If there are not, a **computer draws lots**. Winners get one lot, everyone else gets nothing.
This has a surprising result. Whether you apply for one lot or for thirteen, your chance in a heavily subscribed IPO is **the same**. The extra money is only blocked for a few days.
Example: an IPO has 10,000 lots for retail investors and 1,50,000 valid applications. One in 15 applicants gets a lot, no matter how much each of them asked for.
## Larger individual applications
The part for non-institutional investors is divided again. One third goes to applications above ₹2 lakh and up to ₹10 lakh, two thirds to applications above ₹10 lakh. Within each part there is also a draw when demand is too high. More about this in [investor categories](/guide/ipo-investor-categories).
## SME IPOs
Individuals have to apply for two lots with a value above ₹2 lakh at present. All such applications are the same size, so the chance is simply the number of shares on offer divided by the number asked for.
## Who does it
The **registrar** of the issue removes invalid applications, carries out the draw together with the stock exchange, and publishes the result. The broker or app through which you applied has no influence on it, and nobody can sell you a guaranteed allotment. See [how to check your result](/guide/check-ipo-allotment-status).` },
{ slug: 'check-ipo-allotment-status', title: 'How to check your IPO allotment status', lead: 'The registrar has the answer first. All you need is the PAN you applied with.', text: `
The allotment is normally decided on the first working day after the IPO closes. The result often appears in the evening, sometimes only the next morning.
## Three official ways
- **The registrar's website.** Every IPO has one registrar, for example MUFG Intime, KFin Technologies or Bigshare. Choose the company and enter your PAN, your application number or your demat number.
- **The stock exchange.** BSE and NSE have pages where you can look up a bid.
- **Your demat account and bank.** If you got shares, they are credited before listing. If you did not, the blocked money is released.
## In IPO Darpan
Open an IPO in the Allotted/Listed tab and tap Allotment. For the registrars that allow it, the app asks for all the PANs you have saved and shows who got shares. For the others it copies the PAN and opens the official page.
Your PANs are stored on your device only. They pass through our server on their way to the registrar and are not kept there.
## If the page finds nothing
- The result may not be out yet. Registrars add the company to their list only when it is.
- Check that you chose the right PAN. For a family, it is easy to mix them up.
- The application may not have become valid, most often because the UPI mandate was not approved in time. Look in your UPI app.
- After some weeks, registrars take older IPOs off their pages.
## Beware of helpers
No registrar, broker or bank asks for a password, a UPI PIN or a payment to show or "improve" an allotment. Whoever does is a fraud.` },
{ slug: 'what-subscription-numbers-mean', title: 'What subscription numbers really mean', lead: '"Subscribed 100 times" sounds like a sure thing. It is mostly a statement about your chance of getting nothing.', text: `
Subscription compares the shares people asked for with the shares on offer. If 1 crore shares are offered and 5 crore are asked for, the IPO is subscribed 5 times.
## Look at the parts, not the total
| Category | Who it is | What it tells you |
| QIB | Mutual funds, insurers, foreign funds | Professionals who have read the prospectus. They often bid only in the last hours |
| NII or HNI | Individuals above ₹2 lakh, companies | Partly conviction, partly borrowed money hoping for a quick gain |
| Retail | Individuals up to ₹2 lakh | How well known and popular the IPO is |
A total of 50 times can come from 150 times in one category and 3 times in another. For you, only your own category decides the [chance of allotment](/guide/how-ipo-allotment-works).
## Times subscribed is not the number of applicants
This is the most common mistake. If the retail part is subscribed 10 times, the chance is not always 1 in 10. Many people ask for more than one lot, and only the number of **applications** counts in the draw. So the real chance is usually better than the figure suggests. Our subscription page shows an estimate made from the applications.
## When to look
The first day says little. Institutions wait until the last day, and the figure often multiplies within hours. The number after bidding has closed is the one that counts.
## What it does not tell you
It says nothing about the price being fair. In December 2026 one SME IPO was subscribed more than 60 times and opened 20% below its offer price. [Here are the figures](/guide/was-the-gmp-right-december-2026).` },
{ slug: 'ipo-investor-categories', title: 'Retail, HNI, QIB: the investor categories', lead: 'The amount of your application decides which queue you stand in.', text: `
An IPO is not one pot of shares. SEBI's rules reserve parts of it for different kinds of investors.
| Category | Application | Usual share of a mainboard IPO |
| Retail (RII) | Up to ₹2 lakh | At least 35% |
| Small HNI (sNII) | Above ₹2 lakh, up to ₹10 lakh | One third of at least 15% |
| Big HNI (bNII) | Above ₹10 lakh | Two thirds of at least 15% |
| Institutions (QIB) | Funds, banks and insurers, any amount | Up to 50% |
Companies that do not meet SEBI's profit requirements have to sell at least 75% to institutions. Then only 10% is left for retail investors and 15% for HNIs, and the draw becomes much harder. The prospectus says which case applies.
## Differences that matter
- **Cut-off price:** only retail investors may tick "cut-off" and accept whatever price is set. See [price band and lots](/guide/price-band-lot-size-cut-off).
- **Changing your mind:** retail investors can lower or cancel a bid while the IPO is open. HNIs and institutions cannot.
- **Closing time:** on the last day, bids of HNIs and institutions close earlier than those of retail investors.
## Other groups
Some IPOs reserve a small part for employees, or for shareholders of the parent company. If you qualify, this can be a second and less crowded queue. **Anchor investors** are institutions that buy a day before the IPO opens and have to hold their shares for a while.
## SME IPOs
There is no classic retail category. At present individuals apply for two lots worth more than ₹2 lakh, and at least 35% is meant for them. See [mainboard and SME IPOs](/guide/mainboard-vs-sme-ipo).` },
{ slug: 'mainboard-vs-sme-ipo', title: 'Mainboard and SME IPOs: the differences', lead: 'An SME IPO is a small company with a large minimum ticket. Both facts raise the risk.', text: `
| | Mainboard | SME |
| Listed on | NSE and BSE main boards | NSE Emerge or BSE SME |
| Size of the company | Larger, longer history | Small, often young |
| Who examines the prospectus | SEBI | Mainly the stock exchange |
| Smallest application | One lot, around ₹15,000 | Two lots, above ₹2 lakh |
| Trading later | Any number of shares | In whole lots only |
| Market maker | None | Required, buys and sells to keep trade going |
## The entry rule is about to change
SEBI has approved lowering the smallest SME application [from ₹2 lakh to ₹1 lakh](https://www.scconline.com/blog/post/2026/12/30/sebi-regulatory-reforms-2026/). When this guide was last checked, the change had been approved but not yet put into force. Until it is, two lots above ₹2 lakh remain the rule. Look at the order form of the IPO you want.
## Why SME IPOs can hurt
- **You may not find a buyer.** Shares trade in lots worth a lakh or more. On a bad day there may be no bids.
- **The price can be moved by few.** A small number of shares is in circulation.
- **Less is known.** Fewer analysts look at the company, and it reports less often.
- **The opening can be brutal.** NSE lets an SME share open at most 90% above and 20% below the offer price. In December 2026 two SME IPOs opened exactly at that lower limit.
## Before you apply
Ask whether you could leave the whole amount invested for a year or more. If the answer is no, an SME IPO is the wrong place for this money, whatever its GMP says.` },
{ slug: 'how-to-apply-for-an-ipo', title: 'How to apply for an IPO with UPI or ASBA', lead: 'Your money stays in your bank account. It is only blocked until the allotment is decided.', text: `
You need three things: a **demat account**, a **PAN**, and a bank account in the same name.
## With UPI, in your broker's app
- Choose the IPO, the number of lots and the price. Retail investors usually tick "cut-off".
- Enter the UPI ID of **your own** bank account. An application paid from somebody else's account is rejected.
- Open your UPI app and approve the mandate. Without this step there is no application.
UPI works for applications of up to ₹5 lakh.
## With ASBA, in your net banking
Many banks have a page for IPOs. You enter your demat details and the bank blocks the amount directly. No UPI mandate is needed. For larger applications this is the usual way.
## The deadline that people miss
On the closing day the mandate has to be approved **by 5 pm**. Requests can arrive late when many people apply, and most brokers stop earlier. Apply before the last afternoon.
## Why applications are rejected
- The mandate was not approved in time.
- The PAN, the demat account and the bank account belong to different people.
- The same PAN applied twice in the same category. Then all of its applications can be rejected.
- There was not enough money in the account when it was to be blocked.
## One person, one application
A second application from the same PAN does not raise your chance, it endangers the first. Members of a family can each apply, with their own PAN, demat account and bank account.` },
{ slug: 'ipo-timeline', title: 'The IPO timeline: from opening to listing', lead: 'Three working days after closing, the share trades. This is what happens in between.', text: `
| Day | What happens |
| Opening day | Bidding starts, usually at 10 am. Most IPOs stay open for three working days |
| Closing day (T) | Bidding ends, and UPI mandates have to be approved by 5 pm |
| T+1 | The registrar decides the allotment. The result often appears in the evening |
| T+2 | Blocked money is released, and shares are credited to demat accounts |
| T+3 | The share lists, and trading starts at 10 am |
Only working days count. An IPO that closes on a Thursday normally lists on the following Tuesday. Market holidays push everything back; our [calendar](/calendar) shows them.
## An example
Four IPOs closed on Wednesday, 30 December 2026. Allotment was due on Thursday, release of the money on Friday, 1 January, and listing on Monday, 4 January 2027.
## Before the opening
The company files a draft prospectus, waits for approval, and announces the price band a few days ahead. One day before the opening, large institutions called anchor investors buy their part. The list of their names is public and worth a look.
## If a day passes and nothing happens
Results can be late, and the UPI mandate may still look active although the money is free. Wait until the evening of T+2 before you worry. Then contact your bank first, because the bank holds the money, and the registrar second. See [refunds and blocked money](/guide/ipo-refund-and-blocked-money).` },
{ slug: 'price-band-lot-size-cut-off', title: 'Price band, lot size and cut-off price', lead: 'Three terms on every order form, explained with one example.', text: `
## Price band
Most IPOs do not have one price but a range, for example **₹252 to ₹265**. While bidding is open, investors say what they would pay. Afterwards the company fixes one price for everyone. For popular IPOs this is almost always the top of the band.
## Lot size
You cannot ask for any number of shares, only for whole lots. If a lot is 56 shares, the smallest application is 56 shares:
| Lots | Shares | Amount at ₹265 |
| 1 | 56 | ₹14,840 |
| 2 | 112 | ₹29,680 |
| 13 | 728 | ₹1,92,920 |
Thirteen lots are the most that still fit under ₹2 lakh, the limit for retail investors. A mainboard lot is chosen so that it costs roughly ₹15,000.
## Cut-off price
A retail investor can tick "cut-off". It means: I accept the price that is fixed in the end. The highest price of the band is blocked, and if the final price is lower, the difference is released.
If you enter a lower price instead, say ₹255, and the final price is ₹265, your application is out. **For a retail investor who wants the shares, cut-off is the sensible choice.** HNIs cannot use it.
## The mistake to avoid
A low price in rupees is not cheap. A share at ₹50 can be expensive and one at ₹1,500 fair. What counts is the value of the whole company compared with its profit, and how that looks for similar companies. The prospectus has a section called "Basis for Offer Price" with exactly this comparison. [How to read it](/guide/how-to-read-a-prospectus).` },
{ slug: 'ipo-listing-day', title: 'What happens on listing day', lead: 'The first price is found in a special session between 9 and 10 in the morning.', text: `
## The special pre-open session
On most days the market opens at 9:15. For a newly listed share it is different. NSE describes a [special pre-open session](https://www.nseindia.com/products-services/equity-market-special-pre-open-session):
| Time | What happens |
| 9:00 to 9:45 | Orders can be entered, changed and cancelled. Only limit orders are accepted |
| 9:45 to 9:55 | The exchange finds the price at which most shares change hands |
| 9:55 to 10:00 | A short pause |
| 10:00 | Normal trading starts |
The price found here is the **listing price**. If you sell in this session, you do not choose the price: you set the lowest one you would accept, and get the common price if it is higher.
## Listing gain and listing loss
If you were allotted shares at ₹142 and they list at ₹153, the listing gain is 7.7%. The reverse happens just as naturally. In the second half of December 2026, 14 of the 29 IPOs in our list opened below their offer price or exactly at it.
## Sell or hold?
Nobody can answer this for you, but decide **before** listing day and write down why. If you applied only for a quick gain, a plan such as "sell at the opening, whatever happens" protects you from hoping. If you wanted the company, one morning's price does not change what it earns.
## Points to know
- Shares have to be in your demat account before you can sell them. Look the evening before.
- Prices can swing widely in the first minutes. A limit order protects you from a very bad price.
- Profits are taxed. Short-term and long-term gains have different rates; ask a tax adviser for the current ones.` },
{ slug: 'ipo-refund-and-blocked-money', title: 'No allotment? When your money is free again', lead: 'Nothing has to be sent back, because nothing was ever paid. The block only has to be lifted.', text: `
When you apply, the amount stays in your account and is only blocked. It even earns interest there. There are three possible endings:
| Result | What happens to the money |
| You got everything you asked for | The amount is debited |
| You got a part | The price of that part is debited, the rest is released |
| You got nothing | The whole amount is released |
This is usually done by the second working day after the IPO closes.
## The money still looks blocked
- **Look at the right figure.** Banks show a total balance and an available balance. Only the second one changes.
- **Look at the mandate.** In your UPI app, under mandates or autopay, it should be marked as executed, revoked or expired.
- **Some apps are slow.** The money can be free although the UPI app still lists the mandate.
## If it is not released
- First contact your **bank**, or the bank behind your UPI app. It holds the block. Have the application number and the mandate number ready.
- Then write to the **registrar** of the IPO. The address is in the prospectus and under More Info in our app.
- If neither helps, complain at [SCORES](https://scores.sebi.gov.in/), SEBI's portal for investors. It costs nothing.
SEBI's rules provide for compensation when a bank releases the money late. Mention this in your complaint.
## Plan with it
The blocked amount is not available for several days. If you apply for three IPOs in the same week, you need the money for all three at once.` },
{ slug: 'how-to-read-a-prospectus', title: 'How to read an IPO prospectus in 30 minutes', lead: 'Hundreds of pages, but a handful of sections tell you most of what you need.', text: `
The prospectus is the only document in which the company has to tell the truth under threat of punishment. Advertising, videos and GMP are not. There are two versions: the draft (**DRHP**) months before, and the red herring prospectus (**RHP**) shortly before the opening. Read the RHP. You find the links under More Info in our app, and on the websites of SEBI and the exchanges.
## Minute 1 to 5: where does the money go?
Look for "Objects of the Offer". In a **fresh issue** the money goes to the company, for a factory or to pay back loans. In an **offer for sale** it goes to the present owners, and the company gets nothing. Neither is bad in itself, but if early investors sell most of what they have, ask why.
## Minute 5 to 15: does it earn money?
Look at three years of figures. Is revenue growing? Is there a profit, and does cash actually come in from the business ("net cash from operating activities")? A profit that jumped only in the last year before the IPO deserves a question.
## Minute 15 to 20: is the price fair?
"Basis for Offer Price" compares the company with similar ones. If it asks for 60 times its yearly profit and the others trade at 25 times, there should be a very good reason.
## Minute 20 to 30: what can go wrong?
The risk factors are sorted with the important ones first. Look for:
- one customer or supplier that stands for a large part of the business
- court cases against the company or its promoters
- loans to relatives or to other firms of the promoters
- remarks by the auditor
## Afterwards
Try to say in two sentences how the company earns its money and why you want to own a part of it. If you cannot, there will be another IPO next week.` },
];
