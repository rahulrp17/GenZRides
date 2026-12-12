import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import { Star, Eye, EyeOff, Trash2 } from 'lucide-react';
import { adminAPI } from '../../services/endpoints';
import { TableSkeleton } from '../../components/shared/Skeleton';
import ErrorState from '../../components/shared/ErrorState';
import EmptyState from '../../components/shared/EmptyState';
import Pagination from '../../components/shared/Pagination';
import ConfirmDialog from '../../components/shared/ConfirmDialog';
import GlassTable from '../../components/shared/GlassTable';
import { QueueTabs } from './bookingShared';
import { motion as Motion } from 'framer-motion';

const RATING_TABS = [
  { value: '', label: 'All ratings' },
  { value: '5', label: '5★' },
  { value: '4', label: '4★' },
  { value: '3', label: '3★' },
  { value: '2', label: '2★' },
  { value: '1', label: '1★' },
];

const Stars = ({ rating, size = 14 }) => (
  <span className="inline-flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
    {Array.from({ length: 5 }).map((_, i) => (
      <Star
        key={i}
        size={size}
        className={i < rating ? 'fill-amber-500 text-amber-500' : 'text-ed-rule'}
        aria-hidden="true"
      />
    ))}
  </span>
);

const VisibilityPill = ({ hidden }) => (
  <span
    className={`inline-flex items-center px-2 py-0.5 rounded-[4px] border text-[11px] font-semibold whitespace-nowrap ${
      hidden
        ? 'bg-red-50 border-red-200 text-red-700'
        : 'bg-emerald-50 border-emerald-200 text-emerald-800'
    }`}
  >
    {hidden ? 'Hidden' : 'Visible'}
  </span>
);

