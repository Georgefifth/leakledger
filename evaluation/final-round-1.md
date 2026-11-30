# Evaluation: final round 1

- contract: final
- round: 1
- verdict: PASS
- scores: function=4 clarity=4 design=3 originality=3 craft=4 truth=5
- p0: 0
- p1: 0
- stranger_test: PASS
- builder_model: unknown
- evaluator_model: evaluator

Scores are integers 1-5 using the anchors in `.opencode/skills/browser-verification/references/scoring.md`.
Thresholds: function>=4, clarity>=4, truth>=4, design>=3, originality>=3, craft>=3. PASS only if every threshold is met and p0=p1=0.

## Defects first

1. **P2 | European comma-decimal amounts (`-14,99` in semicolon CSVs) silently inflate 100x to `$1,499.00`** | `parseAmountValue` in `src/lib/csvParser.ts` strips all commas unconditionally (`cleaned.replace(/[$,()\s]/g, '')`), converting European decimal values like `-14,99` into `-1499` (`$1,499.00/mo`, `$17,988.00/yr`) with no warning. | Upload `Date;Description;Amount` with `2026-08-01;EU CLOUD;-14,99` (3 months) and observe the computed monthly cost. | `evidence/eval/final-r1/final-eval-extra.json`
2. **P2 | Merchant slug ID collision toggles two separate subscriptions simultaneously** | `detectSubscriptions` in `src/lib/subscriptionEngine.ts` derives `id` via `merchant.toLowerCase().replace(/[^a-z0-9]+/g, '-')`. Two distinct normalized merchants differing only in punctuation/symbols (e.g., `Alpha B` vs `Alpha+B`) share `id: "alpha-b"`, so clicking `Mark to cancel` on one marks both (`slugMarkedCount: 2`) and collides React row keys. | Upload a CSV containing recurring `ALPHA B` (`$10.00/mo`) and `ALPHA+B` (`$15.00/mo`), then click `Mark to cancel` on the first row. | `evidence/eval/final-r1/final-eval-results.json`
3. **P2 | Price-hike detail pairs latest amount with earlier peak-jump date on step-up-then-drop charges (`$10 -> $15 -> $12`)** | When a subscription increases and then partially drops before the end of the statement (`2026-08-01: $10.00`, `2026-09-01: $15.00`, `2026-10-01: $12.00`), `priceHike` pairs `latestTx.amount` (`$12.00`) with `hikeTx.date` (`Sep 1`), displaying `$10.00 (Aug 1) → $12.00 (Sep 1)` instead of `Oct 1` (or `$15.00` on `Sep 1`). | Upload the 3-row `$10 -> $15 -> $12` CSV and inspect the `.hike-detail` string. | `evidence/eval/final-r1/final-eval-results.json`
4. **P3 | Remaining desktop line-wrapping and `821px–1020px` early vertical stack** | All 4 P2 polish items from `sprint-01-round-1` are fixed (`4-digit` `.price-cell` grid track no longer overflows or collides at any width; `(Oct 3)`/`(Oct 7)` never split mid-date; `"Mark at least one subscription to download your checklist."` now sits below `Download cancellation checklist`; `.example-badge` uses flat `#e6e6e2` fill). Remaining minor polish: at `1280px`/`1440px`, `.hike-detail` wraps intact `(Oct 3)` onto line 2, `.merchant-sub` wraps `4 charges ·` above `Last 2026-11-03`, `.export-hint` (`383px`) overhangs `115px` left of `Download cancellation checklist` (`268px`), and rows still stack vertically from `1030px` down to `821px`. | Click `Try Sample Statement` at `1440x900`, `1280x800`, and `821x800`. | `evidence/eval/final-r1/05-sample-1440-unmarked.png`, `evidence/eval/final-r1/05-sample-821-unmarked.png`, `evidence/eval/final-r1/02-sample-1280-full.png`

## Contract checks

