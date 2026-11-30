export interface RawTransaction {
  id: string;
  date: string; // YYYY-MM-DD
  timestamp: number;
  rawDescription: string;
  amount: number; // positive expense amount in dollars
}

export type CsvParseResult =
  | {
      status: 'ok';
      transactions: RawTransaction[];
      skippedRows: number;
    }
  | {
      status: 'needs_mapping';
      headers: string[];
      rows: string[][];
    }
  | {
      status: 'error';
      message: string;
    };

const DATE_ALIASES = new Set([
  'date',
  'transaction date',
  'trans date',
  'post date',
  'posting date',
  'booking date',
]);

const DESC_ALIASES = new Set([
  'description',
  'merchant',
  'merchant name',
  'payee',
  'narrative',
  'details',
  'transaction description',
]);

const AMOUNT_ALIASES = new Set(['amount', 'amt', 'value', 'charge']);
const DEBIT_ALIASES = new Set(['debit', 'withdrawal', 'outflow']);
const CREDIT_ALIASES = new Set(['credit', 'deposit', 'inflow']);

function detectDelimiter(headerLine: string): string {
  const candidates = [',', ';', '\t'];
  let best = ',';
  let bestCount = 0;
  for (const delim of candidates) {
    const count = headerLine.split(delim).length - 1;
    if (count > bestCount) {
      bestCount = count;
      best = delim;
    }
  }
  return best;
}

export function splitCsvLines(text: string): string[] {
  const lines: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '"') {
      if (inQuotes && text[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
      current += ch;
    } else if ((ch === '\n' || ch === '\r') && !inQuotes) {
      if (ch === '\r' && text[i + 1] === '\n') {
        i++;
      }
      if (current.trim().length > 0) {
        lines.push(current);
      }
      current = '';
    } else {
      current += ch;
    }
  }
  if (current.trim().length > 0) {
    lines.push(current);
  }
  return lines;
}

export function parseCsvRow(line: string, delimiter: string): string[] {
  const cells: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      cells.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  cells.push(current.trim());
  return cells;
}

