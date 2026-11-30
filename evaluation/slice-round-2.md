# Evaluation: slice round 2

- contract: slice
- round: 2
- verdict: FAIL
- scores: function=3 clarity=4 design=3 originality=3 craft=2 truth=4
- p0: 0
- p1: 2
- stranger_test: PASS
- builder_model: unknown
- evaluator_model: evaluator

Scores are integers 1-5 using the anchors in `.opencode/skills/browser-verification/references/scoring.md`.
Thresholds: function>=4, clarity>=4, truth>=4, design>=3, originality>=3, craft>=3. PASS only if every threshold is met and p0=p1=0.

## Defects first

1. **P1 | Expanded long merchant title overflows 390px viewport and Column Mapper `<select>` controls overflow both 390px and 1280px** | Round 1 Defect #2 was only partially fixed. While `.merchant-name` and `.raw-charge-item` now wrap cleanly, `.raw-charges-title` (`src/index.css` lines 571–576: `Raw bank statement lines for ...`) has no `overflow-wrap: anywhere` / `word-break: break-word`, pushing past `.ledger-sheet` at `390x844` and forcing `document.documentElement.scrollWidth = 478` (`overflowX: true`). In addition, `.field-group` lacks `min-width: 0` and `.field-group select` lacks `width: 100%; max-width: 100%;` (`src/index.css` lines 283–304), causing long or unbroken column headers in the Column Mapper to blow `<select>` inputs far outside `.mapper-sheet` (`scrollWidth = 2093` at `1280x800`, `scrollWidth = 671` at `390x844`). | Upload a CSV with an 85+ character unbroken merchant string and click `"Show charges"` at `390x844`; or upload a non-standard header CSV with long column names (`Date_Of_Posting_In_Institution_Ledger_System,LongUnbrokenMerchantHeaderColumnNameWithoutSpacesForOverflowTesting,Amount_USD_Value`) at `1280x800` or `390x844`. | `evidence/eval/slice-r2/mobile-05-long-merchant.png`, `evidence/eval/slice-r2/edge-mapper-long-header-390.png`, `evidence/eval/slice-r2/edge-mapper-long-header-1280.png`
2. **P1 | Non-CSV `.txt` prose containing a comma (or any 2-column file) enters an impossible Column Mapper instead of showing an error banner** | `parseBankCsv` (`src/lib/csvParser.ts` line 279) only rejects `headers.length < 2` instead of requiring at least 3 columns (`headers.length < 3`). Uploading a 2-line plain-English `.txt` prose file that contains a comma (`"Hello, this is a plain text note with no tabular banking data whatsoever.\nJust two lines of prose."`)—or any 2-column CSV—triggers `"Map your CSV columns"` with only 2 column options instead of a crimson (`#C92A15`) error banner. Because `handleApplyMapping` requires 3 distinct columns, the user hits a dead-end mapper whose `<select>` box also overflows the card. | Upload `notes-with-comma.txt` containing `"Hello, this is a plain text note with no tabular banking data whatsoever.\nJust two lines of prose."` (or `ColA,ColB\n2026-09-01,-14.99`). | `evidence/eval/slice-r2/edge-non-csv.png`
3. **P2 | Mixed-sign CSV flips polarity when negative payments/credits equal or outnumber positive charges** | In `src/lib/csvParser.ts` lines 220–222, `expensesAreNegative = negCount >= posCount` counts refunds, credits, and autopayments before filtering them out, and `/refund|credit|payment thank you|deposit/i` is only checked in the `!expensesAreNegative` branch. While the Round 1 minority-refund case (`cc-refund.csv`: 4 positive charges + 1 negative `-6.50` refund) now passes, uploading a credit-card CSV with 3 positive recurring charges (`12.00`) and 4 negative credits/autopayments (`-400`, `-450`, `-380`, `-5`) flips `expensesAreNegative` to `true`, drops all real purchases, and reports `Autopay Payment Thank You` as a `$4,560.00/yr` subscription. | Upload a CSV with 3 positive recurring charges (`CLOUD MUSIC,12.00`) and 4 negative rows (`AUTOPAY PAYMENT - THANK YOU,-400.00`, etc.). | `evidence/eval/slice-r2/edge-cc-autopay.png`
4. **P2 | Accent hex (`#007a50` vs `#00875A`), `42px` vs `48px` metric scale, and desktop date/price-hike orphan line wraps remain unfixed** | `--accent` in `src/index.css` line 7 is still `#007a50` (`rgb(0, 122, 80)`) rather than `#00875A` specified in `contracts/slice.md` and `design/direction.md` (which achieves `4.55:1` contrast against `#FFFFFF`, passing `>=4.5:1`). `.metric-value` caps at `42px` (`clamp(32px, 3.6vw, 42px)`) rather than the `48px` hero figure scale in `design/direction.md`. At `1280x800` and `1440x900`, all 9 ledger rows wrap the 2-digit day onto an orphan line (`4 charges · Last 2026-11-\n03` when collapsed) and both price-hike explanations wrap the closing day/paren onto a second line (`$14.99 (Sep 3) → $17.99 (Oct\n3)`). | Click `"Try Sample Statement"` at `1280x800` or `1440x900` and inspect computed styles and row wrapping. | `evidence/eval/slice-r2/02-sample-doubleclick.png`, `evidence/eval/slice-r2/stranger-after-sample-desktop.png`