### `contracts/slice.md`
- **First-run landing & empty state** — **PASS**: At `1280x800` and `1440x900`, page loads with `0` console/page errors, exact pitch (`"Find forgotten subscriptions and silent price hikes in your bank CSV—without sharing your bank login."`), privacy pledge (`"Processed in your browser — 0 bytes uploaded"`), solid `#00875A` (`rgb(0, 135, 90)`) `"Try Sample Statement"` button (`50px` tall), secondary `"Upload bank CSV"` dropzone, no login wall, and no pre-populated ledger (`hasFilter: false`, `hasLedger: false`). Evidence: `evidence/eval/final-r1/01-landing-1280.png`, `evidence/eval/final-r1/desktop-fold.png`, `evidence/eval/final-r1/final-eval-results.json`.
- **Instant sample statement audit & zero-upload proof** — **PASS**: Clicking or double-clicking `"Try Sample Statement"` renders within `<1s` (`0.48s` in stranger run) with `0` post-load outbound requests (`postLoadRequests: []`), displays `"Example statement (64 sample transactions)"`, summary metrics (`$1,835.40/yr`, `2`, `$0.00/yr`), and `9` unique subscriptions; also works offline (`offlineIsolated.rows: 9`). Evidence: `evidence/eval/final-r1/02-sample-1280-full.png`, `evidence/eval/final-r1/stranger-run-1.json`, `evidence/eval/final-r1/final-eval-extra.json`.
- **Silent price-hike detection & non-hike accuracy** — **PASS**: `StreamBox Plus` displays `#C92A15` (`rgb(201, 42, 21)`) `+$3.00/mo ↑` with `$14.99 (Sep 3) → $17.99 (Oct 3)` and `CloudNote Pro` displays `+$5.00/mo ↑` with `$10.00 (Sep 7) → $15.00 (Oct 7)` in `tabular-nums`, while the other 7 subscriptions show `No price change`. Evidence: `evidence/eval/final-r1/02-sample-1280-full.png`, `evidence/eval/final-r1/final-eval-results.json`.
- **Live cancellation savings toggle (on & off, multi-cadence math)** — **PASS**: Marking `Notion Plus` (`Quarterly`, `$36.00/qtr`) updates savings to `$144.00/yr` (`4x`); adding `StreamBox Plus` (`Monthly`, `$17.99/mo`) updates savings to `$359.88/yr` (`12x`); `Weekly` (`52x`, `$175.00/wk -> $9,100.00/yr`) and `Annual` (`1x`, `$1,500.00/yr`) render accurately in the multi-cadence CSV; unmarking all rows resets savings to `$0.00/yr`. Evidence: `evidence/eval/final-r1/04-filtered-and-restored-1280.png`, `evidence/eval/final-r1/07-4digit-1280.png`, `evidence/eval/final-r1/final-eval-results.json`.
- **Expandable raw bank statement verification** — **PASS**: Clicking `"Show charges"` sets `aria-expanded="true"`, switches label to `"Hide charges"`, and displays exact raw descriptions (`STREAMBOX*PLUS 882`, `STREAMBOX*PLUS 901`), dates, and amounts; clicking again restores `aria-expanded="false"`. Evidence: `evidence/eval/final-r1/03-expanded-charges-1280.png`, `evidence/eval/final-r1/final-eval-results.json`.
- **Standard CSV upload & honest computation** — **PASS**: Uploading custom CSVs/TSVs clears prior sample state and marked rows, replaces the example badge with `Audited <filename>`, triggers `0` outbound requests, and displays computed totals only. Evidence: `evidence/eval/final-r1/07-4digit-1280.png`, `evidence/eval/final-r1/final-eval-extra.json`.
- **Cancellation checklist download & zero-marked guard** — **PASS**: When 0 subscriptions are marked, `"Download cancellation checklist"` is `disabled: true` with inline hint `"Mark at least one subscription to download your checklist."` directly below it; when 2 subscriptions are marked, clicking downloads `leakledger-cancellation-checklist.txt` listing only those 2 items and `$359.88/yr`. Evidence: `evidence/eval/final-r1/02-sample-1280-full.png`, `evidence/eval/final-r1/export-leakledger-cancellation-checklist.txt`.
- **Plain-language glossary & visual direction** — **PASS**: Zero internal tokens (`leakedTokens: []`), `jargonFound: []`, `small12Share: 0`, `small14Share: 0`, `lowContrastShare: 0`, `0` console/page errors. Evidence: `evidence/eval/final-r1/latest.json`, `evidence/eval/final-r1/final-eval-results.json`.
- **Mobile (390px) layout & overflow** — **PASS**: At `390x844` (and `320x844`), `scrollWidth <= innerWidth` across landing, audited sample, expanded raw charges + marked state, 4-digit multi-cadence audit, long-header Column Mapper, and error banner, with all buttons `>= 44px` tall. Evidence: `evidence/eval/final-r1/mobile-fold.png`, `evidence/eval/final-r1/06-mobile-390-expanded-marked.png`, `evidence/eval/final-r1/07-4digit-390.png`, `evidence/eval/final-r1/12-mobile-390-mapper.png`, `evidence/eval/final-r1/13-mobile-390-error.png`.
- **Keyboard-only navigation** — **PASS**: `Tab`/`Shift+Tab`/`Enter`/`Space` traverse and activate `Try Sample Statement`, `#csv-upload`, `All (9)`, `Price hikes only (2)`, `Download summary CSV`, `Show charges`, `Mark to cancel`, and Column Mapper `<select>` + `"Run audit with these columns"`, all showing `2px solid` focus outlines and zero focus traps. Evidence: `evidence/eval/final-r1/11-keyboard-focus-1280.png`, `evidence/eval/final-r1/final-eval-results.json`, `evidence/eval/final-r1/final-eval-extra.json`.
- **Slice edge cases** — **PASS**: Empty 0-byte file, headers-only CSV, prose `.txt` with commas, 2-col CSV, and binary PNG-as-CSV show plain-English crimson error banners with working `"Try Sample Statement"` recovery (`recoveredRows: 9`); 0-recurring CSV renders `$0.00/yr` empty-result state (`09-zero-subscriptions.png`); Column Mapper catches duplicate and non-numeric column selections before succeeding on `(Posted, Memo, Total)`; 6,000-row CSV (`213 KB`) shows `"Scanning transactions..."` (`sawScanning: true`) and finishes in `111ms`; browser refresh cleanly resets to empty landing (`afterReloadEmpty: true`). Evidence: `evidence/eval/final-r1/08-error-empty-file.png`, `evidence/eval/final-r1/09-zero-subscriptions.png`, `evidence/eval/final-r1/10-column-mapper-valid.png`, `evidence/eval/final-r1/final-eval-results.json`, `evidence/eval/final-r1/final-eval-extra.json`.

