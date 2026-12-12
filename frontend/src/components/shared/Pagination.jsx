import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const Pagination = ({ page, totalPages, onPageChange }) => {
  if (totalPages <= 1) return null;

  const pages = [];
  const delta = 2;
  const left = Math.max(2, page - delta);
  const right = Math.min(totalPages - 1, page + delta);

  pages.push(1);
  if (left > 2) pages.push('...');
  for (let i = left; i <= right; i++) pages.push(i);
  if (right < totalPages - 1) pages.push('...');
  if (totalPages > 1) pages.push(totalPages);

  const navBtn =
    'p-2 rounded-[6px] border border-ed-rule bg-white text-ed-ink-soft transition-colors hover:bg-ed-parchment hover:text-ed-ink disabled:opacity-30 disabled:cursor-not-allowed';

  return (
    <div className="mt-6 flex items-center justify-center gap-2">
      <button onClick={() => onPageChange(page - 1)} disabled={page <= 1} aria-label="Previous page" className={navBtn}>
        <ChevronLeft size={18} />
      </button>
      {pages.map((p, i) =>
        p === '...' ? (
          <span key={`dots-${i}`} className="px-2 font-editorial-body text-ed-ink-soft/60">
            ...
          </span>
        ) : (
          <button
            key={p}
            onClick={() => onPageChange(p)}
            aria-current={p === page ? 'page' : undefined}
            className={`h-9 w-9 rounded-[6px] font-editorial-body text-sm font-semibold transition-colors ${
              p === page
                ? 'bg-ed-wine text-white'
                : 'border border-ed-rule bg-white text-ed-ink-soft hover:bg-ed-parchment hover:text-ed-ink'
            }`}
          >
            {p}
          </button>
        )
      )}
      <button onClick={() => onPageChange(page + 1)} disabled={page >= totalPages} aria-label="Next page" className={navBtn}>
        <ChevronRight size={18} />
      </button>
    </div>
  );
};

export default Pagination;
