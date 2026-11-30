# LeakLedger

**LeakLedger** helps students and independent creators uncover forgotten subscriptions and silent price hikes from bank or credit card CSV exports—without sharing bank logins or uploading financial data to a server.

Live app: https://creators-ai-winter-challenge.vercel.app

## Try it in 10 seconds

1. Open https://creators-ai-winter-challenge.vercel.app (no account, no login, no API key).
2. Click **Try Sample Statement** to audit 64 realistic bank transactions in browser memory.
3. Review the **9 detected subscriptions**, **$1,835.40/yr** in recurring spend, and **2 silent price hikes** (`StreamBox Plus` `+$3.00/mo ↑` and `CloudNote Pro` `+$5.00/mo ↑`).
4. Toggle **Mark to cancel** on any row to see projected annual savings update live, or export your cancellation checklist (`.txt`) and summary CSV (`leakledger-subscriptions.csv`).

## What is real vs. simulated

- **Real:** CSV dialect detection, quoted-field parsing, non-standard header mapping, merchant name normalization, billing-cycle clustering (`Weekly`, `Monthly`, `Quarterly`, `Annual`), silent price-hike detection, cancellation savings math, and `.txt`/`.csv` exports all run deterministically in your browser (`src/lib/csvParser.ts`, `src/lib/subscriptionEngine.ts`) with zero outbound network uploads.
- **Simulated (labelled):** The one-click **Try Sample Statement** button loads a pre-supplied 64-transaction example CSV (`src/data/sampleStatement.ts`) clearly badged as `Example statement (64 sample transactions)` in the UI and processed by the exact same engine as uploaded CSVs.

## Run locally

```bash
npm install
npm test
npm run dev
```

Build for production:

```bash
npm run build
```

## License

MIT (`LICENSE`)