### `contracts/sprint-01.md`
- **Price hikes filter toggle & savings accuracy** — **PASS**: `All (9)` starts `aria-pressed="true"`, `Price hikes only (2)` starts `"false"`. Marking `Notion Plus` (`$144.00/yr`), clicking `Price hikes only (2)` twice preserves filtered rows (`StreamBox Plus`, `CloudNote Pro`), keeps spend `$1,835.40/yr` and savings `$144.00/yr`; marking `StreamBox Plus` updates savings to `$359.88/yr`; clicking `All (9)` restores all 9 rows with both still marked. Evidence: `evidence/eval/final-r1/04-filtered-and-restored-1280.png`, `evidence/eval/final-r1/final-eval-results.json`.
- **Summary CSV export** — **PASS**: Clicking `Download summary CSV` while `Price hikes only (2)` is active emits `0` outbound requests and downloads `leakledger-subscriptions.csv` containing header `Merchant,Billing Cycle,Latest Amount,Annualized Cost,Price Hike Delta,Marked To Cancel` and all 9 rows; tested RFC-4180 quoting (`"$1,500.00"`, `"$18,000.00"`) on 4-digit export. Evidence: `evidence/eval/final-r1/export-filtered-leakledger-subscriptions.csv`, `evidence/eval/final-r1/rfc4180-export.csv`.
- **Narrow-desktop (`821px–1020px`) & 4-digit price-hike layout (P2 fix verified)** — **PASS**: Tested across `1440`, `1280`, `1031`, `1020`, `900`, `850`, `821`, `390`, `320` on both Sample and 4-digit Monthly/Weekly/Quarterly/Annual CSVs (`$1,500.00/mo`, `$1,500.00/qtr`, `$1,500.00/yr`, `$175.00/wk`). Zero `.price-cell` overflows (`clientWidth: 134, scrollWidth: 134, overflowsOwnBox: false`), zero bounding-box collisions (`collisions: []`), and `overflowX: false` at every width. Evidence: `evidence/eval/final-r1/07-4digit-1280.png`, `evidence/eval/final-r1/07-4digit-1031.png`, `evidence/eval/final-r1/07-4digit-821.png`, `evidence/eval/final-r1/final-eval-results.json`.
- **Non-wrapping charge date metadata & `(Oct 3)`/`(Oct 7)` fix** — **PASS**: At `1280x800`, every `Last YYYY-MM-DD` `.last-charge-phrase` shares a single Y coordinate (`ys` length 1 across all 9 rows), and every `(Sep 3)`/`(Oct 3)`/`(Sep 7)`/`(Oct 7)` parenthetical shares a single Y coordinate without splitting mid-date. Evidence: `evidence/eval/final-r1/final-linecheck.json`, `evidence/eval/final-r1/05-sample-1440-unmarked.png`.
- **Mobile (`390px`) toolbar & overflow** — **PASS**: Toolbar buttons wrap cleanly (`height >= 44px`, text `>= 14px`), `scrollWidth === 390`, and `0` row collisions on both sample and 4-digit statements. Evidence: `evidence/eval/final-r1/06-mobile-390-expanded-marked.png`, `evidence/eval/final-r1/07-4digit-390.png`.
- **Keyboard-only navigation on new controls** — **PASS**: `All (9)`, `Price hikes only (2)`, and `Download summary CSV` show `2px solid` outlines and activate via `Enter` and `Space`. Evidence: `evidence/eval/final-r1/final-eval-results.json`.
- **Visual direction, plain language & probe/lint hygiene** — **PASS**: `scripts/browser/probe.mjs` exits `0` (`0 warnings`), `scripts/ui_lint.py` exits `0` (`0 warnings`), `scripts/audit_claims.py` exits `0`, `npm test` passes `8/8`. Evidence: `evidence/eval/final-r1/latest.json`, `evidence/eval/final-r1/final-eval-results.json`.
- **Sprint-01 edge cases** — **PASS**: Hyphenated credit-card payment CSV (`cc-hyphen.csv`) excludes all 4 negative payment/refund rows (`$144.00/yr`, `0` hikes); zero-hike CSV upload while `Price hikes only (2)` is active resets filter to `All (2)` and disables `Price hikes only (0)`; empty landing, zero-subscription, and error-banner states hide filter/CSV export controls. Evidence: `evidence/eval/final-r1/final-eval-results.json`, `evidence/eval/final-r1/09-zero-subscriptions.png`.

