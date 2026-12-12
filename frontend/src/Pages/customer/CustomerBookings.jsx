import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import { Calendar, MapPin, Clock, Car, Eye, X, Download, Filter, Copy, Check, RefreshCw, ChevronDown, Star } from 'lucide-react';
import { bookingAPI, invoiceAPI } from '../../services/endpoints';
import { useSocket } from '../../Context/SocketContext';
import { useCopyBooking } from '../../utils/bookingText';
import { TableSkeleton } from '../../components/shared/Skeleton';
import ErrorState from '../../components/shared/ErrorState';
import EmptyState from '../../components/shared/EmptyState';
import Pagination from '../../components/shared/Pagination';
import Modal from '../../components/shared/Modal';
import ReviewModal from '../../components/customer/ReviewModal';
import { formatTripDuration } from '../../utils/formatDuration';
import CancelReasonDialog from '../../components/shared/CancelReasonDialog';
import { BookingStatusBadge } from '../../utils/bookingStatus';
import { motion as Motion } from 'framer-motion';

const CustomerBookings = () => {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [cancelId, setCancelId] = useState(null);
  const [reviewBooking, setReviewBooking] = useState(null);
  const { copied, copyBooking } = useCopyBooking();
  const queryClient = useQueryClient();
  const location = useLocation();
  const navigate = useNavigate();
  // Consumed once — auto-opened review after a live completion redirect.
  const justOpenedRef = React.useRef(null);

  const { socket } = useSocket();
  const { data, isLoading, isFetching, isError, error } = useQuery({
    queryKey: ['myBookings', page, statusFilter],
    queryFn: async () => {
      const params = { page, limit: 10 };
      if (statusFilter) params.status = statusFilter;
      const { data } = await bookingAPI.getMyBookings(params);
      return data;
    },
    staleTime: 30_000,
    gcTime: 5 * 60 * 1000,
    placeholderData: (prev) => prev,
    refetchOnMount: 'always',
    refetchOnWindowFocus: true,
    refetchInterval: 30_000,
    refetchIntervalInBackground: false,
  });

  useEffect(() => {
    if (!socket) return;
    const onUpdate = () => {
      queryClient.invalidateQueries({ queryKey: ['myBookings'] });
      queryClient.invalidateQueries({ queryKey: ['rideHistory'] });
    };
    socket.on('booking-updated', onUpdate);
    socket.on('ride-status-updated', onUpdate);
    socket.on('notification', onUpdate);
    const onVis = () => { if (document.visibilityState === 'visible') {
      queryClient.invalidateQueries({ queryKey: ['myBookings'] });
      queryClient.invalidateQueries({ queryKey: ['rideHistory'] });
    }};
    document.addEventListener('visibilitychange', onVis);
    return () => {
      socket.off('booking-updated', onUpdate);
      socket.off('ride-status-updated', onUpdate);
      socket.off('notification', onUpdate);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [socket, queryClient]);

  const cancelMutation = useMutation({
    mutationFn: ({ id, reason }) => bookingAPI.cancel(id, { cancelReason: reason }),
    onSuccess: () => {
      toast.success('Booking cancelled');
      queryClient.invalidateQueries({ queryKey: ['myBookings'] });
      queryClient.invalidateQueries({ queryKey: ['rideHistory'] });
      setCancelId(null);
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to cancel'),
  });

  const handleDownloadInvoice = async (bookingId) => {
    let url = null;
    try {
      const response = await invoiceAPI.download(bookingId);
      url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `invoice-${bookingId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Invoice downloaded');
    } catch {
      toast.error('Failed to download invoice');
    } finally {
      if (url) setTimeout(() => window.URL.revokeObjectURL(url), 4000);
    }
  };

  const bookings = data?.bookings || [];
  const pagination = { total: data?.total, page: data?.page, totalPages: data?.totalPages };

  // Arrived here right after a ride completed (redirected from Current Ride):
  // celebrate once, then open the review dialog for that booking.
  useEffect(() => {
    const justCompletedId = location.state?.justCompletedId;
    if (!justCompletedId || justOpenedRef.current === justCompletedId || bookings.length === 0) return;
    const target = bookings.find((b) => String(b._id) === String(justCompletedId));
    if (!target) return;
    justOpenedRef.current = justCompletedId;
    navigate(location.pathname, { replace: true });
    if (target.bookingStatus === 'Completed' && !target.rating) {
      toast.success('Ride completed — how was your trip?');
      setReviewBooking(target);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bookings, location.state]);

  if (isError) {
    return <ErrorState message={error?.message || 'Failed to load bookings'} onRetry={() => queryClient.invalidateQueries({ queryKey: ['myBookings'] })} />;
  }

  const formatDateTime = (dateStr) => {
    if (!dateStr) return 'N/A';
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <Motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <h1 className="font-display text-2xl font-bold text-white tracking-tight">My Bookings</h1>
        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <button
            onClick={() => queryClient.invalidateQueries({ queryKey: ['myBookings'] })}
            disabled={isFetching}
            title="Refresh"
            className="p-2 bg-white/5 border border-white/10 rounded-xl text-gray-400 hover:text-white hover:bg-white/10 transition disabled:opacity-50 shrink-0"
          >
            <RefreshCw size={16} className={isFetching ? 'animate-spin' : ''} />
          </button>
          <div className="relative flex-1 sm:flex-initial">
            <Filter size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 z-10" />
            <select
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
              className="appearance-none bg-gray-800 backdrop-blur-md border border-white/15 text-white rounded-xl pl-8 pr-8 py-2 text-sm outline-none focus:ring-2 focus:ring-green-500/40 focus:border-green-500/50 hover:border-green-500/30 hover:bg-white/8 transition-all cursor-pointer shadow-lg shadow-black/20 w-full sm:w-48"
            >
              <option value="" className="bg-gray-900 text-white">All Status</option>
              <option value="Pending" className="bg-gray-900 text-white">Pending</option>
              <option value="Accepted" className="bg-gray-900 text-white">Accepted</option>
              <option value="On The Way" className="bg-gray-900 text-white">On The Way</option>
              <option value="Arrived" className="bg-gray-900 text-white">Arrived</option>
              <option value="Started" className="bg-gray-900 text-white">Started</option>
              <option value="Reached" className="bg-gray-900 text-white">Reached</option>
              <option value="Completed" className="bg-gray-900 text-white">Completed</option>
              <option value="Cancelled" className="bg-gray-900 text-white">Cancelled</option>
            </select>
            <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          </div>
        </div>
      </div>

      {(isLoading || (isFetching && !data)) ? (
        <TableSkeleton rows={5} cols={6} />
      ) : bookings.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title="No bookings found"
          description={statusFilter ? `No ${statusFilter.toLowerCase()} bookings.` : "You haven't made any bookings yet."}
        />
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden md:block bg-white/5 backdrop-blur-lg rounded-[30px] border border-white/10 overflow-x-auto">
            <table className="w-full min-w-[700px]">
              <thead>
                <tr className="bg-white/5 border-b border-white/5">
                  <th className="text-left px-4 py-3 text-[11px] font-semibold text-green-400 uppercase">Route</th>
                  <th className="text-left px-4 py-3 text-[11px] font-semibold text-green-400 uppercase">Date</th>
                  <th className="text-left px-4 py-3 text-[11px] font-semibold text-green-400 uppercase">Driver</th>
                  <th className="text-left px-4 py-3 text-[11px] font-semibold text-green-400 uppercase">Cab</th>
                  <th className="text-left px-4 py-3 text-[11px] font-semibold text-green-400 uppercase">Status</th>
                  <th className="text-left px-4 py-3 text-[11px] font-semibold text-green-400 uppercase">Fare</th>
                  <th className="text-right px-4 py-3 text-[11px] font-semibold text-green-400 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {bookings.map((b) => (
                  <tr key={b._id} className="border-b border-white/5 hover:bg-white/5 transition">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2 text-xs">
                        <MapPin size={12} className="text-green-400 shrink-0" />
                        <span className="truncate max-w-[100px] text-gray-300">{b.pickup?.address}</span>
                        <span className="text-gray-500 shrink-0">→</span>
                        <MapPin size={12} className="text-red-400 shrink-0" />
                        <span className="truncate max-w-[100px] text-gray-300">{b.drop?.address}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-300">
                      {formatDateTime(b.pickupDateTime)}
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-300">
                      {b.driver?.user?.name || <span className="text-gray-500 italic">Not assigned</span>}
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-white/5 text-gray-300 border border-white/10">
                        <Car size={10} className="text-green-400" />
                        {b.vehicleType?.name || b.driver?.vehicleType?.name || '—'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <BookingStatusBadge status={b.bookingStatus} size="sm" />
                    </td>
                    <td className="px-4 py-3 text-sm font-semibold text-white">
                      ₹{Number(b.finalFare || b.estimatedFare || 0).toLocaleString('en-IN')}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setSelectedBooking(b)}
                          className="p-1 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition"
                          title="View Details"
                        >
                          <Eye size={14} />
                        </button>
                        {b.bookingStatus === 'Completed' && (
                          <button
                            onClick={() => handleDownloadInvoice(b._id)}
                            className="p-1 text-green-400 hover:text-green-300 hover:bg-white/5 rounded-lg transition"
                            title="Download Invoice"
                          >
                            <Download size={14} />
                          </button>
                        )}
                        {b.bookingStatus === 'Completed' && !b.rating && (
                          <button
                            onClick={() => setReviewBooking(b)}
                            className="p-1 text-amber-400 hover:text-amber-300 hover:bg-amber-500/10 rounded-lg transition"
                            title="Rate this ride"
                          >
                            <Star size={14} />
                          </button>
                        )}
                        {['Pending', 'Accepted'].includes(b.bookingStatus) && (
                          <button
                            onClick={() => setCancelId(b._id)}
                            className="p-1 bg-red-500/20 text-red-400 border border-red-500/30 rounded-lg hover:bg-red-500/30 transition"
                            title="Cancel"
                          >
                            <X size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="md:hidden space-y-3">
            {bookings.map((b) => (
              <div key={b._id} className="bg-white/5 backdrop-blur-lg rounded-2xl border border-white/10 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <BookingStatusBadge status={b.bookingStatus} size="sm" />
                    <span className="text-xs text-gray-400">{formatDateTime(b.pickupDateTime).split(',')[0]}</span>
                  </div>
                  <span className="text-sm font-bold text-white">
                    ₹{Number(b.finalFare || b.estimatedFare || 0).toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-xs text-gray-300">
                    <MapPin size={12} className="text-green-400 shrink-0" />
                    <span className="truncate">{b.pickup?.address}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-300">
                    <MapPin size={12} className="text-red-400 shrink-0" />
                    <span className="truncate">{b.drop?.address}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-white/5">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-white/5 text-gray-300 border border-white/10 shrink-0">
                      {b.vehicleType?.name || b.driver?.vehicleType?.name || '—'}
                    </span>
                    <span className="text-[11px] text-gray-400 truncate">{b.driver?.user?.name || 'No driver'}</span>
                  </div>
                  <div className="flex gap-1.5">
                    <button onClick={() => setSelectedBooking(b)} className="p-1 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition">
                      <Eye size={14} />
                    </button>
                    {b.bookingStatus === 'Completed' && (
                      <button onClick={() => handleDownloadInvoice(b._id)} className="p-1 text-green-400 hover:text-green-300 hover:bg-white/5 rounded-lg transition">
                        <Download size={14} />
                      </button>
                    )}
                    {b.bookingStatus === 'Completed' && !b.rating && (
                      <button onClick={() => setReviewBooking(b)} className="p-1 text-amber-400 hover:text-amber-300 hover:bg-amber-500/10 rounded-lg transition" title="Rate this ride">
                        <Star size={14} />
                      </button>
                    )}
                    {['Pending', 'Accepted'].includes(b.bookingStatus) && (
                      <button onClick={() => setCancelId(b._id)} className="p-1 bg-red-500/20 text-red-400 border border-red-500/30 rounded-lg hover:bg-red-500/30 transition">
                        <X size={14} />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <Pagination page={page} totalPages={pagination.totalPages || 1} onPageChange={setPage} />
        </>
      )}

      {/* Detail Modal */}
      <Modal isOpen={!!selectedBooking} onClose={() => setSelectedBooking(null)} title="Booking Details" maxWidth="max-w-xl">
        {selectedBooking && (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-1.5 flex-wrap">
                <BookingStatusBadge status={selectedBooking.bookingStatus} />
                <button
                  onClick={() => copyBooking(selectedBooking)}
                  title="Copy booking details"
                  aria-label="Copy booking details"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[36px] bg-ed-canvas border border-ed-rule text-ed-ink-soft rounded-[6px] text-[11px] font-semibold hover:border-ed-ink/30 hover:text-ed-ink transition-colors"
                >
                  {copied ? <Check size={13} className="text-emerald-600" /> : <Copy size={13} />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>
              <span className="font-editorial text-xl font-semibold text-ed-ink tabular-nums">
                ₹{Number(selectedBooking.finalFare || selectedBooking.estimatedFare || 0).toLocaleString('en-IN')}
              </span>
            </div>

            <div className="rounded-[6px] border border-ed-rule bg-ed-parchment p-4 space-y-3">
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 rounded-full bg-ed-live mt-1.5 shrink-0" />
                <div className="min-w-0">
                  <p className="text-[10px] uppercase tracking-[0.12em] text-ed-ink-soft/60 font-semibold">Pickup</p>
                  <p className="text-[13px] font-medium text-ed-ink break-words">{selectedBooking.pickup?.address}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 rounded-full bg-red-600 mt-1.5 shrink-0" />
                <div className="min-w-0">
                  <p className="text-[10px] uppercase tracking-[0.12em] text-ed-ink-soft/60 font-semibold">Drop</p>
                  <p className="text-[13px] font-medium text-ed-ink break-words">{selectedBooking.drop?.address}</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-px bg-ed-rule border border-ed-rule rounded-[6px] overflow-hidden">
              {[
                ['Trip Type', selectedBooking.tripType],
                ['Payment', selectedBooking.paymentMethod],
                ['Cab Type', selectedBooking.vehicleType?.name || selectedBooking.driver?.vehicleType?.name || 'N/A'],
                ['Distance', `${selectedBooking.distance?.toFixed(1) || 0} km`],
                ['Duration', formatTripDuration(selectedBooking.duration)],
                ['Date', formatDateTime(selectedBooking.pickupDateTime)],
              ].map(([label, value]) => (
                <div key={label} className="bg-ed-canvas p-3 min-w-0">
                  <p className="text-[10px] uppercase tracking-[0.12em] text-ed-ink-soft/60 font-semibold">{label}</p>
                  <p className="text-[13px] font-medium text-ed-ink break-words">{value}</p>
                </div>
              ))}
              {selectedBooking.driver && (
                <div className="bg-ed-canvas p-3 min-w-0 sm:col-span-2">
                  <p className="text-[10px] uppercase tracking-[0.12em] text-ed-ink-soft/60 font-semibold">Driver</p>
                  <p className="text-[13px] font-medium text-ed-ink break-words">{selectedBooking.driver.user?.name || 'N/A'}</p>
                </div>
              )}
              {selectedBooking.customerNotes && (
                <div className="bg-ed-canvas p-3 min-w-0 sm:col-span-2">
                  <p className="text-[10px] uppercase tracking-[0.12em] text-ed-ink-soft/60 font-semibold">Booking Note</p>
                  <p className="text-[13px] font-medium text-ed-ink break-words">{selectedBooking.customerNotes}</p>
                </div>
              )}
            </div>

            {selectedBooking.bookingStatus === 'Cancelled' && (
              <div className="bg-red-50 border border-red-200 rounded-[6px] p-3.5">
                <p className="text-[13px] font-semibold text-red-800">
                  {selectedBooking.cancelledBy === 'Driver'
                    ? 'Driver cancelled this ride'
                    : selectedBooking.cancelledBy === 'Admin'
                      ? 'Cancelled by admin'
                      : 'You cancelled this ride'}
                </p>
                {selectedBooking.cancelReason && (
                  <p className="text-[12px] text-red-700/80 mt-0.5 break-words">Reason: {selectedBooking.cancelReason}</p>
                )}
              </div>
            )}

            {['Completed'].includes(selectedBooking.bookingStatus) && (
              <button
                onClick={() => handleDownloadInvoice(selectedBooking._id)}
                className="w-full flex items-center justify-center gap-2 py-2.5 min-h-[44px] bg-ed-wine text-ed-canvas rounded-[6px] hover:bg-ed-wine/90 transition-colors font-semibold text-sm"
              >
                <Download size={16} /> Download Invoice
              </button>
            )}
          </div>
        )}
      </Modal>

      <CancelReasonDialog
        isOpen={!!cancelId}
        onClose={() => setCancelId(null)}
        onConfirm={(reason) => cancelMutation.mutate({ id: cancelId, reason })}
        title="Cancel Booking"
        message="Please tell us why you are cancelling. The driver will be notified immediately."
        confirmText="Cancel Booking"
        isPending={cancelMutation.isPending}
      />

      {/* Post-ride review */}
      <ReviewModal
        booking={reviewBooking}
        isOpen={!!reviewBooking}
        onClose={() => setReviewBooking(null)}
        onSubmitted={() => setReviewBooking(null)}
      />
    </Motion.div>
  );
};

export default CustomerBookings;
