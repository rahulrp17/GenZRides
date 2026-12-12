import React, { useMemo } from 'react';
import { motion as Motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle,
  Car,
  MapPin,
  Navigation,
  Flag,
  XCircle,
} from 'lucide-react';

const STAGES = [
  { key: 'Accepted', label: 'Driver Assigned', sublabel: 'Ride confirmed', icon: CheckCircle, tsKey: 'acceptedAt' },
  { key: 'On The Way', label: 'Driver On The Way', sublabel: 'Heading to pickup', icon: Car, tsKey: 'onTheWayAt' },
  { key: 'Arrived', label: 'Driver Arrived', sublabel: 'Driver is here', icon: MapPin, tsKey: 'arrivedAt' },
  { key: 'Started', label: 'Ride Started', sublabel: 'Enjoy your ride', icon: Navigation, tsKey: 'startedAt' },
  { key: 'Reached', label: 'Reached Destination', sublabel: 'Verifying payment', icon: MapPin, tsKey: 'reachedAt' },
  { key: 'Completed', label: 'Ride Completed', sublabel: 'Payment done, trip finished', icon: Flag, tsKey: 'completedAt' },
];

function formatTime(ts) {
  if (!ts) return null;
  return new Date(ts).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

/**
 * Animated ride timeline (shared by customer + driver).
 * Props preserve the existing API: booking { bookingStatus, ...timestamps },
 * currentStatusIndex.
 *
 * Palette: editorial paper. Live/completed milestones use the brand "live"
 * green (it carries meaning), cancelled uses red; everything else is ink.
 */
const RideTimeline = ({ booking, currentStatusIndex }) => {
  const isCancelled = booking?.bookingStatus === 'Cancelled';
  const isCompleted = booking?.bookingStatus === 'Completed';

  const progress = useMemo(() => {
    if (isCancelled) return 0;
    if (currentStatusIndex < 0) return 0;
    return Math.round((currentStatusIndex / (STAGES.length - 1)) * 100);
  }, [currentStatusIndex, isCancelled]);

  const activeLabel = isCancelled
    ? 'Booking Cancelled'
    : isCompleted
      ? 'Ride Completed'
      : STAGES[currentStatusIndex]?.label || 'Booking Pending';

  return (
    <div className="relative min-w-0 overflow-hidden rounded-[8px] border border-ed-rule bg-white p-5 font-editorial-body">
      {/* ambient wash */}
      <div
        aria-hidden
        className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-ed-parchment blur-[80px]"
      />
      <div className="relative mb-4 flex items-center justify-between gap-3 min-w-0">
        <div className="min-w-0">
          <h3 className="truncate font-editorial font-bold tracking-tight text-ed-ink">
            Live Ride Timeline
          </h3>
          <p className="mt-0.5 truncate text-xs text-ed-ink-soft/80">
            {isCancelled
              ? 'This ride was cancelled'
              : isCompleted
                ? 'Trip finished — thank you for riding'
                : 'Follow every milestone in real time'}
          </p>
        </div>
        <span
          className={`inline-flex flex-shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${
            isCancelled
              ? 'border-red-200 bg-red-50 text-red-700'
              : 'border-ed-live/30 bg-ed-live/[0.10] text-[#1d7a2a]'
          }`}
        >
          {!isCancelled && !isCompleted && (
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-ed-live opacity-75" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-ed-live" />
            </span>
          )}
          {activeLabel}
        </span>
      </div>

      {/* progress track */}
      <div className="relative mb-5">
        <div className="mb-1.5 flex items-center justify-between text-[11px] font-semibold text-ed-ink-soft/80">
          <span>Journey progress</span>
          <span className="font-editorial-mono text-ed-wine">{progress}%</span>
        </div>
        <div className="relative h-2.5 overflow-hidden rounded-full bg-ed-ink/[0.08]">
          <Motion.div
            className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-ed-wine to-ed-live"
            initial={{ width: '0%' }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.9, ease: [0.4, 0, 0.2, 1] }}
          />
          <div className="ride-shimmer absolute inset-y-0 left-0 w-full overflow-hidden rounded-full" />
        </div>
        {/* travelling car */}
        {!isCancelled && currentStatusIndex >= 0 && (
          <Motion.div
            className="absolute -top-3.5 z-10"
            initial={{ left: '0%' }}
            animate={{ left: `calc(${progress}% - 14px)` }}
            transition={{ duration: 0.9, ease: [0.4, 0, 0.2, 1] }}
          >
            <Motion.div
              className="ride-glow flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-ed-ink"
              animate={!isCompleted ? { y: [0, -3, 0] } : {}}
              transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
            >
              <Car size={13} className="text-white" />
            </Motion.div>
          </Motion.div>
        )}
      </div>

      {isCancelled ? (
        <div className="flex items-center gap-3 rounded-[6px] border border-red-200 bg-red-50 p-3.5">
          <XCircle size={20} className="flex-shrink-0 text-red-700" />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-ed-ink">Ride cancelled</p>
            <p className="truncate text-xs text-ed-ink-soft">
              No further milestones will update for this trip.
            </p>
          </div>
        </div>
      ) : (
        <div className="relative pl-1">
          <div aria-hidden className="absolute bottom-2 left-[23px] top-2 w-0.5 rounded-full bg-ed-rule" />
          <Motion.div
            aria-hidden
            className="absolute left-[23px] top-2 w-0.5 rounded-full bg-gradient-to-b from-ed-wine to-ed-live"
            initial={{ height: 0 }}
            animate={{ height: `calc(${progress}% * 0.92)` }}
            transition={{ duration: 0.9, ease: [0.4, 0, 0.2, 1] }}
          />
          <div className="relative space-y-1">
            {STAGES.map((stage, i) => {
              const done = i < currentStatusIndex || isCompleted;
              const current = !isCompleted && stage.key === booking?.bookingStatus;
              const time = formatTime(booking?.[stage.tsKey]);

              const Icon = done ? CheckCircle : stage.icon;
              return (
                <div key={stage.key} className="relative flex min-w-0 items-start gap-3.5 py-2">
                  <div className="relative flex-shrink-0">
                    <Motion.div
                      className={`flex h-11 w-11 items-center justify-center rounded-[8px] border transition-colors duration-300 ${
                        done
                          ? 'border-ed-live/40 bg-ed-live/[0.12] text-[#1d7a2a]'
                          : current
                            ? 'ride-glow border-ed-wine/40 bg-ed-wine/[0.08] text-ed-wine'
                            : 'border-ed-rule bg-ed-parchment text-ed-ink-soft/60'
                      }`}
                      initial={false}
                      whileTap={current ? { scale: 0.94 } : {}}
                    >
                      <AnimatePresence mode="wait">
                        <Motion.div
                          key={done ? 'done' : current ? 'live' : 'todo'}
                          initial={{ scale: 0.4, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0.4, opacity: 0 }}
                          transition={{ duration: 0.25 }}
                        >
                          <Icon size={17} />
                        </Motion.div>
                      </AnimatePresence>
                    </Motion.div>
                  </div>
                  <div className="min-w-0 flex-1 pt-0.5">
                    <div className="flex min-w-0 items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p
                          className={`truncate text-sm font-semibold ${
                            done || current ? 'text-ed-ink' : 'text-ed-ink-soft/60'
                          }`}
                        >
                          {stage.label}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-ed-ink-soft/70">
                          {stage.sublabel}
                        </p>
                      </div>
                      {time && (
                        <span
                          className={`flex-shrink-0 rounded-full border px-2 py-0.5 font-editorial-mono text-[11px] ${
                            done || current
                              ? 'border-ed-live/30 bg-ed-live/[0.10] text-[#1d7a2a]'
                              : 'border-ed-rule bg-ed-parchment text-ed-ink-soft/60'
                          }`}
                        >
                          {time}
                        </span>
                      )}
                    </div>
                    {current && (
                      <Motion.div
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mt-1.5 inline-flex items-center gap-1.5 rounded-full border border-ed-wine/30 bg-ed-wine/[0.07] px-2.5 py-1"
                      >
                        <span className="relative flex h-1.5 w-1.5">
                          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-ed-wine opacity-75" />
                          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-ed-wine" />
                        </span>
                        <span className="font-editorial-mono text-[11px] font-semibold text-ed-wine">
                          LIVE NOW
                        </span>
                      </Motion.div>
                    )}
                    {done && !current && (
                      <p className="mt-1 text-[11px] font-semibold text-[#1d7a2a]">
                        Completed
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default RideTimeline;
