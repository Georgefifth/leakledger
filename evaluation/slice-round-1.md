# Evaluation: slice round 1

- contract: slice
- round: 1
- verdict: FAIL
- scores: function=3 clarity=4 design=3 originality=3 craft=3 truth=4
- p0: 0
- p1: 3
- stranger_test: PASS
- builder_model: unknown
- evaluator_model: evaluator

Scores are integers 1-5 using the anchors in `.opencode/skills/browser-verification/references/scoring.md`.
Thresholds: function>=4, clarity>=4, truth>=4, design>=3, originality>=3, craft>=3. PASS only if every threshold is met and p0=p1=0.

## Defects first

1. **P1 | Missing visible focus indicator on "Upload bank CSV" dropzone (and 1x1px tap-target probe warning)** | On landing, `<input id="csv-upload" type="file">` uses `.file-input-hidden` (`width: 1px; height: 1px; clip: rect(0,0,0,0)`) inside `<label className="dropzone">`, and `.dropzone` has no `:focus-within` / `:has(:focus-visible)` focus outline. Pressing `Tab` from `"Try Sample Statement"` places `document.activeElement` on the 1x1px hidden input (`rect: x=924, y=215`), leaving zero visible focus indicator on screen. It also causes `scripts/browser/probe.mjs` to emit `WARN tap-targets mobile: 1/2 tap targets are smaller than 40x32px`. | Open `https://creators-ai-winter-challenge.vercel.app`, press `Tab` twice, and inspect the dropzone (`Space` opens the file picker, confirming the control is focused while visually unmarked). | `evidence/eval/slice-r1/kbd-focus-file-input.png`, `evidence/eval/slice-r1/latest.json`
2. **P1 | Unbroken merchant strings clip `"Mark to cancel"` and charge amounts off-screen at 390px and 1280px** | Neither `.ledger-row-main`, `.merchant-name`, nor `.raw-charge-item` sets `min-width: 0` or `overflow-wrap: anywhere`. When a CSV contains a long unbroken bank descriptor (`85+` characters without spaces), the CSS Grid track expands beyond `390px` on mobile (pushing `.btn-cancel-toggle` `"Mark to cancel"` out to `right: 598px`) and past the ledger sheet on desktop (truncating `$19.99` raw amounts down to `$`). Because `html, body` sets `overflow-x: hidden`, `document.documentElement.scrollWidth` stays `390` / `1280` while controls and amounts are silently clipped off-screen. | Upload a CSV with an unbroken merchant descriptor (`SUPERLONGUNBROKENMERCHANTIDENTIFIERSTRINGWITHOUTANYSPACESATALL_SUBSCRIPTION_BILLING_REF_0000000000000123456789`) and click `"Show charges"` at `390x844` and `1280x800`. | `evidence/eval/slice-r1/mobile-05-long-merchant.png`, `evidence/eval/slice-r1/desktop-long-merchant.png`
3. **P1 | Credit-card CSVs with positive charges and a negative refund/payment drop all real charges** | In `src/lib/csvParser.ts`, `buildTransactionsFromColumns` computes `hasNegatives = rawParsed.some((r) => r.signedAmount < 0)` and discards all positive rows whenever any negative row exists. When a standard positive-debit credit-card CSV includes 3 recurring charges (`14.99`, `14.99`, `17.99`) and a single negative refund (`-6.50`), LeakLedger discards all 3 positive subscription charges and misleads the user with `Audited ... (1 transactions)`, `0 recurring subscriptions detected`, and `$0.00/yr`. | Upload a `Date,Description,Amount` CSV with recurring positive amounts (`14.99`, `14.99`, `17.99`) and one negative refund (`-6.50`). | `evidence/eval/slice-r1/edge-cc-refund.png`
4. **P2 | Disabled `"Download cancellation checklist"` button looks visually enabled** | When 0 items are marked to cancel, `<button className="btn-secondary" disabled>` renders with `opacity: 1`, `color: rgb(11, 11, 11)`, `borderColor: rgb(11, 11, 11)`, `backgroundColor: rgb(255, 255, 255)`, and `cursor: pointer` because `.btn-secondary:disabled` has no CSS rule in `src/index.css`. Although the inline hint text explains to mark at least one subscription, the button visually mimics the active row action buttons and invites dead clicks. | Click `"Try Sample Statement"` and inspect `"Download cancellation checklist"` before marking any item. | `evidence/eval/slice-r1/stranger-sample-desktop.png`
5. **P2 | Accent hex discrepancy (`#007a50` vs `#00875A`), `32px` metric scale, and `(Oct 3)` orphan wrap** | `contracts/slice.md` and `design/direction.md` specify `#00875A` for the primary CTA and active cancel toggles, whereas the live CSS computes `rgb(0, 122, 80)` (`#007a50`). Metric values render at `32px` instead of the `48px` hero figure scale in `design/direction.md`. On desktop `1280px`/`1440px`, the price-hike detail string `$14.99 (Sep 3) → $17.99 (Oct 3)` wraps `(Oct 3)` onto an orphan second line inside the `1.3fr` grid column. | Inspect computed styles on `"Try Sample Statement"` and inspect the `StreamBox Plus` / `CloudNote Pro` hike columns at `1280x800` / `1440x900`. | `evidence/eval/slice-r1/01-landing-1280x800.png`, `evidence/eval/slice-r1/stranger-sample-desktop.png`

