# Evaluation: slice round 3

- contract: slice
- round: 3
- verdict: PASS
- scores: function=4 clarity=4 design=3 originality=3 craft=3 truth=4
- p0: 0
- p1: 0
- stranger_test: PASS
- builder_model: unknown
- evaluator_model: evaluator

Scores are integers 1-5 using the anchors in `.opencode/skills/browser-verification/references/scoring.md`.
Thresholds: function>=4, clarity>=4, truth>=4, design>=3, originality>=3, craft>=3. PASS only if every threshold is met and p0=p1=0.

## Defects first

1. **P2 | `.hike-detail` `white-space: nowrap` collides into `"Show charges"` at `821px–960px` on the sample statement and at `1280px` on 4-digit price hikes** | `@media (min-width: 821px)` sets `white-space: nowrap` on `.hike-detail` (`src/index.css` lines 586–591) inside a grid track (`1.85fr` with `.ledger-row-main > * { min-width: 0; }`, line 463 & 469) that is narrower than the nowrap text string. On the sample statement (`$14.99 (Sep 3) → $17.99 (Oct 3)`, `248px` wide), `.hike-detail` extends past `.hike-cell` and overlaps the `"Show charges"` button across `821px–960px` (`+75px` past cell edge at `821px`, `+63px` at `850px`, `+42px` at `900px`, `+17px` at `960px`). At `1280x800`, 4-digit price hikes (`$1,200.00 (Aug 21) → $1,350.00 (Sep 21)`) also collide into `"Show charges"`, and at `900px`, `.price-cell` (`0.75fr`) collides into `+$150.00/mo ↑`. | Load sample statement at `850x800` or upload `big-hike.csv` (`$1,200.00` → `$1,350.00`) at `1280x800` / `900x800`. | `evidence/eval/slice-r3/hostile-sample-850.png`, `evidence/eval/slice-r3/hostile-hike-overlap-1280.png`, `evidence/eval/slice-r3/hostile-hike-overlap-900.png`
2. **P2 | Mixed-sign credit-card CSVs using `"PAYMENT - THANK YOU"` (hyphenated) or `"ONLINE PAYMENT"` still flip polarity when negative payments outnumber positive charges** | While Round 2's `AUTOPAY PAYMENT - THANK YOU` case now passes (`evidence/eval/slice-r3/edge-cc-autopay.png`), `NON_EXPENSE_PATTERN` (`src/lib/csvParser.ts` line 220: `/refund|credit|payment thank you|autopay|deposit|payroll|direct dep/i`) requires `"payment thank you"` without punctuation and omits `"online payment"` / `"pmt received"`. Uploading a credit-card CSV with 3 positive recurring `$12.00` charges and 4 negative `"PAYMENT - THANK YOU"` / `"ONLINE PAYMENT"` rows (`-400`, `-450`, `-380`, `-120`) flips `expensesAreNegative` to `true`, drops the real subscriptions, and flags `"Payment Thank You"` as a `$5,400.00/yr` subscription with a `+$50.00/mo ↑` price hike. | Upload a CSV with 3 recurring positive charges (`STREAMBOX PRO,12.00`) and 4 negative card payments (`PAYMENT - THANK YOU,-400.00`, `ONLINE PAYMENT,-380.00`, etc.). | `evidence/eval/slice-r3/hostile-cc-payment-hyphen.png`, `evidence/eval/slice-r3/eval-r3-results.json`
3. **P3 | Dropzone keyboard `Enter` gap and desktop `.merchant-sub` line wrap** | Tabbing to `#csv-upload` activates the file picker via `Space`, whereas pressing `Enter` on `<input type="file">` does not open the file chooser in Chromium (`enterOpensChooser: false` in `evidence/eval/slice-r3/eval-r3-results.json`). Also at `1280x800` and `1440x900`, `.merchant-sub` (`4 charges · Last 2026-11-03`) wraps `2026-11-03` onto a second line under `Last` because column 1 (`1.2fr`, ~`166px`) is narrower than the combined string (~`182px`). | Open landing page, Tab twice to `#csv-upload`, press `Enter`; or inspect `StreamBox Plus` row meta at `1440x900`. | `evidence/eval/slice-r3/03-sample-1440.png`, `evidence/eval/slice-r3/eval-r3-results.json`

