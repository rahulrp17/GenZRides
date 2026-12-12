import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Star, Award, Route, Wallet } from 'lucide-react';
import { driverAPI } from '../../services/endpoints';
import { CardSkeleton } from '../../components/shared/Skeleton';
import ErrorState from '../../components/shared/ErrorState';
import EmptyState from '../../components/shared/EmptyState';
import { motion as Motion } from 'framer-motion';

const inr = (v) => `₹${Number(v || 0).toLocaleString('en-IN')}`;

const Kpi = ({ label, value, hint, tone = 'text-ed-ink' }) => (
  <div className="px-4 py-3.5 min-w-0">
    <p className="text-[11px] text-ed-ink-soft/60 truncate">{label}</p>
    <p className={`font-editorial text-2xl font-semibold leading-tight tabular-nums mt-1 ${tone}`}>
      {value}
    </p>
    {hint && <p className="text-[10px] text-ed-ink-soft/50 mt-0.5 truncate">{hint}</p>}
  </div>
);

/* Headed ledger of label/value rows — the same pattern the admin dashboard
   uses, so the driver's figures read on the same page furniture. */
const Ledger = ({ title, icon: Icon, rows, className = '' }) => (
  <section className={`rounded-[10px] border border-ed-rule bg-ed-canvas overflow-hidden min-w-0 ${className}`}>
    <div className="flex items-center justify-between gap-3 border-b border-ed-rule px-4 py-3">
      <h2 className="font-editorial text-[15px] font-semibold leading-none text-ed-ink">
        {title}
      </h2>
      {Icon && <Icon size={15} className="shrink-0 text-ed-ink-soft/40" />}
    </div>
    <dl>
      {rows.map((r, i) => (
        <div
          key={r.label}
          className={`flex items-baseline justify-between gap-3 px-4 py-2.5 ${
            i > 0 ? 'border-t border-ed-rule/70' : ''
          }`}
        >
          <dt className="min-w-0 truncate text-[12px] text-ed-ink-soft/70">{r.label}</dt>
          <dd className={`shrink-0 font-editorial text-[15px] font-semibold tabular-nums ${r.tone || 'text-ed-ink'}`}>
            {r.value}
          </dd>
        </div>
      ))}
    </dl>
  </section>
);

const Earnings = () => {
  const { data: earnings, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['driverEarnings'],
    queryFn: async () => {
      const { data } = await driverAPI.getEarnings();
      return data;
    },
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

  if (isError) return <ErrorState message={error?.message || 'Failed to load earnings'} onRetry={refetch} />;

  const data = earnings?.data || {};
  const statistics = stats?.data || {};

  const completedCount = statistics.completedTrips || 0;
  const cancelledCount = statistics.cancelledTrips || 0;
  // True offer acceptance from the backend (accepted dispatches / all
  // offers). Falls back to the local decided-trip ratio if absent.
  const acceptanceRate =
    statistics.acceptanceRate ??
    (completedCount + cancelledCount === 0
      ? 0
      : Number(((completedCount / (completedCount + cancelledCount)) * 100).toFixed(1)));

  const totalTrips = statistics.totalTrips ?? 0;
  const completionRate = statistics.completionRate ?? 0;
  const totalDistance = statistics.totalDistance ?? 0;

  const hasData = totalTrips > 0 || (data.earnings?.total ?? 0) > 0;

  const periodKpis = [
    { label: 'Today', value: inr(data.earnings?.today), hint: 'Earned today' },
    { label: 'This week', value: inr(data.earnings?.thisWeek), hint: 'Since Monday' },
    { label: 'This month', value: inr(data.earnings?.thisMonth), hint: 'Calendar month' },
    { label: 'Total tips', value: inr(data.earnings?.tips), hint: 'Lifetime tips' },
  ];

  return (
    <Motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-5 min-w-0">
      {/* Masthead — matches the driver dashboard and every other role page. */}
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-ed-rule pb-4">
        <div className="min-w-0">
          <p className="text-[11px] font-medium text-ed-wine">Payouts</p>
          <h1 className="mt-0.5 font-editorial text-2xl font-semibold leading-tight text-ed-ink sm:text-[28px]">
            Earnings
          </h1>
        </div>
        <p className="text-[11px] text-ed-ink-soft/60">Lifetime performance at a glance</p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => <CardSkeleton key={i} />)}
        </div>
      ) : !hasData ? (
        <EmptyState icon={Wallet} title="No earnings yet" description="Complete your first ride to see earnings here." />
      ) : (
        <>
          {/* Lifetime total as the headline, then the period cells. */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.2fr_2fr] items-stretch">
            <section className="relative overflow-hidden rounded-[10px] border border-ed-rule bg-ed-parchment px-5 py-5 min-w-0">
              <span aria-hidden className="absolute inset-y-0 left-0 w-1 bg-ed-wine" />
              <p className="text-[11px] font-medium text-ed-ink-soft/70">Total earnings</p>
              <p className="mt-2 font-editorial text-4xl font-semibold leading-none tabular-nums text-ed-ink">
                {inr(data.earnings?.total)}
              </p>
              <p className="mt-3 text-[12px] text-ed-ink-soft/70">
                Across {Number(totalTrips).toLocaleString('en-IN')} trips
              </p>
            </section>

            <div className="grid grid-cols-2 divide-x divide-y divide-ed-rule overflow-hidden rounded-[10px] border border-ed-rule bg-ed-canvas">
              {periodKpis.map((k) => (
                <Kpi key={k.label} {...k} />
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
            <Ledger
              title="Lifetime stats"
              icon={Award}
              rows={[
                { label: 'Total earnings', value: inr(data.earnings?.total) },
                { label: 'Total trips', value: Number(totalTrips).toLocaleString('en-IN') },
                { label: 'Completed trips', value: Number(completedCount).toLocaleString('en-IN'), tone: 'text-emerald-700' },
                { label: 'Cancelled trips', value: Number(cancelledCount).toLocaleString('en-IN'), tone: cancelledCount > 0 ? 'text-red-700' : 'text-ed-ink' },
                { label: 'Completion rate', value: `${Number(completionRate).toFixed(1)}%` },
                { label: 'Distance covered', value: `${Number(totalDistance).toLocaleString('en-IN', { maximumFractionDigits: 1 })} km` },
              ]}
            />

            <Ledger
              title="Performance"
              icon={Route}
              rows={[
                {
                  label: 'Rating',
                  value: (
                    <span className="inline-flex items-center gap-1.5">
                      <Star size={13} className="fill-[#8a6d00] text-[#8a6d00]" />
                      {Number(statistics.rating ?? 5).toFixed(1)}
                    </span>
                  ),
                },
                { label: 'Total ratings', value: Number(statistics.totalRatings ?? 0).toLocaleString('en-IN') },
                { label: 'Acceptance rate', value: `${acceptanceRate}%` },
              ]}
            />
          </div>
        </>
      )}
    </Motion.div>
  );
};

export default Earnings;
