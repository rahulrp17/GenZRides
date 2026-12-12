import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Car, Clock, CreditCard, Bell, MapPin, ArrowRight } from 'lucide-react';
import { bookingAPI, notificationAPI } from '../../services/endpoints';
import { CardSkeleton } from '../../components/shared/Skeleton';
import ErrorState from '../../components/shared/ErrorState';
import useAuth from '../../hooks/useAuth';
import { BookingStatusBadge } from '../../utils/bookingStatus';
import { motion as Motion } from 'framer-motion';

const fmtDay = (iso) =>
  new Date(iso).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

const Figure = ({ label, value, tone = 'text-ed-ink', hint }) => (
  <div className="px-4 py-3.5 min-w-0">
    <p className="text-[11px] text-ed-ink-soft/60 truncate">{label}</p>
    <p className={`font-editorial text-2xl font-semibold leading-tight tabular-nums mt-1 ${tone}`}>
      {value}
    </p>
    {hint && <p className="text-[10px] text-ed-ink-soft/50 mt-0.5 truncate">{hint}</p>}
  </div>
);

const CustomerDashboard = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: bookings, isLoading: loadingBookings, isError: bookingsError, error: bookingsErr } = useQuery({
    queryKey: ['dashboardRecent'],
    queryFn: async () => {
      const { data } = await bookingAPI.getMyBookings({ page: 1, limit: 5 });
      return data;
    },
    staleTime: 30_000,
  });

  // Server-side status totals (limit:1 keeps payload tiny) — the recent-5
  // list alone cannot produce correct Pending/Completed counts.
  const { data: pendingData } = useQuery({
    queryKey: ['dashboardCount', 'Pending'],
    queryFn: async () => {
      const { data } = await bookingAPI.getMyBookings({ page: 1, limit: 1, status: 'Pending' });
      return data;
    },
    staleTime: 30_000,
  });

  const { data: completedData } = useQuery({
    queryKey: ['dashboardCount', 'Completed'],
    queryFn: async () => {
      const { data } = await bookingAPI.getMyBookings({ page: 1, limit: 1, status: 'Completed' });
      return data;
    },
    staleTime: 30_000,
  });

  const { data: notifications } = useQuery({
    queryKey: ['unreadCount'],
    queryFn: async () => {
      const { data } = await notificationAPI.getUnreadCount();
      return data;
    },
    staleTime: 30_000,
  });

  const recentBookings = useMemo(() => bookings?.bookings || [], [bookings]);
  const unreadCount = notifications?.unread || 0;

  // The soonest upcoming ride still in play — the one thing a rider opens the
  // dashboard to check.
  const nextRide = useMemo(
    () =>
      recentBookings
        .filter((b) => b.bookingStatus !== 'Completed' && b.bookingStatus !== 'Cancelled')
        .sort((a, b) => new Date(a.pickupDateTime) - new Date(b.pickupDateTime))[0] || null,
    [recentBookings]
  );

  if (bookingsError) {
    return (
      <ErrorState
        message={bookingsErr?.message || 'Failed to load bookings'}
        onRetry={() => {
          queryClient.invalidateQueries({ queryKey: ['dashboardRecent'] });
          queryClient.invalidateQueries({ queryKey: ['dashboardCount'] });
        }}
      />
    );
  }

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
          <p className="text-[11px] font-medium text-ed-wine">Your rides</p>
          <h1 className="font-editorial text-2xl sm:text-[28px] font-semibold text-ed-ink leading-tight mt-0.5">
            Hello, {user?.name?.split(' ')[0] || 'traveller'}
          </h1>
        </div>
        <Link
          to="/customer/book"
          className="inline-flex items-center gap-1.5 bg-ed-wine text-ed-canvas text-[12px] font-semibold rounded-[6px] px-3.5 py-2 hover:bg-ed-ink transition-colors"
        >
          Book a ride <ArrowRight size={13} />
        </Link>
      </div>

      {/* Next ride. When there is none this collapses to a single-line bar
          instead of a 240px empty card — the previous version left a large
          white block and a third "book" button competing with the header. */}
      {nextRide ? (
        <section className="relative overflow-hidden rounded-[10px] border border-ed-rule bg-ed-parchment px-5 py-4 min-w-0">
          <span aria-hidden className="absolute inset-y-0 left-0 w-1 bg-ed-wine" />
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6 min-w-0">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <p className="text-[11px] font-medium text-ed-ink-soft/70">Next ride</p>
                <BookingStatusBadge status={nextRide.bookingStatus} size="sm" />
              </div>
              <p className="font-editorial text-lg font-semibold text-ed-ink mt-1 truncate">
                {nextRide.pickup?.address}
              </p>
              <p className="text-[12px] text-ed-ink-soft/70 truncate flex items-center gap-1.5 mt-0.5">
                <ArrowRight size={12} className="shrink-0" />
                {nextRide.drop?.address}
              </p>
            </div>
            <div className="shrink-0 sm:text-right flex sm:flex-col gap-4 sm:gap-1">
              <p className="text-[12px] text-ed-ink-soft/70 tabular-nums">
                {fmtDay(nextRide.pickupDateTime)}
              </p>
              <p className="font-editorial text-base font-semibold text-ed-ink tabular-nums">
                {nextRide.estimatedFare != null
                  ? `₹${Number(nextRide.estimatedFare).toLocaleString('en-IN')}`
                  : '—'}
              </p>
            </div>
          </div>
        </section>
      ) : (
        !loadingBookings && (
          <section className="flex flex-col gap-3 rounded-[10px] border border-dashed border-ed-rule bg-ed-canvas px-5 py-4 sm:flex-row sm:items-center sm:justify-between min-w-0">
            <div className="flex min-w-0 items-center gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[6px] border border-ed-rule bg-ed-parchment/60">
                <Car size={17} className="text-ed-ink-soft/60" />
              </span>
              <div className="min-w-0">
                <p className="font-editorial text-[15px] font-semibold text-ed-ink">
                  No upcoming rides
                </p>
                <p className="text-[12px] text-ed-ink-soft/60 mt-0.5">
                  Pick a route and we&apos;ll price it instantly.
                </p>
              </div>
            </div>
            <Link
              to="/customer/book"
              className="inline-flex shrink-0 items-center justify-center gap-1.5 bg-ed-wine text-ed-canvas text-[12px] font-semibold rounded-[6px] px-3.5 py-2 hover:bg-ed-ink transition-colors"
            >
              Plan a ride <ArrowRight size={13} />
            </Link>
          </section>
        )
      )}

      {/* Figures */}
      <div className="grid grid-cols-2 lg:grid-cols-4 rounded-[10px] border border-ed-rule bg-ed-canvas divide-x divide-ed-rule divide-y lg:divide-y-0 overflow-hidden">
        <Figure
          label="Total rides"
          value={bookings?.total || 0}
          hint="All time"
        />
        <Figure
          label="Upcoming"
          value={pendingData?.total ?? 0}
          tone="text-amber-700"
          hint="Awaiting pickup"
        />
        <Figure
          label="Completed"
          value={completedData?.total ?? 0}
          tone="text-emerald-700"
          hint="Finished trips"
        />
        <Figure
          label="Unread"
          value={unreadCount}
          hint="Notifications"
        />
      </div>

      {/* Recent rides — full width ledger. Previously this sat in a narrow
          left column beside the Shortcuts rail, so a customer with few rides
          left a tall white gap under the card. */}
      <section className="rounded-[10px] border border-ed-rule bg-ed-canvas overflow-hidden min-w-0">
        <div className="flex items-center justify-between gap-3 border-b border-ed-rule px-4 py-3">
          <h2 className="font-editorial text-[15px] font-semibold text-ed-ink leading-none">
            Recent rides
          </h2>
          <Link
            to="/customer/history"
            className="text-[11px] font-semibold text-ed-wine hover:text-ed-ink transition-colors"
          >
            View all
          </Link>
        </div>

        {loadingBookings ? (
          <div className="p-4"><CardSkeleton /></div>
        ) : recentBookings.length === 0 ? (
          <div className="px-4 py-8 text-center">
            <Car className="mx-auto mb-2 text-ed-ink-soft/30" size={28} />
            <p className="text-[13px] text-ed-ink-soft/60">
              Your ride history will appear here.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-ed-rule/70">
            {recentBookings.map((booking) => (
              <li key={booking._id} className="px-4 py-3 hover:bg-[#faf9f5] transition-colors">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="grid place-items-center w-8 h-8 rounded-[5px] border border-ed-rule bg-ed-canvas text-ed-ink-soft/60 shrink-0">
                    <Car size={15} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-medium text-ed-ink truncate">
                      {booking.pickup?.address}
                    </p>
                    <p className="text-[11px] text-ed-ink-soft/60 truncate flex items-center gap-1">
                      <ArrowRight size={10} className="shrink-0" />
                      {booking.drop?.address}
                    </p>
                  </div>
                  <div className="hidden shrink-0 text-right text-[11px] text-ed-ink-soft/60 tabular-nums sm:block">
                    {fmtDay(booking.pickupDateTime)}
                  </div>
                  <div className="shrink-0 text-right">
                    <BookingStatusBadge status={booking.bookingStatus} size="sm" />
                    <p className="text-[11px] text-ed-ink-soft/60 mt-1 tabular-nums">
                      {booking.finalFare > 0
                        ? `₹${Number(booking.finalFare).toLocaleString('en-IN')}`
                        : '—'}
                    </p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Shortcuts as a full-width strip — fills the row under the ledger at
          every data volume and removes the second "book a ride" entry point
          that used to sit here. */}
      <div className="grid grid-cols-1 divide-y divide-ed-rule overflow-hidden rounded-[10px] border border-ed-rule bg-ed-canvas sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
        {[
          { to: '/customer/history', icon: Clock, title: 'Ride history', desc: 'Every past journey' },
          { to: '/customer/favorites', icon: MapPin, title: 'Saved places', desc: 'Home, work and more' },
          { to: '/customer/payments', icon: CreditCard, title: 'Payments', desc: 'Methods and invoices' },
          { to: '/customer/notifications', icon: Bell, title: 'Notifications', desc: unreadCount ? `${unreadCount} unread` : 'All caught up' },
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
                size={17}
                className="shrink-0 text-ed-ink-soft/50 transition-colors group-hover:text-ed-wine"
              />
            )}
            <span className="min-w-0 flex-1">
              <span className="block text-[13px] font-semibold text-ed-ink truncate">{title}</span>
              <span className="block text-[11px] text-ed-ink-soft/60 truncate">{desc}</span>
            </span>
            <ArrowRight
              size={13}
              className="shrink-0 text-ed-ink-soft/25 transition-colors group-hover:text-ed-wine"
            />
          </Link>
        ))}
      </div>
    </Motion.div>
  );
};

export default CustomerDashboard;
