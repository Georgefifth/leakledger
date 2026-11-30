# Slice Notes: LeakLedger

## Screenshots (Desktop & Mobile)
1. `evidence/eval/slice-r3/desktop-fold.png` — Landing page at 1440px showing the Swiss Signal hero, pitch, privacy status, and dominant green "Try Sample Statement" button.
2. `evidence/eval/slice-r3/02-sample-doubleclick.png` — Audited sample statement showing 9 detected subscriptions, `$1,835.40/yr` recurring spend, `2` silent price hikes, and `Example statement (64 sample transactions)` badge.
3. `evidence/eval/slice-r3/mobile-fold.png` — Mobile 390px landing view with full-width 50px primary CTA and stacked CSV dropzone.
4. `evidence/eval/slice-r3/mobile-05-long-merchant.png` — Mobile 390px expanded raw-charges view on a long unbroken merchant string with zero horizontal overflow.
5. `evidence/eval/slice-r3/edge-column-mapper-success.png` — Audited ledger after mapping non-standard `Posted,Memo,Total` CSV headers.

## What is real
- 100% client-side CSV parsing (`src/lib/csvParser.ts`) supporting comma/semicolon/tab delimiters, quoted fields, US & ISO dates, mixed-sign bank/card polarity, and an inline Column Mapper for non-standard headers.
- Real merchant normalization, interval-cadence classification (`Weekly` 52x, `Monthly` 12x, `Quarterly` 4x, `Annual` 1x), and silent price-hike detection (`src/lib/subscriptionEngine.ts`) verified by 7 Vitest unit tests.
- Live cancellation savings simulator and downloadable `.txt` cancellation checklist.
- Zero outbound network requests during CSV auditing.

## What is stubbed
- Only the optional one-click `SAMPLE_STATEMENT_CSV` (`src/data/sampleStatement.ts`, 64 transactions) is pre-supplied for the instant demo path, and it is explicitly badged `Example statement (64 sample transactions)` in the UI and processed by the exact same parser and detection engine as user uploads.

## What we would change in Stage 4
- Fix the remaining P2/P3 polish items from Round 3 evaluation:
  1. Widen/adjust the `.ledger-row-main` responsive breakpoint (`~980px`) and allow `.hike-detail` to wrap below `1040px` so `821px–960px` viewports and 4-digit price hikes never collide with `"Show charges"`.
  2. Expand `NON_EXPENSE_PATTERN` in `src/lib/csvParser.ts` to cover hyphenated `"PAYMENT - THANK YOU"` and `"ONLINE PAYMENT"` card payments.
  3. Add a visible, keyboard-friendly dropzone trigger (`Enter` as well as `Space`) and prevent `Last 2026-11-03` from wrapping mid-phrase on desktop.
  4. Elevate the landing/editorial polish (tighter landing preview or statement-rule header) to push design & originality from 3 to 4+.

## 3 Honest weaknesses
1. Narrow-desktop (`821px–960px`) `.hike-detail` `white-space: nowrap` collides slightly with the `"Show charges"` button.
2. Hyphenated credit-card payment strings like `"PAYMENT - THANK YOU"` aren't yet matched by `NON_EXPENSE_PATTERN` when they outnumber positive charges.
3. The landing empty state (`Ready when you are`) is a bit sparse on 1280x800 compared to an editorial sample-row preview.
