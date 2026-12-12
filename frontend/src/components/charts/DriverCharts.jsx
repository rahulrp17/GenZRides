import React, { memo } from 'react';
import {
  LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';

/* Paper palette — shared with AdminCharts so every chart in the product uses
   the same six series colours. Wine is the brand primary; deep green / deep
   red carry completed / cancelled meaning everywhere. */
const PO = {
  wine: '#800000',
  slate: '#35485c',
  gold: '#a16207',
  stone: '#4a6577',
  green: '#0f6b41',
  red: '#b91c1c',
};
const RULE = '#e0e0e0';
const AXIS = '#6b6b5f';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-ed-canvas border border-ed-rule rounded-[6px] shadow-[0_8px_24px_rgba(26,26,26,0.10)] p-2.5">
        {label != null && (
          <p className="text-[12px] font-semibold text-ed-ink mb-1">{label}</p>
        )}
        {payload.map((entry, i) => (
          <p key={i} className="text-[12px] flex items-center gap-1.5" style={{ color: entry.color }}>
            <span
              className="w-1.5 h-1.5 rounded-full shrink-0"
              style={{ backgroundColor: entry.color }}
            />
            {entry.name}: {typeof entry.value === 'number' ? entry.value.toLocaleString('en-IN') : entry.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

/* Empty state: sized by the panel, not by a chart container. It must reflow
   with the card on narrow screens, and collapse to a compact note instead of
   reserving a full chart's worth of blank space when there is no data. */
const EmptyChart = ({ message, height = 140 }) => (
  <div
    className="flex w-full flex-col items-center justify-center gap-2 px-3 text-center"
    style={{ minHeight: height }}
  >
    <span className="grid h-9 w-9 place-items-center rounded-full border border-ed-rule bg-[#faf9f5]">
      <svg
        className="h-4 w-4 text-ed-ink-soft/40"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
        />
      </svg>
    </span>
    <span className="text-[13px] leading-relaxed text-ed-ink-soft/60">{message}</span>
  </div>
);

const PanelCard = ({ title, subtitle, children }) => (
  <div className="bg-ed-canvas rounded-[10px] border border-ed-rule p-4 sm:p-5 min-w-0">
    <h3 className="font-editorial text-base font-semibold text-ed-ink tracking-tight">{title}</h3>
    {subtitle && <p className="text-[11px] text-ed-ink-soft/60 mt-0.5 mb-3">{subtitle}</p>}
    {children}
  </div>
);

const CHART_H = 240;

// Lazy-loaded by DriverDashboard so recharts ships in its own chunk.
// Memoized: parent re-renders on polling, chart props are memo-stable.
// Renders a single panel: the dashboard places the completion donut beside
// this card, so a second chart here would nest a grid inside a grid cell and
// squeeze both panels on large screens.
const DriverCharts = memo(({ earningsData, hasEarningsData }) => (
  <PanelCard title="Earnings overview" subtitle="Daily earnings trend">
    {hasEarningsData ? (
      <ResponsiveContainer width="100%" height={CHART_H}>
        <LineChart data={earningsData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
          <CartesianGrid strokeDasharray="4 4" stroke="rgba(26,26,26,0.08)" vertical={false} />
          <XAxis dataKey="name" tick={{ fontSize: 11, fill: AXIS }} axisLine={{ stroke: RULE }} tickLine={false} />
          <YAxis tick={{ fontSize: 11, fill: AXIS }} axisLine={false} tickLine={false} />
          <Tooltip content={<CustomTooltip />} cursor={{ stroke: RULE }} />
          <Line type="monotone" dataKey="amount" stroke={PO.wine} strokeWidth={2} dot={{ fill: PO.wine, r: 3, strokeWidth: 0 }} activeDot={{ r: 5, fill: PO.wine }} name="Earnings" />
        </LineChart>
      </ResponsiveContainer>
    ) : (
      <EmptyChart message="No earnings data yet" />
    )}
  </PanelCard>
));

const RATE_COLORS = { Completed: PO.green, Cancelled: PO.red };

export const DriverPie = memo(({ rateData }) => {
  const total = rateData.reduce((sum, d) => sum + (Number(d.value) || 0), 0);
  const completed = rateData.find((d) => d.name === 'Completed');
  const completedPct = total > 0 && completed ? Math.round((completed.value / total) * 100) : 0;

  return (
    <div className="relative overflow-hidden bg-ed-canvas rounded-[10px] border border-ed-rule p-4 sm:p-5 min-w-0">
      <h3 className="font-editorial text-base font-semibold text-ed-ink tracking-tight">
        Completion vs cancellation
      </h3>
      {/* Share of completed vs cancelled trips — the legend carries the exact
          percentages, so the subtitle does not restate a count. */}
      <p className="text-[11px] text-ed-ink-soft/60 mt-0.5">
        {rateData.length > 0 ? 'Share of every trip that reached an outcome' : 'No trips yet'}
      </p>

      {rateData.length > 0 ? (
        <>
          <div className="relative mx-auto w-full max-w-[260px]">
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={rateData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius="66%"
                  outerRadius="92%"
                  paddingAngle={3}
                  cornerRadius={4}
                  strokeWidth={0}
                  isAnimationActive
                >
                  {rateData.map((entry) => (
                    <Cell key={entry.name} fill={RATE_COLORS[entry.name] || PO.slate} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <p className="font-editorial text-3xl sm:text-4xl font-semibold text-ed-ink tabular-nums">
                {completedPct}%
              </p>
              <p className="text-[10px] text-ed-ink-soft/60 mt-0.5">completed</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 mt-2 border-t border-ed-rule pt-3">
            {rateData.map((entry) => (
              <span key={entry.name} className="inline-flex items-center gap-1.5 text-[12px]">
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: RATE_COLORS[entry.name] || PO.slate }}
                />
                <span className="text-ed-ink-soft/70">{entry.name}</span>
                <span className="font-semibold text-ed-ink tabular-nums">
                  {Number(entry.value).toFixed(1)}%
                </span>
              </span>
            ))}
          </div>
        </>
      ) : (
        <EmptyChart message="No rides completed yet" />
      )}
    </div>
  );
});

export default DriverCharts;
