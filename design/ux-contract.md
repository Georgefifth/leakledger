# UX contract: LeakLedger

This is the acceptance contract for the front end. The evaluator grades the product against it.

## Screens
One primary workspace screen with progressive disclosure (landing state -> audited ledger state, plus an inline column-mapper state only when an uploaded CSV has unrecognized headers).

| Screen / State | Purpose in a sentence | Primary action (verb phrase) | Reached from |
|---|---|---|---|
| Landing (empty) | Explain LeakLedger in one sentence and let the visitor audit a sample statement or drop a CSV. | Try Sample Statement | Initial page load |
| Audited Ledger | Show detected recurring subscriptions, silent price hikes, and let the user mark items to cancel. | Download cancellation checklist | Clicking "Try Sample Statement" or uploading a valid CSV |
| Column Mapper (fallback) | Let the user map unrecognized CSV columns to Date, Description, and Amount. | Run audit with these columns | Uploading a CSV whose headers cannot be auto-detected |

## First 30 seconds
- 0-5s: The visitor sees "Find forgotten subscriptions and silent price hikes in your bank CSV—without sharing your bank login." and a single green button **Try Sample Statement** (plus a secondary CSV dropzone).
- 5-15s: They click **Try Sample Statement**. Within 1 second, 64 realistic bank transactions are parsed locally in-browser and an **Example statement** badge appears at the top of the ledger.
- 15-30s: They see **$1,835.40/yr** in recurring spend, **2 silent price hikes** highlighted in crimson (`+$3.00/mo ↑` on StreamBox Plus and `+$5.00/mo ↑` on CloudNote Pro), and toggle **Mark to cancel** on two items to watch **Annual savings** jump immediately.

## Plain-language glossary
| Internal concept | What the UI says | Where |
|---|---|---|
| `normalizedMerchant` | Merchant | Ledger table column |
| `cadenceDays` | Billing cycle (Monthly / Quarterly / Annual / Weekly) | Ledger row & summary |
| `priceHikeDelta` | Price increased (+$3.00/mo since Sep) | Price-hike badge on row |
| `isExampleData` | Example statement (64 sample transactions) | Top audit banner |
| `markedForCancellation` | Mark to cancel | Action toggle on each row |
| `outboundNetworkCalls` | Processed in your browser — 0 bytes uploaded | Privacy status line |

## States
| Screen | Empty | Loading | Success | Error / bad input |
|---|---|---|---|---|
| Landing / Audit Workspace | Clear prompt explaining what happens when a CSV is loaded, with **Try Sample Statement** button and CSV dropzone. | Inline status ("Scanning transactions...") shown if parsing >1s (instant for typical CSVs). | Audit summary strip + hairline-ruled subscription ledger + expandable raw transaction rows + **Download cancellation checklist** button. | Plain-English banner explaining what went wrong (e.g., "This file doesn't look like a CSV with dates and amounts. Your data stayed in your browser.") + button to load the sample statement or try another file. |

## Mobile (390px)
At 390px wide, there is zero horizontal scrolling. The hero stacks vertically with the **Try Sample Statement** button full-width (48px height). The 3-metric summary strip stacks cleanly. Each subscription in the ledger renders as a clean hairline-separated block with the merchant name, billing cycle, latest amount, price-hike alert, and a 44px-tall **Mark to cancel** button.

## Stranger test
The evaluator receives ONLY the live URL and the one-sentence pitch. Task: "Find which subscriptions silently raised their price in the sample statement, mark one to cancel, and check how much you save per year."
Pass = completes it in under 2 minutes with no more than 1 hesitation (a pause over 5 seconds or a wrong click).