## Contract checks

- **First-run landing & empty state** — **PASS**: At `1280x800`, 0 console/page errors, exact pitch (`"Find forgotten subscriptions and silent price hikes in your bank CSV—without sharing your bank login."`), privacy status (`"Processed in your browser — 0 bytes uploaded"`), solid `#00875A` (`rgb(0, 135, 90)`) `"Try Sample Statement"` button (`50px` tall, above the fold), secondary `"Upload bank CSV"` dropzone, no auth wall, and no pre-populated ledger. Evidence: `evidence/eval/slice-r3/01-landing-1280x800.png`, `evidence/eval/slice-r3/eval-r3-results.json`.
- **Instant sample statement audit & zero-upload proof** — **PASS**: Double-clicking `"Try Sample Statement"` loads in `82ms` with `0` outbound upload/API network requests, displaying `"Example statement (64 sample transactions)"`, `Annual Recurring Spend: $1,835.40/yr`, `Silent Price Hikes Found: 2`, `Projected Annual Savings: $0.00/yr`, and 9 unique subscriptions with no duplicates. Evidence: `evidence/eval/slice-r3/02-sample-doubleclick-1280.png`, `evidence/eval/slice-r3/eval-r3-results.json`.
- **Silent price-hike detection & non-hike accuracy** — **PASS**: `StreamBox Plus` shows crimson (`rgb(201, 42, 21)`, `5.49:1` on `#FFFFFF`) `+$3.00/mo ↑` and `$14.99 (Sep 3) → $17.99 (Oct 3)` in `Geist Mono` `tabular-nums` (`Monthly`), `CloudNote Pro` shows `+$5.00/mo ↑` and `$10.00 (Sep 7) → $15.00 (Oct 7)`, and the other 7 subscriptions show `No price change` with `Monthly`/`Quarterly` labels. Evidence: `evidence/eval/slice-r3/02-sample-doubleclick-1280.png`, `evidence/eval/slice-r3/03-sample-1440.png`.
- **Live cancellation savings toggle (on & off, multi-cadence math)** — **PASS**: Marking `StreamBox Plus` (`$17.99/mo` = `$215.88/yr`) and `Notion Plus` (`$36.00/qtr` = `$144.00/yr`) switches `aria-pressed="true"` (`rgb(0, 135, 90)`) and updates `Projected Annual Savings` to `$359.88/yr`; unmarking returns to `$0.00/yr`. Weekly (`52x`), Monthly (`12x`), Quarterly (`4x`), and Annual (`1x`) verified via `standard-multi-cadence.csv` (`$260 + $168 + $100 + $24 = $552.00/yr`). Evidence: `evidence/eval/slice-r3/04-multi-cadence-toggle.png`, `evidence/eval/slice-r3/06-custom-csv-upload.png`.
- **Expandable raw bank statement verification** — **PASS**: `"Show charges"` toggles `aria-expanded` `"false"` → `"true"`, displaying unedited CSV rows (`2026-08-03`, `STREAMBOX*PLUS 882`, `$14.99`, etc.), and collapses back to `"false"` on `"Hide charges"`. Evidence: `evidence/eval/slice-r3/05-expanded-charges.png`, `evidence/eval/slice-r3/stranger-03-charges-expanded.png`.
- **Standard CSV upload & honest computation** — **PASS**: Uploading `standard-multi-cadence.csv`, `neg-debit.csv` (with positive payroll), `debit-credit.csv` (separate Debit/Credit columns), `cc-refund.csv`, and Round 2's `cc-autopay.csv` runs with `0` outbound network calls, clears prior sample state and marked cancellations (`$0.00/yr`), hides `"Example statement"`, and computes exact totals. (See P2 Defect #2 for hyphenated `"PAYMENT - THANK YOU"` / `"ONLINE PAYMENT"` when negative payments >= positive charges.) Evidence: `evidence/eval/slice-r3/06-custom-csv-upload.png`, `evidence/eval/slice-r3/edge-cc-autopay.png`, `evidence/eval/slice-r3/eval-r3-results.json`.
- **Cancellation checklist download & zero-marked guard** — **PASS**: At 0 marked items, `"Download cancellation checklist"` is disabled (`opacity: 0.45`) with inline guidance (`Mark at least one subscription to download your checklist.`); when marked, downloads `.txt` matching only marked items, billing cycles, prices, and exact savings (`$284.00/yr` in `custom-checklist.txt`, `$395.88/yr` in `exported-leakledger-cancellation-checklist.txt`). Evidence: `evidence/eval/slice-r3/02-sample-doubleclick-1280.png`, `evidence/eval/slice-r3/custom-checklist.txt`, `evidence/eval/slice-r3/exported-leakledger-cancellation-checklist.txt`.
- **Plain-language glossary & visual direction** — **PASS**: Zero internal `SNAKE_CASE` tokens across all tested states, minimum rendered text `14px` (`0` elements `<14px`), `>=4.5:1` contrast across all controls (`#00875A` with `#FFFFFF` = `4.55:1`, `#C92A15` on `#FDF1EF` = `4.96:1`), `48px` metric scale, `tabular-nums` on numbers/dates, and `0` console/page errors. Evidence: `evidence/eval/slice-r3/latest.json`, `evidence/eval/slice-r3/eval-r3-results.json`.
- **Mobile (390px) layout & overflow** — **PASS**: Round 2 P1 overflow defects are resolved. Landing (`tryBtnRect.height=50`), sample ledger, expanded sample charges, 90-char unbroken merchant expanded raw charges (`.raw-charges-title` wraps cleanly), long-header Column Mapper (`selectsWidth=312` inside `376px` card), standard Column Mapper, and error banner all render with `scrollWidth=390` (`overflowX=false`) and `>=44px` tap targets. Evidence: `evidence/eval/slice-r3/mobile-01-landing.png`, `evidence/eval/slice-r3/mobile-02-ledger.png`, `evidence/eval/slice-r3/mobile-03-expanded.png`, `evidence/eval/slice-r3/mobile-04-long-merchant-expanded.png`, `evidence/eval/slice-r3/mobile-05-mapper-long-headers.png`, `evidence/eval/slice-r3/mobile-06-mapper-standard.png`, `evidence/eval/slice-r3/mobile-07-error.png`.
- **Keyboard-only navigation** — **PASS**: `Tab`/`Shift+Tab` traverses landing CTA, `#csv-upload` dropzone (`2px solid rgb(11, 11, 11)` focus ring), row `"Show charges"`, row `"Mark to cancel"`, `"Download cancellation checklist"`, and Column Mapper `<select>` controls + submit button with visible focus rings and zero focus traps; `Space` opens `#csv-upload` file picker and `Enter`/`Space` activates all buttons (see P3 note regarding `Enter` on `#csv-upload`). Evidence: `evidence/eval/slice-r3/stranger-focus-1-btn.png`, `evidence/eval/slice-r3/stranger-focus-2-dropzone.png`, `evidence/eval/slice-r3/eval-r3-results.json`.
- **Edge — Empty, header-only, or malformed file recovery** — **PASS**: Round 2 P1 defect is resolved. 0-byte CSV (uploaded over an active audit), headers-only CSV, binary `.png`, 2-column CSV, comma-containing `.txt` prose (`notes-with-comma.txt`), and 2-comma `.txt` prose (`prose-two-commas.txt`) all show the crimson `#C92A15` error banner, leave `0` partial ledger rows, and recover cleanly via `"Try Sample Statement"`. Evidence: `evidence/eval/slice-r3/edge-0byte-error.png`, `evidence/eval/slice-r3/edge-headers-only.png`, `evidence/eval/slice-r3/edge-non-csv-comma.png`, `evidence/eval/slice-r3/edge-two-column-csv.png`, `evidence/eval/slice-r3/hostile-prose-two-commas.png`.
- **Edge — Valid CSV with zero recurring subscriptions** — **PASS**: 6 one-off transactions render `0 recurring subscriptions detected`, `$0.00/yr`, and a `"Try Sample Statement"` button. Evidence: `evidence/eval/slice-r3/edge-zero-recurring.png`.
- **Edge — Unrecognized headers Column Mapper (happy path & invalid mapping)** — **PASS**: `Posted,Memo,Total` opens inline Column Mapper; duplicate columns and invalid date/amount columns show crimson validation errors; valid mapping closes mapper and renders `Valley Music Co` (`+$3.00/mo ↑`). Long unbroken headers no longer overflow at `1280x800` or `390x844`. Evidence: `evidence/eval/slice-r3/edge-mapper-open-1280.png`, `evidence/eval/slice-r3/edge-mapper-dup-error.png`, `evidence/eval/slice-r3/edge-mapper-type-error.png`, `evidence/eval/slice-r3/edge-mapper-success.png`, `evidence/eval/slice-r3/edge-mapper-long-header-1280.png`.
- **Edge — Large CSV responsiveness & browser refresh reset** — **PASS**: 6,000-row CSV (`375ms`, confirmed `"Scanning transactions..."` status via `MutationObserver`) and 60,000-row CSV (`524ms`) parse accurately without crashing; slow-network (`50 KB/s`, `400ms` latency) load completes in `2,612ms`; browser reload cleanly returns to empty landing page with `0` console/page errors. Hostile quoted commas/escaped quotes/BOM/US dates (`quoted-bom-usdate.csv`) and parentheses negatives (`paren-neg.csv`) also parse accurately. Evidence: `evidence/eval/slice-r3/edge-large-6000.png`, `evidence/eval/slice-r3/stranger-05-after-reload.png`, `evidence/eval/slice-r3/eval-r3-results.json`.