## Stranger test

Received only `https://creators-ai-winter-challenge.vercel.app`, the one-sentence pitch (`"Find forgotten subscriptions and silent price hikes in your bank CSV—without sharing your bank login."`), and the task (`"Find which subscriptions silently raised their price in the sample statement, mark one to cancel, and check how much you save per year."`).
- **0.00s–1.30s**: Loaded landing page (`desktop-fold.png`, `mobile-fold.png`). Within 5 seconds, understood immediately what LeakLedger does: headline `"Catch silent subscription creep before it drains your year."`, privacy pledge `"Processed in your browser — 0 bytes uploaded"`, single green `"Try Sample Statement"` button, and secondary `"Upload bank CSV"` dropzone. Zero jargon, zero login gate.
- **1.37s–1.85s**: Clicked `"Try Sample Statement"`. Within `<0.5s`, the ledger rendered with `0` outbound network calls, badged `"Example statement (64 sample transactions)"`.
- **1.85s–1.95s**: Immediately spotted the 2 silent price hikes sorted to the top in crimson (`StreamBox Plus +$3.00/mo ↑` and `CloudNote Pro +$5.00/mo ↑`) plus the `"Price hikes only (2)"` filter toggle. Clicked `"Mark to cancel"` on `StreamBox Plus`; button switched to `"Marked to cancel"`, row tinted soft green, and `"Projected Annual Savings"` updated immediately to `$215.88/yr` (`1 marked to cancel`).
- **Hesitations / wrong clicks**: `0` wrong clicks, `0` hesitations (`< 2s` total interactive completion). **Outcome: PASS**. Evidence: `evidence/eval/final-r1/stranger-run-1.json`, `evidence/eval/final-r1/stranger-desktop-audited.png`, `evidence/eval/final-r1/stranger-desktop-after-cancel.png`.

## Design review

- **What aligns with `design/direction.md`**: Faithful Swiss Signal execution — warm paper `#F2F2F0` surface, `#FFFFFF` sheet, `#0B0B0B` primary ink, `#4E4E4A` secondary ink (`>= 7.46:1`), `#D4D4D0` hairline dividers, strict accent reservation (`#00875A` only on primary CTA, active cancel toggles, and positive savings; `#C92A15` only on price hikes and errors), `Schibsted Grotesk` + `Geist Mono` `tabular-nums`, and zero dark-mode HUD clichés.
- **What weakens or contradicts the direction**:
  1. On desktop `1280px` and `1440px`, `.hike-detail` wraps `(Oct 3)` onto a second line and `.merchant-sub` wraps `4 charges ·` above `Last 2026-11-03` (`05-sample-1440-unmarked.png`), making rows feel slightly cramped vertically despite generous horizontal margins.
  2. Switching directly to full single-column row cards below `1030px` leaves wide blank space on `821px–1020px` tablet/small-laptop viewports (`05-sample-821-unmarked.png`).
