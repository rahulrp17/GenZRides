import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion as Motion } from 'framer-motion';
import { toast } from 'react-hot-toast';
import { Bell, CheckCheck, Trash2 } from 'lucide-react';
import { notificationAPI } from '../../services/endpoints';
import { useSocket } from '../../Context/SocketContext';
import { ListSkeleton } from '../../components/shared/Skeleton';
import ErrorState from '../../components/shared/ErrorState';
import EmptyState from '../../components/shared/EmptyState';
import Pagination from '../../components/shared/Pagination';
import PushToggle from '../../components/PushToggle';

const bookingIdOf = (n) => {
  if (!n?.booking) return null;
  return typeof n.booking === 'object' ? n.booking._id : n.booking;
};

const DriverNotifications = () => {
  const [page, setPage] = useState(1);
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { socket } = useSocket();

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['driverNotifications', page],
    queryFn: async () => {
      const { data } = await notificationAPI.getAll({ page, limit: 20 });
      return data;
    },
    staleTime: 30_000,
  });

  const markAllMutation = useMutation({
    mutationFn: () => notificationAPI.markAllRead(),
    onSuccess: () => {
      toast.success('All notifications marked as read');
      queryClient.invalidateQueries({ queryKey: ['driverNotifications'] });
      queryClient.invalidateQueries({ queryKey: ['unreadCount'] });
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to mark all as read'),
  });

  const markReadMutation = useMutation({
    mutationFn: (id) => notificationAPI.markRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['driverNotifications'] });
      queryClient.invalidateQueries({ queryKey: ['unreadCount'] });
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to mark as read'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => notificationAPI.delete(id),
    onSuccess: () => {
      toast.success('Notification deleted');
      queryClient.invalidateQueries({ queryKey: ['driverNotifications'] });
      queryClient.invalidateQueries({ queryKey: ['unreadCount'] });
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to delete notification'),
  });

  const notifications = useMemo(() => data?.data || [], [data]);
  const hasUnread = useMemo(() => notifications.some((n) => !n.isRead), [notifications]);

  // Realtime list + bell badge refresh (read state persists server-side)
  useEffect(() => {
    if (!socket) return;
    const handleIncoming = () => {
      queryClient.invalidateQueries({ queryKey: ['driverNotifications'] });
      queryClient.invalidateQueries({ queryKey: ['unreadCount'] });
    };
    socket.on('notification', handleIncoming);
    return () => {
      socket.off('notification', handleIncoming);
    };
  }, [socket, queryClient]);

  const handleOpen = (n) => {
    const bookingId = bookingIdOf(n);
    if (!bookingId) return;
    if (!n.isRead) markReadMutation.mutate(n._id);
    navigate(`/driver/bookings/${bookingId}`);
  };

  return (
    <Motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
      {isError ? (
        <ErrorState message={error?.message || 'Failed to load notifications'} onRetry={() => queryClient.invalidateQueries({ queryKey: ['driverNotifications'] })} />
      ) : (
        <>
          <header className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-ed-rule">
            <div>
              <p className="text-[10px] uppercase tracking-[0.22em] text-ed-wine">Dispatch</p>
              <h1 className="font-display text-3xl sm:text-4xl text-ed-ink mt-1">Notifications</h1>
              <p className="text-sm text-ed-ink-soft mt-1.5">
                Ride assignments, approvals, and earnings updates.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <PushToggle />
              {hasUnread && (
                <button
                  onClick={() => markAllMutation.mutate()}
                  disabled={markAllMutation.isPending}
                  className="flex items-center gap-1.5 px-3 py-2 min-h-[36px] text-[10px] font-semibold uppercase tracking-[0.14em] bg-ed-wine text-ed-canvas hover:bg-ed-ink transition-colors disabled:opacity-50"
                >
                  <CheckCheck size={13} /> Mark all read
                </button>
              )}
            </div>
          </header>

          {isLoading ? (
            <div className="py-8"><ListSkeleton count={5} /></div>
          ) : notifications.length === 0 ? (
            <EmptyState icon={Bell} title="No notifications" description="You're all caught up!" />
          ) : (
            <>
              <div className="border border-ed-rule border-t-0 bg-ed-canvas">
                {notifications.map((n) => {
                  const hasBooking = !!bookingIdOf(n);
                  return (
                    <div
                      key={n._id}
                      onClick={() => handleOpen(n)}
                      className={`flex items-start gap-3 sm:gap-4 px-4 sm:px-5 py-4 border-b border-ed-rule last:border-0 transition-colors ${
                        n.isRead ? 'bg-ed-canvas' : 'bg-ed-parchment/60'
                      } ${hasBooking ? 'cursor-pointer hover:bg-ed-parchment' : ''}`}
                    >
                      <span
                        aria-hidden="true"
                        className={`mt-1 w-[3px] self-stretch shrink-0 ${n.isRead ? 'bg-transparent' : 'bg-ed-wine'}`}
                      />
                      <div className="w-9 h-9 shrink-0 flex items-center justify-center bg-ed-parchment text-ed-ink-soft">
                        <Bell size={15} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h4 className={`text-sm ${n.isRead ? 'font-medium text-ed-ink-soft' : 'font-semibold text-ed-ink'}`}>
                                {n.title}
                              </h4>
                              {!n.isRead && (
                                <span className="text-[9px] uppercase tracking-[0.18em] text-ed-wine border border-ed-wine/30 px-1.5 py-0.5">
                                  New
                                </span>
                              )}
                            </div>
                            <p className="text-sm text-ed-ink-soft mt-1 leading-[1.6] break-words">{n.message}</p>
                          </div>
                          <div
                            className="flex items-center gap-0.5 shrink-0"
                            onClick={(e) => e.stopPropagation()}
                          >
                            {n.isRead ? (
                              <span className="p-1.5" title="Seen">
                                <CheckCheck size={14} className="text-ed-ink-soft/40" />
                              </span>
                            ) : (
                              <button
                                onClick={() => markReadMutation.mutate(n._id)}
                                className="p-1.5 text-ed-ink-soft/50 hover:text-ed-ink hover:bg-ed-parchment transition-colors"
                                title="Mark as read"
                              >
                                <CheckCheck size={14} />
                              </button>
                            )}
                            <button
                              onClick={() => deleteMutation.mutate(n._id)}
                              className="p-1.5 text-ed-ink-soft/50 hover:text-red-700 hover:bg-red-50 transition-colors"
                              title="Delete"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-2 mt-2">
                          <p className="text-[11px] text-ed-ink-soft/60 tabular-nums">
                            {new Date(n.createdAt).toLocaleString('en-IN')}
                          </p>
                          {hasBooking && (
                            <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ed-wine">
                              View booking →
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="mt-5">
                <Pagination page={data?.page || 1} totalPages={data?.totalPages || 1} onPageChange={setPage} />
              </div>
            </>
          )}
        </>
      )}
    </Motion.div>
  );
};

export default DriverNotifications;