## Stranger test

Received only `https://creators-ai-winter-challenge.vercel.app` and the one-sentence pitch before reading contracts or code.
- **`+0.00s`–`+0.91s`**: Opened landing page (`stranger-01-landing.png`). Within 5 seconds, it clearly reads as a zero-upload browser bank CSV subscription and price-hike auditor, with a dominant `#00875A` `"Try Sample Statement"` button and `"Upload bank CSV"` dropzone. Pressed `Tab` twice: both controls showed crisp `2px solid rgb(11, 11, 11)` focus indicators (`stranger-focus-2-dropzone.png`).
- **`+0.91s`–`+1.77s`**: Clicked `"Try Sample Statement"`. Summary strip (`$1,835.40/yr`, `2`, `$0.00/yr`) and 9 subscriptions appeared (`stranger-02-sample-loaded-fold.png`), with `StreamBox Plus` (`+$3.00/mo ↑`) and `CloudNote Pro` (`+$5.00/mo ↑`) immediately visible at the top. Slight visual pause (<2s) noting `4 charges · Last` wrapped `2026-11-03` onto a second line on 1440px desktop, and `Download cancellation checklist` is disabled until an item is marked.
- **`+1.77s`–`+3.36s`**: Clicked `"Show charges"` on `StreamBox Plus` (`stranger-03-charges-expanded.png`), verified raw statement lines (`STREAMBOX*PLUS 882` `$14.99` → `STREAMBOX*PLUS 901` `$17.99`), marked `StreamBox Plus` and `CloudNote Pro` to cancel (`Projected Annual Savings` jumped to `$395.88/yr`, `stranger-04-two-marked-cancel.png`), downloaded `leakledger-cancellation-checklist.txt`, and reloaded page to verify clean reset (`stranger-05-after-reload.png`). Tested `390x844` mobile (`stranger-06-mobile-results.png`) with zero overflow.
- **Result**: **PASS** (completed core flow in ~2.4s interaction time, 0 wrong clicks, 0 incomprehensible terms).

