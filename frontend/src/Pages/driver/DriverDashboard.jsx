import React, { Suspense, lazy, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Car, Clock, Wallet, Star, ArrowRight, CircleDollarSign, MapPin, Navigation, BarChart3 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { driverAPI } from '../../services/endpoints';
import { CardSkeleton } from '../../components/shared/Skeleton';
import ErrorState from '../../components/shared/ErrorState';
import useAuth from '../../hooks/useAuth';
import { motion as Motion } from 'framer-motion';

const DriverCharts = lazy(() => import('../../components/charts/DriverCharts'));
const DriverPie = lazy(() =>
  import('../../components/charts/DriverCharts').then((m) => ({ default: m.DriverPie }))
);

const ChartFallback = () => (
  <div className="flex min-h-[200px] items-center justify-center rounded-[10px] border border-ed-rule bg-ed-canvas p-6">
    <div className="h-7 w-7 animate-spin rounded-full border-2 border-ed-rule border-t-ed-wine" />
  </div>
);

const EmptyDashboard = ({ name }) => (
  <div className="rounded-[10px] border border-ed-rule bg-ed-canvas p-8 text-center sm:p-12">
    <div className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-[8px] border border-ed-wine/20 bg-ed-wine/[0.06]">
      <Car size={26} className="text-ed-wine" />
    </div>
    <h3 className="font-editorial text-lg font-semibold text-ed-ink">
      Welcome aboard, {name}
    </h3>
    <p className="mx-auto mt-1.5 mb-5 max-w-sm text-[13px] text-ed-ink-soft/60">
      Your dashboard fills in once you complete your first ride. Go online and start earning.
    </p>
    <Link
      to="/driver/ride"
      className="inline-flex items-center gap-1.5 rounded-[6px] bg-ed-wine px-4 py-2.5 text-[12px] font-semibold text-ed-canvas transition-colors hover:bg-ed-ink"
    >
      Go to current ride <ArrowRight size={13} />
    </Link>
  </div>
);

/* A single KPI cell. Same shape as the admin/customer strips so the three
   dashboards read as one family. */
const Kpi = ({ label, value, hint, tone = 'text-ed-ink' }) => (
  <div className="px-4 py-3.5 min-w-0">
    <p className="text-[11px] text-ed-ink-soft/60 truncate">{label}</p>
    <p className={`font-editorial text-xl sm:text-2xl font-semibold leading-tight tabular-nums mt-1 ${tone}`}>
      {value}
    </p>
    {hint && <p className="text-[10px] text-ed-ink-soft/50 mt-0.5 truncate">{hint}</p>}
  </div>
);

const DriverDashboard = () => {
  const { user } = useAuth();

  const { data: dashboard, isLoading, isError: dashError, error: dashErr, refetch } = useQuery({
    queryKey: ['driverDashboard'],
    queryFn: async () => {
      const { data } = await driverAPI.getDashboard();
      return data;
    },
    refetchOnWindowFocus: true,
    staleTime: 30_000,
  });

  const { data: stats } = useQuery({
    queryKey: ['driverStats'],
    queryFn: async () => {
      const { data } = await driverAPI.getStatistics();
      return data;
    },
    staleTime: 30_000,
  });

  const { data: currentBooking } = useQuery({
    queryKey: ['currentRide'],
    queryFn: async () => {
      const { data } = await driverAPI.getCurrentBooking();
      return data;
    },
    refetchInterval: 15_000,
    refetchIntervalInBackground: false,
    staleTime: 10_000,
  });

  const d = dashboard?.data || {};
  const s = stats?.data || {};

  const todayEarnings = d.statistics?.todayEarnings ?? 0;
  const weekEarnings = d.statistics?.weekEarnings ?? s.weekEarnings ?? 0;
  const monthEarnings = d.statistics?.monthEarnings ?? s.monthEarnings ?? 0;
  const totalEarnings = d.statistics?.totalEarnings ?? s.totalEarnings ?? 0;
  const totalTips = d.statistics?.totalTips ?? s.totalTips ?? 0;

  const totalTrips = d.statistics?.totalTrips ?? s.totalTrips ?? 0;
  const completedTrips = d.statistics?.completedTrips ?? s.completedTrips ?? 0;
  const cancelledTrips = d.statistics?.cancelledTrips ?? s.cancelledTrips ?? 0;

  const completionRate = d.statistics?.completionRate ?? 0;
  // Backend-computed from live Booking counts (cancelled / decided).
  // Never derive from totalTrips — that counter historically excluded cancels.
  const cancellationRate = d.statistics?.cancellationRate ?? 0;

  const rating = d.profile?.rating ?? s.rating ?? 5;
  const ratingCount = s.totalRatings ?? d.statistics?.totalRatings ?? 0;

  const hasAnyData = totalTrips > 0 || totalEarnings > 0;

  const earningsData = useMemo(() => [
    { name: 'Today', amount: todayEarnings },
    { name: 'This Week', amount: weekEarnings },
    { name: 'This Month', amount: monthEarnings },
    { name: 'All Time', amount: totalEarnings },
  ], [todayEarnings, weekEarnings, monthEarnings, totalEarnings]);

  const rateData = useMemo(() => (completionRate > 0 || cancellationRate > 0
    ? [
        { name: 'Completed', value: completionRate },
        { name: 'Cancelled', value: cancellationRate },
      ]
    : []), [completionRate, cancellationRate]);

  const hasEarningsData = useMemo(() => earningsData.some((e) => e.amount > 0), [earningsData]);

  const inr = (v) => `₹${Number(v || 0).toLocaleString('en-IN')}`;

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
          <p className="text-[11px] font-medium text-ed-wine">Your shift</p>
          <h1 className="mt-0.5 font-editorial text-2xl font-semibold leading-tight text-ed-ink sm:text-[28px]">
            {user?.name?.split(' ')[0] || 'Driver'}
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <Star size={13} className="text-[#8a6d00]" />
          <span className="font-editorial text-base font-semibold tabular-nums text-ed-ink">
            {Number(rating).toFixed(1)}
          </span>
          <span className="text-[11px] text-ed-ink-soft/60">
            {ratingCount > 0 ? `${ratingCount} ratings` : 'rating'}
          </span>
        </div>
      </div>

      {dashError ? (
        <ErrorState message={dashErr?.message || 'Failed to load dashboard'} onRetry={refetch} />
      ) : isLoading ? (
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[1, 2, 3, 4].map((i) => <CardSkeleton key={i} />)}
          </div>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <CardSkeleton />
            <CardSkeleton />
          </div>
        </div>
      ) : !hasAnyData ? (
        <EmptyDashboard name={user?.name?.split(' ')[0] || 'Driver'} />
      ) : (
        <>
          {/* Hero + live ride rail. The ride rail previously sat full-width
              below, leaving the hero's right half empty on desktop. */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.5fr_1fr] items-stretch">
            <section className="relative overflow-hidden rounded-[10px] border border-ed-rule bg-ed-parchment px-5 py-5 sm:px-6 min-w-0">
              <span aria-hidden className="absolute inset-y-0 left-0 w-1 bg-ed-wine" />
              <p className="text-[11px] font-medium text-ed-ink-soft/70">Earned today</p>
              <p className="mt-2 font-editorial text-4xl font-semibold leading-none tabular-nums text-ed-ink sm:text-5xl">
                {inr(todayEarnings)}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[12px] text-ed-ink-soft">
                <span className="inline-flex items-center gap-1.5">
                  <CircleDollarSign size={13} className="text-ed-ink-soft/60" />
                  {inr(weekEarnings)} this week
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock size={13} className="text-ed-ink-soft/60" />
                  {inr(monthEarnings)} this month
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Wallet size={13} className="text-ed-ink-soft/60" />
                  {inr(totalEarnings)} all time
                </span>
              </div>
            </section>

            {currentBooking?.data ? (
              <section className="relative overflow-hidden rounded-[10px] border border-ed-wine/25 bg-ed-wine px-5 py-4 text-ed-canvas min-w-0">
                <p className="flex items-center gap-2 text-[11px] font-medium text-ed-canvas/70">
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-ed-canvas opacity-70" />
                    <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-ed-canvas" />
                  </span>
                  Ride in progress
                </p>
                <div className="mt-2 space-y-1">
                  <p className="flex items-center gap-1.5 text-[13px] font-medium text-ed-canvas">
                    <MapPin size={13} className="shrink-0 opacity-70" />
                    <span className="truncate" title={currentBooking.data.pickup?.address}>
                      {currentBooking.data.pickup?.address}
                    </span>
                  </p>
                  <p className="flex items-center gap-1.5 text-[13px] text-ed-canvas/85">
                    <MapPin size={13} className="shrink-0 opacity-60" />
                    <span className="truncate" title={currentBooking.data.drop?.address}>
                      {currentBooking.data.drop?.address}
                    </span>
                  </p>
                </div>
                <Link
                  to="/driver/ride"
                  className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-[6px] border border-ed-canvas/25 bg-ed-canvas/10 px-3.5 py-2 text-[12px] font-semibold text-ed-canvas transition-colors hover:bg-ed-canvas/20 sm:w-auto"
                >
                  <Navigation size={13} /> Continue ride
                </Link>
              </section>
            ) : (
              <section className="flex flex-col justify-between rounded-[10px] border border-ed-rule bg-ed-canvas px-5 py-4 min-w-0">
                <div>
                  <p className="text-[11px] font-medium text-ed-ink-soft/70">Current ride</p>
                  <p className="mt-1 font-editorial text-lg font-semibold text-ed-ink">
                    No ride in progress
                  </p>
                  <p className="mt-0.5 text-[12px] text-ed-ink-soft/60">
                    Pick up your next trip from the request queue.
                  </p>
                </div>
                <Link
                  to="/driver/instant-bookings"
                  className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-[6px] bg-ed-wine px-3.5 py-2 text-[12px] font-semibold text-ed-canvas transition-colors hover:bg-ed-ink sm:w-auto"
                >
                  Browse requests <ArrowRight size={13} />
                </Link>
              </section>
            )}
          </div>

          {/* KPI band — shift totals folded in as four cells instead of a
              separate three-row ledger. */}
          <div className="grid grid-cols-2 lg:grid-cols-4 overflow-hidden rounded-[10px] border border-ed-rule bg-ed-canvas divide-y divide-ed-rule lg:divide-y-0 lg:divide-x">
            <Kpi label="Total trips" value={Number(totalTrips).toLocaleString('en-IN')} hint="All time" />
            <Kpi
              label="Completed"
              value={Number(completedTrips).toLocaleString('en-IN')}
              tone="text-emerald-700"
              hint="Finished rides"
            />
            <Kpi
              label="Cancelled"
              value={Number(cancelledTrips).toLocaleString('en-IN')}
              tone={cancelledTrips > 0 ? 'text-red-700' : 'text-ed-ink'}
              hint="By you or the rider"
            />
            <Kpi
              label="Tips"
              value={inr(totalTips)}
              hint="Lifetime tips"
            />
          </div>

          <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
            <Suspense fallback={<ChartFallback />}>
              <DriverCharts earningsData={earningsData} hasEarningsData={hasEarningsData} />
            </Suspense>

            <Suspense fallback={<ChartFallback />}>
              <DriverPie rateData={rateData} />
            </Suspense>
          </div>

          {/* Rotate through the three screens a driver actually needs */}
          <div className="grid grid-cols-1 divide-y divide-ed-rule overflow-hidden rounded-[10px] border border-ed-rule bg-ed-canvas sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            {[
              { to: '/driver/ride', icon: Car, title: 'Current ride', desc: 'Nav & trip controls' },
              { to: '/driver/earnings', icon: BarChart3, title: 'Earnings', desc: 'Daily and weekly report' },
              { to: '/driver/wallet', icon: CircleDollarSign, title: 'Wallet', desc: 'Balance and withdrawals' },
            ].map(({ to, icon: Icon, title, desc }) => (
              <Link
                key={to}
                to={to}
                className="group flex items-center gap-3 px-4 py-4 transition-colors hover:bg-[#faf9f5]"
              >
                {/* `Icon &&` keeps no-unused-vars happy — this ESLint config
                    does not enable jsx-uses-vars. */}
                {Icon && (
                  <Icon
                    size={18}
                    className="shrink-0 text-ed-ink-soft/50 transition-colors group-hover:text-ed-wine"
                  />
                )}
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] font-semibold text-ed-ink">
                    {title}
                  </span>
                  <span className="block truncate text-[11px] text-ed-ink-soft/60">{desc}</span>
                </span>
                <ArrowRight
                  size={13}
                  className="shrink-0 text-ed-ink-soft/25 transition-colors group-hover:text-ed-wine"
                />
              </Link>
            ))}
          </div>
        </>
      )}
    </Motion.div>
  );
};

export default DriverDashboard;
