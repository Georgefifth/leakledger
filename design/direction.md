# Design direction: LeakLedger

Chosen with `python3 scripts/pick_direction.py`, then adapted. Record the base id: `swiss-signal`.

## Direction
Swiss Signal — crisp, rational, editorial. A first-time visitor should feel like they just opened a calm, trustworthy financial instrument where every number is honest and the few things costing them extra money immediately stand out.

## Palette
Light paper ground with crisp ink, thin hairline rules, and signal colours reserved strictly for action and alerts:
- Surface (page ground): `#F2F2F0` — warm architectural paper across the viewport.
- Highlight (ledger sheet & dropzone): `#FFFFFF` — clean white sheet for the active audit table and input area.
- Text (primary ink): `#0B0B0B` — high-contrast headlines, body text, and primary numerals.
- Secondary (muted ink): `#6A6A66` — supporting descriptions, dates, and column captions (used only at >=14px or paired with strong labels to maintain 4.5:1+ contrast; use `#4E4E4A` for small labels).
- Rule (hairline dividers): `#D4D4D0` — 1px horizontal rules separating ledger rows instead of heavy card boxes.
- Accent (primary action & savings signal): `#00875A` — reserved strictly for the primary "Try Sample Statement" button, active "Mark to cancel" toggles, and the resulting annual savings figure (darkened slightly from `#00A86B` to guarantee >=4.5:1 white-text contrast).
- Warning / error (price-hike alert & parse error): `#C92A15` — reserved strictly for silent price-hike badges/deltas and CSV parse error banners (darkened slightly for >=4.5:1 contrast on `#FFFFFF` and `#F2F2F0`).

## Fonts
- Display: `Schibsted Grotesk` (700 weight, tight tracking for the main headline and hero annual-leak figure).
- Text: `Schibsted Grotesk` (400/500/600 weight, 16px–18px body, 1.5 line-height).
- Data (numbers, dates, currency only): `Geist Mono` with `font-variant-numeric: tabular-nums` so every dollar amount and date aligns vertically.
Size scale: hero figure 48px, headline 36px–44px, section heading 20px, body 16px–18px, small/meta 14px, micro-labels 12px minimum.

## Layout archetype
**Single-column Swiss Ledger Sheet** (max-width 1040px, centered, generous whitespace).
1. **Top header bar**: Brand mark + privacy pledge ("Runs 100% in your browser — zero uploads").
2. **Hero / Input strip**: One-sentence explanation on the left, the single dominant primary action (**Try Sample Statement**) + secondary **Upload bank CSV** dropzone on the right.
3. **Audit Summary Strip** (appears immediately after load): Three hairline-separated metrics — **Annual Recurring Spend**, **Silent Price Hikes Found**, and **Projected Annual Savings** (live-updating as subscriptions are marked to cancel).
4. **Hairline Subscription Ledger**: Clean ruled rows (no nested card grids or drop shadows) showing Merchant, Cadence, Latest Charge, Price-Hike Alert (if any), and a large **Mark to cancel** toggle. Clicking a row expands its raw bank statement lines so the user can verify every charge.

## Signature element
**The Price-Hike Delta Marker**: Whenever a recurring subscription's latest charge is higher than its earlier baseline, the ledger row displays a crisp crimson delta (`+$3.00/mo ↑`) alongside the exact before/after charge dates in tabular monospace—making silent subscription creep impossible to miss at a glance.

## Why this fits the user
A student or creator auditing bank statements is stressed about hidden money leaks and skeptical of flashy fintech apps asking for bank logins. A light, Swiss-editorial ledger feels transparent, calm, and accountable—like a trustworthy accountant's worksheet rather than a dark-mode crypto dashboard.

## What this is not
- Not a dark-mode neon/cyan "AI fintech dashboard" with glowing borders, KPI card grids, and decorative sparklines.
- Not a cluttered multi-tab budgeting suite with fake net-worth charts and onboarding modals.

## References
Real products studied (captures in `design/references/`):
- **Actual Budget** (`design/references/actualbudget/`): Borrowed the calm, plain-language privacy-first positioning and straightforward ledger clarity; avoided their low-contrast muted nav text by darkening our secondary ink.
- **Observable** (`design/references/observable/`): Borrowed the crisp Swiss-style hairline rules, generous whitespace, and tabular numeric alignment.