## Design review

Against `design/direction.md` (`swiss-signal`) and `.opencode/skills/design-direction/references/slop-catalog.md`:
- **What is distinctive / works well**: Crisp `#F2F2F0` architectural paper ground with `#FFFFFF` ledger sheet and `#D4D4D0` hairline dividers, `#00875A` accent (`4.55:1` white-text contrast) and `48px` metric scale now matching `direction.md`, `Schibsted Grotesk` reading typography paired with `Geist Mono` `tabular-nums` strictly for numeric data (`0.4%` mono share on landing), and unmistakable crimson `#C92A15` price-hike markers.
- **Three most generic / "AI default" things observed**:
  1. **Empty `"Ready when you are"` bordered placeholder box** on landing (`01-landing-1280x800.png`), leaving the lower half of the viewport blank instead of tightening the first screen or previewing ledger column structure.
  2. **Black rounded-square `"LL"` monogram badge + boxed `"Example statement"` pill**, looking like a standard SaaS template header rather than an integrated editorial masthead/ledger rule.
  3. **Equal 3-column summary metric strip + twin outline buttons per row**, a standard SaaS KPI/table pattern.
- **Contradictions with direction**: `.hike-detail` `white-space: nowrap` overflows its cell and collides with `"Show charges"` at `821px–960px` on the sample statement (`hostile-sample-850.png`) and at `1280px` on 4-digit prices (`hostile-hike-overlap-1280.png`); `.merchant-sub` wraps `Last` away from `2026-11-03` on desktop.

