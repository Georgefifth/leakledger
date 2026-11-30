# Contract Review: sprint-01

- contract: contract-review-sprint-01
- round: 2
- verdict: PASS
- scores: n/a (pre-implementation contract review)
- p0: 0
- p1: 0
- stranger_test: n/a
- builder_model: unknown
- evaluator_model: evaluator

## Summary
`contracts/sprint-01.md` **passes pre-implementation contract review** on round 2. The builder applied every rewrite specified in round 1 verbatim across `## Checks` (lines 11–17) and `## Edge cases` (lines 20–22). Every criterion uses concrete Given / When / Then conditions with verifiable DOM attributes, bounding-rect math, viewport matrices, exact CSV schema/quoting rules, keyboard/mobile/contrast gates, and observable UI assertions covering both open P2 bugs in `evaluation/bugs.md` (lines 14–15).

## Coverage & Testability Audit

### Core Checks (`contracts/sprint-01.md` lines 11–17)
1. **Price hikes filter toggle & savings accuracy** (line 11) — **PASS (testable)**: Verifies initial `aria-pressed` states (`All (9)` `"true"`, `Price hikes only (2)` `"false"`), marking a non-hiked subscription (`Notion Plus`, `$144.00/yr`) before filtering, switching and re-clicking `Price hikes only (2)` (idempotent active state, showing only `StreamBox Plus` and `CloudNote Pro`), invariant `Annual Recurring Spend` (`$1,835.40/yr`), `Silent Price Hikes Found` (`2`), `Projected Annual Savings` (`$144.00/yr` -> `$359.88/yr` after marking `StreamBox Plus`), and restoring all 9 rows with preserved marks via `All (9)`.
2. **Summary CSV export** (line 12) — **PASS (testable)**: Verifies `0` outbound network calls, downloaded filename `leakledger-subscriptions.csv`, exact header `Merchant,Billing Cycle,Latest Amount,Annualized Cost,Price Hike Delta,Marked To Cancel`, RFC-4180 quoting for merchant names/`>= $1,000.00` amounts with commas, inclusion of **all** detected subscriptions regardless of active filter (`All` vs `Price hikes only`), plain-language `Billing Cycle`, `Price Hike Delta` (`+$3.00/mo` vs `None`), and `Marked To Cancel` (`Yes`/`No`).
3. **Narrow-desktop (`821px–1020px`) & 4-digit price-hike layout** (line 13) — **PASS (testable)**: Covers `821x800`, `850x800`, `900x800`, `1020x800`, and `1280x800` on the sample statement plus `850x800`, `900x800`, `1020x800`, `1280x800`, and `390x844` on a 4-digit price-hike CSV (`$1,200.00` -> `$1,500.00`, `+$300.00/mo ↑`), asserting non-intersecting bounding rects (`a.right <= b.left + 1` or `a.bottom <= b.top + 1`) across all visible row cells/buttons, no overflow outside `.ledger-row`, and `scrollWidth <= innerWidth` (directly targeting open P2 in `evaluation/bugs.md` line 14).
4. **Non-wrapping charge date metadata** (line 14) — **PASS (testable)**: Verifies every `.merchant-sub` across all 9 sample rows (including `Last 2026-11-03` and `10 charges · Last 2026-10-15`) at `1280x800` and `1440x900` using `Range.getClientRects().length === 1` on `Last YYYY-MM-DD`.
5. **Mobile (`390px`) toolbar & overflow** (line 15) — **PASS (testable)**: Verifies `All (N)`, `Price hikes only (M)`, `Download summary CSV`, and 4-digit price-hike rows at `390x844` with `scrollWidth <= 390`, `>= 44px` button height, `>= 14px` text size, and zero row collisions.
6. **Keyboard-only navigation on new controls** (line 16) — **PASS (testable)**: Verifies `Tab`/`Shift+Tab`/`Enter`/`Space` navigation across `All (N)`, `Price hikes only (M)`, and `Download summary CSV` with visible `>= 2px` focus indicators and zero focus traps.
7. **Visual direction, plain language & probe/lint hygiene** (line 17) — **PASS (testable)**: Enforces `>= 4.5:1` contrast, strict color reservations (`#00875A` and `#C92A15`), zero `SNAKE_CASE`/internal tokens, `0` console/page errors, and clean `scripts/browser/probe.mjs` and `scripts/ui_lint.py` passes (`0` warnings).

### Edge Cases (`contracts/sprint-01.md` lines 20–22)
1. **Hyphenated credit-card payment polarity** (line 20) — **PASS (testable)**: Replaces internal symbol assertions with exact browser outputs (`$144.00/yr`, `0` price hikes, `Streambox Pro` `Monthly` at `$12.00`) on a positive-debit CSV outnumbered by hyphenated negative payment/refund rows (`PAYMENT - THANK YOU`, `ONLINE PAYMENT`, `AUTOPAY PAYMENT - THANK YOU`, `MERCHANT REFUND`), directly targeting open P2 in `evaluation/bugs.md` line 15.
2. **Zero-hike statement & filter reset on new upload** (line 21) — **PASS (testable)**: Verifies `All (N)` active (`aria-pressed="true"`), disabled `Price hikes only (0)` (`disabled`, `cursor: not-allowed`, muted opacity, ignores click/`Enter`/`Space`), and automatic filter reset to `All (N)` when uploading a `0`-hike CSV while `Price hikes only (2)` is active.
3. **Empty landing, zero-subscription, and error-banner states for new controls** (line 22) — **PASS (testable)**: Verifies toolbar/export controls remain hidden on the initial landing state and invalid-file error banner state, and that `Download summary CSV` and `Price hikes only (0)` are hidden or `disabled` on a valid `0`-subscription CSV (`$0.00/yr`) without emitting an empty header-only CSV.

### Alignment with UX Contract, Design Direction, Brief, and Rubric
- All relevant states in `design/ux-contract.md` (empty landing, audited ledger, zero-subscription, invalid-file error banner, `390px` mobile, keyboard-only interaction, plain-language copy) are explicitly covered without regressing the instant 10-second demo path.
- Strict palette reservations (`#00875A` / `#C92A15`), contrast (`>= 4.5:1`), and zero-upload guarantees align with `design/direction.md`, `project/brief.md`, and `project/rubric.md`.
