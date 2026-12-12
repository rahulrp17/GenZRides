import React from 'react';

/**
 * Ledger panel: a titled white sheet divided by hairlines. Profile pages use
 * this instead of stacked rounded cards so related fields read as a table of
 * label/value rows rather than a pile of tiles.
 *
 * rows: [{ label, value, wide? }] — `wide` rows span the full width and get
 * a stacked (label-above-value) layout, handy for long values like emails.
 */
export const LedgerPanel = ({ title, description, action, footnote, children, className = '' }) => (
  <section className={`bg-ed-canvas border border-ed-rule ${className}`}>
    {title && (
      <div className="flex items-start justify-between gap-3 px-5 py-3 border-b border-ed-rule">
        <div>
          <h3 className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ed-ink-soft/70">
            {title}
          </h3>
          {description && <p className="text-[11px] text-ed-ink-soft/60 mt-1">{description}</p>}
        </div>
        {action}
      </div>
    )}
    {children}
    {footnote && (
      <p className="px-5 py-3 text-[11px] text-ed-ink-soft/70 border-t border-ed-rule">{footnote}</p>
    )}
  </section>
);

export const LedgerRows = ({ rows = [] }) => (
  <dl>
    {rows.map((row) => (
      <div
        key={row.label}
        className={`flex flex-col sm:flex-row gap-1 sm:gap-6 px-5 py-3.5 border-b border-ed-rule last:border-0 ${
          row.wide ? '' : 'sm:items-baseline'
        }`}
      >
        <dt className="text-[10px] uppercase tracking-[0.16em] text-ed-ink-soft/70 sm:w-36 shrink-0">
          {row.label}
        </dt>
        <dd className={`text-sm text-ed-ink break-words ${row.mono ? 'tabular-nums' : ''}`}>
          {row.value}
        </dd>
      </div>
    ))}
  </dl>
);

/** Two-column ledger grid — for short paired fields (vehicle snapshot). */
export const LedgerGrid = ({ rows = [] }) => (
  <dl className="grid grid-cols-1 sm:grid-cols-2">
    {rows.map((row, i) => (
      <div
        key={row.label}
        className={`px-5 py-3.5 border-b border-ed-rule min-w-0 ${
          i % 2 === 1 ? 'sm:border-l' : ''
        }`}
      >
        <dt className="text-[10px] uppercase tracking-[0.16em] text-ed-ink-soft/70">{row.label}</dt>
        <dd className="text-sm text-ed-ink mt-0.5 truncate">{row.value}</dd>
      </div>
    ))}
  </dl>
);

export default LedgerPanel;
