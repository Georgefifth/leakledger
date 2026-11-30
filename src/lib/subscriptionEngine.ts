import type { RawTransaction } from './csvParser';

export type BillingCycle = 'Weekly' | 'Monthly' | 'Quarterly' | 'Annual';

export interface PriceHikeInfo {
  previousAmount: number;
  currentAmount: number;
  delta: number;
  previousDate: string;
  currentDate: string;
}

export interface DetectedSubscription {
  id: string;
  merchant: string;
  billingCycle: BillingCycle;
  latestAmount: number;
  annualizedCost: number;
  multiplier: number;
  chargeCount: number;
  lastChargedDate: string;
  priceHike: PriceHikeInfo | null;
  transactions: RawTransaction[];
}

export interface AuditSummary {
  subscriptions: DetectedSubscription[];
  annualRecurringSpend: number;
  priceHikeCount: number;
  totalTransactionsAnalyzed: number;
}

const PROCESSOR_PREFIXES = [
  /^stripe\s*\*\s*/i,
  /^sq\s*\*\s*/i,
  /^paypal\s*\*\s*/i,
  /^sp\s*\*\s*/i,
  /^tst\s*\*\s*/i,
  /^pos\s+(?:debit|purchase)\s+/i,
  /^ach\s+(?:debit|withdrawal)\s+/i,
  /^recurring\s+card\s+purchase\s+/i,
];

const KNOWN_MERCHANT_MAP: Array<[RegExp, string]> = [
  [/streambox/i, 'StreamBox Plus'],
  [/cloudnote/i, 'CloudNote Pro'],
  [/spotify/i, 'Spotify Duo'],
  [/adobe/i, 'Adobe Creative'],
  [/figma/i, 'Figma Starter'],
  [/icloud/i, 'iCloud+ 2TB'],
  [/gympass/i, 'GymPass Metro'],
  [/github.*copilot|copilot/i, 'GitHub Copilot'],
  [/notion/i, 'Notion Plus'],
  [/netflix/i, 'Netflix'],
  [/youtube\s*premium/i, 'YouTube Premium'],
  [/openai|chatgpt/i, 'ChatGPT Plus'],
  [/dropbox/i, 'Dropbox'],
  [/1password/i, '1Password'],
];

