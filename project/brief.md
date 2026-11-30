# Brief

- One-sentence pitch: LeakLedger helps students and creators uncover forgotten subscriptions and silent price hikes from bank CSVs without sharing bank logins.
- Primary user: A college student or independent creator reviewing a 3–4 month bank or credit card CSV export to stop recurring money leaks.
- Problem: People want to spot subscription creep and silent price increases in their bank statements, but refuse to hand banking credentials to Plaid-linked apps or upload private statements to cloud servers.
- Core flow: Click "Try Sample Statement" or drop any bank CSV -> normalize cryptic merchant strings -> inspect detected subscriptions & silent price hikes -> toggle "Cancel" to simulate annual savings and export a checklist.
- Instant demo path: Click the single primary "Try Sample Statement" button on the first screen to immediately audit 64 realistic bank transactions and view 9 detected subscriptions, 2 silent price hikes, and projected annual savings in under 2 seconds.
- Track: Overall Champion + Theme-Based Special Recognition (`Best User Experience`, `Best Design & Creativity`, `Best Problem-Solving Idea`).

## Out of scope
- Live bank connections (Plaid, Yodlee, Open Banking OAuth) or user accounts/cloud storage.
- Automated subscription cancellation via third-party APIs or email scraping.
- Multi-user household budgeting, net-worth tracking, or investment portfolio features.
- External LLM API calls (all parsing, normalization, and detection run deterministically in-browser).

## What a judge should remember
A zero-login, browser-only bank statement auditor that turns cryptic CSV rows into an instant map of forgotten subscriptions and silent price hikes in under ten seconds.
