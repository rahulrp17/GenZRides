import React, { Suspense, lazy, useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Bell, ArrowRight, TrendingUp, CheckCircle2, XCircle, Clock } from 'lucide-react';
import { motion as Motion } from 'framer-motion';
import { useSocket } from '../../Context/SocketContext';
import { adminAPI } from '../../services/endpoints';
import { CardSkeleton } from '../../components/shared/Skeleton';
import ErrorState from '../../components/shared/ErrorState';

// Recharts/ECharts ships in its own chunk — same pattern as the driver dashboard.
const AdminCharts = lazy(() => import('../../components/charts/AdminCharts'));

const ChartsFallback = () => (
  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
    {[1, 2].map((i) => <CardSkeleton key={i} />)}
  </div>
);

/* One KPI cell: a label, a large figure, and a quiet hint. The hint replaces
   the three separate label/value ledgers (People / Bookings / Revenue) that
   restated these same numbers a second time further down the page. */
const Kpi = ({ label, value, hint, tone = 'text-ed-ink', icon: Icon }) => (
  <div className="px-4 py-4 min-w-0">
    <div className="flex items-center justify-between gap-2">
      <p className="text-[11px] text-ed-ink-soft/60 truncate">{label}</p>
      {Icon && <Icon size={14} className="shrink-0 text-ed-ink-soft/30" />}
    </div>
    <p className={`font-editorial text-2xl sm:text-[26px] font-semibold leading-tight tabular-nums mt-1.5 ${tone}`}>
      {value}
    </p>
    {hint && <p className="text-[10px] text-ed-ink-soft/50 mt-1 truncate">{hint}</p>}
  </div>
);

