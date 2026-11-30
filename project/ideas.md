# Candidate ideas

## Idea A: ClauseScope
- User: A freelance designer or student contractor holding a 10-page client Master Services Agreement before signing.
- Problem: Freelancers routinely miss hidden IP-upon-creation traps, Net 90 payment terms, and uncapped indemnification buried in boilerplate contracts ([r/freelancers discussion](https://www.reddit.com/r/freelance/comments/10h3w8k/contract_red_flags_and_how_to_push_back/)).
- Today they: Skim the PDF, ask a forum thread, or paste sensitive client agreements into public cloud chatbots.
- Existing alternatives: [LegalClarify](https://legalclarify.app/) requires uploading documents to a third-party server; [DocuSign AI / Juro](https://juro.com/) targets enterprise legal teams with paid accounts and onboarding.
- Hook: Paste or load a contract and watch hidden IP grabs and Net 90 traps highlight inline with plain-English translations and one-click redline counter-clauses—100% locally in the browser.
- Why ours is better: Zero-upload browser-only analysis with ready-to-paste client pushback scripts tailored for solo freelancers.
- Core flow (3-5 steps): Load sample contract or paste text -> inspect highlighted risk clauses and walk-away score -> click a clause to copy a fair counter-proposal -> export redline summary.
- Feasibility (days): 0.2 days (5 hours). Pure client-side NLP/regex clause matcher; no external API needed. Riskiest dependency: false negatives on unusual legal phrasing.
- Rubric fit:
  - Presentation: 4/5 — Clean side-by-side redline view is visually clear, though text-heavy.
  - Working: 4/5 — Deterministic clause rules work reliably offline.
  - Github link provided: 5/5 — Self-contained TypeScript/React repo with unit tests.
- Crowding: `python3 scripts/devpost_search.py "contract clause risk redline"` returned **52 matches** (`winners_in_shown=0`), including `ClauseLens AI`, `ClauseGraph`, and `ClauseGuard`. High crowding.
- Kill criterion: If Devpost already has multiple recent browser-local redline analyzers (`ClauseLens AI`), judges may view it as derivative unless it offers a sharper domain angle. **Killed / deprioritized due to high crowding (52 matches).**

## Idea B: SplitFair
- User: A student trip organizer holding a 25-item group dinner or grocery receipt after a weekend outing.
- Problem: Splitting uneven items, shared appetizers, proportional tax, and tip without forcing every friend to install an app causes awkward math errors and delays ([r/Frugal thread](https://www.reddit.com/r/Frugal/)).
- Today they: Type every line into a spreadsheet or guess an even split in Venmo.
- Existing alternatives: [Tab](https://www.tabapp.co/) gates unlimited splits behind an iOS in-app purchase; [Splitwise](https://www.splitwise.com/) limits daily free expenses and requires everyone to have accounts.
- Hook: Tap receipt items to assign diners (including fractional shares) and watch a live minimum-transfer graph collapse 10 pairwise debts into 3 exact settlement payments.
- Why ours is better: Zero-account browser tool that computes proportional tax/tip and minimum-cash-flow settlement in one screen.
- Core flow (3-5 steps): Load sample group dinner receipt or add items -> click diners on each item -> adjust tax/tip mode -> copy exact per-person settlement links.
- Feasibility (days): 0.15 days. Pure client-side graph simplification + proportional math. Riskiest dependency: manual item entry if user doesn't use a sample receipt.
- Rubric fit:
  - Presentation: 4/5 — Tactile receipt + settlement breakdown is easy to grasp in 5 seconds.
  - Working: 5/5 — Exact penny-balanced math and minimum-transfer solver are verifiable with unit tests.
  - Github link provided: 5/5 — Clean modular repo.
- Crowding: `python3 scripts/devpost_search.py "itemized receipt splitter"` returned **8 matches** (`winners_in_shown=0`), mostly AI-OCR mobile wrappers (`SplitSnap`, `Checkify`).
- Kill criterion: Without live camera OCR (which needs an API key or heavy WASM), judges testing their own receipt have to type items manually, making it feel smaller than OCR competitors.

## Idea C: LeakLedger
- User: A college student or indie creator looking at a 4-month bank or credit card CSV export wondering where $180/month is disappearing.
- Problem: People want to catch forgotten subscriptions and silent price hikes from their bank statements, but refuse to hand their banking login credentials to Plaid-based trackers ([r/personalfinance](https://www.reddit.com/r/personalfinance/) & [SpreadsheetPoint guide](https://spreadsheetpoint.com/)).
- Today they: Spend 30 minutes cleaning cryptic merchant strings (`AMZN*MKTP`, `STRIPE *FIGMA`) in Excel pivot tables or paste raw statements into cloud chatbots.
- Existing alternatives: [Rocket Money](https://www.rocketmoney.com/) requires Plaid bank credentials and charges monthly fees; [Monarch Money](https://www.monarchmoney.com/) requires a paid subscription and cloud account before showing any insights.
- Hook: Drop a messy bank CSV (or click one-tap Sample Statement) and watch cryptic descriptors normalize, hidden recurring subscriptions surface, and silent price hikes flash red—100% in-browser with zero bank login.
- Why ours is better: Processes raw bank CSVs strictly in browser memory (zero network upload, verifiable in DevTools), detects silent price-creep across billing cycles, and lets users toggle cancellations to simulate annual savings.
- Core flow (3-5 steps): Click "Try Sample Statement" or drop a CSV -> auto-parse & normalize messy bank merchant descriptors -> inspect detected recurring subscriptions and silent price-hike alerts -> toggle "Cancel" on unwanted items to see annual savings and export a cancellation checklist.
- Feasibility (days): 0.18 days (~4 hours). Deterministic CSV dialect parser, merchant normalizer, interval-cadence detector, and price-drift analyzer in TypeScript with Vitest unit tests. Riskiest dependency: handling varied date/amount CSV formats from different banks (mitigated by flexible column auto-detection + manual column mapper).
- Rubric fit:
  - Presentation: 5/5 — High-clarity editorial ledger layout with instant before/after annual leak numbers and price-hike callouts.
  - Working: 5/5 — Real CSV parsing, merchant clustering, cadence detection, price-creep math, and checklist export all run deterministically in-browser.
  - Github link provided: 5/5 — Clean, documented Vite + React + TypeScript repo with unit tests and sample CSVs.
- Crowding: `python3 scripts/devpost_search.py "bank statement subscription tracker csv"` returned **9 matches** (`winners_in_shown=0`). Product Hunt & GitHub have basic Python CLI scripts ([dev.to guide](https://dev.to/)), not a polished interactive browser-local audit studio with silent price-hike detection.
- Kill criterion: If bank CSV formats are too inconsistent to parse reliably without configuration, users could get a parse error on their own file. (Mitigated by auto-detecting `Date`/`Description`/`Amount`/`Debit`/`Credit` headers plus an instant column-mapping fallback.)

## Idea D: PaceGrid
- User: A student juggling 6 weekly assignment deadlines and part-time shifts who keeps overbooking mornings and burning out by Wednesday.
- Problem: Standard calendars treat every 1-hour block as identical, ignoring cognitive load and personal energy peaks ([r/productivity](https://www.reddit.com/r/productivity/)).
- Today they: Drag tasks into Google Calendar and end up rescheduling half of them every evening.
- Existing alternatives: [Motion](https://www.usemotion.com/) costs $34/month and requires connecting Google/Outlook calendars; [Reclaim.ai](https://reclaim.ai/) requires a cloud account and calendar OAuth before showing a schedule.
- Hook: Drag tasks onto a weekly grid and watch a live "cognitive load vs. energy curve" meter warn you before you overcommit, auto-balancing heavy work into peak hours.
- Why ours is better: Instant zero-login weekly energy-budget simulator with visual overload warnings.
- Core flow (3-5 steps): Load sample student week -> pick energy profile -> drag/add tasks with cognitive weight -> click "Rebalance Week" to resolve overload.
- Feasibility (days): 0.2 days. Drag-and-drop + greedy scheduling solver. Riskiest dependency: drag-and-drop UX polish on mobile (390px) within 5 hours.
- Rubric fit:
  - Presentation: 4/5 — Visual energy curve vs. workload bar is intuitive, though dense on small screens.
  - Working: 4/5 — Greedy rebalancer works locally in-browser.
  - Github link provided: 5/5 — Standard React/TypeScript repo.
- Crowding: `python3 scripts/devpost_search.py "cognitive load schedule planner"` returned **35 matches** (`winners_in_shown=0`). Moderate-high crowding.
- Kill criterion: Mobile drag-and-drop and calendar grid rendering at 390px can consume too much time when only ~5 hours remain.

## Recommendation
**Pick: Idea C — LeakLedger.** It beats the other candidates on all three judging criteria (`Presentation`, `Working`, `Github link provided`) while having low Devpost crowding (9 matches, 0 winners) and fitting the hackathon's `Fintech` and `Productivity` focus areas directly. Unlike ClauseScope (52 matches) or PaceGrid (35 matches), LeakLedger delivers an unmistakable "aha" moment in under 10 seconds—turning messy bank CSV rows into a clear list of forgotten subscriptions, silent price hikes, and annual savings with zero bank login or cloud upload.

**Runner-up: Idea B — SplitFair**, which is also low-crowding (8 matches) and mathematically clean, but less compelling without live receipt OCR.

**Biggest risk:** Real-world bank CSVs vary in column names and sign conventions (`-15.99` vs `Debit`/`Credit` columns). We mitigate this by building a resilient CSV parser with header auto-detection, negative/positive sign normalization, and an inline column-mapper fallback, backed by unit tests on multiple bank CSV formats.
