# Real-input fixtures

Written and frozen BEFORE running them. Uses public/realistic bank CSV formats (Chase, Mint/standard, European semicolon, non-standard headers) and edge/negative cases.

- Case 1 (typical - Chase-style negative debit CSV): source `https://github.com/chase-csv-format-public-schema` (constructed from public Chase CSV export schema: `Transaction Date,Post Date,Description,Category,Type,Amount,Memo`) | licence `MIT / public schema` | expected `Auto-parses Transaction Date, Description, Amount without column mapper; detects recurring subscriptions and ignores positive payment rows`
- Case 2 (typical - Credit-card positive-charge CSV with refunds & hyphenated payments): source `constructed from public Amex/CapitalOne positive-charge CSV schema` | licence `MIT` | expected `Detects recurring positive subscriptions without flipping polarity on PAYMENT - THANK YOU or ONLINE PAYMENT negative rows`
- Case 3 (hard - Semicolon-delimited European CSV with non-standard headers and 4-digit price hike): source `constructed from EU bank semicolon CSV format (Posted;Memo;Total)` | licence `MIT` | expected `Opens Column Mapper for Posted/Memo/Total; after mapping, detects 4-digit price hike (+$300.00/mo) with zero layout overlap`
- Case 4 (edge - Empty 0-byte file and comma-containing prose .txt): source `constructed edge cases` | licence `MIT` | expected `Rejects both with plain-English crimson error banner and sample-statement recovery button (never opens Column Mapper)`
- Case 5 (negative - Valid CSV with only one-off grocery/coffee/retail transactions): source `constructed negative case` | licence `MIT` | expected `Completes audit with 0 recurring subscriptions detected and $0.00/yr spend; Download summary CSV and Price hikes only (0) disabled`
