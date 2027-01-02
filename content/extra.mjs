// Second part of the guides, by slug: worked examples, common mistakes, questions. Same marks as guides.mjs.
// Arithmetic only uses figures that stand in the guide or in our own records (15 to 30 December 2026); rules are not introduced here.
export const EXTENDED = '2 January 2027';
export const extra = {
'what-is-gmp': `
## From a GMP to rupees
The app shows the GMP twice: as a percentage and in rupees for one share. What matters to you is the amount for your application.
| | Mainboard example | SME example |
| Offer price | ₹265 | ₹81 |
| Smallest application | 56 shares | 3,200 shares (two lots) |
| Money needed | ₹14,840 | ₹2,59,200 |
| A GMP of 10% would mean | +₹1,484 | +₹25,920 |
| A fall of 20% would mean | −₹2,968 | −₹51,840 |
The same percentage is a small sum in one case and a serious one in the other. A GMP of +10% does not say how likely the fall is.
## Questions people ask
**Is the GMP the price at which I can sell?** No. On the exchange you sell at the price found on listing day. Nobody there knows or respects a GMP.
**Why does it change from day to day?** Because moods change: the subscription figures come out, the market falls, a newspaper writes something. Often no trade at all stands behind a new number.
**Can it be negative?** Yes. Then people expect an opening below the offer price. It is rare to see it in print. All nine IPOs that [opened lower in late December 2026](/guide/ipos-that-listed-below-price) had a last GMP of zero or slightly above.
**Is a GMP of ₹0 neutral?** No. For small IPOs it usually means that nobody has asked or offered.
**Should I apply because the GMP is high?** A high GMP goes together with many applications, and so with a small chance of receiving shares. In [our count](/guide/what-one-ipo-application-earned) this ate up most of the gain.`,
'was-the-gmp-right-december-2026': `
## The same question, asked differently
Forget the exact distance and ask only for the direction. In the first table every GMP was positive. Nine of these 11 IPOs did open higher, two opened lower. That sounds good, but eight of the 11 had a GMP of less than 8%, and for them the result was anything between −20% and +8.5%.
In other words: a high figure of 30% or 50% meant something in this fortnight. A figure of 1% or 2% meant nothing at all.
## What the miss costs
An average miss of 4.2 percentage points is about ₹620 on a mainboard application of ₹14,800. On an SME application of ₹2.6 lakh the same miss is ₹10,900. Govindah Nutrition missed by more than 20 points, which was ₹56,960 for the smallest possible application.
## How you can check it yourself
- Write down the GMP on the evening before the listing, with the time and the name of the site.
- On the listing day, note the first price on NSE or BSE, not the price at noon.
- Divide the difference by the offer price. Do this for ten IPOs, also for the boring ones.
Most people remember the IPO that rose by 50% and forget the five that did nothing. A written list cures that.
In the app you see the comparison on every listed IPO: the bar shows the real opening, the small ring what the last GMP had said.`,
'how-ipo-darpan-checks-its-figures': `
## What happens when two sources differ
We do not take the average, and we do not choose the nicer one. The figure disappears and a short reason stands in its place, for example "Two sources give different listing prices" or "The price differs from the exchange". Where the exchange has the figure, the exchange wins.
This has a price: some boxes stay empty although other sites print a number there. We think an empty box is more honest than a guess.
## How fresh the figures are
| Figure | How often it is read |
| GMP | The source is asked every few minutes; it updates its list several times a day |
| Subscription while an IPO is open | About every minute |
| Dates and prices | Several times an hour |
| Listing price | On the listing day, then once more against the exchange's file in the evening |
If a live figure has not been confirmed for 15 minutes, the app removes it instead of showing an old one.
## Mistakes we have made and corrected
- Until the end of December 2026 the app moved an IPO to "Allotted" on the planned day. Results often come hours later, so an IPO now moves only when its allotment is really out.
- On the morning of a listing, the last GMP could get lost. It is now kept.
We write this down because a site that never reports a mistake has probably not looked for one.`,
'how-ipo-allotment-works': `
## The draw in numbers
Take an IPO with a lot of 56 shares at ₹265. The company offers 56 lakh shares to retail investors, which makes 1,00,000 lots.
| Applications | What happens |
| 80,000, mostly for one lot | Everybody gets what was asked for, as far as the shares reach |
| 1,00,000 | One lot for everybody |
| 5,00,000 | A draw: one in five gets a lot |
| 50,00,000 | A draw: one in 50 gets a lot |
The size of your application does not appear in this table, because it plays no role as soon as there are more applicants than lots.
## Results from December 2026
These figures come from published results, not from estimates:
| IPO | Valid retail applications | Winners | Chance |
| Atomberg Technologies | 54,93,580 | 88,439 | 1 in 62 |
| Anjali Labtech | 54,13,958 | 2,64,550 | 1 in 20 |
| Carlsberg India | 52,47,607 | 8,64,188 | 1 in 6 |
| Sagar Defence Engineering | 5,03,620 | 2,27,240 | 1 in 2.2 |
| Hotel Polo Towers | 17,237 | 17,237 | Everybody |
Carlsberg India and Atomberg had almost the same number of applicants. The chance was ten times better at Carlsberg, because many more lots were on offer.
## Questions people ask
**Does applying early help?** No. All valid applications go into the same draw.
**Can I see how the draw was made?** The [basis of allotment](/guide/basis-of-allotment) shows how many people applied and how many won in each group.
**I never win. Is something wrong?** At 1 in 20, somebody who applies twenty times still goes home empty-handed in more than a third of all cases. That is chance, not fraud.`,
'check-ipo-allotment-status': `
## When to look
Our app notes when a result appears. For three IPOs with the same planned day, Thursday 31 December 2026, this was at 8:19 pm, 8:56 pm and 10:32 pm. The fourth was there only the next morning. Checking every ten minutes from noon is therefore wasted time. Look in the evening, and again at breakfast.
## What the answers mean
| The page says | It means |
| A number of shares allotted | You got them. They appear in your demat account before the listing |
| 0 shares, or "not allotted" | You took part in the draw and lost. The money is released |
| No record found | There is no valid application for this PAN, or the result is not loaded yet |
| The IPO is missing in the list | The registrar has not published it, or has taken it off again |
The third line is the unpleasant one. If it stays like this on the next day, open your UPI app and look whether the mandate was ever approved.
## For a whole family
Write down who applied for which IPO, with which UPI ID. After three weeks nobody remembers. Or save the PANs in the app once, with a name for each: the Allotment page then goes through all of them and shows who got shares.
## After an allotment
- The amount is debited and the block ends.
- The shares show up in the demat account, usually on the day before the listing.
- Decide what you will do on [listing day](/guide/ipo-listing-day) before it begins.`,
'what-subscription-numbers-mean': `
## How a total can mislead
Suppose 10,000 shares are offered: 5,000 to institutions, 1,500 to HNIs and 3,500 to retail investors.
| Part | Shares on offer | Times | Shares asked for |
| Institutions | 5,000 | 150 | 7,50,000 |
| HNI | 1,500 | 50 | 75,000 |
| Retail | 3,500 | 3 | 10,500 |
| Total | 10,000 | 83.6 | 8,35,500 |
The headline says "subscribed 83 times". For a retail investor it was an IPO with 3 times, in which about every third application won.
## Shares and applications: real figures
| IPO (December 2026) | Retail subscription | Real chance |
| Atomberg Technologies | 82.2 times | 1 in 62 |
| Anjali Labtech | 26.5 times | 1 in 20 |
| Supreet Chemicals | 20.1 times | 1 in 17 |
| Krishna Buildspace | 7.7 times | 1 in 6.7 |
| Ujin Pharma | 4.2 times | 1 in 3.6 |
| Oravel Stays | 2.9 times | 1 in 2.1 |
In each of these cases the chance was between 15% and 38% better than the subscription figure suggested. A rule of thumb: take the retail figure and deduct about a fifth.
## Watch the last day
Institutions decide late. An IPO with 0.3 times in the part for institutions on the second day is not a failure yet. If the figure is still low after the last day, professionals have read the prospectus and stayed away. That is worth more than any GMP.`,
'ipo-investor-categories': `
## Which queue for which amount?
With a lot that costs ₹14,840, the categories begin here:
| Lots | Amount | Category |
| 1 to 13 | ₹14,840 to ₹1,92,920 | Retail |
| 14 to 67 | ₹2,07,760 to ₹9,94,280 | Small HNI |
| 68 and more | from ₹10,09,120 | Big HNI |
One lot more can change the queue. Somebody who applies for 14 lots instead of 13 leaves the largest group, loses the right to cancel, and has to block ₹2 lakh.
## Is the HNI queue better?
Not in general. In the busy IPOs of December 2026 it was the longer one: at Supreet Chemicals the HNI part was subscribed 126 times and the retail part 20 times, at Carlsberg India 47 and 8 times. At Oravel Stays it was the other way round, 1.6 against 2.9 times. Compare both lines on the last day, and remember that a loss on ₹2 lakh is a different matter from a loss on ₹15,000.
## Questions people ask
**Can I apply as retail and as HNI?** No. One PAN gives one application in the public part.
**Is the limit for each IPO or for the year?** For each IPO. You can take part in several at the same time as a retail investor, if the money is there.
**Do I choose the category myself?** In most apps the amount decides it automatically. Special groups such as shareholders or employees have to be [chosen by you](/guide/shareholder-and-employee-quota).`,
'mainboard-vs-sme-ipo': `
## The same company, two entry prices
Look at the smallest application in two IPOs of December 2026:
| | Transline Technologies (mainboard) | Conceptia Technologies (SME) |
| Price | ₹265 | ₹81 |
| Lot | 56 shares | 1,600 shares |
| Smallest application | 1 lot | 2 lots |
| Money needed | ₹14,840 | ₹2,59,200 |
| A fall of 20% costs | ₹2,968 | ₹51,840 |
The SME share looks cheaper because one share costs ₹81. In truth you need seventeen times as much money to take part.
## Selling is the harder half
With 3,200 shares and a trading lot of 1,600, you can sell everything or half, and nothing in between. If only one buyer stands in the book, you take that price or you wait.
Before you apply, look at an SME share that listed three months ago. How many shares change hands on a normal day? If it is two or three lots, you know what leaving will be like.
## How they did recently
Of the 12 SME IPOs in our list of late December 2026, two opened higher, five hardly moved and five opened lower. Of 18 mainboard IPOs, 13 opened higher. The whole comparison is in [SME or mainboard](/guide/sme-vs-mainboard-listing-results).
## Who can live with an SME IPO?
Somebody for whom ₹2.6 lakh is a small part of their savings, who understands the business, and who does not need the money for a year or two. For everybody else there are mainboard IPOs with a much smaller ticket.`,
'how-to-apply-for-an-ipo': `
## A calm timetable
| When | What to do |
| Before the opening | Read the [checklist](/guide/ipo-checklist). Is the money in the account that belongs to your UPI ID? |
| First day | Nothing urgent. Look at the anchor list |
| Second day | Apply and approve the mandate |
| Third day, morning | Look at the subscription. Cancel if you have changed your mind, as a retail investor |
| Third day, before noon | Last look: is the mandate shown as active? |
Nobody gets an advantage by applying in the first hour. Nobody should rely on the last one.
## How to know that it worked
- Your UPI app lists the mandate as approved or active.
- Your bank shows a lower available balance. The total balance stays the same.
- The broker's app shows the application as placed or confirmed. Some also send a message from the exchange.
If one of the three is missing, you have most likely not applied.
## Questions people ask
**Do I earn interest while the money is blocked?** Yes, it stays in your savings account. On ₹15,000 that is about ₹7 for six days at 3% a year.
**Can I apply for two IPOs with the same money?** No. Each application needs its own amount at the same time.
**Does a fee apply?** Applying itself normally costs nothing. Selling later costs the usual charges of your broker.
**Can I apply without a broker's app?** Yes, through the IPO page of many banks (ASBA). You still need a demat account.`,
'ipo-timeline': `
## When a holiday comes in between
Only days on which the exchange and the banks work are counted. Two examples for January 2027:
| | Closes on a Monday | Closes on Friday, 22 January |
| Allotment (T+1) | Tuesday | Monday, 25 January |
| Money released, shares credited (T+2) | Wednesday | Wednesday, 27 January |
| Listing (T+3) | Thursday | Thursday, 28 January |
In the second case Republic Day on Tuesday, 26 January, pushes everything back by a day. Counted from the closing day, the money stays blocked for five nights instead of two.
## How long is my money away?
It is blocked from the day on which you approve the mandate, not from the closing day. Who applies on the first of three days waits two days longer than somebody who applies on the last. For one lot this hardly matters. For an HNI application with borrowed money it is the largest cost.
## What can move a date
- The company extends the issue, for example after changing the price band
- A market holiday announced at short notice
- An authority or a court stops the issue
- The company withdraws: see [withdrawn IPOs](/guide/ipo-withdrawn-or-undersubscribed)
In the app, an IPO stays in the Open/Closed tab until the allotment is really published, even if the planned day is over. The date on the card is a plan, the tab is a fact.`,
'price-band-lot-size-cut-off': `
## What a bid below the top means
Three people apply for the same IPO with the band ₹252 to ₹265.
| | Bid | Final price ₹265 | Final price ₹258 |
| Asha | Cut-off | Takes part, pays ₹265 | Takes part, pays ₹258 |
| Ravi | ₹265 | Takes part, pays ₹265 | Takes part, pays ₹258 |
| Meena | ₹255 | Is out | Is out |
Everybody who takes part pays the same price. Nobody gets the shares cheaper by bidding less.
## How many lots?
In an IPO with high demand, the answer for a retail investor is simple: **one**. The draw gives one lot to each winner, so twelve more lots only block more money.
More lots make sense in one case only: the IPO is not fully subscribed in your category, and you really want more shares. Of the 13 mainboard results we looked at for December 2026, this was so for two.
## The face value trap
The prospectus also names a face value, for example ₹2 or ₹10. It is an accounting figure. A share with a face value of ₹10 that is sold for ₹265 is not "26 times too expensive".
## A small calculation for every IPO
Multiply the lot by the upper price. Then ask what a fall of 10% and of 20% would be in rupees. Write both numbers next to the amount you hope to win. If you would rather not look at them, the application is too large.`,
'ipo-listing-day': `
## Three ways to act, with their price
You received 27 shares at ₹539, and the share opens at ₹800.
| Plan | What you do | What you accept |
| Sell at the opening | Enter a limit order well below the expected price between 9:00 and 9:45 | You get the common price, whatever it is |
| Sell half | 13 or 14 shares at the opening, the rest later | You will be half wrong in any case |
| Keep | Nothing | The price can fall back below ₹539 |
None of them is the right one for everybody. The wrong one is to have no plan at 9:55.
## The order that does not get filled
Somebody wants to sell for ₹850 and enters this limit. The common price becomes ₹800. The order is not filled, and the share may trade at ₹760 a quarter of an hour later. A limit is a condition, not a wish: set the lowest price at which you would really be content.
## Before the day
- On the evening before, check that the shares are in the demat account and not only promised.
- Find out whether your broker takes orders for the special session, and from when.
- Check whether the app asks for an authorisation to sell (TPIN or a similar step). Do it early.
## After it
Note the price, the time and the reason. After ten IPOs you will know whether your plan or your stomach decided. How the listings of December 2026 went is in [this table](/guide/december-2026-ipo-listings).`,
'ipo-refund-and-blocked-money': `
## An example with dates
You apply on Monday, 28 December, for one lot at ₹14,840. Your account holds ₹40,000.
| Day | Total balance | Available |
| Before | ₹40,000 | ₹40,000 |
| Mandate approved | ₹40,000 | ₹25,160 |
| Wednesday, 30 December: IPO closes | ₹40,000 | ₹25,160 |
| No allotment, block lifted by Friday, 1 January | ₹40,000 | ₹40,000 |
| Or: one lot allotted | ₹25,160 | ₹25,160 |
No line says "refund received". People who wait for an incoming payment wait for something that will not come.
## What the blocking costs you
Six days of ₹15,000 cost next to nothing: your account goes on earning interest. The real cost is that you cannot use the money, for example for another IPO in the same week.
For an SME application of ₹2.6 lakh this is more serious. Do not use money that is planned for rent, fees or an instalment in the next ten days.
## A message you can send to the bank
"My IPO application for (company) was not allotted. The amount of ₹(amount) is still blocked. UPI mandate number (number), application number (number), IPO closed on (date). Please release the block and confirm."
Banks answer such a message much faster than "my money is stuck". Keep a screenshot of the mandate and of the allotment result.`,
'how-to-read-a-prospectus': `
## Where to find it in the file
A prospectus is searchable. Open the PDF and look for these words:
| Search for | You find |
| Objects of the Offer | What the money is for, with amounts |
| Basis for Offer Price | The comparison with other companies |
| Restated | The accounts of the last years |
| Outstanding Litigation | Court cases |
| Related Party | Business with firms of the promoters |
| Contingent liabilities | Debts that may still come |
| Capital Structure | Who bought shares when, and at what price |
The last line is the most interesting one that nobody reads. It shows what the present owners paid, sometimes only a few months ago.
## Two sentences as a test
Good: "The company makes cables for railways and sells half of them to state firms. It wants to build a second factory, and the sellers keep most of their shares."
Not good: "It is a fast-growing player in a sunrise sector with a strong moat." This sentence fits every company, so it says nothing about this one.
## Phrases to slow down at
- "We have experienced negative cash flows in the past"
- "We do not have long-term agreements with our customers"
- "Our auditors have drawn attention to…"
- "The objects have not been appraised by any bank"
Each of them appears in many good companies, too. They are not a stop sign, but a reason to read the paragraph to its end.`,
'december-2026-ipo-listings': `
## Sorted into six groups
| Opening | IPOs |
| More than 10% higher | 5 |
| 5% to 10% higher | 5 |
| Up to 5% higher | 5 |
| Within half a percent | 6 |
| Up to 10% lower | 5 |
| More than 10% lower | 4 |
The groups are almost equally large. Whoever picked an IPO with closed eyes in this fortnight had about the same chance of a gain above 10% as of a loss above 10%.
## What the headlines made of it
You probably heard of Anjali Labtech with +49.8%. You probably did not hear of Ecofuel Systems with −16.7%. Both belong to the same fortnight. News reports the top of the list, and so do friends. A complete table corrects the picture.
## What the opening price leaves out
It is one moment at 10 in the morning. Some shares gain during the day, others lose everything they had gained. We use the opening because it can be compared fairly: everybody who held the share could have sold in the same auction.
## Use the table yourself
- Cover the right column and guess for each name how it opened. Then count how often you were right.
- Compare the SME rows with the mainboard rows, or read [our comparison](/guide/sme-vs-mainboard-listing-results).
- Look at what remained [for one application](/guide/what-one-ipo-application-earned) in rupees, with the chance of allotment taken into account.`,
'does-high-subscription-mean-listing-gain': `
## Who asked for the shares?
The total hides which group was keen. For 13 mainboard IPOs of this period we know all parts:
| IPO | Institutions | HNI | Retail | Opened |
| Anjali Labtech | 239 times | 127 | 27 | +49.8% |
| Carlsberg India | 178 | 47 | 7.9 | +19.8% |
| Atomberg Technologies | 144 | 146 | 82 | +30.7% |
| Supreet Chemicals | 29 | 126 | 20 | +7.7% |
| Ujin Pharma | 14 | 16 | 4.2 | +8.5% |
| Appl Containers | 12 | 12 | 4.9 | +3.8% |
| Social Worth Technologies | 7.3 | 2.2 | 0.6 | −0.6% |
| Svatantra Microfin | 5.4 | 1.7 | 1.1 | +1.8% |
| Sillverton Industries | 3.2 | 17 | 6.3 | −1.4% |
| Hotel Polo Towers | 2.1 | 1.5 | 0.4 | −10.4% |
| Krishna Buildspace | 1.9 | 10 | 7.7 | +2.2% |
| Oravel Stays | 1.7 | 1.6 | 2.9 | +3.8% |
| Sagar Defence Engineering | 1.5 | 1.8 | 3.0 | +7.1% |
Sorted by the demand of the institutions, the three at the top are also the three best openings. Below 10 times the order breaks down completely: the last in the list opened 7.1% higher.
## A practical reading
- **All three groups high:** a gain is likely, and so is an empty allotment.
- **Retail high, institutions low:** the crowd likes a story that professionals do not. Be careful.
- **Institutions high, retail low:** rare and interesting. Carlsberg India comes closest here, with one winner among six applicants.
Thirteen rows are an observation, not a law.`,
'sme-vs-mainboard-listing-results': `
## The chance to take part
SME issues are small, so the draw can be hard even if few people apply. Eight published results from December 2026:
| SME IPO | Applications | Winners | Smallest application at the opening |
| Meta Tech Ventures | 21,991 | 342 | −₹49,280 |
| Alps Digital Devices | 9,976 | 666 | ₹0 |
| Ecofuel Systems India | 6,623 | 1,520 | −₹43,200 |
| Dasra Healthcare | 4,637 | 2,150 | −₹16,800 |
| Govindah Nutrition | 3,848 | 1,775 | −₹56,960 |
| Apar Advertisers | 2,741 | 261 | +₹16,000 |
| Maharaja Polyfab | 1,458 | 958 | ₹0 |
| Harit Industries | 910 | 910 | −₹14,400 |
Meta Tech Ventures is the most remarkable line: 64 people applied for each place, and the 342 winners were the ones who lost money.
## Why the same percentage hurts more
In a mainboard IPO a bad opening is annoying. In an SME IPO it can cost more than a month's salary within a minute, and with two lots you have only two decisions: sell one, or sell both.
## Before you take the label as an answer
There are poor companies on the mainboard and good ones on the SME platforms. The label tells you about the size of the ticket, the number of buyers and the amount of information. It does not tell you about the business. For that there is only [the prospectus](/guide/how-to-read-a-prospectus).`,
'what-one-ipo-application-earned': `
## The table nobody shows: with the draw included
A gain of ₹4,602 is worth little if only one applicant in 62 receives it. For 13 of the 18 IPOs the official result is published. We divided the gain of one lot by the number of applicants for each winner. This is what **one application was worth on average**:
| IPO | Gain of one lot | Chance | Worth on average |
| Carlsberg India | +₹2,940 | 1 in 6.1 | +₹484 |
| Sagar Defence Engineering | +₹1,071 | 1 in 2.2 | +₹483 |
| Anjali Labtech | +₹7,247 | 1 in 20.5 | +₹354 |
| Ujin Pharma | +₹1,170 | 1 in 3.6 | +₹328 |
| Oravel Stays | +₹577 | 1 in 2.1 | +₹279 |
| Svatantra Microfin | +₹272 | Everybody | +₹272 |
| Appl Containers | +₹558 | 1 in 4.0 | +₹141 |
| Atomberg Technologies | +₹4,602 | 1 in 62 | +₹74 |
| Supreet Chemicals | +₹1,155 | 1 in 17 | +₹69 |
| Krishna Buildspace | +₹329 | 1 in 6.7 | +₹49 |
| Sillverton Industries | −₹208 | 1 in 5.3 | −₹39 |
| Social Worth Technologies | −₹87 | Everybody | −₹87 |
| Hotel Polo Towers | −₹1,540 | Everybody | −₹1,540 |
**All 13 together: about +₹870.** Without the draw it would have been about ₹18,100.
## What this changes
- The star of the fortnight, Atomberg with +30.7%, was worth ₹74 for the average applicant. Sagar Defence with +7.1% was worth more than six times as much.
- One weak IPO in which everybody receives shares can eat up the average gain of many popular ones.
- Filtering out the bad ones matters more than catching the famous ones.
Charges and tax are not included, and 13 IPOs are a small number. The calculation itself you can repeat for every IPO: gain of a lot, divided by the number of applicants for each winner.`,
'ipos-that-listed-below-price': `
## Could you have known?
We look back with the knowledge of the result, which is easy. So we turned the question round: how many IPOs had the same warning sign and did **not** fall?
Of the 29 IPOs whose subscription we could confirm, 20 were subscribed less than 10 times. Eight of them opened lower, seven opened higher, the rest hardly moved. Weak demand is therefore no proof of a loss. It means that the odds were even, and that nobody in the market was in a hurry to buy.
## The losses in rupees
| IPO | Smallest application | Loss at the opening |
| Govindah Nutrition (SME) | ₹2,84,800 | ₹56,960 |
| Meta Tech Ventures (SME) | ₹2,46,400 | ₹49,280 |
| Ecofuel Systems India (SME) | ₹2,59,200 | ₹43,200 |
| Dasra Healthcare (SME) | ₹2,32,800 | ₹16,800 |
| Harit Industries (SME) | ₹2,88,000 | ₹14,400 |
| Hotel Polo Towers | ₹14,740 | ₹1,540 |
| Veritas Finance | ₹14,742 | ₹1,092 |
| Sillverton Industries | ₹14,976 | ₹208 |
| Social Worth Technologies | ₹14,857 | ₹87 |
The five SME rows together are ₹1,80,640. The four mainboard rows together are less than ₹3,000.
## If it happens to you
Nothing has to be decided at 10 o'clock. Ask the question you asked before applying: would you buy this company today at this price? If yes, a low opening changes little. If you only applied for a quick gain, the plan has failed, and waiting for "at least my money back" is a new bet, not a continuation of the old one.`,
'does-ipo-size-matter': `
## Size and the number of winners
A large issue has more lots, so more people receive shares. Two IPOs of December 2026 with almost the same number of retail applicants show it:
| | Atomberg Technologies | Carlsberg India |
| Issue size | ₹1,330 crore | ₹3,673 crore |
| Retail applications | 54.9 lakh | 52.5 lakh |
| Winners | 88,439 | 8,64,188 |
| Chance | 1 in 62 | 1 in 6 |
The size alone does not explain the factor of ten. Atomberg gave only about 10% of the issue to retail investors, Carlsberg India about 35%. Companies that miss SEBI's profit requirements may give them no more than 10%. [Investor categories](/guide/ipo-investor-categories) explains this rule.
## Three sizes that are easily confused
- **Issue size:** what is sold in the IPO.
- **Market value:** the price of all shares together, also of those that are not sold. It is usually several times larger.
- **Free float:** the shares that can really be traded after the listing.
An issue of ₹400 crore can belong to a company worth ₹1,600 crore. If you compare it with a competitor, use the market value.
## A quick test
Divide the market value by last year's profit. If a company asks for ₹1,600 crore and earned ₹40 crore, you pay 40 times its yearly profit. Now the size has become a statement about the price, and that can be compared. How to go on from there is in [valuation basics](/guide/ipo-valuation-basics).`,
'fresh-issue-and-offer-for-sale': `
## The same ₹500 crore, two results
A company has 10 crore shares and makes a profit of ₹50 crore. It sells shares at ₹100.
| | Fresh issue of ₹500 crore | Offer for sale of ₹500 crore |
| New shares | 5 crore | None |
| Shares afterwards | 15 crore | 10 crore |
| Money for the company | ₹500 crore | ₹0 |
| Profit per share, at first | ₹3.33 instead of ₹5 | ₹5 as before |
In the first case every share stands for a smaller piece, and the company has to earn something with the ₹500 crore to make up for it. In the second case nothing changes in the company. Only the name of the owner is another one.
This is why the profit per share should always be taken **after** the issue.
## Reading the objects
| The prospectus says | Ask |
| Repayment of loans | How much interest does that save each year? |
| A new factory | Is the land bought, are the machines ordered? |
| Working capital | Why does the normal business not pay for itself? |
| Acquisitions not yet identified | So nobody knows yet what the money is for |
| General corporate purposes | How large is this part? |
## Questions people ask
**Is a pure OFS a bad sign?** No. It is a change of owners. Look at who is leaving and how much they keep.
**Does the price fall because of new shares?** The price band already takes them into account. What counts is what the company does with the money.`,
'drhp-rhp-and-prospectus': `
## A calendar of papers
| Stage | Document | What you can do with it |
| Months before | DRHP | Get to know the business |
| A few days before | RHP and price band | Decide |
| After the close | Final prospectus | Keep it |
| After the allotment | [Basis of allotment](/guide/basis-of-allotment) | See the real chance |
## What changes between the draft and the RHP
Put both versions side by side and look at four places:
- **The size.** Has the offer been cut? This can be a sign of weak interest, or of a more modest price.
- **The split.** Is there suddenly more offer for sale and less fresh money?
- **The accounts.** A newer half-year is added. Did growth go on?
- **The risks.** New paragraphs are interesting, because somebody had a reason to write them.
## Questions people ask
**The DRHP was filed a year ago. Is the IPO dead?** Not necessarily. Companies wait for a better market. If they wait too long, they have to file again.
**Does a filed draft mean that the company is safe?** No. It means that somebody has written down the risks. Reading them is still up to you.
**Is there a short version?** Yes, an abridged prospectus comes with the application, and every prospectus starts with a summary. They are good for an overview, and the risk section in full is worth the extra quarter of an hour.`,
'anchor-investors': `
## An example of a list
Two invented anchor books of ₹120 crore each:
| Book A | Book B |
| 9 investors | 4 investors |
| Five well-known domestic mutual funds take 70% | No domestic mutual fund |
| The rest: an insurer and foreign pension funds | Three funds with unknown names take 90% |
| All pay the upper end of the band | All pay the upper end of the band |
The amount is the same, and both are "fully subscribed". Book A was bought by people who have to explain their decision to thousands of savers. About Book B you know little.
## Where to look more closely
- **The same scheme or many?** A fund house may take part with ten of its schemes. Count the houses, not the lines.
- **How large is the part of each?** Fifteen names with the smallest possible amount show politeness rather than conviction.
- **Did they come back?** If anchors also bid in the normal part for institutions, the demand there is high on the last day.
## Two dates for your calendar
Suppose the allotment was on 24 December 2026. Then the first half of the anchor shares becomes free on 23 January 2027 and the second half on 24 March 2027. If you still hold the share, do not be surprised by lively trading around these days.
## The short version
No anchors in a large IPO: ask why. Good anchors: a point in favour, one among several. [The checklist](/guide/ipo-checklist) has the others.`,
'ipo-lock-in-periods': `
## Work out the dates
For an IPO with its allotment on 24 December 2026:
| Group | Free from about |
| You | Listing day |
| Anchor investors, first half | 23 January 2027 |
| Anchor investors, second half | 24 March 2027 |
| Early investors, promoters above 20% | 24 June 2027 |
| Promoters, minimum contribution | 24 June 2028 |
## How big is the wave?
An example with 10 crore shares after the IPO:
- 2.5 crore were sold in the IPO. Of these, 0.6 crore went to anchors.
- 2.5 crore belong to funds from before the IPO.
- 5 crore belong to the promoters.
In January 0.3 crore shares become free, that is 3% of the company and hardly worth a thought. In June it is 2.5 crore of the funds alone. This is as much as was sold in the whole IPO, and the funds have been waiting to sell.
Look at the ratio between the shares that become free and those that are traded on a normal day. If it would take 100 trading days to sell them, the price will feel it.
## Questions people ask
**Does the price always fall when a lock-in ends?** No. Sometimes the market has expected it for weeks, and sometimes large holders sell to each other in one block.
**Can promoters sell earlier?** Not the locked shares. Exceptions and transfers within a group are described in the prospectus.
**Where do I see who still holds how much?** Listed companies publish their shareholding every quarter on the websites of the exchanges.`,
'ipo-valuation-basics': `
## One company, calculated through
An invented company before its IPO:
- Profit last year: ₹40 crore
- Shares before the IPO: 4 crore, so a profit of ₹10 per share
- Price: ₹200, and 1 crore new shares are added
| | Before the issue | After the issue |
| Shares | 4 crore | 5 crore |
| Profit per share | ₹10 | ₹8 |
| P/E at ₹200 | 20 | 25 |
| Value of the company | | ₹1,000 crore |
An advertisement may say "P/E of only 20". For you as a new owner 25 is the figure that counts.
## Now the comparison
| Company | P/E | Growth of profit | ROE |
| Our company | 25 | 12% a year | 14% |
| Competitor A | 22 | 15% | 18% |
| Competitor B | 30 | 25% | 21% |
| Competitor C | 16 | 5% | 11% |
It costs more than A, although A grows faster and earns more on its money. That does not make it a bad company, but it makes ₹200 a full price. At about ₹175 the P/E would be that of competitor A.
## Three ways to fool yourself
- Using the best year as if it were normal
- Comparing with the most expensive competitor only
- Saying "it is a growth company" without looking up how much it has grown
If you are not sure after this calculation, leave it. Not applying costs nothing.`,
'reading-ipo-financials': `
## Two companies with the same profit
Both are invented, both earned ₹30 crore last year.
| ₹ crore | Year 1 | Year 2 | Year 3 |
| **A** Revenue | 300 | 345 | 400 |
| A Profit | 21 | 25 | 30 |
| A Cash from operations | 19 | 27 | 28 |
| **B** Revenue | 280 | 290 | 400 |
| B Profit | 6 | 9 | 30 |
| B Cash from operations | 4 | −8 | −22 |
Company A grows by about 15% a year, and its profit arrives in the bank. Company B had two thin years and a brilliant one just before the IPO, while its cash flow turned negative. Perhaps customers have not paid yet, perhaps goods were pushed out before the year ended. There may be a good reason. It should be in the prospectus.
## Growth, margin, cash: three divisions
- **Growth:** this year's revenue divided by last year's. 400 by 345 is 1.16, so +16%.
- **Margin:** profit divided by revenue. 30 by 400 is 7.5%.
- **Quality:** cash from operations divided by profit. For A it is 0.93. Over three years it should be somewhere near 1. For B the three years together are negative.
## When the rules are different
- **Banks and lenders:** operating cash flow says little, because lending money is their business. Look at bad loans instead.
- **Young internet companies:** there may be no profit. Look at how fast the loss shrinks compared with revenue.
- **Builders and project firms:** revenue jumps with each completed project. Look at the order book.`,
'registrar-lead-manager-exchange': `
## Whom do I call? Five typical cases
| Problem | First address | Have ready |
| The mandate never came | Broker | Application number, UPI ID |
| The mandate is approved, but the app says "pending" | Broker, then your bank | Mandate number |
| The registrar's page finds no application | Broker | PAN, application number |
| Allotted, but no shares in the demat account on the evening before the listing | Registrar | Application number, demat number |
| Not allotted, and the money is still blocked | Bank | Mandate number, closing date |
Write, do not only call. A written question with numbers gets an answer that you can show later.
## Who earns from an IPO?
- The **lead managers** get a fee, usually a part of the amount raised. They want the issue to succeed.
- The **broker** earns when you trade later, which is why its app reminds you of every IPO.
- The **sellers** in an offer for sale get the largest sum.
None of this is forbidden or hidden. It only explains why nobody in this chain will advise you **not** to apply. That part is yours.
## Two misunderstandings
**"SEBI has approved the IPO, so it is safe."** SEBI looks at whether the company tells what it has to tell.
**"The registrar is known for giving many allotments."** The registrar does not decide how many shares there are or how many people apply. Lists of "lucky registrars" in chat groups are superstition.`,
'your-real-allotment-chance': `
## From the real draws
For a retail investor in December 2026, this is how the published figure and the real chance belonged together:
| IPO | Retail subscription | Applicants for each winner |
| Atomberg Technologies | 82.2 | 62.1 |
| Anjali Labtech | 26.5 | 20.5 |
| Supreet Chemicals | 20.1 | 16.7 |
| Carlsberg India | 7.9 | 6.1 |
| Krishna Buildspace | 7.7 | 6.7 |
| Sillverton Industries | 6.3 | 5.3 |
| Appl Containers | 4.9 | 4.0 |
| Ujin Pharma | 4.2 | 3.6 |
| Sagar Defence Engineering | 3.0 | 2.2 |
| Oravel Stays | 2.9 | 2.1 |
The right column is always smaller. On average it is about a fifth lower.
## What ten applications bring
| Chance in each IPO | At least one lot in ten tries |
| 1 in 2 | 99.9% |
| 1 in 6 | 84% |
| 1 in 15 | 50% |
| 1 in 62 | 15% |
## Is a better chance a better IPO?
Not at all. Everybody who applied for Hotel Polo Towers got shares, and they opened 10.4% lower. A high chance means that few others wanted the shares. Before you are happy about it, ask why.
The reverse also holds: if you only ever apply for the most popular IPOs, you will mostly get nothing. What an application was worth when both sides are counted is shown in [this calculation](/guide/what-one-ipo-application-earned).`,
'family-ipo-applications': `
## What four applications change
Take an IPO with a chance of 1 in 15 and a lot of ₹14,840.
| Applicants | Money blocked | At least one lot | On average |
| 1 | ₹14,840 | 6.7% | 0.07 lots |
| 2 | ₹29,680 | 12.9% | 0.13 lots |
| 4 | ₹59,360 | 24.1% | 0.27 lots |
One person who blocks ₹59,360 for four lots still has 6.7%. Four people with one lot each have 24.1% for the same money.
## A small list for the household
| | Papa | Mummy | Son |
| PAN | own | own | own |
| Demat account | own | own | own |
| Bank account | own | own | own |
| UPI ID | on own phone | on own phone | on own phone |
| Who approves the mandate? | himself | herself | himself |
The last line fails most often. If one person applies for everybody in the evening and the others do not see the mandate on their phones, three of four applications are invalid the next day.
## Questions people ask
**May I send my wife the money for her application?** Money can be given within a family. It has to be in **her** account before the application, and the tax rules for gifts and for the income from them apply. Ask a chartered accountant if larger sums are involved.
**Can two people use the same mobile number?** This depends on the bank and the UPI app. What counts for the application is that the account belongs to the person whose PAN is used.
**Do joint accounts work?** Often the first holder has to be the applicant. Ask the bank before, not after a rejection.`,
'upi-mandate-problems': `
## What the words in the UPI app mean
| Status | Meaning | What to do |
| Pending, requested | Waiting for you | Approve it if name, company and amount are right |
| Active, approved | The money is blocked | Nothing |
| Declined, failed | There is no valid application | Apply again in time |
| Expired | You were too late | Apply again if the IPO is still open |
| Executed | You received shares, the money was debited | Nothing |
| Revoked, completed | The block has ended | Nothing |
The names differ a little between apps.
## Check three things before you approve
- **The amount.** It is the lot times the upper price. For one lot of 56 shares at ₹265 it has to be ₹14,840, and not one rupee more.
- **The receiver.** The request names the IPO or the sponsor bank of the issue, not a private person.
- **The occasion.** Did you apply today? If not, decline it.
## A backup plan
Have two ways ready before you need them: a second UPI app with another own bank account, and the net banking page of your bank. On the last day of a popular IPO, one of them is often overloaded.
## After the closing day
A mandate that was approved in time stays active until the allotment. This is normal. If you receive nothing, the block ends by the second working day after the close. The entry in the app may stay longer: what counts is the available balance at the bank. See [blocked money](/guide/ipo-refund-and-blocked-money).`,
'cancel-or-change-ipo-application': `
## Good reasons to cancel
- You have read the risk section only now, and it frightens you.
- On the last day, the institutions have hardly bid.
- You need the money within the next ten days.
- You notice that you applied twice with the same PAN.
"The GMP has fallen by ₹3" is not on this list. If a change of ₹3 is enough to turn the decision, there was no decision.
## Cancel or leave it? An example
You applied for one lot of ₹14,840. It is the last day, the retail part stands at 0.6 times and the institutions at 0.4. Almost certainly you will receive the shares. Ask yourself: would I be content with them at −10%, that is with a loss of ₹1,484? If not, cancel now. Tomorrow you cannot.
With 30 times in the retail part, the question looks different. You will probably receive nothing, and cancelling only saves you three days of blocked money.
## After cancelling
- Check that the application is shown as cancelled, not just "requested".
- Look at the available balance on the next day.
- If you apply again, wait until the first application is really gone. Two active bids with one PAN endanger both.
## Questions people ask
**Does a cancelled application harm me later?** No. Nobody keeps score.
**Can I cancel after the allotment?** No. The shares are yours, and the only way out is to sell them on the exchange.`,
'shareholder-and-employee-quota': `
## Is the ticket worth it? A calculation
One share of the parent costs ₹400. The shareholder part is subscribed 10 times, the normal retail part 40 times. The lot costs ₹15,000, and you hope for +20%, so ₹3,000.
| | Retail only | Retail and shareholder part |
| Chance, roughly | 1 in 40 | 1 in 40 and 1 in 10 |
| Average value | ₹75 | ₹375 |
The second queue is worth about ₹300 here. If the parent share falls by 5%, you lose ₹20. That is a fair trade with **one** share. With a hundred shares bought "for the quota", the same fall costs ₹2,000, and the chance has not improved at all.
These figures are invented. The pattern is real: one share is enough, and more do not help.
## Dates that decide
- You have to hold the share on the date of the RHP, and it is not announced long in advance.
- A share bought today is in your demat account only on the next working day. Buying at the last minute is risky.
## Questions people ask
**Do I have to keep the share?** What counts is the date of the RHP. Afterwards you are free.
**I hold it through a mutual fund. Does this count?** No. The share has to be in your own demat account.
**Does the quota lower the price?** Normally not. Discounts exist sometimes for employees or retail investors, and the prospectus then says so.`,
'ipo-withdrawn-or-undersubscribed': `
## How close is close?
Look at the total, and then at where the weak spot is:
| IPO (December 2026) | Total | Institutions | HNI | Retail |
| Hotel Polo Towers | 1.12 | 2.14 | 1.53 | 0.36 |
| Svatantra Microfin | 2.45 | 5.36 | 1.68 | 1.13 |
| Social Worth Technologies | 2.84 | 7.30 | 2.15 | 0.60 |
In two of the three, retail investors wanted fewer shares than were meant for them. Institutions closed the gap. Hotel Polo Towers opened 10.4% lower, Social Worth Technologies 0.6% lower.
## What a cut tells you
Sometimes a company lowers the price band or the size shortly before or during the issue. This can be sensible: a realistic price is better than a failed IPO. But it also means that the first talks with large investors did not go well. Read the new papers, not the old ones.
## Questions people ask
**Do I get anything for the lost time?** No. You keep the interest on your savings account, and that is all.
**Can the company try again?** Yes, often after some months and at another price. The draft has to be still valid or filed anew.
**Is an IPO with exactly 1 time a bad one?** It is one without excitement. If you have read the prospectus and like the company, little demand has one advantage: you will receive your shares. Plan for a quiet or weak first day.`,
'tax-on-ipo-gains': `
## The same gain, three cases
You made ₹30,000 with IPO shares this year.
| Case | Tax, with 4% cess |
| All sold within 12 months | ₹30,000 × 20% = ₹6,000, plus ₹240: **₹6,240** |
| All sold after more than 12 months, no other gains | Below ₹1.25 lakh: **₹0** |
| ₹30,000 short-term gain and ₹12,000 short-term loss | ₹18,000 × 20% = ₹3,600, plus ₹144: **₹3,744** |
The third line shows why losses belong in the return, too. Who leaves them out pays ₹2,496 more here.
## What to write down
For each IPO keep one line: name, date of allotment, number of shares, issue price, date of sale, sale price, charges. Your broker has most of it in a yearly statement, but check the purchase price of IPO shares there: they did not come through the broker, so it can be missing or wrong.
## Does tax change the decision?
Seldom for a small gain. A share that you would sell at ₹800 should not be kept for a year only to save 7.5 percentage points of tax: a fall of 5% costs more than that saves.
The calculation: on a gain of ₹7,000, the difference between 20% and 12.5% is ₹525. A share lot of ₹21,600 loses that with a fall of 2.4%.
## Questions people ask
**Is tax due if I do not sell?** No. Only a sale makes a gain.
**The family applied with four PANs. Who pays?** Each person for the shares on their own PAN.`,
'ipo-scams': `
## Two messages, one of them real
| | Real | Fake |
| Text | "1 lot of (company) allotted. Shares will be credited before listing" | "You are selected! Pay ₹4,999 GST to release your shares in 2 hours" |
| Sender | Your depository, bank or broker | A mobile number or a strange email address |
| Asks for | Nothing | Money, a code, or a click |
| Hurry | None | Always |
Hurry is the surest sign. In a real IPO everything has happened before you hear of it, and no step depends on your answer.
## How a false app works
First a small "profit" is paid out, so that you believe in it. Then the stakes rise. The screen shows an account with lakhs of rupees, which exists nowhere but on that screen. When you want your money, a "tax", a "fee" and a "release charge" follow one another. Every payment leads to the next.
A simple test: real shares are in **your** demat account at NSDL or CDSL. You can look them up there, without the app of the dealer. What is not there does not exist.
## For parents and grandparents
Talk about it before it happens. Three sentences are enough:
- Nobody from a bank, from SEBI or from a registrar calls you because of an IPO.
- Never read out a code, not even to somebody who knows your PAN.
- If you are not sure, put the phone down and call me.
People who have lost money are often ashamed and keep silent for days. The first hours are the ones in which a payment can still be stopped.`,
'kostak-and-subject-to-sauda': `
## Who really wins? An example
You "sell" an application for ₹500 (kostak). You receive a lot of 27 shares at ₹539, and it opens at ₹807.
| | Amount |
| Gain at the opening | ₹7,247 |
| You have to hand over | ₹7,247 |
| You keep | ₹500 |
| Tax on the gain, on your PAN (20.8%) | ₹1,507 |
| Your result | **−₹1,007** |
You have taken part in one of the best IPOs of the month and lost money with it. Some buyers promise to cover the tax. Whether they do is known only months later, when the return is due.
If you receive nothing, you keep the ₹500. At a chance of 1 in 20 this happens nineteen times out of twenty. This is why the deal seems harmless for a long time.
## And for the buyer?
The buyer pays ₹500 for each of a hundred applications, ₹50,000 in all, and hopes that enough strangers keep their word on the day when a lot is worth ₹7,000. There is no paper that would force them to.
## A better use of the same idea
If you want many chances, [apply as a family](/guide/family-ipo-applications), openly and each person for themselves. If you want a sure small sum, leave the money in the bank. Both work without an agreement that nobody can enforce.`,
'pre-ipo-unlisted-shares': `
## What you would need to be right about
Suppose a share is offered to you at ₹900 before an IPO. Later the company comes to the market at ₹700, opens 20% higher at ₹840, and you may sell only after six months.
| | Price |
| You paid | ₹900 |
| Applicants in the IPO paid | ₹700 |
| Opening | ₹840 |
| You may sell | Six months later, at whatever the price is then |
The IPO is a success in every headline, and you are ₹60 below your purchase price on the first day without being able to act.
For a gain you have to be right about the company, about the price, about the date **and** about the mood half a year after the listing.
## Questions for the seller
- Who owns these shares today, and why do they sell?
- At what price did the last three deals take place, and who can confirm it?
- Will the shares be locked after an IPO, and until when?
- What does the company say about transfers? Some have a right to refuse them.
- Who gives me back my money if the shares do not arrive?
A serious seller has answers. A call centre has a deadline.
## The size of the difference
A gap of 5% between the buying and the selling price of a dealer is normal in this trade, and it can be much more. You start with this loss. In an IPO everybody pays the same price, and on the exchange you see buyers and sellers at any moment.`,
'new-sme-ipo-rules': `
## Before and after, in rupees
Take an SME share at ₹81 with a lot of 1,600 shares, so ₹1,29,600 for each lot.
| | Present rule | With the approved rule |
| Smallest application | 2 lots, ₹2,59,200 | One lot of this kind would be above ₹1 lakh |
| A fall of 20% costs | ₹51,840 | ₹25,920 |
| Selling a part | 1,600 shares at least | Any number of shares |
The risk of the company is exactly the same. Only the smallest possible bet is halved. The temptation is to take part twice as often.
## Why the number of owners matters
The issue will need at least 500 people who receive shares instead of 200. More owners mean more possible buyers and sellers on a normal day. This is probably the most useful change for small investors, and the one that is mentioned least.
## How to recognise which rules apply
Do not rely on the date of an article, including this one. Look at the order form of the IPO:
- Is the smallest application still two lots and above ₹2 lakh? Then the old rules apply.
- Does the prospectus name a market maker? Under the present rules it has to.
- The prospectus also says how the minimum subscription is secured.
## Should I wait for the new rules?
For an IPO that is open now, there is nothing to wait for. Its conditions are fixed in its prospectus. If ₹2.6 lakh is too much for you, the honest answer is not to borrow, but to let this one pass.`,
'ipo-checklist': `
## The list, filled in once
An invented example shows how short good answers can be:
| Question | Answer |
| What does it do? | Makes pumps for farms, sells through 900 dealers |
| Where does the money go? | 60% to the company for a second factory, 40% to a fund that leaves |
| Does it earn money? | Yes, ₹18, 22 and 27 crore. Cash flow positive in all years |
| Is the price fair? | P/E 24 after the issue, competitors 21 to 29 |
| Biggest risk? | A third of sales depends on one state's subsidy |
| Who else buys? | Four known mutual funds as anchors |
| Money and time? | ₹14,900, blocked for about a week |
| On listing day? | Keep above ₹0, sell if it opens more than 15% higher |
Ten minutes, eight lines. You may still be wrong, but you will know about what.
## The same list with warning lights
"They do something with AI." "The money goes to general purposes." "Profit only since last year." "No idea about competitors." "My colleague also applies." Each of these sentences alone is not a catastrophe. Three of them together are a no.
## Keep the sheet
Put it away and take it out again after six months. Where were you right? Which line had you skipped? People learn little from IPOs, because they only remember the result and not the reasons. Ten old sheets are worth more than any tip in a group.`,
'ipo-glossary': `
## Words that are often mixed up
| These two | The difference |
| Issue price and listing price | What applicants pay, and the first price on the exchange |
| Subscribed and allotted | Asked for, and received |
| Blocked and debited | Still yours but reserved, and gone |
| Registrar and broker | Draws the lots, and passes on your order |
| Draft and RHP | First version without a price, and the one to read |
| Issue size and market value | What is sold now, and what the whole company costs |
| GMP and listing gain | A rumour before, and a fact afterwards |
| Lot and share | The packet, and one piece in it |
## One IPO in these words
A company files a **DRHP**. Months later come the **RHP** and the **price band** of ₹252 to ₹265. One day before the opening, **anchor investors** buy their part. You apply for one **lot** of 56 shares at **cut-off** and approve the **mandate**, and ₹14,840 are **blocked**. The IPO closes with a **subscription** of 12 times. The **registrar** draws the lots, and you receive an **allotment**. On **T+3** the share has its **listing** at ₹280. Your gain is 56 times ₹15, so ₹840, before charges and tax.
If you understood every word in this paragraph, you know enough to read an IPO page without help.`,
'how-to-use-ipo-darpan': `
## Your first IPO in the app, step by step
- Open **Open/Closed** and tap a card. You see the price, the dates, the amount for one lot, and what the GMP would mean in rupees.
- Use the plus sign to see how the amount grows with more lots.
- Tap **Subscription** on the last day. The dots show how many of the applicants are likely to receive shares.
- Tap **More Info** for the company, the accounts and the prospectus.
- Mark the star, and the IPO waits for you under **Watchlist**.
- After the allotment, tap **Allotment** to check all saved PANs at once.
## How to read the bar on a card
The middle line is the offer price. Green to the right is a gain, red to the left a loss, and the scale ends at 60% on both sides. Before the listing the bar shows the GMP. Afterwards it shows the real opening, and a small ring marks what the last GMP had said. If ring and bar lie far apart, the grey market was wrong.
## Things you can change
- **All, Mainboard, SME** filters the list, and the app remembers it.
- **Date, GMP %, Subs** changes the order.
- The switch at the top changes between light and dark.
## Private by design
PANs stay on your device. If you change the phone, add them again. A login is only needed if the watchlist should be the same on several devices. More is in [Privacy](/privacy).`,
'basis-of-allotment': `
## Three real results from December 2026
| Retail part | Carlsberg India | Anjali Labtech | Atomberg Technologies |
| Valid applications | 52,47,607 | 54,13,958 | 54,93,580 |
| Received shares | 8,64,188 | 2,64,550 | 88,439 |
| One winner among | 6.1 | 20.5 | 62.1 |
| Published subscription | 7.9 times | 26.5 times | 82.2 times |
Three IPOs, almost the same number of applicants, and completely different chances. Only the number of lots was different. You cannot see this from the number of applications, and only roughly from the subscription.
## Counting check
In a fair draw the ratio has to be about the same in every line of the retail table. In the invented example above, 1,20,000 divided by 8,000 is 15, 20,000 divided by 1,333 is 15, and 10,000 divided by 667 is 15. Do the same with a real document. It takes two minutes and answers the question whether "the big ones always win" in this category. They do not.
## Questions people ask
**When does it come out?** Around the allotment, often a little later than the result for single PANs.
**Is my name in it?** No. It contains only groups and numbers.
**The ratio says 1 in 15, and I applied with three PANs. Why nothing?** Three tries at 1 in 15 bring at least one lot in about 19% of all cases. Nothing is the normal result.
**Does it exist for SME IPOs?** Yes, usually with fewer lines, because the applications are almost all of the same size.`,
};
