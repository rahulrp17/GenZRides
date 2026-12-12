import React, { useEffect, useRef } from "react";
import * as echarts from "echarts";

const fmtIN = (n) => Number(n || 0).toLocaleString("en-IN");

/* Paper palette — one shared set of series colours for every chart in the app,
   so the admin and driver dashboards read as one publication.
   Wine is the brand primary; slate/gold are the supporting series; the
   semantic trio (pending / completed / cancelled) is fixed once. */
const INK = "#1a1a1a";
const MUTED = "#6b6b5f";
const RULE = "#e0e0e0";

const SERIES = {
  wine: "#800000",
  slate: "#35485c",
  gold: "#a16207",
  stone: "#4a6577",
  green: "#0f6b41",
  red: "#b91c1c",
};

const AXIS_LABEL = { fontSize: 11, color: MUTED };
const SPLIT_LINE = { lineStyle: { color: RULE, type: [4, 4] } };
const PAPER_TOOLTIP = {
  backgroundColor: "#ffffff",
  borderColor: RULE,
  borderWidth: 1,
  padding: [8, 10],
  textStyle: { color: INK, fontSize: 12 },
  extraCssText: "box-shadow: 0 8px 24px rgba(26,26,26,0.10); border-radius: 6px;",
};
const LEGEND = {
  type: "scroll",
  bottom: 0,
  icon: "circle",
  itemWidth: 8,
  itemHeight: 8,
  pageIconColor: SERIES.wine,
  pageIconInactiveColor: "#c9c9bd",
  pageTextStyle: { color: MUTED },
  textStyle: { color: MUTED, fontSize: 11 },
};
const grad = (from, to) =>
  new echarts.graphic.LinearGradient(0, 0, 0, 1, [
    { offset: 0, color: from },
    { offset: 1, color: to },
  ]);

/* ===========================================================
   Responsive ECharts wrapper: resizes with its container on
   every breakpoint (mobile → tablet → desktop) and disposes
   cleanly on unmount.
========================================================== */

const EChart = ({ option, height = 280 }) => {
  const ref = useRef(null);
  const chartRef = useRef(null);

  useEffect(() => {
    if (!ref.current) return;
    const chart = echarts.init(ref.current, null, { renderer: "canvas" });
    chartRef.current = chart;
    const ro = new ResizeObserver(() => chart.resize());
    ro.observe(ref.current);
    const onResize = () => chart.resize();
    window.addEventListener("resize", onResize);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", onResize);
      chart.dispose();
      chartRef.current = null;
    };
  }, []);

  useEffect(() => {
    chartRef.current?.setOption(option, { notMerge: true });
  }, [option]);

  return <div ref={ref} style={{ width: "100%", height }} />;
};

/* Compact empty state: a chart panel with no data should collapse to a note,
   not reserve a full 280px of white space on a monitoring page. */
const EmptyChart = ({ message }) => (
  <div className="flex flex-col items-center justify-center h-[140px] text-ed-ink-soft/60 text-[13px] gap-2">
    <div className="w-9 h-9 rounded-full border border-ed-rule bg-[#faf9f5] flex items-center justify-center">
      <svg className="w-4 h-4 text-ed-ink-soft/40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    </div>
    <span>{message}</span>
  </div>
);

const ChartCard = ({ children, title, subtitle, action, className = "" }) => (
  <div
    className={`relative overflow-hidden bg-ed-canvas rounded-[10px] border border-ed-rule p-4 sm:p-5 min-w-0 ${className}`}
  >
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <h3 className="font-editorial text-base font-semibold text-ed-ink tracking-tight">
          {title}
        </h3>
        <p className="text-[11px] text-ed-ink-soft/60 mt-0.5 mb-4">{subtitle}</p>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
    {children}
  </div>
);

const STATUS_COLORS = {
  Pending: SERIES.gold,
  Completed: SERIES.green,
  Cancelled: SERIES.red,
  "In Progress": SERIES.slate,
};