- **Three most generic / AI-default patterns seen**:
  1. Split-column landing hero (`H1` + pitch left, stacked primary button + dashed upload box right) over a bordered `"Ready when you are"` empty-state card with unused viewport below (`01-landing-1280.png`).
  2. Standard 3-column bordered summary strip above the ledger (`Annual Recurring Spend`, `Silent Price Hikes Found`, `Projected Annual Savings`).
  3. Generic full-width vertical card stacking from `1030px` down to `390px` (`05-sample-821-unmarked.png`).

## Truth review

- **Real vs. simulated**:
  - Client-side CSV delimiter/header detection, Column Mapper, merchant normalization, billing-cycle clustering (`Weekly`, `Monthly`, `Quarterly`, `Annual`), silent price-hike deltas, cancellation savings math, summary CSV export, and `.txt` checklist export all run genuinely in browser memory with `0` outbound upload requests (`postLoadRequests: []` and `offlineIsolated.rows: 9`).
  - Simulated sample data is explicitly badged `"Example statement (64 sample transactions)"` in the UI and separated under `## What is real vs. simulated` in `README.md`.
  - `python3 scripts/audit_claims.py` exits `0` (`CLAIMS AUDIT OK`), `npm test` passes `8/8` tests, and `https://github.com/Georgefifth/leakledger` returns HTTP `200` matching commit `35a7930` (`evidence/fresh-clone.json`).
  - No fake telemetry, fake AI claims, or unbacked numbers exist in the app, `README.md`, or `project/claims.md`.

## Hackathon rubric scoring (`project/rubric.md`)

Judged as a hackathon reviewer spending 20 minutes across 40 projects:
- **Presentation (`3.5 / 5`)**: Instant 5-second comprehension, disciplined typography/palette, and honest README with clear local run instructions (`README.md`). Deducted for sparse empty landing presentation and because Stage 6/7 video (`demo/`) and Devpost submission assets (`submission/`) are not yet recorded/packaged at this Stage 5 gate.
- **Working (`4.5 / 5`)**: Actually works end-to-end on the live URL with zero login, zero backend failures, instant 1-click sample audit, working Column Mapper for messy CSVs, real exports, offline resilience, and clean mobile `390px` behavior—far stronger than typical brittle hackathon prototypes, held back only by EU comma-decimal (`14,99`) inflation and rare edge cases.
- **Github link provided (`4.5 / 5`)**: Public GitHub repository (`https://github.com/Georgefifth/leakledger`, HTTP `200`) with MIT `LICENSE`, passing tests (`8/8`), and verified clean-clone build/run (`evidence/fresh-clone.json`).

### Three weaknesses a judge will notice first
1. **Deterministic rule-based scope vs. "Creators AI" expectation**: Judges scanning an AI-branded hackathon may notice LeakLedger uses deterministic TypeScript heuristics and 9 hardcoded brand mappings (`KNOWN_MERCHANT_MAP`) rather than AI-assisted categorization or smart fuzzier descriptor matching across non-standard merchant strings.
2. **Real-world non-US CSV traps & ephemeral session state**: European comma-decimal values (`-14,99` in `;` CSVs) inflate 100x to `$1,499.00/mo`, `DD/MM/YYYY` / text-month dates aren't parsed, and refreshing the page clears all marked cancellations.
3. **Sparse initial empty screen & missing demo video at Stage 5**: Before clicking `Try Sample Statement`, the landing screen feels austere (`Ready when you are` card over blank paper), and the judge's final Devpost review will depend heavily on adding the Stage 6 demonstration video showing real CSV mapping and cancellation workflow.

## Measurements