## Contract checks

- **First-run landing & empty state** — **PASS (with P2 accent hex note)**: At `1280x800`, 0 console/page errors, exact pitch (`"Find forgotten subscriptions and silent price hikes in your bank CSV—without sharing your bank login."`), privacy status (`"Processed in your browser — 0 bytes uploaded"`), solid green `"Try Sample Statement"` button (`50px` tall, above the fold; computed `#007a50` vs specified `#00875A`), secondary `"Upload bank CSV"` dropzone, no auth wall, no pre-populated ledger. Evidence: `evidence/eval/slice-r2/01-landing-1280x800.png`.
- **Instant sample statement audit & zero-upload proof** — **PASS**: Double-clicking `"Try Sample Statement"` renders in `76ms` with `0` outbound upload/API network requests, displaying `"Example statement (64 sample transactions)"`, `Annual Recurring Spend: $1,835.40/yr`, `Silent Price Hikes Found: 2`, `Projected Annual Savings: $0.00/yr`, and 9 unique subscriptions with no duplicates. Evidence: `evidence/eval/slice-r2/02-sample-doubleclick.png`.
- **Silent price-hike detection & non-hike accuracy** — **PASS**: `StreamBox Plus` displays crimson (`rgb(201, 42, 21)`) `+$3.00/mo ↑` with `$14.99 (Sep 3) → $17.99 (Oct 3)` in `Geist Mono` `tabular-nums` and `Monthly`; `CloudNote Pro` displays `+$5.00/mo ↑` with `$10.00 (Sep 7) → $15.00 (Oct 7)`; the remaining 7 subscriptions display `No price change`. Evidence: `evidence/eval/slice-r2/02-sample-doubleclick.png`.
- **Live cancellation savings toggle (on & off, multi-cadence math)** — **PASS**: Marking `StreamBox Plus` (`$17.99/mo` = `$215.88/yr`) and `Notion Plus` (`$36.00/qtr` = `$144.00/yr`) switches `aria-pressed="true"` (`rgb(0, 122, 80)`) and updates `Projected Annual Savings` immediately to `$359.88/yr`; unmarking returns to `$0.00/yr`. Verified Weekly (`52x`), Monthly (`12x`), and Annual (`1x`) math via `standard.csv` (`$260.00 + $168.00 + $24.00 = $452.00/yr`). Evidence: `evidence/eval/slice-r2/04-multi-cadence-toggle.png`, `evidence/eval/slice-r2/06-custom-csv-upload.png`.
- **Expandable raw bank statement verification** — **PASS**: Activating `"Show charges"` flips `aria-expanded` `"false"` → `"true"`, shows raw CSV strings (`2026-08-03`, `STREAMBOX*PLUS 882`, `$14.99`), and collapses cleanly back to `"false"` on `"Hide charges"`. Evidence: `evidence/eval/slice-r2/05-expanded-charges.png`.
- **Standard CSV upload & honest computation** — **PASS (with P2 mixed-sign autopay note)**: Uploading `standard.csv`, `negative-amounts.csv`, and Round 1's `cc-refund.csv` (`14.99, 14.99, 17.99, -6.50`) executes with `0` outbound requests, clears sample state and marked cancellations (`$0.00/yr`), hides `"Example statement"`, and computes exact totals (`$452.00/yr`, `$215.88/yr`). (See P2 Defect #3 when negative payments/credits equal or outnumber positive charges.) Evidence: `evidence/eval/slice-r2/06-custom-csv-upload.png`, `evidence/eval/slice-r2/edge-negative-amounts.png`, `evidence/eval/slice-r2/edge-cc-refund.png`.
- **Cancellation checklist download & zero-marked guard** — **PASS**: When 0 items are marked, `"Download cancellation checklist"` is `disabled=true` with visually disabled styling (`opacity: 0.45`, `#4e4e4a` text, `cursor: not-allowed`) and inline hint; when marked, downloads `.txt` matching only marked items, cadences, prices, and total annual savings (`$452.00/yr` in `custom-checklist.txt`, `$635.76/yr` in `stranger-checklist-download.txt`). Evidence: `evidence/eval/slice-r2/02-sample-doubleclick.png`, `evidence/eval/slice-r2/custom-checklist.txt`, `evidence/eval/slice-r2/stranger-checklist-download.txt`.
- **Plain-language glossary & visual direction** — **PASS**: Zero internal `SNAKE_CASE` tokens across all states, minimum rendered text `14px` (`0` elements `<14px`), `0` non-disabled contrast failures `<4.5:1`, `tabular-nums` on numbers/dates, `0` console/page errors. Evidence: `evidence/eval/slice-r2/latest.json`, `evidence/eval/slice-r2/02-sample-doubleclick.png`.
- **Mobile (390px) layout & overflow** — **FAIL**: Landing, standard ledger, expanded sample charges, and standard-header Column Mapper stack cleanly at `390x844` (`scrollWidth=390`, `>=44px` tap targets, `0` probe warnings); HOWEVER expanding `"Show charges"` on an unbroken merchant string overflows `390px` (`scrollWidth=478`) via `.raw-charges-title`, and long headers in Column Mapper overflow `390px` (`scrollWidth=671`). Evidence: `evidence/eval/slice-r2/mobile-01-landing.png`, `evidence/eval/slice-r2/mobile-02-ledger.png`, `evidence/eval/slice-r2/mobile-03-expanded.png`, `evidence/eval/slice-r2/mobile-04-mapper.png`, `evidence/eval/slice-r2/mobile-05-long-merchant.png`, `evidence/eval/slice-r2/edge-mapper-long-header-390.png`.
- **Keyboard-only navigation** — **PASS**: Round 1 focus defect on `"Upload bank CSV"` is fixed (`.file-input-overlay` covers the `428x86` dropzone and `.dropzone:focus-within` renders `2px solid rgb(11, 11, 11)`). `Tab`/`Shift+Tab` reaches all controls with visible outlines and zero traps; `Space` opens the file picker on `<input type="file">` (note: `Enter` does not trigger native `<input type="file">` in Chromium—adding an `Enter` key handler on the dropzone label would make both keys work); `Enter`/`Space` activates `"Try Sample Statement"`, `"Show charges"`, `"Mark to cancel"`, Column Mapper `<select>` + `"Run audit with these columns"`, and `"Download cancellation checklist"`. Evidence: `evidence/eval/slice-r2/kbd-focus-dropzone.png`, `evidence/eval/slice-r2/edge-column-mapper-success.png`.
- **Edge — Empty, header-only, or malformed file recovery** — **FAIL**: 0-byte file (over an active audit), headers-only CSV, binary `.png`, and comma-free `.txt` prose display the crimson error banner with zero partial rows and a working `"Try Sample Statement"` recovery button; HOWEVER a non-CSV `.txt` prose file containing a comma triggers the Column Mapper with overflowing `<select>` controls instead of the crimson error banner. Evidence: `evidence/eval/slice-r2/edge-0byte-error.png`, `evidence/eval/slice-r2/edge-headers-only.png`, `evidence/eval/slice-r2/edge-non-csv.png`.
- **Edge — Valid CSV with zero recurring subscriptions** — **PASS**: 6 one-off transactions display `0 recurring subscriptions detected`, `$0.00/yr`, and a `"Try Sample Statement"` action. Evidence: `evidence/eval/slice-r2/edge-zero-recurring.png`.
- **Edge — Unrecognized headers Column Mapper (happy path & invalid mapping)** — **PASS (with `<select>` overflow defect on long headers)**: `Posted,Memo,Total` opens inline Column Mapper; duplicate columns and non-date/non-numeric mappings show plain-English crimson validation errors; valid mapping renders `Valley Music Co` (`+$3.00/mo ↑`). (Long column headers overflow `<select>` past the card at `1280px` and `390px`.) Evidence: `evidence/eval/slice-r2/edge-column-mapper-invalid-dup.png`, `evidence/eval/slice-r2/edge-column-mapper-invalid-type.png`, `evidence/eval/slice-r2/edge-column-mapper-success.png`, `evidence/eval/slice-r2/edge-mapper-long-header-1280.png`.
- **Edge — Large CSV responsiveness & browser refresh reset** — **PASS**: 6,000-row and 60,000-row CSVs parse cleanly without crashing (`60,000` rows showed `"Scanning transactions..."` and finished in `394ms`), and browser refresh cleanly resets to the empty landing page with zero console errors. Slow-network (`50 KB/s`, `400ms` latency) load also succeeded cleanly in `2,541ms`. Evidence: `evidence/eval/slice-r2/edge-large-6000.png`.