## Truth review

- All metrics, billing-cycle multipliers (`52x`/`12x`/`4x`/`1x`), silent price-hike deltas, and exported `.txt` checklists are genuinely computed in-browser from the embedded 64-row sample CSV or user-uploaded CSVs, with `0` outbound upload/API network requests observed.
- Sample data is explicitly marked `Example statement (64 sample transactions)` and disappears immediately when a user uploads their own CSV.
- `python3 scripts/audit_claims.py` exited `0` (`CLAIMS AUDIT OK`), `python3 scripts/ui_lint.py` exited `0` (`UI LINT OK (0 warnings)`), and `npm test` passed `7/7` unit tests. (`project/claims.md` currently has no claim rows because public copy/README are written in later stages.)

## Measurements

- **`scripts/browser/probe.mjs` (`evidence/eval/slice-r3/latest.json`)**: `PROBE OK (0 warnings)` — **Desktop (`1440x900`)**: `loadMs=2311`, `consoleErrors=[]`, `badRequests=[]`, `overflowX=false` (`scrollWidth=1440`), `small12Share=0`, `small14Share=0`, `monoShare=0.0041`, `lowContrastShare=0`, `jargonCount=0`, `smallTargets=0`, `unnamedInteractive=0`; **Mobile (`390x844`)**: `loadMs=2287`, `consoleErrors=[]`, `badRequests=[]`, `overflowX=false` (`scrollWidth=390`), `small12Share=0`, `small14Share=0`, `lowContrastShare=0`, `jargonCount=0`, `smallTargets=0`.
- **Evaluator multi-state Playwright audit (`evidence/eval/slice-r3/eval-r3-results.json`)**: `0` console/page errors, `0` `<14px` text, `0` contrast failures `<4.5:1`, `0` horizontal scroll overflow at `390x844`, `1280x800`, and `1440x900` across all states (including 90-char merchant expanded view and long-header Column Mapper); **P2** `.hike-detail` text/button collision at `821px–960px` and 4-digit desktop prices, and **P2** polarity flip on hyphenated `"PAYMENT - THANK YOU"` / `"ONLINE PAYMENT"` mixed-sign CSVs.

## What to fix first

