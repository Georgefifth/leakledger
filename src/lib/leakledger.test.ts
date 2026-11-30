import { describe, expect, it } from 'vitest';
import { SAMPLE_STATEMENT_CSV } from '../data/sampleStatement';
import { buildTransactionsFromColumns, parseBankCsv } from './csvParser';
import {
  buildCancellationChecklistText,
  buildSummaryCsvText,
  detectSubscriptions,
  normalizeMerchantName,
} from './subscriptionEngine';

describe('LeakLedger CSV Parser & Subscription Engine', () => {
  it('parses the 64-row sample statement into 9 subscriptions, 2 price hikes, and $1,835.40/yr', () => {
    const parsed = parseBankCsv(SAMPLE_STATEMENT_CSV);
    expect(parsed.status).toBe('ok');
    if (parsed.status !== 'ok') return;

    expect(parsed.transactions).toHaveLength(64);

    const summary = detectSubscriptions(parsed.transactions);
    expect(summary.subscriptions).toHaveLength(9);
    expect(summary.priceHikeCount).toBe(2);
    expect(summary.annualRecurringSpend).toBe(1835.4);

    const streamBox = summary.subscriptions.find((s) => s.merchant === 'StreamBox Plus');
    expect(streamBox?.priceHike?.delta).toBe(3);
    expect(streamBox?.priceHike?.previousAmount).toBe(14.99);
    expect(streamBox?.priceHike?.currentAmount).toBe(17.99);

    const cloudNote = summary.subscriptions.find((s) => s.merchant === 'CloudNote Pro');
    expect(cloudNote?.priceHike?.delta).toBe(5);
    expect(cloudNote?.priceHike?.previousAmount).toBe(10);
    expect(cloudNote?.priceHike?.currentAmount).toBe(15);

    const notion = summary.subscriptions.find((s) => s.merchant === 'Notion Plus');
    expect(notion?.billingCycle).toBe('Quarterly');
    expect(notion?.annualizedCost).toBe(144);
  });

  it('normalizes messy processor prefixes and store codes', () => {
    expect(normalizeMerchantName('STRIPE *CLOUDNOTE PRO')).toBe('CloudNote Pro');
    expect(normalizeMerchantName('STREAMBOX*PLUS 901')).toBe('StreamBox Plus');
    expect(normalizeMerchantName('SPOTIFY USA 844901')).toBe('Spotify Duo');
  });

  it('triggers column mapper on non-standard headers (Posted, Memo, Total)', () => {
    const csv = `Posted,Memo,Total
2026-09-01,NETFLIX.COM,-15.49
2026-10-01,NETFLIX.COM,-15.49`;

    const parsed = parseBankCsv(csv);
    expect(parsed.status).toBe('needs_mapping');
    if (parsed.status !== 'needs_mapping') return;

    expect(parsed.headers).toEqual(['Posted', 'Memo', 'Total']);
    const mapped = buildTransactionsFromColumns(parsed.rows, 0, 1, 2);
    expect(mapped.transactions).toHaveLength(2);
    const summary = detectSubscriptions(mapped.transactions);
    expect(summary.subscriptions).toHaveLength(1);
    expect(summary.subscriptions[0].annualizedCost).toBe(185.88);
  });

  it('returns plain-English errors for empty, header-only, and malformed files (even with commas)', () => {
    expect(parseBankCsv('').status).toBe('error');
    expect(parseBankCsv('Date,Description,Amount').status).toBe('error');
    expect(parseBankCsv('Hello this is not a csv file').status).toBe('error');
    expect(parseBankCsv('Hello, world, this is prose\nSecond line, also prose, nothing else').status).toBe('error');
  });

  it('returns 0 subscriptions for one-off purchases and builds checklist text', () => {
    const oneOffCsv = `Date,Description,Amount
2026-09-01,TRADER JOES #104,-42.10
2026-09-05,SHELL OIL,-38.00
2026-09-12,TARGET,-25.50
2026-09-19,AMC THEATRES,-19.00
2026-09-24,BEST BUY,-89.99`;

    const parsed = parseBankCsv(oneOffCsv);
    expect(parsed.status).toBe('ok');
    if (parsed.status !== 'ok') return;
    const summary = detectSubscriptions(parsed.transactions);
    expect(summary.subscriptions).toHaveLength(0);
    expect(summary.annualRecurringSpend).toBe(0);

    const sampleParsed = parseBankCsv(SAMPLE_STATEMENT_CSV);
    if (sampleParsed.status === 'ok') {
      const sampleSummary = detectSubscriptions(sampleParsed.transactions);
      const marked = [sampleSummary.subscriptions[0]];
      const txt = buildCancellationChecklistText(marked, marked[0].annualizedCost);
      expect(txt).toContain(marked[0].merchant);
      expect(txt).toContain('$215.88/yr');
    }
  });

  it('keeps positive charges when a credit-card CSV includes a negative refund', () => {
    const ccCsv = `Date,Description,Amount
2026-08-03,STREAMBOX*PLUS 882,14.99
2026-09-03,STREAMBOX*PLUS 882,14.99
2026-10-03,STREAMBOX*PLUS 901,17.99
2026-10-15,AMAZON REFUND,-6.50`;

    const parsed = parseBankCsv(ccCsv);
    expect(parsed.status).toBe('ok');
    if (parsed.status !== 'ok') return;

    expect(parsed.transactions).toHaveLength(3);
    const summary = detectSubscriptions(parsed.transactions);
    expect(summary.subscriptions).toHaveLength(1);
    expect(summary.subscriptions[0].priceHike?.delta).toBe(3);
  });

  it('does not flip polarity when negative hyphenated payments outnumber positive charges', () => {
    const ccAutopayCsv = `Date,Description,Amount
2026-08-01,STREAMBOX PLUS,12.00
2026-09-01,STREAMBOX PLUS,12.00
2026-10-01,STREAMBOX PLUS,12.00
2026-08-15,PAYMENT - THANK YOU,-400.00
2026-09-15,ONLINE PAYMENT,-380.00
2026-09-20,AUTOPAY PAYMENT - THANK YOU,-450.00
2026-10-20,MERCHANT REFUND,-120.00`;

    const parsed = parseBankCsv(ccAutopayCsv);
    expect(parsed.status).toBe('ok');
    if (parsed.status !== 'ok') return;

    const summary = detectSubscriptions(parsed.transactions);
    expect(summary.subscriptions).toHaveLength(1);
    expect(summary.subscriptions[0].merchant).toBe('StreamBox Plus');
    expect(summary.subscriptions[0].annualizedCost).toBe(144);
  });

  it('builds RFC-4180 summary CSV with commas and quotes escaped', () => {
    const csv = `Date,Description,Amount
2026-08-01,ACME STORAGE,1200.00
2026-09-01,ACME STORAGE,1500.00`;
    const parsed = parseBankCsv(csv);
    expect(parsed.status).toBe('ok');
    if (parsed.status !== 'ok') return;

    const summary = detectSubscriptions(parsed.transactions);
    const sub = { ...summary.subscriptions[0], merchant: 'Acme, "Cloud" Storage' };
    const marked = new Set([sub.id]);
    const exported = buildSummaryCsvText([sub], marked);
    expect(exported).toContain(
      'Merchant,Billing Cycle,Latest Amount,Annualized Cost,Price Hike Delta,Marked To Cancel'
    );
    expect(exported).toContain(
      '"Acme, ""Cloud"" Storage",Monthly,"$1,500.00","$18,000.00",+$300.00/mo,Yes'
    );
  });
});