## Contract checks

- **First-run landing & empty state** — **PASS (with accent hex note)**: At `1280x800`, 0 console/page errors, exact pitch and privacy copy (`Processed in your browser — 0 bytes uploaded`), solid green `"Try Sample Statement"` button (`50px` tall, above the fold, though computed `#007a50` instead of `#00875A`), secondary `"Upload bank CSV"` dropzone, no auth wall, no pre-populated ledger. Evidence: `evidence/eval/slice-r1/01-landing-1280x800.png`.
- **Instant sample statement audit & zero-upload proof** — **PASS**: Double-clicking `"Try Sample Statement"` triggers 0 outbound network requests, renders `"Example statement (64 sample transactions)"`, `Annual Recurring Spend: $1,835.40/yr`, `Silent Price Hikes Found: 2`, `Projected Annual Savings: $0.00/yr`, and 9 unique rows with no duplicates. Evidence: `evidence/eval/slice-r1/02-sample-doubleclick.png`.
- **Silent price-hike detection & non-hike accuracy** — **PASS**: `StreamBox Plus` shows crimson (`rgb(201, 42, 21)`, `5.44:1` contrast) `+$3.00/mo ↑` with `$14.99 (Sep 3) → $17.99 (Oct 3)` in `Geist Mono` `tabular-nums`; `CloudNote Pro` shows `+$5.00/mo ↑` with `$10.00 (Sep 7) → $15.00 (Oct 7)`; the other 7 rows show `No price change`. Evidence: `evidence/eval/slice-r1/stranger-sample-desktop.png`.
- **Live cancellation savings toggle (on & off, multi-cadence math)** — **PASS**: Toggling `StreamBox Plus` (`$17.99/mo` = `$215.88/yr`) and `Notion Plus` (`$36.00/qtr` = `$144.00/yr`) switches `aria-pressed="true"` (`rgb(0, 122, 80)`) and updates `Projected Annual Savings` to `$359.88/yr`; unmarking returns to `$0.00/yr`. Verified Weekly (`52x`), Monthly (`12x`), and Annual (`1x`) math via `standard.csv` (`$260.00 + $168.00 + $24.00 = $452.00/yr`). Evidence: `evidence/eval/slice-r1/04-multi-cadence-toggle.png`, `evidence/eval/slice-r1/06-custom-csv-upload.png`.
- **Expandable raw bank statement verification** — **PASS**: Clicking `"Show charges"` flips `aria-expanded` `"false"` -> `"true"` and displays raw lines (`2026-08-03`, `STREAMBOX*PLUS 882`, `$14.99`); clicking `"Hide charges"` collapses them (`"false"`). Evidence: `evidence/eval/slice-r1/05-expanded-charges.png`.
- **Standard CSV upload & honest computation** — **PASS (with positive-credit refund edge defect)**: Uploading `standard.csv` or `negative-amounts.csv` triggers 0 outbound requests, clears sample state and prior cancel marks (`$0.00/yr`), removes `"Example statement"`, and computes exact totals. (Note P1 Defect #3 on positive-charge credit card CSVs containing a negative refund.) Evidence: `evidence/eval/slice-r1/06-custom-csv-upload.png`, `evidence/eval/slice-r1/edge-negative-amounts.png`, `evidence/eval/slice-r1/edge-cc-refund.png`.
- **Cancellation checklist download & zero-marked guard** — **PASS (with P2 disabled-styling defect)**: Button `disabled=true` when 0 items marked alongside inline prompt; when items are marked, downloads `.txt` containing only marked subscriptions, billing cycles/prices, and matching annual savings (`$395.88/yr` and `$452.00/yr`). Evidence: `evidence/eval/slice-r1/leakledger-cancellation-checklist.txt`, `evidence/eval/slice-r1/custom-checklist.txt`.
- **Plain-language glossary & visual direction** — **PASS**: Zero internal `SNAKE_CASE` tokens across all states, 0 font elements `<14px`, 0 contrast failures `<4.5:1`, `tabular-nums` on numbers/dates, 0 console/page errors. Evidence: `evidence/eval/slice-r1/latest.json`, `evidence/eval/slice-r1/02-sample-doubleclick.png`.
- **Mobile (390px) layout & overflow** — **FAIL**: Standard states (`mobile-01-landing.png` through `mobile-04-mapper.png`) stack cleanly at 390px with `>=44px` button targets, zero `<14px` text, and zero contrast issues; HOWEVER `probe.mjs` flags `1x1` visible `<input type="file">` (`1/2` mobile tap targets), and an unbroken merchant string overflows/clips `"Mark to cancel"` (`right: 598px`) and raw charge amounts off-screen at 390px (`overflow-x: hidden` hides the scrollbar). Evidence: `evidence/eval/slice-r1/mobile-05-long-merchant.png`, `evidence/eval/slice-r1/latest.json`.
- **Keyboard-only navigation** — **FAIL**: `"Try Sample Statement"`, `"Show charges"`, `"Mark to cancel"`, `"Download cancellation checklist"`, and Column Mapper `<select>` + submit button all focus with `2px solid rgb(11, 11, 11)` outlines and activate via `Enter`/`Space` with zero focus traps. HOWEVER, tabbing onto `"Upload bank CSV"` focuses the 1x1px `.file-input-hidden` element with zero visible focus indicator anywhere on screen. Evidence: `evidence/eval/slice-r1/kbd-focus-file-input.png`, `evidence/eval/slice-r1/kbd-focus-try-sample.png`.
- **Edge — Empty, header-only, or malformed file recovery** — **PASS**: 0-byte file (even over an active audit), headers-only CSV, and `.txt` prose file all render a crimson (`#C92A15`) error banner with zero broken rows and a working `"Try Sample Statement"` recovery button. Evidence: `evidence/eval/slice-r1/edge-0byte-error.png`, `evidence/eval/slice-r1/edge-headers-only.png`, `evidence/eval/slice-r1/edge-non-csv.png`.
- **Edge — Valid CSV with zero recurring subscriptions** — **PASS**: Uploading 6 one-off transactions displays `0 recurring subscriptions detected`, `$0.00/yr`, and a `"Try Sample Statement"` button. Evidence: `evidence/eval/slice-r1/edge-zero-recurring.png`.
- **Edge — Unrecognized headers Column Mapper (happy path & invalid mapping)** — **PASS**: `Posted,Memo,Total` opens inline Column Mapper; duplicate selection (`Posted` x3) and invalid types (`Memo` -> Date, `Posted` -> Amount) both show plain-English validation errors; mapping `Posted` -> Date, `Memo` -> Description, `Total` -> Amount closes mapper and renders `Valley Music Co` (`+$3.00/mo ↑`). Evidence: `evidence/eval/slice-r1/edge-column-mapper.png`, `evidence/eval/slice-r1/edge-column-mapper-invalid.png`, `evidence/eval/slice-r1/edge-column-mapper-success.png`.
- **Edge — Large CSV responsiveness & browser refresh reset** — **PASS**: 6,000-row CSV audited cleanly (`Bigcorp Streaming`); 50,000-row CSV triggered `"Scanning transactions..."` feedback and completed in `180ms` total; browser reload returned cleanly to the empty landing state with 0 console errors. Evidence: `evidence/eval/slice-r1/edge-large-6000.png`.

## Stranger test

Received only `https://creators-ai-winter-challenge.vercel.app` and the one-sentence pitch.
- **`+0.00s`–`+0.84s`**: Loaded landing page. Within 5 seconds it is unmistakable what LeakLedger does: a light editorial sheet offering a green `"Try Sample Statement"` CTA and `"Upload bank CSV"` dropzone with `"Processed in your browser — 0 bytes uploaded"`.
- **`+0.85s`–`+1.94s`**: Clicked `"Try Sample Statement"`. Summary strip (`$1,835.40/yr`, `2` hikes, `$0.00/yr` savings) and 9 subscription rows appeared immediately. Both price-hiked subscriptions (`StreamBox Plus +$3.00/mo ↑` and `CloudNote Pro +$5.00/mo ↑`) stood out at the top in crimson.
- **`+1.64s`**: Clicked `"Show charges"` on `StreamBox Plus` (brief 1–2s pause noticing `(Oct 3)` wrapped onto a second line while `Last 2026-11-03` showed November; expanding raw charges clarified Sep 3 `$14.99` -> Oct 3 `$17.99` -> Nov 3 `$17.99`).
- **`+1.87s`–`+2.04s`**: Marked `StreamBox Plus` and `CloudNote Pro` to cancel; `"Projected Annual Savings"` updated live to `$395.88/yr`. Clicked `"Download cancellation checklist"` and verified `leakledger-cancellation-checklist.txt` (`330` bytes) listed only those 2 items totaling `$395.88/yr`.
- **Result**: **PASS** (completed in ~2 seconds of interaction, 0 wrong clicks, 0 confusing terms).

## Design review

Against `design/direction.md` (`swiss-signal`) and `.opencode/skills/design-direction/references/slop-catalog.md`:
- **What is distinctive / works well**: Crisp `#F2F2F0` architectural paper ground with `#FFFFFF` ledger sheet, `#0B0B0B` ink, hairline `#D4D4D0` rules, disciplined `Schibsted Grotesk` + `Geist Mono` (`tabular-nums` strictly on numbers/dates, `0.4%` monospace share on landing), and the crimson price-hike delta marker showing exact before/after prices and dates.
- **Three most generic / "AI default" things observed**:
  1. **Generic SaaS split hero + boxed empty placeholder (`Ready when you are`)**: Leaves ~60% empty `#F2F2F0` space below a single bordered card on the 1280×800 landing viewport instead of an editorial ledger preview or tighter workspace composition.
  2. **Generic `LL` black square monogram + boxed pill badge (`Example statement`)**: Standard SaaS header icon and standalone rectangular badge above the ledger rather than integrating statement metadata into the ledger rule header.
  3. **Standard 3-column equal KPI bar + uniform bordered row buttons**: Equal-width metric tiles (`Annual Recurring Spend | Silent Price Hikes Found | Projected Annual Savings`) and twin rounded (`6px`) outline buttons on every row lean toward standard SaaS table conventions rather than bespoke accountant's worksheet controls.
- **Contradictions with direction**: `--accent` is `#007a50` rather than `#00875A`; metric numerals are `32px` rather than `48px`; `.btn-secondary:disabled` has no disabled appearance.

## Truth review

- All metrics, cadence math, price-hike deltas, and cancellation checklist outputs are genuinely computed in-browser from either the seeded 64-row sample CSV or the uploaded CSV, with 0 outbound upload/API network requests observed.
- Sample data is clearly badged `Example statement (64 sample transactions)` when active, and the badge disappears on custom CSV upload.
- `python3 scripts/audit_claims.py` and `python3 scripts/ui_lint.py` both exited 0 (note `project/claims.md` currently has no claim rows yet; `README.md` does not exist yet at Stage 3).

## Measurements

From `evidence/eval/slice-r1/latest.json` (`scripts/browser/probe.mjs` on landing):
- **Desktop (`1440x900`)**: `loadMs=2281`, `consoleErrors=[]`, `badRequests=[]`, `overflowX=false` (`scrollWidth=1440`), `small12Share=0`, `small14Share=0`, `monoShare=0.0041`, `lowContrastShare=0`, `jargonCount=0`, `smallTargets=1` (`1x1` `<input type="file">`).
- **Mobile (`390x844`)**: `loadMs=2455`, `consoleErrors=[]`, `badRequests=[]`, `overflowX=false` (`scrollWidth=390`), `small12Share=0`, `small14Share=0`, `lowContrastShare=0`, `jargonCount=0`, **`WARN tap-targets mobile: 1/2 tap targets are smaller than 40x32px`**.
- **Evaluator multi-state mobile & desktop audit**: 0 console/page errors, 0 font elements `<14px`, 0 contrast failures `<4.5:1` across landing, ledger, expanded charges, column mapper, and error banners; **FAIL** on `390x844` and `1280x800` when given unbroken merchant strings (`markBtnRight=598px` on `390px` screen) and **FAIL** on keyboard focus visibility for the file upload input.

## What to fix first

1. **Fix keyboard focus & tap-target sizing on CSV upload (`src/index.css` / `src/App.tsx`)**: Overlay `<input id="csv-upload" type="file">` with `position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: pointer;` inside `.dropzone` and add `.dropzone:focus-within { outline: 2px solid var(--ink); outline-offset: 2px; }` (or `:has(:focus-visible)`). That resolves both the invisible keyboard focus indicator and the `probe.mjs` `1x1` tap-target warning.
2. **Prevent unbroken merchant strings from overflowing grids (`src/index.css`)**: Add `min-width: 0` on `.ledger-row-main > *`, `.raw-charge-item > *`, and `overflow-wrap: anywhere` on `.merchant-name` and `.raw-charge-item`, and remove/test without masking overflow via `overflow-x: hidden`.
3. **Fix mixed-sign positive-debit credit-card CSV parsing (`src/lib/csvParser.ts`)**: Do not discard all positive amounts solely because one negative refund/credit row exists (`hasNegatives`); distinguish positive-charge statements with refunds/payments (e.g., majority sign or `/refund|credit|payment/i` heuristic) so real subscriptions are never wiped out by a single refund row.

## Evidence

- `evidence/eval/slice-r1/latest.json`
- `evidence/eval/slice-r1/01-landing-1280x800.png`
- `evidence/eval/slice-r1/02-sample-doubleclick.png`
- `evidence/eval/slice-r1/04-multi-cadence-toggle.png`
- `evidence/eval/slice-r1/05-expanded-charges.png`
- `evidence/eval/slice-r1/06-custom-csv-upload.png`
- `evidence/eval/slice-r1/stranger-sample-desktop.png`
- `evidence/eval/slice-r1/stranger-interactive-desktop.png`
- `evidence/eval/slice-r1/leakledger-cancellation-checklist.txt`
- `evidence/eval/slice-r1/custom-checklist.txt`
- `evidence/eval/slice-r1/kbd-focus-file-input.png`
- `evidence/eval/slice-r1/kbd-focus-try-sample.png`
- `evidence/eval/slice-r1/mobile-01-landing.png`
- `evidence/eval/slice-r1/mobile-02-ledger.png`
- `evidence/eval/slice-r1/mobile-03-expanded.png`
- `evidence/eval/slice-r1/mobile-04-mapper.png`
- `evidence/eval/slice-r1/mobile-05-long-merchant.png`
- `evidence/eval/slice-r1/desktop-long-merchant.png`
- `evidence/eval/slice-r1/edge-0byte-error.png`
- `evidence/eval/slice-r1/edge-headers-only.png`
- `evidence/eval/slice-r1/edge-non-csv.png`
- `evidence/eval/slice-r1/edge-zero-recurring.png`
- `evidence/eval/slice-r1/edge-column-mapper.png`
- `evidence/eval/slice-r1/edge-column-mapper-invalid.png`
- `evidence/eval/slice-r1/edge-column-mapper-success.png`
- `evidence/eval/slice-r1/edge-large-6000.png`
- `evidence/eval/slice-r1/edge-negative-amounts.png`
- `evidence/eval/slice-r1/edge-cc-refund.png`
