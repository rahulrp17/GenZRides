import React from 'react';

/**
 * Dashboard stat tile — editorial paper.
 *
 * The accent ramp moved from neon (indigo/emerald/…) to editorial tones so the
 * chips stay legible on white: wine, navy, gold, live-green.
 */
const StatsCard = ({ icon: Icon, label, value, trend, trendUp, color = 'wine' }) => {
  const colors = {
    wine: 'bg-ed-wine/[0.07] text-ed-wine border-ed-wine/20',
    navy: 'bg-ed-navy/[0.06] text-ed-navy border-ed-navy/20',
    gold: 'bg-ed-gold/[0.14] text-[#8a6d00] border-ed-gold/40',
    live: 'bg-ed-live/[0.10] text-[#1d7a2a] border-ed-live/30',
    ink: 'bg-ed-ink/[0.05] text-ed-ink border-ed-ink/15',
    // Legacy keys kept so existing call sites don't break.
    indigo: 'bg-ed-navy/[0.06] text-ed-navy border-ed-navy/20',
    emerald: 'bg-ed-live/[0.10] text-[#1d7a2a] border-ed-live/30',
    amber: 'bg-ed-gold/[0.14] text-[#8a6d00] border-ed-gold/40',
    blue: 'bg-ed-navy/[0.06] text-ed-navy border-ed-navy/20',
    rose: 'bg-ed-wine/[0.07] text-ed-wine border-ed-wine/20',
    purple: 'bg-ed-wine/[0.07] text-ed-wine border-ed-wine/20',
  };

  return (
    <div className="rounded-[8px] border border-ed-rule bg-white p-6 shadow-[0_1px_2px_rgba(26,26,26,0.04)] transition-shadow hover:shadow-[0_8px_24px_rgba(26,26,26,0.08)]">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="mb-1 font-editorial-body text-sm text-ed-ink-soft">{label}</p>
          <p className="font-editorial text-2xl font-bold leading-tight text-ed-ink">{value}</p>
          {trend && (
            <p className={`mt-1 font-editorial-body text-xs font-semibold ${trendUp ? 'text-[#1d7a2a]' : 'text-red-700'}`}>
              {trendUp ? '+' : ''}{trend}
            </p>
          )}
        </div>
        {Icon && (
          <div className={`shrink-0 rounded-[6px] border p-3 ${colors[color] || colors.wine}`}>
            <Icon size={22} />
          </div>
        )}
      </div>
    </div>
  );
};

export default StatsCard;