const AdminCharts = ({ stats = {} }) => {
  const total = Number(stats.totalBookings || 0);
  const pending = Number(stats.pendingBookings || 0);
  const completed = Number(stats.completedBookings || 0);
  const cancelled = Number(stats.cancelledBookings || 0);
  const inProgress = Math.max(0, total - pending - completed - cancelled);

  /* ── Donut: Bookings by Status ───────────────────────────── */
  const statusData = [
    { name: "Pending", value: pending },
    { name: "Completed", value: completed },
    { name: "Cancelled", value: cancelled },
    { name: "In Progress", value: inProgress },
  ].filter((d) => d.value > 0);
  const hasStatusData = statusData.length > 0;
  const statusOption = {
    tooltip: { ...PAPER_TOOLTIP, trigger: "item", formatter: (p) => `${p.name}: ${fmtIN(p.value)} (${p.percent}%)` },
    legend: { ...LEGEND, data: statusData.map((d) => d.name) },
    series: [
      {
        type: "pie",
        radius: ["62%", "82%"],
        center: ["50%", "42%"],
        avoidLabelOverlap: true,
        // No in-slice labels: on a 4-slice donut they collide with the ring.
        // Values live in the legend below and in the tooltip.
        itemStyle: { borderColor: "#ffffff", borderWidth: 2, borderRadius: 3 },
        label: { show: false },
        labelLine: { show: false },
        emphasis: { scale: true, scaleSize: 4 },
        data: statusData.map((d) => ({
          ...d,
          itemStyle: { color: STATUS_COLORS[d.name] },
        })),
      },
    ],
  };

  /* ── Bar: Revenue by Trip Type ───────────────────────────── */
  const revenueData = [
    { name: "One-way", value: Number(stats.oneWayRevenue || 0), colors: ["#4a6577", SERIES.slate] },
    { name: "Round-trip", value: Number(stats.roundTripRevenue || 0), colors: ["#9a1a1a", SERIES.wine] },
  ];
  const hasRevenueData = revenueData.some((d) => d.value > 0);
  const revenueOption = {
    tooltip: {
      ...PAPER_TOOLTIP,
      trigger: "axis",
      axisPointer: { type: "shadow", shadowStyle: { color: "rgba(26,26,26,0.04)" } },
      valueFormatter: (v) => `₹${fmtIN(v)}`,
    },
    grid: { left: 8, right: 16, top: 12, bottom: 0, containLabel: true },
    xAxis: { type: "category", data: revenueData.map((d) => d.name), axisLabel: AXIS_LABEL, axisLine: { show: false }, axisTick: { show: false } },
    yAxis: {
      type: "value",
      axisLabel: { ...AXIS_LABEL, formatter: (v) => `₹${(v / 1000).toFixed(0)}k` },
      splitLine: SPLIT_LINE,
    },
    series: [
      {
        type: "bar",
        data: revenueData.map((d) => ({
          value: d.value,
          itemStyle: { color: grad(d.colors[0], d.colors[1]), borderRadius: [4, 4, 0, 0] },
        })),
        barWidth: "38%",
      },
    ],
  };

  /* ── One grouped bar for both trip types ─────────────────────
     Previously this was two near-identical panels (one-way bar chart +
     round-trip bar chart). A single grouped chart answers "how does each
     trip type end up?" without doubling the scroll length. */
  const tripTypeCategories = ["One-way", "Round-trip"];
  const tripTypeSeries = [
    {
      name: "Pending",
      data: [Number(stats.oneWayPending || 0), Number(stats.roundTripPending || 0)],
      color: SERIES.gold,
    },
    {
      name: "Completed",
      data: [Number(stats.oneWayCompleted || 0), Number(stats.roundTripCompleted || 0)],
      color: SERIES.green,
    },
    {
      name: "Cancelled",
      data: [Number(stats.oneWayCancelled || 0), Number(stats.roundTripCancelled || 0)],
      color: SERIES.red,
    },
  ];
  const hasTripTypeData = tripTypeSeries.some((s) => s.data.some((v) => v > 0));
  const tripTypeOption = {
    tooltip: {
      ...PAPER_TOOLTIP,
      trigger: "axis",
      axisPointer: { type: "shadow", shadowStyle: { color: "rgba(26,26,26,0.04)" } },
      valueFormatter: (v) => fmtIN(v),
    },
    legend: { ...LEGEND, bottom: 0 },
    grid: { left: 8, right: 16, top: 12, bottom: 28, containLabel: true },
    xAxis: {
      type: "category",
      data: tripTypeCategories,
      axisLabel: AXIS_LABEL,
      axisLine: { show: false },
      axisTick: { show: false },
    },
    yAxis: { type: "value", axisLabel: AXIS_LABEL, splitLine: SPLIT_LINE, minInterval: 1 },
    series: tripTypeSeries.map((s) => ({
      name: s.name,
      type: "bar",
      data: s.data,
      barMaxWidth: 34,
      barGap: "12%",
      itemStyle: { color: s.color, borderRadius: [3, 3, 0, 0] },
    })),
  };

  /* ── Line: Weekly One-Way vs Round-Trip ──────────────────── */
  const weeklyData = stats.weeklyData || [];
  const hasWeeklyData = weeklyData.some((d) => d.oneWay > 0 || d.roundTrip > 0);
  const weeklyOption = {
    tooltip: { ...PAPER_TOOLTIP, trigger: "axis", valueFormatter: (v) => fmtIN(v) },
    legend: { ...LEGEND, top: 0 },
    grid: { left: 8, right: 16, top: 36, bottom: 0, containLabel: true },
    xAxis: {
      type: "category",
      boundaryGap: false,
      data: weeklyData.map((d) => d.day),
      axisLabel: AXIS_LABEL,
      axisLine: { show: false },
      axisTick: { show: false },
    },
    yAxis: { type: "value", axisLabel: AXIS_LABEL, splitLine: SPLIT_LINE, minInterval: 1 },
    series: [
      {
        name: "One-way",
        type: "line",
        smooth: true,
        symbol: "circle",
        symbolSize: 6,
        data: weeklyData.map((d) => d.oneWay),
        lineStyle: { width: 2, color: SERIES.slate },
        itemStyle: { color: SERIES.slate, borderColor: "#ffffff", borderWidth: 2 },
        areaStyle: { color: grad("rgba(53,72,92,0.16)", "rgba(53,72,92,0)") },
      },
      {
        name: "Round-trip",
        type: "line",
        smooth: true,
        symbol: "circle",
        symbolSize: 6,
        data: weeklyData.map((d) => d.roundTrip),
        lineStyle: { width: 2, color: SERIES.wine },
        itemStyle: { color: SERIES.wine, borderColor: "#ffffff", borderWidth: 2 },
        areaStyle: { color: grad("rgba(128,0,0,0.14)", "rgba(128,0,0,0)") },
      },
    ],
  };

  return (
    <div className="space-y-4 min-w-0">
      {/* Row 1 — Status donut + revenue split */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ChartCard title="Bookings by status" subtitle="Live distribution across all bookings">
          {hasStatusData ? <EChart option={statusOption} height={280} /> : <EmptyChart message="No booking data yet" />}
        </ChartCard>

        <ChartCard
          title="Revenue by trip type"
          subtitle="Completed booking revenue split"
          action={
            <div className="hidden sm:flex items-center gap-4 text-right">
              {[
                { label: "One-way", count: Number(stats.oneWayBookings || 0), tone: "text-[#35485c]" },
                { label: "Round-trip", count: Number(stats.roundTripBookings || 0), tone: "text-ed-wine" },
              ].map((t) => (
                <div key={t.label}>
                  <p className={`font-editorial text-lg font-semibold leading-none tabular-nums ${t.tone}`}>
                    {t.count}
                  </p>
                  <p className="text-[10px] text-ed-ink-soft/60 mt-1">{t.label}</p>
                </div>
              ))}
            </div>
          }
        >
          {hasRevenueData ? <EChart option={revenueOption} height={280} /> : <EmptyChart message="No revenue data yet" />}
        </ChartCard>
      </div>

      {/* Row 2 — Weekly trend */}
      <ChartCard title="Weekly bookings" subtitle="One-way vs round-trip, last 7 days">
        {hasWeeklyData ? <EChart option={weeklyOption} height={220} /> : <EmptyChart message="No weekly booking data yet" />}
      </ChartCard>

      {/* Row 3 — Trip type outcome in one grouped chart */}
      <ChartCard title="Trip type breakdown" subtitle="How each trip type ended, by status">
        {hasTripTypeData ? <EChart option={tripTypeOption} height={240} /> : <EmptyChart message="No trip type data yet" />}
      </ChartCard>
    </div>
  );
};

export default AdminCharts;