1. **Eliminate `.hike-detail` / `.price-cell` overlap (`src/index.css`)**: Switch `.ledger-row-main` to a stacked/2-column layout below `1000px` (raise the mobile/tablet breakpoint from `820px` to `980px` or allow `.hike-detail` to wrap below `1040px`) and widen the price/hike tracks (or give `.hike-cell` `minmax(270px, 1.9fr)` on wide viewports with `overflow-wrap: anywhere` fallback) so `Show charges` never overlaps `$14.99 (Sep 3) → $17.99 (Oct 3)` or 4-digit amounts.
2. **Broaden `NON_EXPENSE_PATTERN` (`src/lib/csvParser.ts`)**: Match hyphenated/punctuated credit-card payments and transfers (`/\b(refund|credit|payment[\s-]+thank\s+you|online\s+payment|autopay|pmt\s+received|deposit|payroll|direct\s+dep|cashback|reward)\b/i`) so real Chase/Amex/Citi payment rows never flip polarity.
3. **Desktop `.merchant-sub` nowrap & dropzone `Enter` parity (`src/index.css`, `src/App.tsx`)**: Give column 1 slightly more width (e.g. `1.4fr`) so `4 charges · Last 2026-11-03` sits on one line at `1280px`/`1440px`, and add an `onKeyDown` `Enter` trigger on the dropzone `<label>` so both `Enter` and `Space` open the file picker.

## Evidence

- `evidence/eval/slice-r3/latest.json`
- `evidence/eval/slice-r3/eval-r3-results.json`
- `evidence/eval/slice-r3/01-landing-1280x800.png`
- `evidence/eval/slice-r3/02-sample-doubleclick-1280.png`
- `evidence/eval/slice-r3/03-sample-1440.png`
- `evidence/eval/slice-r3/04-multi-cadence-toggle.png`
- `evidence/eval/slice-r3/05-expanded-charges.png`
- `evidence/eval/slice-r3/06-custom-csv-upload.png`
- `evidence/eval/slice-r3/custom-checklist.txt`
- `evidence/eval/slice-r3/exported-leakledger-cancellation-checklist.txt`
- `evidence/eval/slice-r3/stranger-01-landing.png`
- `evidence/eval/slice-r3/stranger-02-sample-loaded-fold.png`
- `evidence/eval/slice-r3/stranger-03-charges-expanded.png`
- `evidence/eval/slice-r3/stranger-04-two-marked-cancel.png`
- `evidence/eval/slice-r3/stranger-05-after-reload.png`
- `evidence/eval/slice-r3/stranger-06-mobile-results.png`
- `evidence/eval/slice-r3/stranger-focus-1-btn.png`
- `evidence/eval/slice-r3/stranger-focus-2-dropzone.png`
- `evidence/eval/slice-r3/edge-0byte-error.png`
- `evidence/eval/slice-r3/edge-headers-only.png`
- `evidence/eval/slice-r3/edge-non-csv-comma.png`
- `evidence/eval/slice-r3/edge-two-column-csv.png`
- `evidence/eval/slice-r3/edge-zero-recurring.png`
- `evidence/eval/slice-r3/edge-mapper-open-1280.png`
- `evidence/eval/slice-r3/edge-mapper-dup-error.png`
- `evidence/eval/slice-r3/edge-mapper-type-error.png`
- `evidence/eval/slice-r3/edge-mapper-success.png`
- `evidence/eval/slice-r3/edge-mapper-long-header-1280.png`
- `evidence/eval/slice-r3/edge-large-6000.png`
- `evidence/eval/slice-r3/edge-cc-autopay.png`
- `evidence/eval/slice-r3/hostile-cc-payment-hyphen.png`
- `evidence/eval/slice-r3/hostile-hike-overlap-1280.png`
- `evidence/eval/slice-r3/hostile-hike-overlap-900.png`
- `evidence/eval/slice-r3/hostile-sample-850.png`
- `evidence/eval/slice-r3/hostile-prose-two-commas.png`
- `evidence/eval/slice-r3/mobile-01-landing.png`
- `evidence/eval/slice-r3/mobile-02-ledger.png`
- `evidence/eval/slice-r3/mobile-03-expanded.png`
- `evidence/eval/slice-r3/mobile-04-long-merchant-expanded.png`
- `evidence/eval/slice-r3/mobile-05-mapper-long-headers.png`
- `evidence/eval/slice-r3/mobile-06-mapper-standard.png`
- `evidence/eval/slice-r3/mobile-07-error.png`
