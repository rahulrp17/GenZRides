import React, { useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Wallet, ArrowUpRight } from 'lucide-react';
import { bookingAPI } from '../../services/endpoints';
import { TableSkeleton } from '../../components/shared/Skeleton';
import ErrorState from '../../components/shared/ErrorState';
import EmptyState from '../../components/shared/EmptyState';
import { motion as Motion } from 'framer-motion';

const inr = (v) => `₹${Number(v || 0).toLocaleString('en-IN')}`;

const Figure = ({ label, value, hint }) => (
  <div className="px-4 py-3.5 min-w-0">
    <p className="text-[11px] text-ed-ink-soft/60 truncate">{label}</p>
    <p className="font-editorial text-2xl font-semibold leading-tight tabular-nums mt-1 text-ed-ink">
      {value}
    </p>
    {hint && <p className="text-[10px] text-ed-ink-soft/50 mt-0.5 truncate">{hint}</p>}
  </div>
);

const WalletPage = () => {
  const queryClient = useQueryClient();
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['walletBookings'],
    queryFn: async () => {
      const { data } = await bookingAPI.getMyBookings({ page: 1, limit: 100 });
      return data;
    },
    staleTime: 60_000,
  });

  const bookings = useMemo(() => data?.bookings || [], [data]);
  const completedBookings = useMemo(
    () => bookings.filter((b) => b.bookingStatus === 'Completed' && b.paymentStatus === 'Paid'),
    [bookings]
  );
  const totalSpent = useMemo(() => completedBookings.reduce((sum, b) => sum + (b.finalFare || 0), 0), [completedBookings]);
  const totalTips = useMemo(() => completedBookings.reduce((sum, b) => sum + (b.tipAmount || 0), 0), [completedBookings]);

  if (isError) return <ErrorState message={error?.message || 'Failed to load wallet'} onRetry={() => queryClient.invalidateQueries({ queryKey: ['walletBookings'] })} />;

  return (
    <Motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-5 min-w-0">
      {/* Masthead */}
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-ed-rule pb-4">
        <div className="min-w-0">
          <p className="text-[11px] font-medium text-ed-wine">Spending</p>
          <h1 className="mt-0.5 font-editorial text-2xl font-semibold leading-tight text-ed-ink sm:text-[28px]">
            Wallet
          </h1>
        </div>
        <p className="text-[11px] text-ed-ink-soft/60">Paid rides and tips</p>
      </div>

      {/* Total spent as the editorial hero; the two supporting figures sit in
          a strip beside it instead of competing as three equal violet cards. */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.4fr_1fr] items-stretch">
        <section className="relative overflow-hidden rounded-[10px] border border-ed-rule bg-ed-parchment px-5 py-5 min-w-0">
          <span aria-hidden className="absolute inset-y-0 left-0 w-1 bg-ed-wine" />
          <p className="text-[11px] font-medium text-ed-ink-soft/70">Total spent</p>
          <p className="mt-2 font-editorial text-4xl font-semibold leading-none tabular-nums text-ed-ink">
            {inr(totalSpent)}
          </p>
          <p className="mt-3 text-[12px] text-ed-ink-soft/70">
            {completedBookings.length} paid ride{completedBookings.length === 1 ? '' : 's'}
          </p>
        </section>

        <div className="grid grid-cols-2 divide-x divide-ed-rule overflow-hidden rounded-[10px] border border-ed-rule bg-ed-canvas">
          <Figure label="Tips given" value={inr(totalTips)} hint="Across all rides" />
          <Figure label="Total rides" value={completedBookings.length} hint="Paid trips" />
        </div>
      </div>

      {/* Transactions */}
      <section className="overflow-hidden rounded-[10px] border border-ed-rule bg-ed-canvas">
        <div className="flex items-center justify-between gap-3 border-b border-ed-rule px-4 py-3">
          <h2 className="font-editorial text-[15px] font-semibold leading-none text-ed-ink">
            Recent transactions
          </h2>
          <Wallet size={15} className="shrink-0 text-ed-ink-soft/40" />
        </div>
        {isLoading ? (
          <div className="p-6"><TableSkeleton rows={3} cols={4} /></div>
        ) : completedBookings.length === 0 ? (
          <EmptyState icon={Wallet} title="No transactions yet" description="Your payment history will show here." />
        ) : (
          <div className="divide-y divide-ed-rule/70">
            {completedBookings.slice(0, 10).map((b) => (
              <div key={b._id} className="flex items-center justify-between gap-3 px-4 py-3 min-w-0 transition-colors hover:bg-[#faf9f5]">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[5px] border border-ed-rule bg-ed-canvas">
                    <ArrowUpRight size={16} className="text-red-700" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[13px] font-medium text-ed-ink">Ride payment</p>
                    <p className="max-w-[40vw] truncate text-[11px] text-ed-ink-soft/60 sm:max-w-[260px]">
                      {b.pickup?.address} → {b.drop?.address}
                    </p>
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-[13px] font-semibold tabular-nums text-red-700">−{inr(b.finalFare)}</p>
                  <p className="text-[11px] text-ed-ink-soft/60">
                    {new Date(b.completedAt || b.updatedAt).toLocaleDateString('en-IN')}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </Motion.div>
  );
};

export default WalletPage;
