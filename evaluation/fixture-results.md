# Real-input fixture results

Executed against `src/lib/csvParser.ts` and `src/lib/subscriptionEngine.ts` after freezing `evaluation/fixtures.md`.

| Fixture | Result | What happened |
|---|---|---|
| Case 1 (Chase-style negative debit CSV) | pass | `parseBankCsv` returned `ok` without mapping; detected `Spotify Duo` (`$179.88/yr`) and ignored one-off `Trader Joes`. |
| Case 2 (Credit-card positive-charge CSV with hyphenated payments) | pass | `parseBankCsv` returned `ok`; ignored `PAYMENT - THANK YOU`, `ONLINE PAYMENT`, `AUTOPAY PAYMENT - THANK YOU`, and `MERCHANT REFUND`; detected `StreamBox Plus` (`$144.00/yr`). |
| Case 3 (Semicolon EU CSV with `Posted;Memo;Total` and 4-digit price hike) | pass | `parseBankCsv` returned `needs_mapping`; after mapping `(0, 1, 2)`, detected 1 subscription with 1 silent price hike (`+$300.00/mo`). |
| Case 4 (Empty 0-byte file & comma-containing prose `.txt`) | pass | Both returned `status: 'error'` with plain-English messages; neither opened the Column Mapper. |
| Case 5 (Valid CSV with 5 one-off purchases only) | pass | `parseBankCsv` returned `ok`; `detectSubscriptions` returned `0` subscriptions and `$0.00/yr` spend. |