export function normalizeMerchantName(raw: string): string {
  let cleaned = raw.trim();
  for (const prefix of PROCESSOR_PREFIXES) {
    cleaned = cleaned.replace(prefix, '');
  }

  for (const [pattern, canonical] of KNOWN_MERCHANT_MAP) {
    if (pattern.test(cleaned)) {
      return canonical;
    }
  }

  // Strip store IDs, asterisks, trailing reference codes, and domain suffixes
  cleaned = cleaned
    .replace(/\.(com|io|co|net|org)\b/gi, '')
    .replace(/[*#]\s*[a-z0-9-]+/gi, ' ')
    .replace(/\b\d{3,}\b/g, ' ')
    .replace(/\b(usa|inc|llc|ltd|corp|bill|subscription|sub|monthly|online)\b/gi, ' ')
    .replace(/[^a-zA-Z0-9+&'\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleaned) return raw.trim();

  return cleaned
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

function classifyCadence(medianDays: number): { cycle: BillingCycle; multiplier: number } | null {
  if (medianDays >= 5 && medianDays <= 9) {
    return { cycle: 'Weekly', multiplier: 52 };
  }
  if (medianDays >= 25 && medianDays <= 35) {
    return { cycle: 'Monthly', multiplier: 12 };
  }
  if (medianDays >= 80 && medianDays <= 100) {
    return { cycle: 'Quarterly', multiplier: 4 };
  }
  if (medianDays >= 350 && medianDays <= 380) {
    return { cycle: 'Annual', multiplier: 1 };
  }
  return null;
}

function median(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0
    ? (sorted[mid - 1] + sorted[mid]) / 2
    : sorted[mid];
}

export function detectSubscriptions(transactions: RawTransaction[]): AuditSummary {
  const groups = new Map<string, RawTransaction[]>();

  for (const tx of transactions) {
    const key = normalizeMerchantName(tx.rawDescription);
    const list = groups.get(key) ?? [];
    list.push(tx);
    groups.set(key, list);
  }

  const subscriptions: DetectedSubscription[] = [];

  for (const [merchant, txs] of groups.entries()) {
    if (txs.length < 2) continue;

    const sorted = [...txs].sort((a, b) => a.timestamp - b.timestamp);
    const dayGaps: number[] = [];
    for (let i = 1; i < sorted.length; i++) {
      const gap = (sorted[i].timestamp - sorted[i - 1].timestamp) / (1000 * 60 * 60 * 24);
      if (gap >= 1) {
        dayGaps.push(gap);
      }
    }

    if (dayGaps.length === 0) continue;

    const medGap = median(dayGaps);
    const cadence = classifyCadence(medGap);
    if (!cadence) continue;

    // Require at least 3 charges for weekly so random coffee runs don't look weekly
    if (cadence.cycle === 'Weekly' && sorted.length < 3) continue;

    // Guard against wildly inconsistent amounts (e.g. random retail visits)
    const amounts = sorted.map((t) => t.amount);
    const minAmt = Math.min(...amounts);
    const maxAmt = Math.max(...amounts);
    if (minAmt <= 0 || maxAmt / minAmt > 2.2) continue;

    const latestTx = sorted[sorted.length - 1];
    const earliestTx = sorted[0];

    // Detect silent price hike: latest amount is strictly higher than baseline
    let priceHike: PriceHikeInfo | null = null;
    if (latestTx.amount > earliestTx.amount + 0.01) {
      // Find the first transaction where the price stepped up
      const hikeTx = sorted.find((t) => t.amount > earliestTx.amount + 0.01) ?? latestTx;
      const beforeIdx = sorted.indexOf(hikeTx) - 1;
      const prevTx = beforeIdx >= 0 ? sorted[beforeIdx] : earliestTx;
      const delta = Math.round((latestTx.amount - earliestTx.amount) * 100) / 100;
      priceHike = {
        previousAmount: earliestTx.amount,
        currentAmount: latestTx.amount,
        delta,
        previousDate: prevTx.date,
        currentDate: hikeTx.date,
      };
    }

    const annualizedCost = Math.round(latestTx.amount * cadence.multiplier * 100) / 100;

    subscriptions.push({
      id: merchant.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      merchant,
      billingCycle: cadence.cycle,
      latestAmount: latestTx.amount,
      annualizedCost,
      multiplier: cadence.multiplier,
      chargeCount: sorted.length,
      lastChargedDate: latestTx.date,
      priceHike,
      transactions: sorted,
    });
  }

  // Sort: price hikes first, then highest annual cost
  subscriptions.sort((a, b) => {
    if (a.priceHike && !b.priceHike) return -1;
    if (!a.priceHike && b.priceHike) return 1;
    return b.annualizedCost - a.annualizedCost;
  });

  const annualRecurringSpend =
    Math.round(subscriptions.reduce((sum, s) => sum + s.annualizedCost, 0) * 100) / 100;
  const priceHikeCount = subscriptions.filter((s) => s.priceHike !== null).length;

  return {
    subscriptions,
    annualRecurringSpend,
    priceHikeCount,
    totalTransactionsAnalyzed: transactions.length,
  };
}

export function formatCurrency(amount: number): string {
  return `$${amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatShortMonth(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthIdx = Number(parts[1]) - 1;
  return `${months[monthIdx] ?? parts[1]} ${Number(parts[2])}`;
}

export function buildCancellationChecklistText(
  markedSubscriptions: DetectedSubscription[],
  projectedAnnualSavings: number
): string {
  const lines = [
    'LEAKLEDGER — SUBSCRIPTION CANCELLATION CHECKLIST',
    `Generated: ${new Date().toISOString().slice(0, 10)}`,
    `Subscriptions marked to cancel: ${markedSubscriptions.length}`,
    `Projected annual savings: ${formatCurrency(projectedAnnualSavings)}/yr`,
    '',
    'Action Items:',
  ];

  for (const sub of markedSubscriptions) {
    const hikeNote = sub.priceHike
      ? ` [Price increased +${formatCurrency(sub.priceHike.delta)} from ${formatCurrency(sub.priceHike.previousAmount)}]`
      : '';
    lines.push(
      `[ ] ${sub.merchant} — ${formatCurrency(sub.latestAmount)} (${sub.billingCycle}, ${formatCurrency(sub.annualizedCost)}/yr)${hikeNote}`
    );
  }

  return lines.join('\n') + '\n';
}

function escapeCsvCell(value: string): string {
  if (/[",\n\r]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function buildSummaryCsvText(
  subscriptions: DetectedSubscription[],
  markedIds: Set<string>
): string {
  const cycleSuffix = (cycle: BillingCycle): string => {
    switch (cycle) {
      case 'Weekly':
        return '/wk';
      case 'Monthly':
        return '/mo';
      case 'Quarterly':
        return '/qtr';
      case 'Annual':
        return '/yr';
    }
  };

  const rows = [
    'Merchant,Billing Cycle,Latest Amount,Annualized Cost,Price Hike Delta,Marked To Cancel',
  ];

  for (const sub of subscriptions) {
    const hikeStr = sub.priceHike
      ? `+${formatCurrency(sub.priceHike.delta)}${cycleSuffix(sub.billingCycle)}`
      : 'None';
    const cells = [
      sub.merchant,
      sub.billingCycle,
      formatCurrency(sub.latestAmount),
      formatCurrency(sub.annualizedCost),
      hikeStr,
      markedIds.has(sub.id) ? 'Yes' : 'No',
    ];
    rows.push(cells.map(escapeCsvCell).join(','));
  }

  return rows.join('\n') + '\n';
}
