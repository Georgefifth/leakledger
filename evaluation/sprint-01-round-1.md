# Evaluation: sprint-01 round 1

- contract: sprint-01
- round: 1
- verdict: PASS
- scores: function=4 clarity=4 design=3 originality=3 craft=3 truth=5
- p0: 0
- p1: 0
- stranger_test: PASS
- builder_model: unknown
- evaluator_model: evaluator

Scores are integers 1-5 using the anchors in `.opencode/skills/browser-verification/references/scoring.md`.
Thresholds: function>=4, clarity>=4, truth>=4, design>=3, originality>=3, craft>=3. PASS only if every threshold is met and p0=p1=0.

## Defects first

1. **P2 | `.price-cell` overflows its CSS grid column on 4-digit prices (`120px > 107px`) and collides `-3.95px` into `.hike-cell` on Quarterly 4-digit amounts (`$1,500.00/qtr`) at `1280x800` and `1440x900`** | At `1280x800` on `$1,200.00 -> $1,500.00` Monthly, `.price-cell` (`clientWidth: 107px`) overflows internally (`scrollWidth: 120px`), extending into the column gap to within `6px` of `.hike-cell`. When the same 4-digit price hike is Quarterly (`$1,500.00/qtr`, `scrollWidth: 130px` inside `clientWidth: 110px`), `$1,500.00/qtr` extends past `.price-cell` (`right: 600.81`) and overlaps `.hike-cell` text (`left: 596.86`) by `-3.95px` at both `1280x800` and `1440x900`. | Upload a 3-row Quarterly CSV (`$1,200.00`, `$1,200.00`, `$1,500.00`) or Monthly 4-digit CSV at `1280x800` and inspect `.price-cell` vs `.hike-cell`. | `evidence/eval/sprint-01-r1/deep-quarterly-4digit-1280.png`, `evidence/eval/sprint-01-r1/eval-deep.json`, `evidence/eval/sprint-01-r1/eval-results.json`
2. **P2 | `.hike-detail` regressed into splitting `(Oct 3)` and `(Oct 7)` mid-date across two lines with a lone `3)` / `7)` orphan at `1280x800` and `1440x900`** | On the sample statement at `1280x800` and `1440x900`, `.hike-detail` (`width: 242px`) wraps `$14.99 (Sep 3) → $17.99 (Oct` on line 1 and leaves `3)` orphaned on line 2 (same for `CloudNote Pro`: `... (Oct` / `7)`), regressing the single-line `.hike-detail` rendering verified in slice round 3. | Click `Try Sample Statement` at `1280x800` or `1440x900` and inspect `StreamBox Plus` and `CloudNote Pro` rows. | `evidence/eval/sprint-01-r1/stranger-after-sample-fold.png`, `evidence/eval/sprint-01-r1/stranger-expanded-charges.png`, `evidence/eval/sprint-01-r1/eval-results.json`
3. **P2 | Checklist helper prompt aligns left of `Download summary CSV` instead of beside/under the disabled checklist button, and `"Example statement"` pill mimics button borders** | In the export toolbar (`1440x900` and `821x800`), `"Mark at least one subscription to download your checklist."` appears directly left of the enabled `Download summary CSV` button rather than attached to `Download cancellation checklist` (which wraps to a second row alone at `821px`–`1020px`), causing a brief visual hesitation. Also `"Example statement (64 sample transactions)"` uses a dark rounded border resembling interactive row buttons (`Show charges`, `Mark to cancel`). | Click `Try Sample Statement` at `1440x900` or `821x800` with 0 items marked to cancel. | `evidence/eval/sprint-01-r1/stranger-after-sample-fold.png`, `evidence/eval/sprint-01-r1/check-03-sample-821-full.png`
4. **P3 | Ledger switches to a full vertical mobile stack at `<= 1020px`, leaving large empty horizontal space at `821px–1020px`, and toggling `Marked to cancel` wraps `.merchant-sub` onto 2 lines at `1440px`** | At `1020x800`, `900x800`, `850x800`, and `821x800`, `.ledger-row-main` stacks every column vertically (`244px` per row) with ~700px of blank space to the right, stretching 9 rows to `3,145px` height; at `1440x900`, marking `StreamBox Plus` widens its button text (`Mark to cancel` → `Marked to cancel`) enough to wrap `4 charges · Last 2026-11-03` onto 2 lines (`4 charges ·` / `Last 2026-11-03`). | View sample or 4-digit statement at `1020x800`, or toggle `Mark to cancel` on `StreamBox Plus` at `1440x900`. | `evidence/eval/sprint-01-r1/check-03-4digit-1020-full.png`, `evidence/eval/sprint-01-r1/check-03-sample-821-full.png`, `evidence/eval/sprint-01-r1/check-01-filtered-marked.png`