- **Landing probe (`scripts/browser/probe.mjs` -> `evidence/eval/final-r1/latest.json`)**:
  - Desktop (`1440x900`): `loadMs: 2798`, `0` console/page errors, `0` failed requests, `overflowX: false` (`scrollWidth: 1440`), `small12Share: 0`, `small14Share: 0`, `lowContrastShare: 0`, `monoShare: 0.0041`, `upperShare: 0.0648`, `jargonCount: 0`, `smallTargets: 0`.
  - Mobile (`390x844`): `loadMs: 3238`, `0` console/page errors, `0` failed requests, `overflowX: false` (`scrollWidth: 390`), `small12Share: 0`, `small14Share: 0`, `lowContrastShare: 0`, `monoShare: 0.0041`, `upperShare: 0.0648`, `jargonCount: 0`, `smallTargets: 0`.
- **Audited ledger DOM & responsive matrix (`final-eval-results.json`, `final-eval-extra.json`)**:
  - `1280x800` audited sample: `overflowX: false`, `small12Share: 0`, `small14Share: 0`, `lowContrastShare: 0`, `leakedTokens: []`, `smallButtons: []`.
  - Width sweep (`1440`, `1280`, `1031`, `1020`, `900`, `850`, `821`, `390`, `320`) on both sample and 4-digit Monthly/Weekly/Quarterly/Annual CSVs: `0` horizontal overflows, `0` `.price-cell` overflows, `0` cell/button collisions.
  - 6,000-row CSV (`213,718 bytes`): displayed `"Scanning transactions..."` and completed in `111ms`; slow network load (`400 kbps`, `350ms` RTT): `793ms`, sample rows `9`.
  - Repo checks: `scripts/audit_claims.py` (`CLAIMS AUDIT OK`), `scripts/ui_lint.py` (`UI LINT OK (0 warnings)`), `npm test` (`8/8` passed).

## What to fix first

1. **Handle or explicitly reject European comma-decimal amounts (`-14,99`) in `parseAmountValue`** (detect `^\s*[-+]?\d+,\d{2}\s*$` so European `;`-delimited bank exports parse as `$14.99` instead of `$1,499.00`).
2. **Disambiguate subscription `id` keys when normalized names differ only by punctuation** (append a short hash or index suffix in `detectSubscriptions` so `Alpha B` and `Alpha+B` never share a toggle ID or React key), and pair `.hike-detail` `currentDate` with the transaction whose price matches `currentAmount`.
3. **Keep `.hike-detail` and `.merchant-sub` single-line at `1280px–1440px` and record a crisp Stage 6 demo video** showing the sample statement, custom CSV column mapping, price-hike filtering, and checklist export.

## Evidence

- `evidence/eval/final-r1/latest.json`
- `evidence/eval/final-r1/desktop-fold.png`
- `evidence/eval/final-r1/mobile-fold.png`
- `evidence/eval/final-r1/stranger-run-1.json`
- `evidence/eval/final-r1/stranger-desktop-audited.png`
- `evidence/eval/final-r1/stranger-desktop-after-cancel.png`
- `evidence/eval/final-r1/01-landing-1280.png`
- `evidence/eval/final-r1/02-sample-1280-full.png`
- `evidence/eval/final-r1/03-expanded-charges-1280.png`
- `evidence/eval/final-r1/04-filtered-and-restored-1280.png`
- `evidence/eval/final-r1/05-sample-1440-unmarked.png`
- `evidence/eval/final-r1/05-sample-821-unmarked.png`
- `evidence/eval/final-r1/06-mobile-390-expanded-marked.png`
- `evidence/eval/final-r1/07-4digit-1280.png`
- `evidence/eval/final-r1/07-4digit-1031.png`
- `evidence/eval/final-r1/07-4digit-821.png`
- `evidence/eval/final-r1/07-4digit-390.png`
- `evidence/eval/final-r1/08-error-empty-file.png`
- `evidence/eval/final-r1/09-zero-subscriptions.png`
- `evidence/eval/final-r1/10-column-mapper-valid.png`
- `evidence/eval/final-r1/11-keyboard-focus-1280.png`
- `evidence/eval/final-r1/12-mobile-390-mapper.png`
- `evidence/eval/final-r1/13-mobile-390-error.png`
- `evidence/eval/final-r1/export-filtered-leakledger-subscriptions.csv`
- `evidence/eval/final-r1/export-leakledger-cancellation-checklist.txt`
- `evidence/eval/final-r1/rfc4180-export.csv`
- `evidence/eval/final-r1/final-eval-results.json`
- `evidence/eval/final-r1/final-eval-extra.json`
- `evidence/eval/final-r1/final-linecheck.json`
