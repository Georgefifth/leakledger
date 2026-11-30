# Claims ledger

Every number, benchmark, accuracy figure or "works with X" statement in the README, the Devpost text
or the video narration must have a row here. `python3 scripts/audit_claims.py` runs the evidence.
If you cannot write a row, you cannot make the claim.

Kind is one of: `cmd` (command that must exit 0), `file` (path that must exist), `url` (must return 200).

| Claim (exactly as written in public copy) | Evidence | Kind |
|---|---|---|
| 100% client-side in browser memory with zero outbound upload requests | `src/lib/csvParser.ts` | file |
| Sample statement audits 64 transactions into 9 subscriptions ($1,835.40/yr) and 2 silent price hikes | `npm test` | cmd |
| Example statement (64 sample transactions) | `src/data/sampleStatement.ts` | file |
| Live public deployment works without login or API keys | `https://creators-ai-winter-challenge.vercel.app` | url |
| Supports CSV export (`leakledger-subscriptions.csv`) and cancellation checklist (`.txt`) | `src/lib/subscriptionEngine.ts` | file |