## Stranger test

Received only `https://creators-ai-winter-challenge.vercel.app` and the one-sentence pitch before inspecting contracts or source code.
- **`+0.00s`–`+0.86s`**: Opened the landing page. In under 5 seconds, the product's purpose is clear: a warm-paper sheet asking to find forgotten subscriptions and silent price hikes from a bank CSV with zero uploads, offering a prominent green `"Try Sample Statement"` CTA and `"Upload bank CSV"` dropzone.
- **`+0.89s`–`+1.43s`**: Clicked `"Try Sample Statement"`. Summary strip (`$1,835.40/yr`, `2` hikes, `$0.00/yr` savings) and 9 detected rows loaded immediately, with `StreamBox Plus` (`+$3.00/mo ↑`) and `CloudNote Pro` (`+$5.00/mo ↑`) prioritized at the top in crimson. Brief visual hesitation (~2s) noticing that every row's ISO date (`2026-11-\n03`) and both price-hike sublines (`(Oct\n3)`) wrap their trailing digits onto a second line on desktop (`1440x900`).
- **`+1.79s`–`+2.47s`**: Clicked `"Show charges"` on `StreamBox Plus` (verified raw statement lines `STREAMBOX*PLUS 882` `$14.99` → `STREAMBOX*PLUS 901` `$17.99`), marked `StreamBox Plus` and `GymPass Metro` to cancel (`Projected Annual Savings` updated immediately to `$635.76/yr`), and downloaded `leakledger-cancellation-checklist.txt`.
- **Result**: **PASS** (completed core task in ~2 seconds of interaction, 0 wrong clicks, 0 confusing terms).