## Contract checks

### Core Checks (`contracts/sprint-01.md`)
- **Price hikes filter toggle & savings accuracy** — **PASS**: On the sample statement, `All (9)` starts with `aria-pressed="true"` and `Price hikes only (2)` with `aria-pressed="false"`. Marking `Notion Plus` (`$144.00/yr`) and clicking `Price hikes only (2)` switches `aria-pressed` to `"true"` (`All (9)` → `"false"`), clicking `Price hikes only (2)` again keeps the filter active, only `StreamBox Plus` and `CloudNote Pro` appear, `Annual Recurring Spend` remains `$1,835.40/yr`, `Silent Price Hikes Found` remains `2`, and `Projected Annual Savings` remains `$144.00/yr`. Marking `StreamBox Plus` (`$215.88/yr`) updates savings to `$359.88/yr`, and clicking `All (9)` restores all 9 rows with both items still `aria-pressed="true"`. Evidence: `evidence/eval/sprint-01-r1/eval-results.json`, `evidence/eval/sprint-01-r1/check-01-filtered-marked.png`.
- **Summary CSV export** — **PASS**: Clicking `Download summary CSV` emits `0` outbound network requests (`postLoadOutboundRequests: []`) and downloads `leakledger-subscriptions.csv` with exact header `Merchant,Billing Cycle,Latest Amount,Annualized Cost,Price Hike Delta,Marked To Cancel`. Verified RFC-4180 quoting (`"$1,500.00"`, `"$18,000.00"`), full unfiltered row output even while `Price hikes only` is active (9/9 sample rows and 2/2 custom rows), plain-language cycles (`Weekly`, `Monthly`, `Quarterly`, `Annual`), `Price Hike Delta` (`+$3.00/mo`, `+$1.00/wk`, `+$4.00/yr`, `None`), and `Marked To Cancel` (`Yes`/`No`). Evidence: `evidence/eval/sprint-01-r1/sample-filtered-leakledger-subscriptions.csv`, `evidence/eval/sprint-01-r1/sample-all-leakledger-subscriptions.csv`, `evidence/eval/sprint-01-r1/custom-filtered-leakledger-subscriptions.csv`, `evidence/eval/sprint-01-r1/multi-cadence-export.csv`, `evidence/eval/sprint-01-r1/eval-verify-gaps.json`.
- **Narrow-desktop (`821px–1020px`) & 4-digit price-hike layout** — **PASS** (contract criteria met; see P2 Defect #1 for `.price-cell` internal overflow and Quarterly 4-digit collision): Across `821x800`, `850x800`, `900x800`, `1020x800`, and `1280x800` on the sample statement, and across `850x800`, `900x800`, `1020x800`, `1280x800`, and `390x844` on the Monthly 4-digit CSV (`$1,200.00` -> `$1,500.00`, `+$300.00/mo ↑`), `0` sibling cell/button bounding rects intersect, no text overflows `.ledger-row` bounds, and `scrollWidth <= innerWidth`. (Note: `.price-cell` overflows its own grid track at `1280x800` (`120px > 107px`), and Quarterly `$1,500.00/qtr` overlaps `.hike-cell` text by `-3.95px`.) Evidence: `evidence/eval/sprint-01-r1/eval-results.json`, `evidence/eval/sprint-01-r1/check-03-sample-821-full.png`, `evidence/eval/sprint-01-r1/check-03-sample-850-full.png`, `evidence/eval/sprint-01-r1/check-03-4digit-1020-full.png`, `evidence/eval/sprint-01-r1/check-03-4digit-1280-full.png`.
- **Non-wrapping charge date metadata** — **PASS**: At `1280x800` and `1440x900`, `Range.getClientRects().length === 1` on `Last YYYY-MM-DD` for all 9 sample `.merchant-sub` rows and for `10 charges · Last 2026-10-15`. Evidence: `evidence/eval/sprint-01-r1/eval-results.json`.
- **Mobile (`390px`) toolbar & overflow** — **PASS**: At `390x844` on both sample and 4-digit statements (plus expanded raw charges, long-header Column Mapper, and error banner), `scrollWidth === 390` (`overflowX: false`), every toolbar button is `44px` tall with `14px–15px` text, and `0` row collisions occur. Evidence: `evidence/eval/sprint-01-r1/check-05-mobile-sample-fold.png`, `evidence/eval/sprint-01-r1/check-05-mobile-sample-full.png`, `evidence/eval/sprint-01-r1/check-03-4digit-390.png`, `evidence/eval/sprint-01-r1/deep-mobile-expanded.png`, `evidence/eval/sprint-01-r1/deep-mobile-mapper.png`, `evidence/eval/sprint-01-r1/deep-mobile-error.png`.
- **Keyboard-only navigation on new controls** — **PASS**: `Tab`/`Shift+Tab` reaches `All (9)`, `Price hikes only (2)`, and `Download summary CSV` with crisp `2px solid rgb(11, 11, 11)` focus indicators, all three activate via both `Enter` and `Space`, and full 30-step `Tab` traversal confirms zero focus traps. Evidence: `evidence/eval/sprint-01-r1/check-06-kbd-focus-filter.png`, `evidence/eval/sprint-01-r1/check-06-kbd-focus-csv.png`, `evidence/eval/sprint-01-r1/eval-results.json`.
- **Visual direction, plain language & probe/lint hygiene** — **PASS**: `scripts/browser/probe.mjs` exits `0` with `0` warnings; `scripts/ui_lint.py` exits `0` (`UI LINT OK (0 warnings)`); DOM measurements in the audited state (`1440x900` and `390x844`) confirm `0%` text `<14px`, `0%` low-contrast text (`all >= 5.49:1` enabled), `#00875A` reserved strictly for primary CTA/cancel toggles/savings and `#C92A15` strictly for price hikes/errors, `0` `SNAKE_CASE`/jargon strings, and `0` console/page errors. Evidence: `evidence/eval/sprint-01-r1/latest.json`, `evidence/eval/sprint-01-r1/eval-deep.json`, `evidence/eval/sprint-01-r1/eval-followup.json`.

### Edge Cases (`contracts/sprint-01.md`)
- **Hyphenated credit-card payment polarity** — **PASS**: Positive-debit CSVs containing 3 positive `$12.00` charges (`STREAMBOX PRO` and arbitrary `WIDGET CLOUD`) alongside 4 negative payment/refund rows (`PAYMENT - THANK YOU,-400.00`, `ONLINE PAYMENT,-380.00`, `AUTOPAY PAYMENT - THANK YOU,-450.00`, `MERCHANT REFUND,-120.00`) exclude all 4 negative rows, report `$144.00/yr`, `0` price hikes, and `Monthly` `$12.00/mo`. Evidence: `evidence/eval/sprint-01-r1/edge-01-hyphen-cc.png`, `evidence/eval/sprint-01-r1/eval-results.json`, `evidence/eval/sprint-01-r1/eval-verify-gaps.json`.
- **Zero-hike statement & filter reset on new upload** — **PASS**: Uploading `zero-hike.csv` (2 subscriptions, 0 hikes) after activating `Price hikes only (2)` on the sample statement resets the filter automatically to `All (2)` (`aria-pressed="true"`), displays both rows, and disables `Price hikes only (0)` (`disabled`, `cursor: not-allowed`, `opacity: 0.45`, ignores click/`Enter`/`Space`). Evidence: `evidence/eval/sprint-01-r1/edge-02-zero-hike-reset.png`, `evidence/eval/sprint-01-r1/eval-results.json`.
- **Empty landing, zero-subscription, and error-banner states for new controls** — **PASS**: Initial empty landing state, invalid-file error banner state, empty 0-byte file error state, and valid 0-subscription CSV (`$0.00/yr`) all keep filter buttons and `Download summary CSV` hidden. Evidence: `evidence/eval/sprint-01-r1/desktop-fold.png`, `evidence/eval/sprint-01-r1/edge-03-zero-subs.png`, `evidence/eval/sprint-01-r1/edge-03-invalid-file.png`, `evidence/eval/sprint-01-r1/eval-results.json`.

## Stranger test

Received only the one-sentence pitch and `https://creators-ai-winter-challenge.vercel.app`.
- **00:00–00:04**: Immediately understood the product from the first fold: "Catch silent subscription creep before it drains your year", "Find forgotten subscriptions and silent price hikes in your bank CSV—without sharing your bank login", top-right `Processed in your browser — 0 bytes uploaded`, and one dominant green `Try Sample Statement` button beside a dashed `Upload bank CSV` dropzone.
- **00:05–00:08**: Clicked `Try Sample Statement`. Within `< 1s`, the 3-metric summary strip (`$1,835.40/yr`, `2` in crimson under `Silent Price Hikes Found`, `$0.00/yr`) and 9 ledger rows appeared, badged `Example statement (64 sample transactions)`.
- **00:08–00:13**: Task ("Find which subscriptions silently raised their price in the sample statement, mark one to cancel, and check how much you save per year"): Immediately spotted `StreamBox Plus` (`+$3.00/mo ↑`) and `CloudNote Pro` (`+$5.00/mo ↑`) at the top and also noticed `Price hikes only (2)`. Minor hesitation #1 (~2s) glancing at `"Mark at least one subscription to download your checklist."` directly left of the enabled `Download summary CSV` button before clicking `Mark to cancel` on `StreamBox Plus`.
- **00:13–00:18**: Clicked `Mark to cancel` on `StreamBox Plus`; row tinted soft green, button changed to `Marked to cancel`, and `Projected Annual Savings` updated immediately to `$215.88/yr` (`1 marked to cancel`). Expanded `Show charges` to verify raw lines (`STREAMBOX*PLUS 882` `$14.99` → `901` `$17.99`).
- **Outcome**: **PASS** — completed in under 20 seconds with 0 wrong clicks and 1 brief (<2s) hesitation.

## Design review

- **What aligns with `design/direction.md`**: Warm `#F2F2F0` paper surface, crisp `#FFFFFF` ledger sheet, `#0B0B0B` primary ink, `#4E4E4A` muted text (`>=7.46:1`), `#D4D4D0` hairline rules, strict color reservation (`#00875A` only on primary CTA, active cancel toggle, and savings figure; `#C92A15` only on silent price-hike indicators and parse errors), `Schibsted Grotesk` + `Geist Mono` `tabular-nums`, and zero dark-mode/HUD clutter.
- **What contradicts or weakens the direction**:
  1. The signature **Price-Hike Delta Marker** splits `(Oct` / `3)` and `(Oct` / `7)` awkwardly across lines on desktop (`1280px` & `1440px`), and `.price-cell` overflows its track into `.hike-cell` on Quarterly 4-digit amounts (`$1,500.00/qtr`).
  2. Dropping the horizontal ledger layout into stacked vertical blocks all the way up to `1020px` leaves excessive blank space on medium desktop/laptop windows (`check-03-4digit-1020-full.png`).
- **Three most generic / AI-default patterns seen**:
  1. Standard split hero header (`H1` + subtitle left, stacked primary button + dropzone right) above a 3-column bordered metric bar.
  2. Bordered pill/capsule framing on `Example statement (64 sample transactions)` that visually matches interactive button outlines (`Show charges`, `Mark to cancel`).
  3. Generic full-width vertical stacked row cards below `1020px` (`check-03-sample-821-full.png`).

## Truth review

- **Everything observed is genuine or explicitly labelled**:
  - `0` outbound upload requests verified after page load during sample audit, custom CSV upload, Column Mapper execution, `Download summary CSV`, and `Download cancellation checklist`; sample audit continues working offline (`offlineSampleRows: 9`).
  - Sample data is clearly badged `Example statement (64 sample transactions)` in the UI and separated under `## What is real vs. simulated` in `README.md`.
  - `python3 scripts/audit_claims.py` exits `0` (`CLAIMS AUDIT OK`), `npm test` passes all 8 unit tests, and XSS/formula payloads (`=CMD|... <img ...>`) are sanitized (`xssTriggered: false`).
  - No fake telemetry, fake AI claims, or unbacked numbers found in the app or `README.md`.

## Measurements

- **Landing probe (`scripts/browser/probe.mjs` -> `evidence/eval/sprint-01-r1/latest.json`)**:
  - Desktop (`1440x900`) & Mobile (`390x844`): `0` FAILs, `0` WARNs; `0` console/page errors; `0` failed requests; `overflowX: false` (`scrollWidth: 1440` / `390`); `small12Share: 0`; `small14Share: 0`; `lowContrastShare: 0`; `monoShare: 0.004`; `upperShare: 0.065`; `jargonCount: 0`; `smallTargets: 0`.
- **Audited ledger DOM measurements (`eval-results.json`, `eval-deep.json`, `eval-followup.json`)**:
  - `1440x900` & `390x844` audited state: `overflowX: false`, `small12Share: 0`, `small14Share: 0`, `lowContrastShare: 0`, `monoShare: 0.2163`, `upperShare: 0.0931`, `jargonCount: 0`, `smallTargets: []`, minimum enabled contrast `5.49:1` (`#C92A15` on `#FFFFFF`).
  - `5,000`-row stress CSV (`huge-real-5000.csv`): parsed and rendered 10 detected subscriptions in `324ms` with `0` errors.
  - `scripts/ui_lint.py`: `UI LINT OK (0 warnings)`.

## What to fix first

1. **Widen `.price-cell` grid track (or `auto` / `minmax(128px, max-content)`) and keep `(Oct 3)` / `(Oct 7)` on a single line in `.hike-cell`** so `$1,500.00/mo` and `$1,500.00/qtr` never overflow `.price-cell` or overlap `.hike-cell`, and sample `.hike-detail` stops stranding `3)` / `7)` on desktop.
2. **Pair `"Mark at least one subscription to download your checklist."` directly with `Download cancellation checklist` (and soften `.source-badge` border)** so the helper hint does not sit beside the enabled `Download summary CSV` button and the example badge does not look clickable.
3. **Add a compact horizontal grid tier for `821px–1020px`** (or keep desktop grid down to `900px` with wrapping `.hike-detail`) and stabilize `.merchant-sub` width when `Mark to cancel` changes to `Marked to cancel` at `1440px`.

## Evidence

- `evidence/eval/sprint-01-r1/latest.json`
- `evidence/eval/sprint-01-r1/desktop-fold.png`
- `evidence/eval/sprint-01-r1/mobile-fold.png`
- `evidence/eval/sprint-01-r1/eval-results.json`
- `evidence/eval/sprint-01-r1/eval-followup.json`
- `evidence/eval/sprint-01-r1/eval-deep.json`
- `evidence/eval/sprint-01-r1/eval-verify-gaps.json`
- `evidence/eval/sprint-01-r1/stranger-after-sample-fold.png`
- `evidence/eval/sprint-01-r1/stranger-after-sample-full.png`
- `evidence/eval/sprint-01-r1/stranger-expanded-charges.png`
- `evidence/eval/sprint-01-r1/check-01-filtered-marked.png`
- `evidence/eval/sprint-01-r1/sample-filtered-leakledger-subscriptions.csv`
- `evidence/eval/sprint-01-r1/sample-all-leakledger-subscriptions.csv`
- `evidence/eval/sprint-01-r1/custom-filtered-leakledger-subscriptions.csv`
- `evidence/eval/sprint-01-r1/multi-cadence-export.csv`
- `evidence/eval/sprint-01-r1/check-03-sample-821-full.png`
- `evidence/eval/sprint-01-r1/check-03-sample-850-full.png`
- `evidence/eval/sprint-01-r1/check-03-4digit-1020-full.png`
- `evidence/eval/sprint-01-r1/check-03-4digit-1280-full.png`
- `evidence/eval/sprint-01-r1/check-03-4digit-390.png`
- `evidence/eval/sprint-01-r1/deep-quarterly-4digit-1280.png`
- `evidence/eval/sprint-01-r1/check-05-mobile-sample-fold.png`
- `evidence/eval/sprint-01-r1/check-05-mobile-sample-full.png`
- `evidence/eval/sprint-01-r1/check-06-kbd-focus-filter.png`
- `evidence/eval/sprint-01-r1/check-06-kbd-focus-csv.png`
- `evidence/eval/sprint-01-r1/edge-01-hyphen-cc.png`
- `evidence/eval/sprint-01-r1/edge-02-zero-hike-reset.png`
- `evidence/eval/sprint-01-r1/edge-03-zero-subs.png`
- `evidence/eval/sprint-01-r1/edge-03-invalid-file.png`
- `evidence/eval/sprint-01-r1/hostile-column-mapper.png`
- `evidence/eval/sprint-01-r1/deep-mobile-expanded.png`
- `evidence/eval/sprint-01-r1/deep-mobile-mapper.png`
- `evidence/eval/sprint-01-r1/deep-mobile-error.png`