const ManageReviews = () => {
  const [page, setPage] = useState(1);
  const [ratingFilter, setRatingFilter] = useState('');
  const [deleteId, setDeleteId] = useState(null);
  const queryClient = useQueryClient();

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['adminReviews', page, ratingFilter],
    queryFn: async () => {
      const params = { page, limit: 10 };
      if (ratingFilter) params.rating = ratingFilter;
      const { data } = await adminAPI.getReviews(params);
      return data;
    },
    staleTime: 30_000,
  });

  const hideMutation = useMutation({
    mutationFn: (id) => adminAPI.hideReview(id),
    onSuccess: () => { toast.success('Review hidden'); queryClient.invalidateQueries({ queryKey: ['adminReviews'] }); },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to hide review'),
  });

  const unhideMutation = useMutation({
    mutationFn: (id) => adminAPI.unhideReview(id),
    onSuccess: () => { toast.success('Review unhidden'); queryClient.invalidateQueries({ queryKey: ['adminReviews'] }); },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to unhide review'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => adminAPI.deleteReview(id),
    onSuccess: () => {
      toast.success('Review deleted');
      queryClient.invalidateQueries({ queryKey: ['adminReviews'] });
      setDeleteId(null);
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to delete review'),
  });

  const reviews = data?.reviews || [];
  const pagination = data || {};

  if (isError) return <ErrorState message={error?.message || 'Failed to load reviews'} onRetry={() => queryClient.invalidateQueries({ queryKey: ['adminReviews'] })} />;

  const columns = [
    {
      header: 'Customer',
      cell: (r) => (
        <div className="min-w-[110px] max-w-[170px]">
          <p className="text-[13px] font-semibold text-ed-ink truncate">{r.customer?.name || 'N/A'}</p>
          <p className="lg:hidden text-[11px] text-ed-ink-soft/60 truncate">
            Driver: {r.driver?.user?.name || 'N/A'}
          </p>
        </div>
      ),
    },
    {
      header: 'Driver',
      thClassName: 'hidden lg:table-cell',
      tdClassName: 'hidden lg:table-cell',
      cell: (r) => (
        <span className="text-[13px] text-ed-ink-soft/80 whitespace-nowrap">
          {r.driver?.user?.name || 'N/A'}
        </span>
      ),
    },
    {
      header: 'Rating',
      cell: (r) => (
        <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
          <Stars rating={r.rating} />
          <span className="text-[11px] font-semibold text-ed-ink-soft/70 tabular-nums">{r.rating}.0</span>
        </span>
      ),
    },
    {
      header: 'Review',
      cell: (r) => (
        <p
          className={`text-[13px] min-w-[120px] max-w-[220px] truncate ${r.review ? 'text-ed-ink-soft/80' : 'text-ed-ink-soft/40 italic'}`}
          title={r.review || ''}
        >
          {r.review || 'No comment'}
        </p>
      ),
    },
    {
      header: 'Status',
      cell: (r) => <VisibilityPill hidden={r.isHidden} />,
    },
    {
      header: 'Actions',
      tdClassName: 'text-right',
      thClassName: 'text-right',
      cell: (r) => (
        <span className="inline-flex items-center justify-end gap-1">
          <button
            onClick={() => (r.isHidden ? unhideMutation.mutate(r._id) : hideMutation.mutate(r._id))}
            aria-label={r.isHidden ? 'Unhide review' : 'Hide review'}
            title={r.isHidden ? 'Unhide' : 'Hide'}
            className="grid place-items-center w-8 h-8 rounded-[6px] border border-ed-rule bg-ed-canvas text-ed-ink-soft/70 hover:border-ed-ink/30 hover:text-ed-ink transition-colors"
          >
            {r.isHidden ? <Eye size={14} /> : <EyeOff size={14} />}
          </button>
          <button
            onClick={() => setDeleteId(r._id)}
            aria-label="Delete review"
            title="Delete"
            className="grid place-items-center w-8 h-8 rounded-[6px] border border-ed-rule bg-ed-canvas text-ed-ink-soft/60 hover:border-red-300 hover:bg-red-50 hover:text-red-700 transition-colors"
          >
            <Trash2 size={14} />
          </button>
        </span>
      ),
    },
  ];

  return (
    <Motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }} className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-ed-rule pb-4">
        <div className="min-w-0">
          <p className="text-[11px] font-medium text-ed-wine">Guest feedback</p>
          <h1 className="font-editorial text-2xl sm:text-[28px] font-semibold text-ed-ink leading-tight mt-0.5">
            Reviews
          </h1>
        </div>
        <p className="text-[12px] text-ed-ink-soft/60 tabular-nums">
          {isLoading ? '—' : `${reviews.length} on this page`}
        </p>
      </div>

      <QueueTabs
        label="Filter reviews by rating"
        value={ratingFilter}
        onChange={(v) => { setRatingFilter(v); setPage(1); }}
        options={RATING_TABS}
      />

      {isLoading ? (
        <TableSkeleton rows={5} cols={5} />
      ) : reviews.length === 0 ? (
        <EmptyState icon={Star} title="No reviews found" description="No reviews match this rating filter." />
      ) : (
        <>
          <div className="hidden md:block">
            <GlassTable
              columns={columns}
              rows={reviews}
              rowKey={(r) => r._id}
              density="compact"
              minWidth="760px"
            />
          </div>

          {/* Mobile cards — stacked layout where the table cannot fit */}
          <div className="md:hidden space-y-2.5">
            {reviews.map((r) => (
              <div key={r._id} className="rounded-[10px] border border-ed-rule bg-ed-canvas p-3.5 min-w-0">
                <div className="flex items-center justify-between gap-2 mb-2 min-w-0">
                  <Stars rating={r.rating} size={13} />
                  <VisibilityPill hidden={r.isHidden} />
                </div>
                <p className="text-[13px] font-semibold text-ed-ink truncate">{r.customer?.name || 'N/A'}</p>
                <p className="text-[11px] text-ed-ink-soft/60 truncate mb-1">Driver: {r.driver?.user?.name || 'N/A'}</p>
                {r.review && <p className="text-[13px] text-ed-ink-soft/80 mb-2.5 break-words">{r.review}</p>}
                <div className="flex gap-2">
                  <button
                    onClick={() => (r.isHidden ? unhideMutation.mutate(r._id) : hideMutation.mutate(r._id))}
                    className="flex-1 rounded-[6px] border border-ed-rule bg-ed-parchment py-2 text-[12px] font-semibold text-ed-ink-soft/80 hover:text-ed-ink transition-colors"
                  >
                    {r.isHidden ? 'Unhide' : 'Hide'}
                  </button>
                  <button
                    onClick={() => setDeleteId(r._id)}
                    aria-label="Delete review"
                    className="grid place-items-center w-9 rounded-[6px] border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 transition-colors"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <Pagination page={pagination.page || 1} totalPages={pagination.totalPages || 1} onPageChange={setPage} />
        </>
      )}

      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={() => deleteMutation.mutate(deleteId)}
        title="Delete Review"
        message="This action cannot be undone."
        confirmText="Delete"
        variant="danger"
      />
    </Motion.div>
  );
};

export default ManageReviews;