## Design review

Against `design/direction.md` (`swiss-signal`) and `.opencode/skills/design-direction/references/slop-catalog.md`:
- **What is distinctive / works well**: Cohesive `#F2F2F0` paper ground with `#FFFFFF` ledger sheet, `#D4D4D0` hairline rules, readable `Schibsted Grotesk` body text paired with `Geist Mono` `tabular-nums` reserved strictly for numeric data (`0.4%` mono share on landing), crisp disabled checklist button state, and clear crimson price-hike markers.
- **Three most generic / "AI default" things observed**:
  1. **Empty landing placeholder box (`Ready when you are`)**: Leaves half of the 1280×800 first screen empty below a single bordered card instead of showing a tighter composition or illustrative ledger header preview.
  2. **Generic `LL` black square logo + boxed `Example statement` pill**: Standard SaaS header icon and standalone bordered chip rather than integrating sample status into the ledger rule itself.
  3. **3-column equal KPI tile bar + twin outline row buttons**: Familiar SaaS metric strip and identical rounded `6px` button pairs on every row.
- **Contradictions with direction**: `--accent` is `#007a50` instead of `#00875A`; `.metric-value` caps at `42px` instead of `48px`; desktop ledger tracks wrap ISO-date day digits and price-hike closing dates onto orphan lines; `.raw-charges-title` and `.field-group select` break out of their containers on long strings.

## Truth review

- All metrics, cadence math, price-hike deltas, and exported checklist figures are genuinely computed client-side from either the embedded 64-row sample CSV or uploaded CSVs, with `0` outbound upload/API network requests observed.
- Sample data is clearly labelled `Example statement (64 sample transactions)` when active, and the badge clears immediately upon custom CSV upload.
- `python3 scripts/audit_claims.py` and `python3 scripts/ui_lint.py` both exited 0 (`CLAIMS AUDIT OK`, `UI LINT OK (0 warnings)`); `npm test` passed 6/6 tests. (Note: `project/claims.md` has no claim rows yet and `README.md` is not written until later stages.)

## Measurements

