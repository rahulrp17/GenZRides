import React from 'react';

// Loading placeholders on the editorial paper palette. The shimmer blocks use
// a light ink wash so they read as "pending content" against white cards.

const Skeleton = ({ className = '', count = 1 }) => (
  <div className="animate-pulse space-y-3">
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className={`rounded-[6px] bg-ed-ink/[0.06] ${className}`} />
    ))}
  </div>
);

export const CardSkeleton = () => (
  <div className="animate-pulse rounded-[8px] border border-ed-rule bg-white p-6">
    <div className="mb-4 h-4 w-1/3 rounded-[4px] bg-ed-ink/[0.06]" />
    <div className="mb-2 h-8 w-1/2 rounded-[4px] bg-ed-ink/[0.06]" />
    <div className="h-3 w-2/3 rounded-[4px] bg-ed-ink/[0.06]" />
  </div>
);

export const TableSkeleton = ({ rows = 5, cols = 4 }) => (
  <div className="overflow-hidden rounded-[8px] border border-ed-rule bg-white">
    <div className="animate-pulse">
      <div className="flex h-12 bg-ed-parchment/60">
        {Array.from({ length: cols }).map((_, i) => (
          <div key={i} className="flex-1 px-4 py-3">
            <div className="h-4 rounded-[4px] bg-ed-ink/[0.08]" />
          </div>
        ))}
      </div>
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} className="flex border-t border-ed-rule/70">
          {Array.from({ length: cols }).map((_, c) => (
            <div key={c} className="flex-1 px-4 py-4">
              <div className="h-4 w-3/4 rounded-[4px] bg-ed-ink/[0.06]" />
            </div>
          ))}
        </div>
      ))}
    </div>
  </div>
);

export const ListSkeleton = ({ count = 5 }) => (
  <div className="space-y-4">
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className="flex animate-pulse items-center gap-4 rounded-[8px] border border-ed-rule bg-white p-4">
        <div className="h-12 w-12 rounded-full bg-ed-ink/[0.06]" />
        <div className="flex-1 space-y-2">
          <div className="h-4 w-1/3 rounded-[4px] bg-ed-ink/[0.06]" />
          <div className="h-3 w-1/2 rounded-[4px] bg-ed-ink/[0.06]" />
        </div>
      </div>
    ))}
  </div>
);

export default Skeleton;
