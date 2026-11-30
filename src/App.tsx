import { useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import { SAMPLE_STATEMENT_CSV } from './data/sampleStatement';
import {
  buildTransactionsFromColumns,
  parseBankCsv,
  type CsvParseResult,
} from './lib/csvParser';
import {
  buildCancellationChecklistText,
  buildSummaryCsvText,
  detectSubscriptions,
  formatCurrency,
  formatShortMonth,
  type AuditSummary,
  type BillingCycle,
} from './lib/subscriptionEngine';

type MappingState = {
  fileName: string;
  headers: string[];
  rows: string[][];
  dateIdx: number;
  descIdx: number;
  amountIdx: number;
  validationError: string | null;
};

type AuditState = {
  summary: AuditSummary;
  isExample: boolean;
  sourceName: string;
};

function cycleSuffix(cycle: BillingCycle): string {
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
}

export default function App() {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [audit, setAudit] = useState<AuditState | null>(null);
  const [markedIds, setMarkedIds] = useState<Set<string>>(new Set());
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [filterMode, setFilterMode] = useState<'all' | 'hikes'>('all');
  const [mapping, setMapping] = useState<MappingState | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isDragActive, setIsDragActive] = useState(false);

  const runCsvAudit = async (csvText: string, sourceName: string, isExample: boolean) => {
    setErrorMessage(null);
    setMapping(null);
    setMarkedIds(new Set());
    setExpandedIds(new Set());
    setFilterMode('all');

    const isLarge = csvText.length > 100000;
    if (isLarge) {
      setIsLoading(true);
      // Yield to browser paint so "Scanning transactions..." is visible for large files
      await new Promise((resolve) => setTimeout(resolve, 40));
    }

    const parsed: CsvParseResult = parseBankCsv(csvText);

    if (parsed.status === 'error') {
      setAudit(null);
      setIsLoading(false);
      setErrorMessage(parsed.message);
      return;
    }

    if (parsed.status === 'needs_mapping') {
      setAudit(null);
      setIsLoading(false);
      setMapping({
        fileName: sourceName,
        headers: parsed.headers,
        rows: parsed.rows,
        dateIdx: 0,
        descIdx: parsed.headers.length > 1 ? 1 : 0,
        amountIdx: parsed.headers.length > 2 ? 2 : 0,
        validationError: null,
      });
      return;
    }

    const summary = detectSubscriptions(parsed.transactions);
    setAudit({
      summary,
      isExample,
      sourceName,
    });
    setIsLoading(false);
  };

  const handleLoadSample = () => {
    void runCsvAudit(SAMPLE_STATEMENT_CSV, 'Sample 4-month bank statement', true);
  };

  const handleFile = async (file: File) => {
    if (file.size === 0) {
      setAudit(null);
      setMapping(null);
      setMarkedIds(new Set());
      setExpandedIds(new Set());
      setErrorMessage(
        'This file is empty (0 bytes). Upload a bank CSV with Date, Description, and Amount columns, or try the sample statement.'
      );
      return;
    }

    const text = await file.text();
    await runCsvAudit(text, file.name, false);
  };

  const handleFileInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      void handleFile(file);
    }
    e.target.value = '';
  };

  const handleDrop = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setIsDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void handleFile(file);
    }
  };

  const handleApplyMapping = () => {
    if (!mapping) return;
    const { dateIdx, descIdx, amountIdx, rows, fileName } = mapping;

    if (dateIdx === descIdx || dateIdx === amountIdx || descIdx === amountIdx) {
      setMapping({
        ...mapping,
        validationError:
          'Please choose three different columns for Date, Description, and Amount.',
      });
      return;
    }

    const { transactions } = buildTransactionsFromColumns(rows, dateIdx, descIdx, amountIdx);
    if (transactions.length === 0) {
      setMapping({
        ...mapping,
        validationError:
          'Those columns did not produce valid dates and dollar amounts. Check your Date and Amount selections.',
      });
      return;
    }

    const summary = detectSubscriptions(transactions);
    setMapping(null);
    setMarkedIds(new Set());
    setExpandedIds(new Set());
    setFilterMode('all');
    setAudit({
      summary,
      isExample: false,
      sourceName: fileName,
    });
  };

  const toggleMarked = (id: string) => {
    setMarkedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const toggleExpanded = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const markedSubscriptions =
    audit?.summary.subscriptions.filter((sub) => markedIds.has(sub.id)) ?? [];

  const projectedAnnualSavings =
    Math.round(
      markedSubscriptions.reduce((sum, sub) => sum + sub.annualizedCost, 0) * 100
    ) / 100;

  const handleDownloadChecklist = () => {
    if (markedSubscriptions.length === 0) return;
    const content = buildCancellationChecklistText(
      markedSubscriptions,
      projectedAnnualSavings
    );
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'leakledger-cancellation-checklist.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleDownloadSummaryCsv = () => {
    if (!audit || audit.summary.subscriptions.length === 0) return;
    const csvContent = buildSummaryCsvText(audit.summary.subscriptions, markedIds);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'leakledger-subscriptions.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const visibleSubscriptions =
    audit?.summary.subscriptions.filter((sub) =>
      filterMode === 'hikes' ? sub.priceHike !== null : true
    ) ?? [];

  return (
    <div className="page-shell">
      <header className="top-bar">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            LL
          </span>
          <span>LeakLedger</span>
        </div>
        <div className="privacy-pill">Processed in your browser — 0 bytes uploaded</div>
      </header>

      <main>
        <section className="hero" aria-labelledby="hero-heading">
          <div>
            <h1 id="hero-heading">Catch silent subscription creep before it drains your year.</h1>
            <p className="hero-pitch">
              Find forgotten subscriptions and silent price hikes in your bank CSV—without sharing
              your bank login.
            </p>
          </div>

          <div className="hero-actions">
            <button type="button" className="btn-primary" onClick={handleLoadSample}>
              Try Sample Statement
            </button>

            <label
              htmlFor="csv-upload"
              className={`dropzone${isDragActive ? ' drag-active' : ''}`}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragActive(true);
              }}
              onDragLeave={() => setIsDragActive(false)}
              onDrop={handleDrop}
            >
              <span className="dropzone-label">Upload bank CSV</span>
              <span className="dropzone-hint">
                Drop a .csv export here or click to browse (runs locally)
              </span>
              <input
                ref={fileInputRef}
                id="csv-upload"
                type="file"
                accept=".csv,text/csv,.txt"
                aria-label="Upload bank CSV"
                className="file-input-overlay"
                onChange={handleFileInputChange}
              />
            </label>
          </div>
        </section>

        {isLoading && (
          <div className="banner" role="status" aria-live="polite">
            <p className="banner-text">Scanning transactions...</p>
          </div>
        )}

        {errorMessage && (
          <div className="banner banner-error" role="alert">
            <div>
              <p className="banner-error-title">Could not read this file</p>
              <p className="banner-text">{errorMessage}</p>
            </div>
            <button type="button" className="btn-secondary" onClick={handleLoadSample}>
              Try Sample Statement
            </button>
          </div>
        )}

        {mapping && (
          <section className="mapper-sheet" aria-labelledby="mapper-heading">
            <h2 id="mapper-heading">Map your CSV columns</h2>
            <p className="banner-text">
              We found <strong>{mapping.rows.length}</strong> rows in{' '}
              <strong>{mapping.fileName}</strong>. Choose which columns hold the date, merchant
              description, and dollar amount.
            </p>

            <div className="mapper-grid">
              <div className="field-group">
                <label htmlFor="map-date">Date column</label>
                <select
                  id="map-date"
                  value={mapping.dateIdx}
                  onChange={(e) =>
                    setMapping({
                      ...mapping,
                      dateIdx: Number(e.target.value),
                      validationError: null,
                    })
                  }
                >
                  {mapping.headers.map((h, idx) => (
                    <option key={`${h}-${idx}`} value={idx}>
                      {h}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field-group">
                <label htmlFor="map-desc">Description column</label>
                <select
                  id="map-desc"
                  value={mapping.descIdx}
                  onChange={(e) =>
                    setMapping({
                      ...mapping,
                      descIdx: Number(e.target.value),
                      validationError: null,
                    })
                  }
                >
                  {mapping.headers.map((h, idx) => (
                    <option key={`${h}-${idx}`} value={idx}>
                      {h}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field-group">
                <label htmlFor="map-amount">Amount column</label>
                <select
                  id="map-amount"
                  value={mapping.amountIdx}
                  onChange={(e) =>
                    setMapping({
                      ...mapping,
                      amountIdx: Number(e.target.value),
                      validationError: null,
                    })
                  }
                >
                  {mapping.headers.map((h, idx) => (
                    <option key={`${h}-${idx}`} value={idx}>
                      {h}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {mapping.validationError && (
              <p className="banner-error-title" role="alert" style={{ marginBottom: 14 }}>
                {mapping.validationError}
              </p>
            )}

            <button type="button" className="btn-primary" onClick={handleApplyMapping}>
              Run audit with these columns
            </button>
          </section>
        )}

        {!audit && !mapping && !errorMessage && !isLoading && (
          <section className="empty-landing" aria-label="Getting started">
            <h2>Ready when you are</h2>
            <p>
              Click <strong>Try Sample Statement</strong> above to inspect 64 realistic bank
              transactions right away, or drop your own bank CSV to audit recurring charges in
              browser memory.
            </p>
          </section>
        )}

        {audit && (
          <section className="audit-section" aria-label="Subscription audit results">
            <div className="audit-meta-bar">
              <div className="source-badges">
                {audit.isExample ? (
                  <span className="example-badge">
                    Example statement ({audit.summary.totalTransactionsAnalyzed} sample
                    transactions)
                  </span>
                ) : (
                  <span className="file-badge">
                    Audited {audit.sourceName} ({audit.summary.totalTransactionsAnalyzed}{' '}
                    transactions)
                  </span>
                )}
              </div>
            </div>

            <div className="summary-strip">
              <div className="summary-metric">
                <div className="metric-label">Annual Recurring Spend</div>
                <div className="metric-value tabular">
                  {formatCurrency(audit.summary.annualRecurringSpend)}/yr
                </div>
                <div className="metric-sub">
                  Across {audit.summary.subscriptions.length} detected subscriptions
                </div>
              </div>

              <div className="summary-metric">
                <div className="metric-label">Silent Price Hikes Found</div>
                <div
                  className={`metric-value tabular${
                    audit.summary.priceHikeCount > 0 ? ' danger' : ''
                  }`}
                >
                  {audit.summary.priceHikeCount}
                </div>
                <div className="metric-sub">
                  {audit.summary.priceHikeCount > 0
                    ? 'Merchants charging more than before'
                    : 'No price increases detected'}
                </div>
              </div>

              <div className="summary-metric">
                <div className="metric-label">Projected Annual Savings</div>
                <div
                  className={`metric-value tabular${
                    projectedAnnualSavings > 0 ? ' accent' : ''
                  }`}
                >
                  {formatCurrency(projectedAnnualSavings)}/yr
                </div>
                <div className="metric-sub">
                  {markedSubscriptions.length} marked to cancel
                </div>
              </div>
            </div>

            {audit.summary.subscriptions.length === 0 ? (
              <div className="empty-landing" style={{ marginTop: 20 }}>
                <h2>0 recurring subscriptions detected</h2>
                <p>
                  We scanned {audit.summary.totalTransactionsAnalyzed} transactions in{' '}
                  <strong>{audit.sourceName}</strong> and found only one-off purchases ($0.00/yr in
                  recurring spend). Try a multi-month CSV or load the sample statement.
                </p>
                <div style={{ marginTop: 16 }}>
                  <button type="button" className="btn-secondary" onClick={handleLoadSample}>
                    Try Sample Statement
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="ledger-toolbar">
                  <div className="toolbar-left">
                    <h2>Detected subscriptions ({audit.summary.subscriptions.length})</h2>
                    <div className="filter-group" role="group" aria-label="Filter subscriptions">
                      <button
                        type="button"
                        className="btn-filter"
                        aria-pressed={filterMode === 'all'}
                        onClick={() => setFilterMode('all')}
                      >
                        All ({audit.summary.subscriptions.length})
                      </button>
                      <button
                        type="button"
                        className="btn-filter"
                        aria-pressed={filterMode === 'hikes'}
                        disabled={audit.summary.priceHikeCount === 0}
                        onClick={() => setFilterMode('hikes')}
                      >
                        Price hikes only ({audit.summary.priceHikeCount})
                      </button>
                    </div>
                  </div>
                  <div className="export-group">
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={handleDownloadSummaryCsv}
                    >
                      Download summary CSV
                    </button>
                    <div className="checklist-action-wrap">
                      <button
                        type="button"
                        className="btn-secondary"
                        disabled={markedSubscriptions.length === 0}
                        onClick={handleDownloadChecklist}
                      >
                        Download cancellation checklist
                      </button>
                      {markedSubscriptions.length === 0 && (
                        <span className="export-hint">
                          Mark at least one subscription to download your checklist.
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="ledger-sheet">
                  {visibleSubscriptions.map((sub) => {
                    const isMarked = markedIds.has(sub.id);
                    const isExpanded = expandedIds.has(sub.id);

                    return (
                      <article
                        key={sub.id}
                        className={`ledger-row${isMarked ? ' is-canceled' : ''}`}
                      >
                        <div className="ledger-row-main">
                          <div className="merchant-cell">
                            <div className="merchant-name">{sub.merchant}</div>
                            <div className="merchant-sub">
                              {sub.chargeCount} charges ·{' '}
                              <span className="last-charge-phrase">
                                Last <span className="tabular">{sub.lastChargedDate}</span>
                              </span>
                            </div>
                          </div>

                          <div className="cadence-cell">{sub.billingCycle}</div>

                          <div className="price-cell-wrap">
                            <div className="price-cell tabular">
                              {formatCurrency(sub.latestAmount)}
                              {cycleSuffix(sub.billingCycle)}
                            </div>
                            <div className="price-annual tabular">
                              {formatCurrency(sub.annualizedCost)}/yr
                            </div>
                          </div>

                          <div className="hike-cell">
                            {sub.priceHike ? (
                              <>
                                <span className="hike-badge tabular">
                                  +{formatCurrency(sub.priceHike.delta)}
                                  {cycleSuffix(sub.billingCycle)} ↑
                                </span>
                                <span className="hike-detail tabular">
                                  {formatCurrency(sub.priceHike.previousAmount)}{' '}
                                  <span className="no-wrap">
                                    ({formatShortMonth(sub.priceHike.previousDate)})
                                  </span>{' '}
                                  → {formatCurrency(sub.priceHike.currentAmount)}{' '}
                                  <span className="no-wrap">
                                    ({formatShortMonth(sub.priceHike.currentDate)})
                                  </span>
                                </span>
                              </>
                            ) : (
                              <span className="no-hike-label">No price change</span>
                            )}
                          </div>

                          <div className="row-actions">
                            <button
                              type="button"
                              className="btn-disclosure"
                              aria-expanded={isExpanded}
                              onClick={() => toggleExpanded(sub.id)}
                            >
                              {isExpanded ? 'Hide charges' : 'Show charges'}
                            </button>
                            <button
                              type="button"
                              className="btn-cancel-toggle"
                              aria-pressed={isMarked}
                              onClick={() => toggleMarked(sub.id)}
                            >
                              {isMarked ? 'Marked to cancel' : 'Mark to cancel'}
                            </button>
                          </div>
                        </div>

                        {isExpanded && (
                          <div className="raw-charges">
                            <p className="raw-charges-title">
                              Raw bank statement lines for {sub.merchant}
                            </p>
                            <ul className="raw-charge-list">
                              {sub.transactions.map((tx) => (
                                <li key={tx.id} className="raw-charge-item">
                                  <span className="tabular">{tx.date}</span>
                                  <span>{tx.rawDescription}</span>
                                  <span className="raw-charge-amount tabular">
                                    {formatCurrency(tx.amount)}
                                  </span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              </>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