- **`scripts/browser/probe.mjs` (`evidence/eval/slice-r2/latest.json`)**: `PROBE OK (0 warnings)` — **Desktop (`1440x900`)**: `loadMs=2745`, `consoleErrors=[]`, `badRequests=[]`, `overflowX=false` (`scrollWidth=1440`), `small12Share=0`, `small14Share=0`, `monoShare=0.0041`, `lowContrastShare=0`, `jargonCount=0`, `smallTargets=0`; **Mobile (`390x844`)**: `loadMs=2259`, `consoleErrors=[]`, `badRequests=[]`, `overflowX=false` (`scrollWidth=390`), `small12Share=0`, `small14Share=0`, `lowContrastShare=0`, `jargonCount=0`, `smallTargets=0`.
- **Evaluator multi-state Playwright audit**: `0` console/page errors, `0` `<14px` text, `0` contrast failures `<4.5:1` across all states; **FAIL** on `390x844` overflow when `"Show charges"` is expanded on a long unbroken merchant (`scrollWidth=478`), **FAIL** on Column Mapper `<select>` overflow with long headers (`scrollWidth=2093` at `1280px`, `671` at `390px`), and **FAIL** on non-CSV `.txt` prose containing a comma entering the Column Mapper instead of showing an error banner.

## What to fix first

1. **Fix remaining text/select overflow (`src/index.css`)**: Add `overflow-wrap: anywhere; word-break: break-word;` to `.raw-charges-title`, add `min-width: 0;` to `.field-group`, and add `width: 100%; max-width: 100%; min-width: 0;` to `.field-group select` so neither expanded raw charge headers nor long CSV headers overflow `390px` or `1280px`.
2. **Reject `<3`-column files and non-CSV prose before Column Mapper (`src/lib/csvParser.ts`)**: Require `headers.length >= 3` before entering `needs_mapping` (since Date, Description, and Amount require 3 distinct columns), and check that at least one row has a parseable date or dollar-like numeric column before opening the mapper so comma-containing `.txt` prose shows the crimson error banner instead.
3. **Fix mixed-sign polarity heuristic and desktop typography polish (`src/lib/csvParser.ts`, `src/index.css`)**: Exclude `/refund|credit|payment thank you|autopay|deposit/i` rows before counting `negCount` vs `posCount` (and filter those rows in both sign modes) so credit-card autopayments never flip into fake subscriptions; adjust `--accent` to `#00875A` (contrast `4.55:1` on white) and `.ledger-row-main` column widths / `white-space: nowrap` on ISO dates so `2026-11-03` and `(Oct 3)` stay on one line on desktop.

## Evidence

- `evidence/eval/slice-r2/latest.json`
- `evidence/eval/slice-r2/01-landing-1280x800.png`
- `evidence/eval/slice-r2/02-sample-doubleclick.png`
- `evidence/eval/slice-r2/04-multi-cadence-toggle.png`
- `evidence/eval/slice-r2/05-expanded-charges.png`
- `evidence/eval/slice-r2/06-custom-csv-upload.png`
- `evidence/eval/slice-r2/custom-checklist.txt`
- `evidence/eval/slice-r2/stranger-after-sample-desktop.png`
- `evidence/eval/slice-r2/stranger-checklist-download.txt`
- `evidence/eval/slice-r2/kbd-focus-dropzone.png`
- `evidence/eval/slice-r2/mobile-01-landing.png`
- `evidence/eval/slice-r2/mobile-02-ledger.png`
- `evidence/eval/slice-r2/mobile-03-expanded.png`
- `evidence/eval/slice-r2/mobile-04-mapper.png`
- `evidence/eval/slice-r2/mobile-05-long-merchant.png`
- `evidence/eval/slice-r2/desktop-long-merchant.png`
- `evidence/eval/slice-r2/edge-0byte-error.png`
- `evidence/eval/slice-r2/edge-headers-only.png`
- `evidence/eval/slice-r2/edge-non-csv.png`
- `evidence/eval/slice-r2/edge-zero-recurring.png`
- `evidence/eval/slice-r2/edge-column-mapper-invalid-dup.png`
- `evidence/eval/slice-r2/edge-column-mapper-invalid-type.png`
- `evidence/eval/slice-r2/edge-column-mapper-success.png`
- `evidence/eval/slice-r2/edge-mapper-long-header-1280.png`
- `evidence/eval/slice-r2/edge-mapper-long-header-390.png`
- `evidence/eval/slice-r2/edge-large-6000.png`
- `evidence/eval/slice-r2/edge-negative-amounts.png`
- `evidence/eval/slice-r2/edge-cc-refund.png`
- `evidence/eval/slice-r2/edge-cc-autopay.png`
