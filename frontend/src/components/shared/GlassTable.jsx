import React from "react";

/**
 * Booking table shared by the dashboard list pages. Columns are render props
 * so each page keeps its own cells/actions while sharing chrome.
 * Responsive via horizontal scroll on narrow screens (min-width table).
 *
 * Rendered on the editorial paper palette (the name is historical — the dark
 * glass treatment was replaced when the dashboards moved to paper).
 *
 * columns: [{ header, cell(row) => node, thClassName?, tdClassName? }]
 * density: "comfortable" (default) or "compact" for denser queues.
 * rowClassName: optional (row) => string for per-row flashes/highlights.
 */
const GlassTable = ({ columns, rows, rowKey, minWidth = "820px", density = "comfortable", rowClassName = null }) => {
  const compact = density === "compact";
  return (
  <div className="relative overflow-hidden rounded-[8px] border border-ed-rule bg-white shadow-[0_2px_8px_rgba(26,26,26,0.05)]">
    <div className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-ed-wine/25 to-transparent" />
    <div className="overflow-x-auto">
      <table className="w-full border-collapse" style={{ minWidth }}>
        <thead>
          <tr className="border-b border-ed-rule bg-ed-parchment/60">
            {columns.map((c) => (
              <th
                key={c.header}
                scope="col"
                className={`${compact ? "px-2.5 py-2" : "px-4 py-3.5"} text-left font-editorial-mono text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.16em] text-ed-ink-soft/80 whitespace-nowrap ${c.thClassName || ""}`}
              >
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr
              key={rowKey(row, i)}
              className={`border-b border-ed-rule/70 last:border-0 hover:bg-ed-parchment/40 transition-colors ${rowClassName ? rowClassName(row) : ""}`}
            >
              {columns.map((c) => (
                <td
                  key={c.header}
                  className={`${compact ? "px-2.5 py-2 text-xs" : "px-4 py-3.5 text-sm"} align-top font-editorial-body text-ed-ink ${c.tdClassName || ""}`}
                >
                  {c.cell(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
  );
};

export default GlassTable;
