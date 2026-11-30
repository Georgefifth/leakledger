# Spec: LeakLedger

## Users and stories
- As a college student or independent creator, I want to click one button to audit a sample 4-month bank statement so that I can see how LeakLedger detects forgotten subscriptions and silent price hikes in under 10 seconds without uploading my own data. Accepted when clicking "Try Sample Statement" renders 9 detected subscriptions, 2 silent price-hike alerts, and an annualized spend figure within 2 seconds.
- As a privacy-conscious bank customer, I want to drop my own bank or credit card CSV file into the browser so that my transactions are audited locally in memory with zero network uploads. Accepted when dropping a valid CSV parses rows client-side (0 outbound network requests) and displays recurring charges; if column headers are unrecognized, an inline column mapper lets me pick Date, Description, and Amount columns.
- As a user reviewing detected subscriptions, I want to toggle "Mark to cancel" on unwanted services so that I can immediately see my projected annual savings and download a plain-text or CSV cancellation checklist. Accepted when checking 2 subscriptions updates the "Annual savings if canceled" counter and "Download checklist" downloads a valid `.txt` action list.

## Core flow
1. Land on the clean Swiss-Signal ledger screen with a one-sentence explanation and a single dominant primary button: **Try Sample Statement** (plus a secondary CSV dropzone).
2. LeakLedger parses CSV rows locally in-browser (auto-detecting comma/semicolon delimiters, `Date`, `Description`/`Merchant`, and `Amount` or `Debit`/`Credit` columns).
3. The detection engine normalizes cryptic merchant descriptors (stripping `STRIPE *`, `AMZN*`, trailing IDs, store numbers), clusters transactions into billing cadences (Weekly, Monthly, Quarterly, Annual), and flags **silent price hikes** where recent charges exceed earlier charges for the same merchant.
4. The user reviews the audited subscription ledger, toggles **Mark to cancel** on any subscription to see live monthly and annual savings, and optionally exports a cancellation checklist or scrubbed CSV.

## Architecture
Smallest stack that works reliably offline and on any static host:
- **Vite + React 19 + TypeScript** (`runs in the browser`): Fast build, static bundle deployable anywhere with zero backend dependencies.
- **Client-side CSV & Subscription Engine** (`src/lib/csvParser.ts`, `src/lib/subscriptionEngine.ts`, `runs in the browser`): Pure TypeScript modules for CSV parsing, merchant name normalization, cadence interval clustering, and price-hike detection. Zero external APIs, zero `localStorage` persistence of sensitive user CSVs by default.
- **Vitest** (`local test runner`): Unit and fixture tests verifying CSV dialects, merchant normalization, cadence accuracy, and price-hike detection.

## Judge-runnability
- Public URL, no login: Static Vite build works directly in any browser with zero authentication, zero API keys, and zero server state.
- Local run:
  1. `npm install`
  2. `npm run build`
  3. `npm run dev`
- External services, their quotas and the fallback if they fail: None. Google Fonts (`Schibsted Grotesk` and `Geist Mono`) load via CSS with clean sans-serif / monospace fallbacks if offline.

## Data
- **Stored:** Nothing persisted on a server; all user CSV data stays strictly in React memory for the session.
- **Computed:** Normalized merchant names, billing cadence (`Monthly`, `Quarterly`, `Annual`, `Weekly`), average/latest charge, price-hike delta (`+$X.XX/mo` and `%`), confidence label (`High` / `Likely`), and projected annual savings.
- **Example data:** A realistic 64-row, 4-month bank statement CSV (`src/data/sampleStatement.ts`) clearly badged as **Example statement** in the UI, containing normal groceries/coffee noise alongside 9 recurring subscriptions and 2 silent price hikes.

## Risks
| Risk | Likelihood | Mitigation | Cut line |
|---|---|---|---|
| Real-world bank CSVs use varied column names or separate Debit/Credit columns | Medium | Auto-detect common bank header aliases + provide an inline 3-dropdown column mapper when headers are ambiguous | Drop multi-currency conversion; assume single currency per file (`$`) |
| Messy merchant strings fail to group together | Medium | Multi-pass normalizer (strip processor prefixes like `STRIPE *`, `SQ *`, `PAYPAL *`, trailing numbers/dates, and domain suffixes) + unit tests | Keep exact-prefix fallback grouping |
| Mobile 390px table overflow | Medium | Switch from wide ledger rows on desktop to stacked hairline-ruled rows at `<640px` | Collapse secondary transaction history behind a row toggle |

## Sponsor tool plan
none

## Out of scope
- Live bank connections (Plaid, Yodlee, Open Banking OAuth) or user accounts/cloud storage.
- Automated subscription cancellation via third-party APIs or email scraping.
- Multi-user household budgeting, net-worth tracking, or investment portfolio features.
- External LLM API calls (all parsing, normalization, and detection run deterministically in-browser).
