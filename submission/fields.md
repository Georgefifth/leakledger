# Devpost submission fields

One final value per field, ready to paste.

## Project name
LeakLedger

## Elevator pitch
LeakLedger helps students and creators uncover forgotten subscriptions and silent price hikes from bank CSVs—running 100% in browser memory with zero bank logins.

## About the project
### Inspiration
Students and independent creators lose hundreds of dollars a year to forgotten subscriptions and silent price increases (`$10 -> $15/mo`). Existing subscription trackers ask you to hand over your banking credentials via Plaid or upload private statements to cloud servers—so most people never audit their statements at all.

### What it does
LeakLedger is a zero-login, browser-local bank statement auditor:
- **Instant 10-second demo:** Click **Try Sample Statement** to audit 64 realistic bank transactions in browser memory, surfacing **9 subscriptions ($1,835.40/yr)** and **2 silent price hikes** (`+$3.00/mo` and `+$5.00/mo`).
- **Private CSV upload & column mapper:** Drop any bank or credit card CSV (comma, semicolon, or tab delimited). Unrecognized headers open an inline Column Mapper for Date, Description, and Amount.
- **Price-hike alerts & raw verification:** Crimson delta markers show exact before/after prices and dates, and clicking **Show charges** reveals the raw unedited CSV lines.
- **Filter, simulate, export:** Filter to **Price hikes only**, toggle **Mark to cancel** to watch projected annual savings update live, and download a plain-text cancellation checklist (`.txt`) or RFC-4180 summary CSV (`leakledger-subscriptions.csv`).

### How we built it
LeakLedger is built with **React 19**, **TypeScript**, and **Vite** (`src/App.tsx`, `src/lib/csvParser.ts`, `src/lib/subscriptionEngine.ts`), styled in a light Swiss-editorial layout (`Schibsted Grotesk` and `Geist Mono` with `tabular-nums`). All CSV parsing, merchant normalization, billing-cycle clustering (`Weekly`, `Monthly`, `Quarterly`, `Annual`), and price-hike detection run deterministically in browser memory with zero backend servers or external APIs. The core engine is verified with 8 **Vitest** unit tests (`src/lib/leakledger.test.ts`).

### Challenges we ran into
- **Mixed-sign bank vs. credit card CSVs:** Credit card exports often list charges as positive numbers and payments/refunds (`PAYMENT - THANK YOU`, `ONLINE PAYMENT`) as negative numbers. We fixed polarity detection to exclude payment/refund rows before determining expense sign.
- **Overflow on unbroken bank descriptors:** Long cryptic merchant strings without spaces can push CSS Grid buttons off-screen on 390px mobile viewports; adding `min-width: 0` and `overflow-wrap: anywhere` kept every viewport clean.

### Accomplishments that we're proud of
- **Zero-upload privacy:** 100% client-side in browser memory with zero outbound upload requests (`src/lib/csvParser.ts`).
- **Verified core math:** Sample statement audits 64 transactions into 9 subscriptions (`$1,835.40/yr`) and 2 silent price hikes (`npm test`).
- **Clean exports:** Supports CSV export (`leakledger-subscriptions.csv`) and cancellation checklist (`.txt`) (`src/lib/subscriptionEngine.ts`).

### What we learned
Real-world bank CSVs vary wildly in delimiter, date format, sign convention, and column names. Testing against hostile edge cases—0-byte files, comma-containing prose, 4-digit prices, and 390px screens—made the parser and layout resilient.

### What's next
- Support European comma-decimal formatting (`-14,99`) in semicolon-delimited CSVs.
- Add optional local-only rule customization for custom merchant aliases.

## Built with
react, typescript, vite, vitest, css

## Try it out
- Live: https://creators-ai-winter-challenge.vercel.app
- Code: https://github.com/Georgefifth/leakledger
- Judge instructions: Open https://creators-ai-winter-challenge.vercel.app and click "Try Sample Statement" on the first screen. No login, no API key, and no setup required.

## Video
Ready for YouTube upload: `submission/assets/demo.mp4` (110.5s, 1080p30 H.264, narrated demo of the live app).

## Image gallery
| File | Caption (max 150 chars) |
|---|---|
| submission/assets/thumbnail.png | LeakLedger: zero-login bank CSV subscription and silent price-hike auditor. |
| submission/assets/gallery-01.png | Landing screen with one-click Sample Statement audit and zero-upload pledge. |
| submission/assets/gallery-02.png | Audited sample statement: 9 subscriptions ($1,835.40/yr) and 2 silent price hikes. |
| submission/assets/gallery-03.png | Price-hike filter active with two items marked to cancel ($395.88/yr saved). |
| submission/assets/gallery-04.png | Responsive 390px mobile view with expanded raw charges and 44px+ tap targets. |

## How we used sponsor tools
None required for this hackathon (open-theme, no mandatory sponsor tools).

## Bonus items
- **Theme-Based Special Recognition** (`Best User Experience`, `Best Design & Creativity`, `Best Problem-Solving Idea`): Targeted through the Swiss-editorial layout, 10-second instant demo, and zero-login privacy design.
- **Participation Rewards**: Eligible upon completing the Devpost submission before the deadline.

## Notes for judges (private)
- No login or API keys needed. Click **Try Sample Statement** at https://creators-ai-winter-challenge.vercel.app for an instant audit of 64 sample transactions (`Example statement` badge), or drop any bank CSV.
- Known limit: Currently expects dot-decimal amounts (e.g. `14.99`); comma-decimal European exports (`14,99`) are listed under What's next.