const AdminDashboard = () => {
  const queryClient = useQueryClient();
  const { socket } = useSocket();

  const { data: dashboard, isLoading, isError, error } = useQuery({
    queryKey: ['adminDashboard'],
    queryFn: async () => {
      const { data } = await adminAPI.getDashboard();
      return data;
    },
    staleTime: 30_000,
  });

  // Live: any booking/status change refreshes dashboard totals without a reload.
  useEffect(() => {
    if (!socket) return;
    const refresh = () => {
      queryClient.invalidateQueries({ queryKey: ['adminDashboard'] });
      queryClient.invalidateQueries({ queryKey: ['adminCounts'] });
    };
    const events = [
      'new-booking',
      'booking-created',
      'booking-updated',
      'ride-status-updated',
      'instant-booking-pending',
      'admin-counts-updated',
    ];
    events.forEach((e) => socket.on(e, refresh));
    return () => events.forEach((e) => socket.off(e, refresh));
  }, [socket, queryClient]);

  const stats = dashboard?.stats || {};

  if (isError) return <ErrorState message={error?.message || 'Failed to load dashboard'} />;

  const inr = (n) => `₹${Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
  const n = (v) => Number(v || 0);

  const today = new Date().toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const completed = n(stats.completedBookings);
  const avgPerRide = completed > 0 ? Math.round(n(stats.totalRevenue) / completed) : 0;
  const needsAction = n(stats.instantPending) + n(stats.customerPending) + n(stats.pendingDrivers);

  return (
    <Motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-5"
    >
      {/* Masthead */}
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-ed-rule pb-4">
        <div className="min-w-0">
          <p className="text-[11px] font-medium text-ed-wine">Operations overview</p>
          <h1 className="font-editorial text-2xl sm:text-[28px] font-semibold text-ed-ink leading-tight mt-0.5">
            Dashboard
          </h1>
        </div>
        <p className="text-[11px] text-ed-ink-soft/60 tabular-nums">{today}</p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => <CardSkeleton key={i} />)}
        </div>
      ) : (
        <>
          {/* KPI band: the four numbers an operator checks first */}
          <div className="grid grid-cols-2 lg:grid-cols-4 overflow-hidden rounded-[10px] border border-ed-rule bg-ed-canvas divide-y divide-ed-rule lg:divide-y-0 lg:divide-x">
            <Kpi
              label="Revenue collected"
              value={inr(stats.totalRevenue)}
              hint={`Avg ${inr(avgPerRide)} per completed ride`}
              icon={TrendingUp}
            />
            <Kpi
              label="Total bookings"
              value={n(stats.totalBookings).toLocaleString('en-IN')}
              hint={`${n(stats.totalCustomers)} customers · ${n(stats.totalDrivers)} drivers`}
              icon={Clock}
            />
            <Kpi
              label="Completed"
              value={completed.toLocaleString('en-IN')}
              tone="text-emerald-700"
              hint={`${n(stats.pendingBookings)} still open`}
              icon={CheckCircle2}
            />
            <Kpi
              label="Cancelled"
              value={n(stats.cancelledBookings).toLocaleString('en-IN')}
              tone={n(stats.cancelledBookings) > 0 ? 'text-red-700' : 'text-ed-ink'}
              hint="Across every trip type"
              icon={XCircle}
            />
          </div>

          {/* Revenue masthead + live queue */}
          <div className="grid grid-cols-1 lg:grid-cols-[1.55fr_1fr] gap-4 min-w-0">
            <section className="relative overflow-hidden rounded-[10px] border border-ed-rule bg-ed-parchment px-5 py-5 sm:px-6 min-w-0">
              <span
                aria-hidden
                className="absolute inset-y-0 left-0 w-1 bg-ed-wine"
              />
              <p className="text-[11px] font-medium text-ed-ink-soft/70">
                Total revenue collected
              </p>
              <p className="font-editorial text-4xl sm:text-5xl font-semibold text-ed-ink leading-none mt-2 tabular-nums">
                {inr(stats.totalRevenue)}
              </p>
              <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2 text-[12px]">
                {[
                  { label: 'Instant bookings', value: inr(stats.instantAcceptedRevenue) },
                  { label: 'Customer bookings', value: inr(stats.customerAcceptedRevenue) },
                ].map((r) => (
                  <div key={r.label} className="min-w-0">
                    <dt className="text-ed-ink-soft/60 truncate">{r.label}</dt>
                    <dd className="font-editorial text-[15px] font-semibold text-ed-ink tabular-nums mt-0.5 truncate">
                      {r.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>

            {/* Queue panel — carries its own actions so the "Jump to" grid
                (which duplicated the sidebar) could be removed. */}
            <section className="rounded-[10px] border border-ed-rule bg-ed-canvas overflow-hidden min-w-0">
              <div className="flex items-center justify-between gap-3 border-b border-ed-rule px-4 py-3">
                <h2 className="font-editorial text-[15px] font-semibold text-ed-ink leading-none">
                  Requests waiting
                </h2>
                <Bell size={15} className="shrink-0 text-ed-ink-soft/40" />
              </div>
              <div className="divide-y divide-ed-rule/70">
                {[
                  { label: 'Instant requests', value: n(stats.instantPending), link: '/admin/instant-bookings/requests' },
                  { label: 'Customer requests', value: n(stats.customerPending), link: '/admin/booking-requests' },
                  { label: 'Driver approvals', value: n(stats.pendingDrivers), link: '/admin/drivers' },
                ].map((r) => (
                  <Link
                    key={r.label}
                    to={r.link}
                    className="group flex items-center justify-between gap-3 px-4 py-2.5 transition-colors hover:bg-[#faf9f5]"
                  >
                    <span className="min-w-0 truncate text-[12px] text-ed-ink-soft/70">
                      {r.label}
                    </span>
                    <span className="flex shrink-0 items-center gap-2">
                      <span
                        className={`font-editorial text-[15px] font-semibold tabular-nums ${
                          r.value > 0 ? 'text-ed-wine' : 'text-ed-ink-soft/40'
                        }`}
                      >
                        {r.value}
                      </span>
                      <ArrowRight
                        size={13}
                        className="text-ed-ink-soft/20 transition-colors group-hover:text-ed-wine"
                      />
                    </span>
                  </Link>
                ))}
              </div>
              <div className="border-t border-ed-rule bg-ed-parchment/40 px-4 py-2.5">
                <p className="text-[11px] text-ed-ink-soft/70">
                  {needsAction > 0
                    ? `${needsAction} item${needsAction === 1 ? '' : 's'} need a decision.`
                    : 'Queue is clear.'}
                </p>
              </div>
            </section>
          </div>
        </>
      )}

      {/* Live charts from dashboard stats */}
      {!isLoading && (
        <Suspense fallback={<ChartsFallback />}>
          <AdminCharts stats={stats} />
        </Suspense>
      )}
    </Motion.div>
  );
};

export default AdminDashboard;
