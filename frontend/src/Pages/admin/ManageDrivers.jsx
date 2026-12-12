import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import { useSocket } from '../../Context/SocketContext';
import { Car, Eye, CheckCircle, XCircle, Ban, Trash2, FileText, ChevronDown, ChevronUp, X } from 'lucide-react';
import { adminAPI } from '../../services/endpoints';
import { TableSkeleton } from '../../components/shared/Skeleton';
import ErrorState from '../../components/shared/ErrorState';
import EmptyState from '../../components/shared/EmptyState';
import Pagination from '../../components/shared/Pagination';
import SearchBar from '../../components/shared/SearchBar';
import useDebounce from '../../hooks/useDebounce';
import Modal from '../../components/shared/Modal';
import ConfirmDialog from '../../components/shared/ConfirmDialog';
import Badge from '../../components/shared/Badge';
import GlassTable from '../../components/shared/GlassTable';
import { QueueTabs } from './bookingShared';
import { motion as Motion } from 'framer-motion';

// Backend contract differs per tab: "all" returns
// { drivers: [{ user, profile }] } while pending/approved/rejected return
// DriverProfile[] directly. Normalize to a flat DriverProfile with .user.
const normalizeDriver = (d) => {
  if (!d) return d;
  if (d.profile) return { ...d.profile, user: d.user };
  return d;
};