export function parseDateString(raw: string): { iso: string; timestamp: number } | null {
  const cleaned = raw.trim().replace(/^['"]|['"]$/g, '');
  if (!cleaned) return null;

  // ISO YYYY-MM-DD or YYYY/MM/DD
  const isoMatch = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/.exec(cleaned);
  if (isoMatch) {
    const year = Number(isoMatch[1]);
    const month = Number(isoMatch[2]);
    const day = Number(isoMatch[3]);
    if (month >= 1 && month <= 12 && day >= 1 && day <= 31) {
      const ts = Date.UTC(year, month - 1, day);
      return {
        iso: `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
        timestamp: ts,
      };
    }
  }

  // US MM/DD/YYYY or MM-DD-YYYY
  const usMatch = /^(\d{1,2})[-/](\d{1,2})[-/](\d{2,4})$/.exec(cleaned);
  if (usMatch) {
    const month = Number(usMatch[1]);
    const day = Number(usMatch[2]);
    let year = Number(usMatch[3]);
    if (year < 100) year += 2000;
    if (month >= 1 && month <= 12 && day >= 1 && day <= 31) {
      const ts = Date.UTC(year, month - 1, day);
      return {
        iso: `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
        timestamp: ts,
      };
    }
  }

  return null;
}

export function parseAmountValue(raw: string): number | null {
  const cleaned = raw.trim().replace(/^['"]|['"]$/g, '');
  if (!cleaned) return null;
  const isParenNeg = /^\(.*\)$/.test(cleaned);
  const numericText = cleaned.replace(/[$,()\s]/g, '');
  if (!/^[-+]?\d*\.?\d+$/.test(numericText)) return null;
  const num = Number(numericText);
  if (!Number.isFinite(num)) return null;
  return isParenNeg ? -Math.abs(num) : num;
}

export function buildTransactionsFromColumns(
  rows: string[][],
  dateIdx: number,
  descIdx: number,
  amountIdx: number,
  creditIdx: number | null = null
): { transactions: RawTransaction[]; skippedRows: number } {
  const rawParsed: Array<{
    id: string;
    date: string;
    timestamp: number;
    rawDescription: string;
    signedAmount: number;
  }> = [];
  let skippedRows = 0;

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const dateVal = parseDateString(row[dateIdx] ?? '');
    const descVal = (row[descIdx] ?? '').trim();
    const amtVal = parseAmountValue(row[amountIdx] ?? '');

    if (!dateVal || !descVal) {
      skippedRows++;
      continue;
    }

    let signedAmount: number | null = amtVal;
    if (creditIdx !== null && creditIdx >= 0) {
      const creditVal = parseAmountValue(row[creditIdx] ?? '');
      if (amtVal !== null && amtVal !== 0) {
        signedAmount = -Math.abs(amtVal);
      } else if (creditVal !== null && creditVal !== 0) {
        signedAmount = Math.abs(creditVal);
      }
    }

    if (signedAmount === null || signedAmount === 0) {
      skippedRows++;
      continue;
    }

    rawParsed.push({
      id: `tx-${i}`,
      date: dateVal.iso,
      timestamp: dateVal.timestamp,
      rawDescription: descVal,
      signedAmount,
    });
  }

  const NON_EXPENSE_PATTERN =
    /refund|credit|payment\s*-\s*thank you|payment thank you|online payment|autopay|deposit|payroll|direct dep/i;
  const polaritySample = rawParsed.filter((r) => !NON_EXPENSE_PATTERN.test(r.rawDescription));
  const negCount = polaritySample.filter((r) => r.signedAmount < 0).length;
  const posCount = polaritySample.filter((r) => r.signedAmount > 0).length;
  const expensesAreNegative = negCount >= posCount;
  const transactions: RawTransaction[] = [];

  for (const item of rawParsed) {
    if (expensesAreNegative) {
      // Negative numbers are expenses; positive are income/refunds
      if (item.signedAmount >= 0 || NON_EXPENSE_PATTERN.test(item.rawDescription)) continue;
      transactions.push({
        id: item.id,
        date: item.date,
        timestamp: item.timestamp,
        rawDescription: item.rawDescription,
        amount: Math.round(Math.abs(item.signedAmount) * 100) / 100,
      });
    } else {
      // Card exports list charges as positive numbers and refunds/payments as negative
      if (item.signedAmount <= 0 || NON_EXPENSE_PATTERN.test(item.rawDescription)) {
        continue;
      }
      transactions.push({
        id: item.id,
        date: item.date,
        timestamp: item.timestamp,
        rawDescription: item.rawDescription,
        amount: Math.round(item.signedAmount * 100) / 100,
      });
    }
  }

  return { transactions, skippedRows };
}

export function parseBankCsv(text: string): CsvParseResult {
  const trimmed = text.trim();
  if (!trimmed) {
    return {
      status: 'error',
      message:
        'This file is empty. Upload a bank CSV with Date, Description, and Amount columns, or load the sample statement.',
    };
  }

  const lines = splitCsvLines(trimmed);
  if (lines.length === 0) {
    return {
      status: 'error',
      message:
        'No readable lines were found in this file. Your data stayed in your browser.',
    };
  }

  const delimiter = detectDelimiter(lines[0]);
  const headers = parseCsvRow(lines[0], delimiter);

  if (headers.length < 3) {
    return {
      status: 'error',
      message:
        'This file does not look like a CSV table (at least Date, Description, and Amount columns are needed). Your data stayed in your browser.',
    };
  }

  if (lines.length < 2) {
    return {
      status: 'error',
      message:
        'This CSV has column headers but zero transaction rows. Export at least 2 months of transactions or try the sample statement.',
    };
  }

  const rows = lines.slice(1).map((l) => parseCsvRow(l, delimiter));

  // Verify at least one row looks tabular (has both a parseable date cell and a numeric cell)
  const hasTabularData = rows.some(
    (row) =>
      row.some((cell) => parseDateString(cell) !== null) &&
      row.some((cell) => parseAmountValue(cell) !== null)
  );
  if (!hasTabularData) {
    return {
      status: 'error',
      message:
        'This file does not contain recognizable transaction dates and dollar amounts. Your data stayed in your browser.',
    };
  }

  const lowerHeaders = headers.map((h) => h.toLowerCase().trim());
  const dateIdx = lowerHeaders.findIndex((h) => DATE_ALIASES.has(h));
  const descIdx = lowerHeaders.findIndex((h) => DESC_ALIASES.has(h));
  const amountIdx = lowerHeaders.findIndex((h) => AMOUNT_ALIASES.has(h));
  const debitIdx = lowerHeaders.findIndex((h) => DEBIT_ALIASES.has(h));
  const creditIdx = lowerHeaders.findIndex((h) => CREDIT_ALIASES.has(h));

  const resolvedAmountIdx = amountIdx >= 0 ? amountIdx : debitIdx;

  if (dateIdx < 0 || descIdx < 0 || resolvedAmountIdx < 0) {
    return {
      status: 'needs_mapping',
      headers,
      rows,
    };
  }

  const { transactions, skippedRows } = buildTransactionsFromColumns(
    rows,
    dateIdx,
    descIdx,
    resolvedAmountIdx,
    debitIdx >= 0 && amountIdx < 0 ? creditIdx : null
  );

  if (transactions.length === 0) {
    return {
      status: 'error',
      message:
        'No valid expense rows with dates and dollar amounts could be read from this CSV. Your data stayed in your browser.',
    };
  }

  return {
    status: 'ok',
    transactions,
    skippedRows,
  };
}
