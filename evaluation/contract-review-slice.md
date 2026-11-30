# Contract Review: slice

- contract: contract-review-slice
- round: 2
- verdict: PASS
- scores: n/a (pre-implementation contract review)
- p0: 0
- p1: 0
- stranger_test: n/a
- builder_model: unknown
- evaluator_model: evaluator

## Summary
`contracts/slice.md` **passes contract review** on round 2. All vague, contradictory, and missing items flagged in round 1 have been resolved. Every check and edge case uses specific Given / When / Then criteria with concrete UI copy, exact seeded demo figures, network-call assertions, responsive/accessibility thresholds, and unambiguous pass/fail verification paths.

## Coverage & Testability Audit

### Core Checks (`contracts/slice.md` lines 11–20)
1. **First-run landing & empty state** — **PASS (testable)**: Checks 1280x800 load, zero console errors, exact pitch and privacy copy (`design/ux-contract.md`), solid `#00875A` `"Try Sample Statement"` CTA (`>=48px`) above the fold, secondary CSV upload/dropzone, no auth wall, and no pre-populated ledger.
2. **Instant sample statement audit & zero-upload proof** — **PASS (testable)**: Checks `<2s` load, click and double-click idempotency, `0` outbound upload/API requests, `"Example statement (64 sample transactions)"` badge, all three summary strip metrics (`$1,835.40/yr`, `2`, `$0.00/yr`), and `9` unique subscriptions.
3. **Silent price-hike detection & non-hike accuracy** — **PASS (testable)**: Checks both seeded alerts (`StreamBox Plus` `+$3.00/mo ↑`, `CloudNote Pro` `+$5.00/mo ↑`) with `#C92A15` (`>=4.5:1`), previous/current price, before/after dates in `tabular-nums` monospace, plain-language billing cycles, and zero false-positive alerts on the other 7 subscriptions.
4. **Live cancellation savings toggle (on & off, multi-cadence math)** — **PASS (testable)**: Checks `#00875A` active state, `aria-pressed="true"`, exact cadence multipliers (`12x`/`52x`/`4x`/`1x`), and toggling back to `$0.00/yr`.
5. **Expandable raw bank statement verification** — **PASS (testable)**: Checks `"Show charges"` (`aria-expanded="false"` -> `"true"`), raw unedited CSV description, date, exact amount, and collapse toggle.
6. **Standard CSV upload & honest computation** — **PASS (testable)**: Checks real computation from `Date,Description,Amount` CSV, `0` outbound upload calls, clearing prior sample audit/selections, and omitting the `"Example statement"` badge.
7. **Cancellation checklist download & zero-marked guard** — **PASS (testable)**: Checks disabled state with inline prompt when `0` subscriptions are marked, and `.txt` export filtering/math accuracy when `>=1` is marked.
8. **Plain-language glossary & visual direction** — **PASS (testable)**: Checks absence of internal glossary identifiers/tokens, typography scale (`>=16px` body, `>=14px` meta, `>=12px` micro-labels), `>=4.5:1` contrast on `#F2F2F0`/`#FFFFFF`, `tabular-nums`, and `0` console/page errors.
9. **Mobile (390px) layout & overflow** — **PASS (testable)**: Checks 390x844 across landing, audited ledger, expanded raw charges, and Column Mapper states for stacked hero, full-width `>=48px` CTA, stacked metrics, `>=44px` tap targets, `>=16px` body (`>=14px` meta), and `scrollWidth <= 390`.
10. **Keyboard-only navigation** — **PASS (testable)**: Checks `Tab`/`Shift+Tab`/`Enter`/`Space`, visible focus indicators, and zero focus traps across every interactive control including Column Mapper `<select>` elements.

### Edge Cases (`contracts/slice.md` lines 23–26)
1. **Empty, header-only, or malformed file recovery** — **PASS (testable)**: Covers 0-byte, header-only CSV, and `.txt` prose (including over an active audit), crimson (`#C92A15`) error banner, no broken/partial ledger rows, and working `"Try Sample Statement"` recovery.
2. **Valid CSV with zero recurring subscriptions** — **PASS (testable)**: Covers 5+ one-off rows yielding `$0.00/yr` spend, `0` recurring subscriptions explanation, and options to upload another CSV or load the sample statement.
3. **Unrecognized headers Column Mapper (happy path & invalid mapping)** — **PASS (testable)**: Covers `Posted,Memo,Total` mapper appearance, duplicate/invalid-type mapping validation error, and end-to-end submission via `"Run audit with these columns"`.
4. **Large CSV responsiveness & browser refresh reset** — **PASS (testable)**: Covers `5,000+` rows responsiveness, `"Scanning transactions..."` loading indicator if parsing exceeds 1 second, and clean reset on browser refresh with zero console errors.

### Alignment with UX Contract, Design Direction, Brief, and Rubric
- All screens (`Landing`, `Audited Ledger`, `Column Mapper`), states (`Empty`, `Loading`, `Success`, `Error / bad input`), plain-language glossary terms, and mobile rules in `design/ux-contract.md` are covered.
- Swiss Signal palette/type/layout requirements in `design/direction.md`, out-of-scope boundaries in `project/brief.md` (zero bank OAuth, zero outbound uploads), and working-prototype/instant-demo goals in `project/rubric.md` are respected.