const ManageDrivers = () => {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  // Debounce typing → one request per pause, not one per keystroke.
  const debouncedSearch = useDebounce(search, 300);
  const [tab, setTab] = useState('all');
  const [selectedDriverId, setSelectedDriverId] = useState(null);
  const [actionDialog, setActionDialog] = useState({ open: false, action: null, id: null, title: '', message: '' });
  const [rejectReason, setRejectReason] = useState('');
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectId, setRejectId] = useState(null);
  const [expandedDoc, setExpandedDoc] = useState(null);
  const [driverTab, setDriverTab] = useState('overview');
  const [preview, setPreview] = useState(null);
  const queryClient = useQueryClient();
  const { socket } = useSocket();

  // New driver registrations appear in real time (backend notifies admins
  // on profile creation, and list changes refresh instantly).
  useEffect(() => {
    if (!socket) return;
    const handleDriverUpdate = () => {
      queryClient.invalidateQueries({ queryKey: ['adminDrivers'] });
    };
    socket.on('notification', handleDriverUpdate);
    return () => {
      socket.off('notification', handleDriverUpdate);
    };
  }, [socket, queryClient]);

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['adminDrivers', page, debouncedSearch, tab],
    queryFn: async () => {
      const params = { page, limit: 10, search: debouncedSearch };
      if (tab === 'pending') return (await adminAPI.getPendingDrivers()).data;
      if (tab === 'approved') return (await adminAPI.getApprovedDrivers()).data;
      if (tab === 'rejected') return (await adminAPI.getRejectedDrivers()).data;
      const { data } = await adminAPI.getDrivers(params);
      return data;
    },
    staleTime: 30_000,
  });

  // Full detail for the modal — shows every backend field (profile, phone,
  // email, vehicle, stats, documents) instead of the partial list row.
  const { data: driverDetailData, isLoading: detailLoading } = useQuery({
    queryKey: ['adminDriver', selectedDriverId],
    queryFn: async () => {
      const { data } = await adminAPI.getDriver(selectedDriverId);
      return data;
    },
    enabled: !!selectedDriverId,
  });

  const approveMutation = useMutation({
    mutationFn: (id) => adminAPI.approveDriver(id),
    onSuccess: () => { toast.success('Driver approved'); queryClient.invalidateQueries({ queryKey: ['adminDrivers'] }); queryClient.invalidateQueries({ queryKey: ['approvedDrivers'] }); setSelectedDriverId(null); },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to approve driver'),
  });

  const rejectMutation = useMutation({
    mutationFn: ({ id, reason }) => adminAPI.rejectDriver(id, { reason }),
    onSuccess: () => { toast.success('Driver rejected'); queryClient.invalidateQueries({ queryKey: ['adminDrivers'] }); setShowRejectModal(false); setRejectReason(''); setRejectId(null); setSelectedDriverId(null); },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed'),
  });

  const blockMutation = useMutation({
    mutationFn: (id) => adminAPI.blockDriver(id),
    onSuccess: () => { toast.success('Driver blocked'); queryClient.invalidateQueries({ queryKey: ['adminDrivers'] }); },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to block driver'),
  });

  const unblockMutation = useMutation({
    mutationFn: (id) => adminAPI.unblockDriver(id),
    onSuccess: () => { toast.success('Driver unblocked'); queryClient.invalidateQueries({ queryKey: ['adminDrivers'] }); },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to unblock driver'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => adminAPI.deleteDriver(id),
    onSuccess: () => { toast.success('Driver deleted'); queryClient.invalidateQueries({ queryKey: ['adminDrivers'] }); },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to delete driver'),
  });

  const drivers = (data?.drivers || []).map(normalizeDriver);
  const pagination = data || {};
  const listSelected = selectedDriverId ? drivers.find((d) => d._id === selectedDriverId) : null;
  // Prefer the full backend detail; fall back to the normalized list row.
  const selectedDriver = normalizeDriver(driverDetailData?.driver) || listSelected || null;
  const driverPhoto = selectedDriver?.user?.profileImage || selectedDriver?.documents?.profilePhoto || null;

  if (isError) return <ErrorState message={error?.message || 'Failed to load drivers'} onRetry={() => queryClient.invalidateQueries({ queryKey: ['adminDrivers'] })} />;

  const handleAction = (action, id) => {
    const actions = {
      block: { title: 'Block Driver', message: 'This driver will be restricted from the platform.' },
      unblock: { title: 'Unblock Driver', message: 'Restore this driver\'s access.' },
      delete: { title: 'Delete Driver', message: 'This action cannot be undone.' },
    };
    setActionDialog({ open: true, action, id, ...actions[action] });
  };

  const confirmAction = () => {
    if (actionDialog.action === 'block') blockMutation.mutate(actionDialog.id);
    else if (actionDialog.action === 'unblock') unblockMutation.mutate(actionDialog.id);
    else if (actionDialog.action === 'delete') deleteMutation.mutate(actionDialog.id);
  };

  const approvalColors = { Pending: 'warning', Approved: 'success', Rejected: 'danger' };

  const tabs = [
    { id: 'all', label: 'All' },
    { id: 'pending', label: 'Pending' },
    { id: 'approved', label: 'Approved' },
    { id: 'rejected', label: 'Rejected' },
  ];

  const docFields = [
    { key: 'profilePhoto', label: 'Profile Photo' },
    { key: 'drivingLicense', label: 'Driving License' },
    { key: 'aadhaarFront', label: 'Aadhaar Front' },
    { key: 'aadhaarBack', label: 'Aadhaar Back' },
    { key: 'rcBook', label: 'RC Book' },
    { key: 'insurance', label: 'Insurance' },
    { key: 'pollutionCertificate', label: 'Pollution Certificate' },
  ];

  // Open the drawer on the overview tab with documents collapsed.
  const openDriver = (id) => {
    setDriverTab('overview');
    setExpandedDoc(null);
    setSelectedDriverId(id);
  };

  return (
    <Motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }} className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-ed-rule pb-4">
        <div className="min-w-0">
          <p className="text-[11px] font-medium text-ed-wine">Fleet partners</p>
          <h1 className="font-editorial text-2xl sm:text-[28px] font-semibold text-ed-ink leading-tight mt-0.5">
            Drivers
          </h1>
        </div>
        <div className="w-full sm:w-72">
          <SearchBar value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Search drivers…" />
        </div>
      </div>

      <QueueTabs
        label="Filter drivers by approval"
        value={tab}
        onChange={(v) => { setTab(v); setPage(1); }}
        options={tabs.map((t) => ({ value: t.id, label: t.label }))}
      />

      {isLoading ? (
        <TableSkeleton rows={5} cols={6} />
      ) : drivers.length === 0 ? (
        <EmptyState icon={Car} title="No drivers found" description="No drivers match your criteria." />
      ) : (
        <>
          <div className="hidden md:block">
            <GlassTable
              minWidth="720px"
              rowKey={(d) => d._id}
              columns={[
                {
                  header: "Driver",
                  cell: (d) => (
                    <div className="flex items-center gap-3 min-w-0">
                      {d.user?.profileImage ? (
                        <img
                          src={d.user.profileImage}
                          alt={d.user?.name || "Driver"}
                          className="w-8 h-8 rounded-full object-cover border border-ed-rule shrink-0"
                        />
                      ) : (
                        <span className="grid place-items-center w-8 h-8 rounded-full border border-ed-rule bg-ed-parchment text-ed-ink-soft/70 font-semibold text-[12px] shrink-0">
                          {d.user?.name?.charAt(0)?.toUpperCase() || "D"}
                        </span>
                      )}
                      <div className="min-w-0">
                        <p className="text-[13px] font-semibold text-ed-ink truncate">{d.user?.name || "Driver"}</p>
                        <p className="text-[11px] text-ed-ink-soft/60 truncate">{d.user?.email}</p>
                      </div>
                    </div>
                  ),
                },
                {
                  header: "Vehicle",
                  cell: (d) => (
                    <span className="text-[13px] text-ed-ink-soft/80">
                      {d.vehicleBrand} {d.vehicleModel}
                    </span>
                  ),
                },
                {
                  header: "Approval",
                  cell: (d) => <Badge variant={approvalColors[d.approvalStatus]}>{d.approvalStatus}</Badge>,
                },
                {
                  header: "Status",
                  cell: (d) => (
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-[4px] border text-[11px] font-semibold ${
                        d.user?.isBlocked
                          ? "bg-red-50 border-red-200 text-red-700"
                          : "bg-emerald-50 border-emerald-200 text-emerald-800"
                      }`}
                    >
                      {d.user?.isBlocked ? "Blocked" : "Active"}
                    </span>
                  ),
                },
                {
                  header: "Rating",
                  cell: (d) => (
                    <span className="text-[13px] tabular-nums text-ed-ink-soft/80">
                      {Number(d.rating ?? 5).toFixed(1)}
                    </span>
                  ),
                },
                {
                  header: "Actions",
                  tdClassName: "text-right",
                  thClassName: "text-right",
                  cell: (d) => (
                    <span className="inline-flex items-center justify-end gap-1">
                      <button
                        onClick={() => openDriver(d._id)}
                        aria-label="View details"
                        className="grid place-items-center w-8 h-8 rounded-[6px] border border-ed-rule bg-ed-canvas text-ed-ink-soft/70 hover:border-ed-ink/30 hover:text-ed-ink transition-colors"
                      >
                        <Eye size={14} />
                      </button>
                      {d.approvalStatus === "Pending" && (
                        <>
                          <button
                            onClick={() => approveMutation.mutate(d._id)}
                            aria-label="Approve driver"
                            className="grid place-items-center w-8 h-8 rounded-[6px] border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition-colors"
                          >
                            <CheckCircle size={14} />
                          </button>
                          <button
                            onClick={() => { setRejectId(d._id); setShowRejectModal(true); }}
                            aria-label="Reject driver"
                            className="grid place-items-center w-8 h-8 rounded-[6px] border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 transition-colors"
                          >
                            <XCircle size={14} />
                          </button>
                        </>
                      )}
                      <button
                        onClick={() => handleAction(d.user?.isBlocked ? "unblock" : "block", d._id)}
                        aria-label={d.user?.isBlocked ? "Unblock driver" : "Block driver"}
                        className="grid place-items-center w-8 h-8 rounded-[6px] border border-ed-rule bg-ed-canvas text-amber-700 hover:border-amber-300 hover:bg-amber-50 transition-colors"
                      >
                        <Ban size={14} />
                      </button>
                      <button
                        onClick={() => handleAction("delete", d._id)}
                        aria-label="Delete driver"
                        className="grid place-items-center w-8 h-8 rounded-[6px] border border-ed-rule bg-ed-canvas text-ed-ink-soft/60 hover:border-red-300 hover:bg-red-50 hover:text-red-700 transition-colors"
                      >
                        <Trash2 size={14} />
                      </button>
                    </span>
                  ),
                },
              ]}
              rows={drivers}
            />
          </div>

          <div className="md:hidden space-y-2.5">
            {drivers.map((d) => (
              <div key={d._id} className="rounded-[10px] border border-ed-rule bg-ed-canvas p-3.5 min-w-0">
                <div className="flex items-center justify-between gap-2 mb-2 min-w-0">
                  <div className="flex items-center gap-2 min-w-0">
                    {d.user?.profileImage ? (
                      <img src={d.user.profileImage} alt={d.user?.name || "Driver"} className="w-8 h-8 rounded-full object-cover border border-ed-rule shrink-0" />
                    ) : (
                      <span className="grid place-items-center w-8 h-8 rounded-full border border-ed-rule bg-ed-parchment text-ed-ink-soft/70 font-semibold text-[12px] shrink-0">
                        {d.user?.name?.charAt(0)?.toUpperCase() || "D"}
                      </span>
                    )}
                    <span className="font-semibold text-[13px] text-ed-ink truncate">{d.user?.name || "Driver"}</span>
                  </div>
                  <Badge variant={approvalColors[d.approvalStatus]}>{d.approvalStatus}</Badge>
                </div>
                <p className="text-[12px] text-ed-ink-soft/80 mb-0.5 truncate">
                  {d.vehicleBrand} {d.vehicleModel}{d.vehicleColor ? ` · ${d.vehicleColor}` : ""}
                </p>
                <p className="text-[11px] text-ed-ink-soft/60 truncate">
                  {d.user?.email || "—"}{d.user?.phone ? ` · ${d.user.phone}` : ""}
                </p>
                <p className="text-[11px] text-ed-ink-soft/60 mb-2.5 tabular-nums">
                  {Number(d.rating ?? 5).toFixed(1)} rating · {d.user?.isBlocked ? "Blocked" : d.isOnline ? "Online" : "Offline"}
                </p>
                {d.approvalStatus === "Pending" && (
                  <div className="flex gap-2 mb-2">
                    <button onClick={() => approveMutation.mutate(d._id)} disabled={approveMutation.isPending} className="flex-1 rounded-[6px] border border-emerald-200 bg-emerald-50 py-2 text-[12px] font-semibold text-emerald-700 disabled:opacity-50">Approve</button>
                    <button onClick={() => { setRejectId(d._id); setShowRejectModal(true); }} className="flex-1 rounded-[6px] border border-red-200 bg-red-50 py-2 text-[12px] font-semibold text-red-700">Reject</button>
                  </div>
                )}
                <button onClick={() => openDriver(d._id)} className="w-full rounded-[6px] border border-ed-rule bg-ed-canvas py-2 text-[12px] font-semibold text-ed-ink-soft/80 flex items-center justify-center gap-2 hover:border-ed-ink/30 hover:text-ed-ink transition-colors">
                  <Eye size={13} /> View details
                </button>
                <div className="flex gap-2 mt-2">
                  <button onClick={() => handleAction(d.user?.isBlocked ? "unblock" : "block", d._id)} className="flex-1 rounded-[6px] border border-ed-rule py-2 text-[11px] font-medium text-ed-ink-soft/80 hover:border-amber-300 hover:text-amber-700 transition-colors">
                    {d.user?.isBlocked ? "Unblock" : "Block"}
                  </button>
                  <button onClick={() => handleAction("delete", d._id)} className="flex-1 rounded-[6px] border border-red-200 bg-red-50 py-2 text-[11px] font-medium text-red-700 hover:bg-red-100 transition-colors">
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>

          <Pagination page={pagination.page || 1} totalPages={pagination.totalPages || 1} onPageChange={setPage} />
        </>
      )}

      <Modal isOpen={!!selectedDriverId} onClose={() => { setPreview(null); setSelectedDriverId(null); }} title="Driver profile" maxWidth="max-w-lg">
        {(detailLoading && !selectedDriver ? (
          <div className="space-y-3 py-2">
            <div className="h-24 animate-pulse rounded-[8px] border border-ed-rule bg-ed-parchment" />
            <div className="h-16 animate-pulse rounded-[8px] border border-ed-rule bg-ed-parchment" />
            <div className="h-40 animate-pulse rounded-[8px] border border-ed-rule bg-ed-parchment" />
          </div>
        ) : selectedDriver ? (
          <div className="space-y-3">
            {/* Hero — identity, contact, status */}
            <div className="overflow-hidden rounded-[8px] border border-ed-rule">
              <div aria-hidden className="h-1 w-full bg-ed-wine" />
              <div className="bg-ed-parchment/60 p-3.5">
                <div className="flex items-start gap-3">
                  {driverPhoto ? (
                    <button
                      type="button"
                      onClick={() => setPreview({ src: driverPhoto, label: selectedDriver.user?.name || 'Driver photo' })}
                      className="shrink-0 cursor-zoom-in overflow-hidden rounded-full border-2 border-ed-canvas shadow-sm"
                      aria-label="View driver photo"
                    >
                      <img src={driverPhoto} alt={selectedDriver.user?.name || 'Driver'} className="h-14 w-14 object-cover" />
                    </button>
                  ) : (
                    <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full border-2 border-ed-canvas bg-ed-wine font-editorial text-lg font-bold text-ed-canvas shadow-sm">
                      {selectedDriver.user?.name?.charAt(0)?.toUpperCase() || 'D'}
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1">
                      <Badge variant={approvalColors[selectedDriver.approvalStatus]}>{selectedDriver.approvalStatus}</Badge>
                      <span className={`inline-flex items-center gap-1 rounded-[4px] border px-1.5 py-0.5 text-[10px] font-semibold ${selectedDriver.user?.isBlocked ? 'border-red-200 bg-red-50 text-red-700' : 'border-emerald-200 bg-emerald-50 text-emerald-800'}`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${selectedDriver.user?.isBlocked ? 'bg-red-600' : 'bg-emerald-600'}`} />
                        {selectedDriver.user?.isBlocked ? 'Blocked' : 'Active'}
                      </span>
                      <span className={`inline-flex items-center rounded-[4px] border px-1.5 py-0.5 text-[10px] font-semibold ${selectedDriver.isOnline ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : 'border-ed-rule bg-ed-canvas text-ed-ink-soft/70'}`}>
                        {selectedDriver.isOnline ? 'Online' : 'Offline'}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-[4px] border border-amber-200 bg-amber-50 px-1.5 py-0.5 text-[10px] font-bold text-amber-800 tabular-nums">
                        ★ {Number(selectedDriver.rating ?? 5).toFixed(1)}
                        <span className="font-medium text-amber-800/60">({selectedDriver.totalRatings ?? 0})</span>
                      </span>
                    </div>
                    <h2 className="mt-1 truncate font-editorial text-lg font-bold leading-tight tracking-[-0.01em] text-ed-ink">
                      {selectedDriver.user?.name || 'Driver'}
                    </h2>
                    <div className="mt-0.5 flex flex-col gap-x-3 text-[11px] leading-4 text-ed-ink-soft/70 sm:flex-row sm:flex-wrap">
                      <span className="truncate font-editorial-mono">{selectedDriver.user?.phone || '—'}</span>
                      <span className="truncate">{selectedDriver.user?.email || '—'}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Key figures */}
              <div className="grid grid-cols-3 divide-x divide-ed-rule border-t border-ed-rule bg-ed-canvas">
                {[
                  ['Trips', `${selectedDriver.completedTrips ?? 0}`, `of ${selectedDriver.totalTrips ?? 0} total`],
                  ['Completion', selectedDriver.completionRate != null ? `${selectedDriver.completionRate}%` : '—', 'accepted rides'],
                  ['Earnings', `₹${Number(selectedDriver.totalEarnings ?? 0).toLocaleString('en-IN')}`, `₹${Number(selectedDriver.todayEarnings ?? 0).toLocaleString('en-IN')} today`],
                ].map(([label, value, sub]) => (
                  <div key={label} className="min-w-0 px-2.5 py-2">
                    <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-ed-ink-soft/50">{label}</p>
                    <p className="truncate text-[14px] font-bold text-ed-ink tabular-nums">{value}</p>
                    <p className="truncate text-[10px] text-ed-ink-soft/50">{sub}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Section tabs */}
            <div role="tablist" aria-label="Driver sections" className="flex gap-1 rounded-[6px] border border-ed-rule bg-ed-parchment p-1">
              {[
                { id: 'overview', label: 'Overview', count: 0 },
                { id: 'vehicle', label: 'Vehicle', count: 0 },
                { id: 'documents', label: 'Documents', count: docFields.filter((d) => selectedDriver.documents?.[d.key]).length },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={driverTab === t.id}
                  onClick={() => setDriverTab(t.id)}
                  className={`inline-flex flex-1 items-center justify-center gap-1 whitespace-nowrap rounded-[4px] px-1.5 py-1.5 text-[11px] font-semibold transition-all sm:gap-1.5 ${
                    driverTab === t.id
                      ? 'bg-ed-canvas text-ed-wine shadow-sm ring-1 ring-ed-rule'
                      : 'text-ed-ink-soft/70 hover:text-ed-ink'
                  }`}
                >
                  {t.label}
                  {t.count > 0 && (
                    <span className={`rounded-full px-1.5 text-[9px] font-bold tabular-nums ${driverTab === t.id ? 'bg-ed-wine/10 text-ed-wine' : 'bg-ed-rule/60 text-ed-ink-soft/70'}`}>
                      {t.count}
                    </span>
                  )}
                </button>
              ))}
            </div>

            {driverTab === 'overview' && (
              <div className="space-y-3">
                <section>
                  <h3 className="mb-1.5 font-editorial text-[12px] font-bold text-ed-ink">Account</h3>
                  <dl className="grid grid-cols-1 gap-px overflow-hidden rounded-[6px] border border-ed-rule bg-ed-rule sm:grid-cols-2">
                    {[
                      ['Availability', `${selectedDriver.isAvailable ? 'Available' : 'Busy'} · ${selectedDriver.isOnline ? 'Online' : 'Offline'}`],
                      ['Member since', selectedDriver.createdAt ? new Date(selectedDriver.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'],
                      ['Verification', selectedDriver.documents?.documentVerification || 'Pending'],
                      ['Rating', `${Number(selectedDriver.rating ?? 5).toFixed(1)} / 5 · ${selectedDriver.totalRatings ?? 0} ratings`],
                    ].map(([k, v]) => (
                      <div key={k} className="min-w-0 bg-ed-canvas px-2.5 py-2">
                        <dt className="text-[9px] font-semibold uppercase tracking-[0.12em] text-ed-ink-soft/50">{k}</dt>
                        <dd className="break-words text-[12.5px] font-medium text-ed-ink">{v}</dd>
                      </div>
                    ))}
                  </dl>
                </section>

                <section>
                  <h3 className="mb-1.5 font-editorial text-[12px] font-bold text-ed-ink">KYC</h3>
                  <dl className="grid grid-cols-1 gap-px overflow-hidden rounded-[6px] border border-ed-rule bg-ed-rule sm:grid-cols-2">
                    <div className="min-w-0 bg-ed-canvas px-2.5 py-2">
                      <dt className="text-[9px] font-semibold uppercase tracking-[0.12em] text-ed-ink-soft/50">Aadhaar number</dt>
                      <dd className="break-all font-editorial-mono text-[12.5px] font-medium text-ed-ink">
                        {selectedDriver.aadhaarNumber ? `•••• •••• ${String(selectedDriver.aadhaarNumber).slice(-4)}` : '—'}
                      </dd>
                    </div>
                    <div className="min-w-0 bg-ed-canvas px-2.5 py-2">
                      <dt className="text-[9px] font-semibold uppercase tracking-[0.12em] text-ed-ink-soft/50">License number</dt>
                      <dd className="break-all font-editorial-mono text-[12.5px] font-medium text-ed-ink">{selectedDriver.licenseNumber || '—'}</dd>
                    </div>
                  </dl>
                </section>

                {selectedDriver.documents?.rejectionReason && (
                  <p className="rounded-[6px] border border-red-200 bg-red-50 p-3 text-[12px] leading-[1.7] text-red-700">
                    <span className="font-semibold">Rejection reason: </span>
                    {selectedDriver.documents.rejectionReason}
                  </p>
                )}
              </div>
            )}

            {driverTab === 'vehicle' && (
              <div className="space-y-3">
                <div className="rounded-[8px] border border-ed-rule bg-ed-canvas p-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-ed-ink-soft/50">Registered vehicle</p>
                      <h3 className="truncate font-editorial text-base font-bold leading-tight text-ed-ink">
                        {selectedDriver.vehicleType?.name || selectedDriver.vehicleType || '—'}
                      </h3>
                      <p className="mt-0.5 truncate text-[11px] text-ed-ink-soft/60">
                        {`${selectedDriver.vehicleBrand ?? ''} ${selectedDriver.vehicleModel ?? ''}`.trim() || 'Brand / model not set'}
                        {selectedDriver.vehicleColor ? ` · ${selectedDriver.vehicleColor}` : ''}
                        {selectedDriver.vehicleYear ? ` · ${selectedDriver.vehicleYear}` : ''}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-[4px] border border-ed-ink/70 bg-ed-ink px-2 py-1 font-editorial-mono text-[11px] font-bold uppercase tracking-[0.06em] text-ed-canvas">
                      {selectedDriver.vehicleNumber || '—'}
                    </span>
                  </div>
                  <dl className="mt-2.5 grid grid-cols-2 gap-px overflow-hidden rounded-[5px] border border-ed-rule bg-ed-rule sm:grid-cols-4">
                    {[
                      ['Seats', selectedDriver.seats || '—'],
                      ['AC', selectedDriver.vehicleType?.isAC ? 'Yes' : 'No'],
                      ['Type', selectedDriver.vehicleType?.name || '—'],
                      ['Year', selectedDriver.vehicleYear || '—'],
                    ].map(([k, v]) => (
                      <div key={k} className="min-w-0 bg-ed-canvas px-2.5 py-1.5">
                        <dt className="text-[9px] font-semibold uppercase tracking-[0.12em] text-ed-ink-soft/50">{k}</dt>
                        <dd className="truncate text-[12px] font-medium text-ed-ink">{v}</dd>
                      </div>
                    ))}
                  </dl>
                </div>

                {selectedDriver.documents?.vehicleImages?.length > 0 ? (
                  <section>
                    <div className="mb-1.5 flex items-baseline justify-between gap-2">
                      <h3 className="font-editorial text-[12px] font-bold text-ed-ink">
                        Vehicle photos <span className="font-editorial-body text-[11px] font-medium text-ed-ink-soft/50">({selectedDriver.documents.vehicleImages.length})</span>
                      </h3>
                      <span className="text-[9px] font-semibold uppercase tracking-[0.12em] text-ed-ink-soft/40">Tap to view</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                      {selectedDriver.documents.vehicleImages.map((src, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => setPreview({ src, label: `Vehicle photo ${i + 1}` })}
                          aria-label={`View vehicle photo ${i + 1}`}
                          className="group relative overflow-hidden rounded-[6px] border border-ed-rule bg-ed-parchment/60 transition-colors hover:border-ed-ink/30"
                        >
                          <img src={src} alt={`Vehicle ${i + 1}`} className="aspect-[4/3] w-full object-contain" loading="lazy" />
                          <span className="absolute inset-0 grid place-items-center bg-ed-ink/0 text-[9px] font-semibold uppercase tracking-[0.12em] text-ed-canvas opacity-0 transition-all group-hover:bg-ed-ink/35 group-hover:opacity-100">
                            View
                          </span>
                        </button>
                      ))}
                    </div>
                  </section>
                ) : (
                  <p className="rounded-[6px] border border-dashed border-ed-rule bg-ed-parchment/50 p-4 text-center text-[12px] text-ed-ink-soft/60">
                    No vehicle photos uploaded yet.
                  </p>
                )}
              </div>
            )}

            {driverTab === 'documents' && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-px overflow-hidden rounded-[6px] border border-ed-rule bg-ed-rule">
                  <div className="min-w-0 bg-ed-canvas px-2.5 py-2">
                    <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-ed-ink-soft/50">Verification</p>
                    <p className="text-[12.5px] font-semibold text-ed-ink">{selectedDriver.documents?.documentVerification || 'Pending'}</p>
                  </div>
                  <div className="min-w-0 bg-ed-canvas px-2.5 py-2">
                    <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-ed-ink-soft/50">Uploaded</p>
                    <p className="text-[12.5px] font-semibold text-ed-ink tabular-nums">
                      {docFields.filter((d) => selectedDriver.documents?.[d.key]).length} of {docFields.length}
                    </p>
                  </div>
                </div>

                <div className="space-y-1.5">
                  {docFields.map((doc) => {
                    const src = selectedDriver.documents?.[doc.key];
                    if (!src) return null;
                    const isExpanded = expandedDoc === doc.key;
                    return (
                      <div key={doc.key} className="overflow-hidden rounded-[6px] border border-ed-rule bg-ed-canvas">
                        <button onClick={() => setExpandedDoc(isExpanded ? null : doc.key)} className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left transition-colors hover:bg-ed-parchment/60">
                          <span className="flex min-w-0 items-center gap-2">
                            <FileText size={14} className="shrink-0 text-ed-ink-soft/50" />
                            <span className="truncate text-[12px] font-medium text-ed-ink">{doc.label}</span>
                            <span className="shrink-0 rounded-[3px] border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 text-[9px] font-semibold text-emerald-800">Uploaded</span>
                          </span>
                          {isExpanded ? <ChevronUp size={14} className="shrink-0 text-ed-ink-soft/50" /> : <ChevronDown size={14} className="shrink-0 text-ed-ink-soft/50" />}
                        </button>
                        {isExpanded && (
                          <div className="border-t border-ed-rule bg-ed-parchment/40 p-2.5">
                            <button type="button" onClick={() => setPreview({ src, label: doc.label })} aria-label={`View ${doc.label}`} className="block w-full cursor-zoom-in">
                              <img src={src} alt={doc.label} className="mx-auto max-h-[55dvh] w-full rounded-[4px] border border-ed-rule bg-ed-canvas object-contain" />
                            </button>
                            <p className="mt-1.5 text-center text-[9px] font-semibold uppercase tracking-[0.12em] text-ed-ink-soft/40">Tap to enlarge</p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                  {docFields.filter((d) => selectedDriver.documents?.[d.key]).length === 0 && (
                    <p className="rounded-[6px] border border-dashed border-ed-rule bg-ed-parchment/50 p-4 text-center text-[12px] text-ed-ink-soft/60">
                      No documents uploaded yet.
                    </p>
                  )}
                </div>

                {selectedDriver.documents?.rejectionReason && (
                  <p className="rounded-[6px] border border-red-200 bg-red-50 p-3 text-[12px] leading-[1.7] text-red-700">
                    <span className="font-semibold">Rejection reason: </span>
                    {selectedDriver.documents.rejectionReason}
                  </p>
                )}
              </div>
            )}

            {/* Footer actions — pinned to the dialog bottom while scrolling */}
            <div className="sticky bottom-0 z-10 -mx-4 -mb-4 flex flex-col gap-2 border-t border-ed-rule bg-ed-canvas/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:-mb-6 sm:flex-row sm:px-6 sm:py-3.5">
              {selectedDriver.approvalStatus === 'Pending' ? (
                <>
                  <button onClick={() => approveMutation.mutate(selectedDriver._id)} disabled={approveMutation.isPending} className="flex min-h-[40px] flex-1 items-center justify-center gap-2 rounded-[6px] bg-ed-wine px-4 py-2 text-[12.5px] font-semibold text-ed-canvas transition-colors hover:bg-ed-wine/90 disabled:opacity-50">
                    <CheckCircle size={15} /> {approveMutation.isPending ? 'Approving…' : 'Approve driver'}
                  </button>
                  <button onClick={() => { setShowRejectModal(true); setRejectId(selectedDriver._id); }} className="flex min-h-[40px] flex-1 items-center justify-center gap-2 rounded-[6px] border border-red-200 bg-red-50 px-4 py-2 text-[12.5px] font-semibold text-red-700 transition-colors hover:bg-red-100">
                    <XCircle size={15} /> Reject
                  </button>
                </>
              ) : (
                <>
                  <button onClick={() => handleAction(selectedDriver.user?.isBlocked ? 'unblock' : 'block', selectedDriver._id)} disabled={blockMutation.isPending || unblockMutation.isPending} className="flex min-h-[40px] flex-1 items-center justify-center gap-2 rounded-[6px] border border-ed-rule bg-ed-canvas px-4 py-2 text-[12.5px] font-semibold text-ed-ink-soft transition-colors hover:border-ed-ink/30 hover:text-ed-ink disabled:opacity-50">
                    <Ban size={15} /> {selectedDriver.user?.isBlocked ? 'Unblock driver' : 'Block driver'}
                  </button>
                  <button onClick={() => handleAction('delete', selectedDriver._id)} className="flex min-h-[40px] items-center justify-center gap-2 rounded-[6px] border border-red-200 bg-red-50 px-4 py-2 text-[12.5px] font-semibold text-red-700 transition-colors hover:bg-red-100">
                    <Trash2 size={15} /> Delete
                  </button>
                </>
              )}
            </div>
          </div>
        ) : null)}
      </Modal>

      {/* Full-size viewer for profile photos, vehicle photos and documents */}
      {preview && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-ed-ink/70 p-3 backdrop-blur-sm sm:p-6"
          onClick={() => setPreview(null)}
          role="dialog"
          aria-modal="true"
          aria-label={preview.label}
        >
          <div
            className="flex max-h-[90dvh] w-full max-w-3xl flex-col overflow-hidden rounded-[8px] border border-ed-rule bg-ed-canvas shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 border-b border-ed-rule px-4 py-2.5">
              <p className="truncate font-editorial text-sm font-bold text-ed-ink">{preview.label}</p>
              <button
                onClick={() => setPreview(null)}
                aria-label="Close image"
                className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-ed-ink-soft transition-colors hover:bg-ed-parchment hover:text-ed-ink"
              >
                <X size={18} />
              </button>
            </div>
            <div className="grid min-h-0 flex-1 place-items-center overflow-auto bg-ed-parchment/40 p-3">
              <img src={preview.src} alt={preview.label} className="max-h-[76dvh] w-auto max-w-full rounded-[4px] object-contain" />
            </div>
          </div>
        </div>
      )}

      <Modal isOpen={showRejectModal} onClose={() => { setShowRejectModal(false); setRejectReason(''); }} title="Reject driver">
        <div className="space-y-4">
          <div>
            <label className="block text-[12px] font-medium text-ed-ink-soft mb-1.5">Reason for rejection</label>
            <textarea value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} rows={3} placeholder="Enter reason…"
              className="w-full px-3 py-2.5 bg-ed-canvas border border-ed-rule text-ed-ink text-[13px] placeholder:text-ed-ink-soft/40 focus:ring-2 focus:ring-ed-wine/15 focus:border-ed-wine rounded-[6px] outline-none resize-none" />
          </div>
          <button onClick={() => rejectMutation.mutate({ id: rejectId, reason: rejectReason })} disabled={!rejectReason.trim() || rejectMutation.isPending}
            className="w-full rounded-[6px] border border-red-200 bg-red-50 py-2.5 text-[13px] font-semibold text-red-700 hover:bg-red-100 transition-colors disabled:opacity-50">
            {rejectMutation.isPending ? 'Rejecting…' : 'Reject driver'}
          </button>
        </div>
      </Modal>

      <ConfirmDialog isOpen={actionDialog.open} onClose={() => setActionDialog({ open: false })} onConfirm={confirmAction}
        title={actionDialog.title} message={actionDialog.message}
        confirmText={actionDialog.action === 'delete' ? 'Delete' : actionDialog.action === 'block' ? 'Block' : 'Unblock'}
        variant={actionDialog.action === 'delete' ? 'danger' : actionDialog.action === 'block' ? 'warning' : 'success'} />
    </Motion.div>
  );
};

export default ManageDrivers;
