import React, { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import {
  Calendar,
  Clock,
  Eye,
  Navigation,
  Check,
  Ban,
  XCircle,
  UserPlus,
  Zap,
  CheckCircle,
  IndianRupee,
  ShieldCheck,
} from "lucide-react";
import { motion as Motion } from "framer-motion";
import { adminAPI } from "../../services/endpoints";
import { useSocket } from "../../Context/SocketContext";
import useDebounce from "../../hooks/useDebounce";
import { TableSkeleton } from "../../components/shared/Skeleton";
import ErrorState from "../../components/shared/ErrorState";
import EmptyState from "../../components/shared/EmptyState";
import GlassTable from "../../components/shared/GlassTable";
import Pagination from "../../components/shared/Pagination";
import ConfirmDialog from "../../components/shared/ConfirmDialog";
import CancelReasonDialog from "../../components/shared/CancelReasonDialog";
import AssignDriverDialog from "../../components/shared/AssignDriverDialog";
import { BookingStatusBadge } from "../../utils/bookingStatus";
import { fareTotal } from "../../utils/bookingStatusMeta";
import {
  QueueToolbar,
  QueueHeader,
  QueueTabs,
  QueueCard,
  BookingRouteSide,
  BookingFareRail,
  RailDetailsBtn,
  RailActionBtn,
  BookingDetailModal,
  ApprovalBadge,
  DriverCell,
  TripTypeBadge,
} from "./bookingShared";
import {
  useVehicles,
  useApprovedDrivers,
  formatDateTime,
  customerName,
  customerPhone,
} from "./bookingUtils";

const PAGE_LIMIT = 10;

const STATUSES = [
  "Pending",
  "Accepted",
  "On The Way",
  "Arrived",
  "Started",
  "Reached",
  "Completed",
  "Cancelled",
];

const APPROVALS = ["Pending Approval", "Approved", "Rejected"];

const REJECT_REASONS = [
  "Duplicate request",
  "Fake booking",
  "Customer unreachable",
  "No drivers for this route",
  "Out of service area",
];

// Every guest (instant) booking: verify pending ones, assign approved ones,
// complete/cancel active ones. Registered bookings never appear here.
const AdminInstantBookings = () => {
  const queryClient = useQueryClient();
  const { socket } = useSocket();
  const navigate = useNavigate();
  const openBooking = (id) => navigate(`/admin/bookings/${id}`);

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);
  const [statusFilter, setStatusFilter] = useState("");
  const [approvalFilter, setApprovalFilter] = useState("");
  const [vehicleTypeFilter, setVehicleTypeFilter] = useState("");
  const [view, setView] = useState(() => {
    try {
      return localStorage.getItem("adminInstantBookingsView") || "cards";
    } catch {
      return "cards";
    }
  });
  const changeView = (v) => {
    setView(v);
    try {
      localStorage.setItem("adminInstantBookingsView", v);
    } catch {
      // private mode — preference simply won't persist
    }
  };
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [assignDialog, setAssignDialog] = useState({ open: false, bookingId: null });
  const [assigningDriverId, setAssigningDriverId] = useState(null);
  const [rejectDialog, setRejectDialog] = useState({ open: false, bookingId: null });
  const [cancelDialog, setCancelDialog] = useState({ open: false, bookingId: null });

  const vehicleTypes = useVehicles();
  const drivers = useApprovedDrivers();

  // Accepted-revenue hero numbers reuse the shared dashboard cache —
  // no extra endpoint, same socket-invalidated data as /admin.
  const { data: dashData } = useQuery({
    queryKey: ["adminDashboard"],
    queryFn: async () => {
      const { data } = await adminAPI.getDashboard();
      return data;
    },
    staleTime: 30_000,
  });
  const dash = dashData?.stats || {};
  const inr = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;

  const { data, isLoading, isFetching, isError, error, refetch } = useQuery({
    queryKey: [
      "adminInstantBookings",
      page,
      statusFilter,
      approvalFilter,
      vehicleTypeFilter,
      debouncedSearch,
    ],
    queryFn: async () => {
      const params = { page, limit: PAGE_LIMIT };
      if (statusFilter) params.status = statusFilter;
      if (approvalFilter) params.approval = approvalFilter;
      if (vehicleTypeFilter) params.vehicleType = vehicleTypeFilter;
      if (debouncedSearch) params.search = debouncedSearch;
      const { data } = await adminAPI.getInstantBookings(params);
      return data;
    },
    refetchOnWindowFocus: false,
    staleTime: 30_000,
    placeholderData: (prev) => prev,
  });

  useEffect(() => {
    if (!socket) return;
    const handleRideUpdate = (update) => {
      queryClient.invalidateQueries({ queryKey: ["adminInstantBookings"] });
      queryClient.invalidateQueries({ queryKey: ["adminInstantRequests"] });
      queryClient.invalidateQueries({ queryKey: ["adminCounts"] });
      queryClient.invalidateQueries({ queryKey: ["adminDashboard"] });
      if (update?._id) {
        setSelectedBooking((prev) =>
          prev && prev._id === update._id ? { ...prev, ...update } : prev,
        );
      }
    };
    ["instant-booking-pending", "new-booking", "booking-updated", "ride-status-updated", "admin-counts-updated"].forEach(
      (e) => socket.on(e, handleRideUpdate),
    );
    return () =>
      ["instant-booking-pending", "new-booking", "booking-updated", "ride-status-updated", "admin-counts-updated"].forEach(
        (e) => socket.off(e, handleRideUpdate),
      );
  }, [socket, queryClient]);

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["adminInstantBookings"] });
    queryClient.invalidateQueries({ queryKey: ["adminInstantRequests"] });
    queryClient.invalidateQueries({ queryKey: ["adminCounts"] });
    queryClient.invalidateQueries({ queryKey: ["adminDashboard"] });
  };

  const verifyMutation = useMutation({
    mutationFn: (bookingId) => adminAPI.verifyInstantBooking(bookingId),
    onSuccess: (res) => {
      toast.success(res?.data?.message || "Booking verified!");
      invalidate();
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || "Failed to verify booking");
    },
  });

  const rejectMutation = useMutation({
    mutationFn: ({ bookingId, reason }) =>
      adminAPI.rejectInstantBooking(bookingId, { reason }),
    onSuccess: () => {
      toast.success("Booking rejected");
      invalidate();
      setRejectDialog({ open: false, bookingId: null });
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || "Failed to reject booking");
    },
  });

  const assignMutation = useMutation({
    mutationFn: ({ bookingId, driverId }) =>
      adminAPI.assignDriver(bookingId, { driverId }),
    onSuccess: () => {
      toast.success("Driver assigned successfully!");
      invalidate();
      setAssignDialog({ open: false, bookingId: null });
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || "Failed to assign driver");
    },
    onSettled: () => setAssigningDriverId(null),
  });

  const completeMutation = useMutation({
    mutationFn: (bookingId) => adminAPI.completeBooking(bookingId),
    onSuccess: () => {
      toast.success("Booking completed");
      invalidate();
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || "Failed to complete booking");
    },
  });

  const cancelMutation = useMutation({
    mutationFn: (bookingId) =>
      adminAPI.cancelBooking(bookingId, { reason: "Cancelled by admin" }),
    onSuccess: () => {
      toast.success("Booking cancelled");
      invalidate();
      setCancelDialog({ open: false, bookingId: null });
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || "Failed to cancel booking");
    },
  });

  const bookings = data?.bookings || [];
  const busy =
    verifyMutation.isPending ||
    rejectMutation.isPending ||
    assignMutation.isPending ||
    completeMutation.isPending ||
    cancelMutation.isPending;

  const handleSelectDriver = (driverId) => {
    setAssigningDriverId(driverId);
    assignMutation.mutate({ bookingId: assignDialog.bookingId, driverId });
  };

  if (isError) {
    return (
      <ErrorState
        message={error?.message || "Failed to load instant bookings"}
        onRetry={refetch}
      />
    );
  }

  const isPendingApproval = (b) =>
    (b.approvalStatus || "Approved") === "Pending Approval" &&
    b.bookingStatus === "Pending";
  const canAssign = (b) =>
    !b.driver && b.bookingStatus === "Pending" && !isPendingApproval(b);
  const isActive = (b) => !["Completed", "Cancelled"].includes(b.bookingStatus);

  const rowActions = (b, rail = false) => {
    const btn = rail
      ? "inline-flex items-center justify-center gap-1.5 px-0 py-2.5 min-h-[36px] sm:min-h-[36px] min-w-[36px] rounded-[6px] text-xs font-semibold transition-colors disabled:opacity-50"
      : "p-2 min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-[6px] text-xs transition-colors disabled:opacity-50";
    return (
      <>
        {rail && <RailDetailsBtn onClick={() => setSelectedBooking(b)} />}
        {!rail && (
          <>
            <button onClick={() => setSelectedBooking(b)} title="Details" aria-label="View details" className={`${btn} bg-ed-canvas border border-ed-rule text-ed-ink-soft/70 hover:border-ed-ink/30 hover:text-ed-ink`}>
              <Eye size={14} />
            </button>
            <button onClick={() => openBooking(b._id)} title="Track" aria-label="Track booking" className={`${btn} bg-ed-canvas border border-ed-rule text-ed-wine hover:border-ed-wine/40 hover:bg-ed-wine/5`}>
              <Navigation size={14} />
            </button>
          </>
        )}
        {isPendingApproval(b) && (
          <RailActionBtn
            onClick={() => verifyMutation.mutate(b._id)}
            disabled={busy}
            title="Verify & dispatch to drivers"
            label="Verify"
            icon={ShieldCheck}
            tone="primary"
            rail={rail}
          />
        )}
        {canAssign(b) && (
          <RailActionBtn
            onClick={() => setAssignDialog({ open: true, bookingId: b._id })}
            disabled={busy}
            title="Assign a driver manually"
            label="Assign"
            icon={UserPlus}
            tone="ghost"
            rail={rail}
          />
        )}
        {isPendingApproval(b) ? (
          <RailActionBtn
            onClick={() => setRejectDialog({ open: true, bookingId: b._id })}
            disabled={busy}
            title="Reject (never shown to drivers)"
            label="Reject"
            icon={Ban}
            tone="amber"
            rail={rail}
          />
        ) : (
          isActive(b) && (
            <RailActionBtn
              onClick={() => setCancelDialog({ open: true, bookingId: b._id })}
              disabled={busy}
              title="Cancel"
              label="Cancel"
              icon={XCircle}
              tone="red"
              rail={rail}
            />
          )
        )}
        {!rail && isActive(b) && b.driver && (
          <button
            onClick={() => completeMutation.mutate(b._id)}
            disabled={busy}
            title="Complete"
            aria-label="Complete booking"
            className={`${btn} bg-emerald-50 border border-emerald-200 text-emerald-700 hover:bg-emerald-100`}
          >
            <Check size={14} />
          </button>
        )}
      </>
    );
  };

  const bookingColumns = [
    {
      header: "Booking",
      cell: (b) => (
        <div className="min-w-[90px]">
          <p className="font-editorial-mono font-bold text-[11px] text-ed-wine">#{b._id?.slice(-6).toUpperCase()}</p>
          <p className="text-[11px] text-ed-ink-soft/60 mt-0.5 whitespace-nowrap tabular-nums">{formatDateTime(b.createdAt)}</p>
          <p className="xl:hidden text-[11px] font-semibold text-ed-ink tabular-nums whitespace-nowrap mt-0.5">₹{fareTotal(b).toLocaleString("en-IN")}</p>
        </div>
      ),
    },
    {
      header: "Customer",
      cell: (b) => (
        <div className="min-w-[140px] max-w-[190px]">
          <p className="text-[13px] font-semibold text-ed-ink truncate">{customerName(b)}</p>
          <p className="text-[11px] text-ed-ink-soft/60 truncate">{customerPhone(b)}</p>
          <p className="xl:hidden text-[11px] text-ed-ink-soft/70 truncate mt-0.5">
            {b.driver?.user?.name ? `Driver: ${b.driver.user.name}` : "Driver not assigned"}
          </p>
        </div>
      ),
    },
    {
      header: "Driver",
      thClassName: "hidden xl:table-cell",
      tdClassName: "hidden xl:table-cell",
      cell: (b) => <DriverCell b={b} />,
    },
    {
      header: "Route",
      cell: (b) => (
        <div className="min-w-[150px] max-w-[160px]">
          <p className="text-[12px] text-ed-ink-soft truncate" title={b.pickup?.address}>
            <span className="text-ed-wine font-bold">↑ </span>{b.pickup?.address || "N/A"}
          </p>
          <p className="text-[12px] text-ed-ink-soft truncate mt-1" title={b.drop?.address}>
            <span className="text-ed-ink/40 font-bold">↓ </span>{b.drop?.address || "N/A"}
          </p>
        </div>
      ),
    },
    {
      header: "Status",
      cell: (b) => (
        <div className="space-y-1">
          <BookingStatusBadge status={b.bookingStatus} size="sm" />
          <TripTypeBadge type={b.tripType} />
        </div>
      ),
    },
    {
      header: "Fare",
      tdClassName: "text-right hidden xl:table-cell",
      thClassName: "text-right hidden xl:table-cell",
      cell: (b) => (
        <span className="block tabular-nums whitespace-nowrap">
          <span className="block text-[11px] text-ed-ink-soft/60">Approx ₹{(b.estimatedFare ?? 0).toLocaleString("en-IN")}</span>
          <span className="block font-semibold text-ed-ink">₹{fareTotal(b).toLocaleString("en-IN")}</span>
        </span>
      ),
    },
    {
      header: "Actions",
      tdClassName: "text-right",
      thClassName: "text-right",
      cell: (b) => (
        <span className="inline-flex items-center justify-end gap-1.5">
          {rowActions(b)}
        </span>
      ),
    },
  ];

  return (
    <Motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4 sm:space-y-6 min-w-0"
    >
      {/* ── Header panel — same style as Customer Bookings ── */}
      <QueueHeader
        icon={Zap}
        eyebrow="Instant ops"
        title="Instant Customer Bookings"
        subtitle="Verify pending holds, assign approved rides, complete or cancel — updates live. Accepted revenue counts assigned rides only."
        stats={[
          { label: "Total instant", value: dash.instantBookersCount ?? data?.total ?? "–", icon: Zap },
          { label: "Pending", value: dash.instantPending ?? "–", icon: Clock },
          { label: "Accepted", value: dash.instantAccepted ?? "–", icon: CheckCircle },
          { label: "Completed", value: dash.instantCompleted ?? "–", icon: CheckCircle },
          { label: "Accepted revenue", value: inr(dash.instantAcceptedRevenue), icon: IndianRupee },
          { label: "Total revenue", value: inr(dash.totalRevenue), icon: IndianRupee },
        ]}
      />

      <QueueToolbar
        search={search}
        onSearch={(v) => {
          setSearch(v);
          setPage(1);
        }}
        searchPlaceholder="Search guest, phone, booking ID, pickup, drop, trip type…"
        view={view}
        onViewChange={changeView}
        vehicleTypes={vehicleTypes}
        vehicleType={vehicleTypeFilter}
        onVehicleType={(v) => {
          setVehicleTypeFilter(v);
          setPage(1);
        }}
        fetching={isFetching}
        loading={isLoading}
      />

      <div className="flex flex-col gap-2">
        <QueueTabs
          label="Filter by approval"
          value={approvalFilter}
          onChange={(v) => {
            setApprovalFilter(v);
            setPage(1);
          }}
          options={[
            { value: "", label: "All approvals" },
            ...APPROVALS.map((a) => ({ value: a, label: a })),
          ]}
        />
        <QueueTabs
          label="Filter by status"
          value={statusFilter}
          onChange={(v) => {
            setStatusFilter(v);
            setPage(1);
          }}
          options={[
            { value: "", label: "All statuses" },
            ...STATUSES.map((s) => ({ value: s, label: s })),
          ]}
        />
      </div>
      {debouncedSearch && !isLoading && (
        <p className="text-[12px] text-ed-ink-soft/70 -mt-1" role="status">
          <span className="font-semibold text-ed-ink tabular-nums">{data?.total ?? 0}</span> result{(data?.total ?? 0) === 1 ? "" : "s"} for{" "}
          <span className="font-semibold text-ed-wine">“{debouncedSearch}”</span>
        </p>
      )}

      {isLoading ? (
        <TableSkeleton rows={5} cols={5} />
      ) : bookings.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title="No instant bookings"
          description={
            debouncedSearch || statusFilter || approvalFilter
              ? "Nothing matches the current filters."
              : "No guest has booked yet. New instant bookings appear here live."
          }
          action={
            debouncedSearch || statusFilter || approvalFilter ? (
              <button
                onClick={() => {
                  setSearch("");
                  setStatusFilter("");
                  setApprovalFilter("");
                }}
                className="px-5 py-2.5 min-h-[44px] rounded-[6px] bg-ed-canvas border border-ed-rule text-sm font-semibold text-ed-ink-soft hover:border-ed-ink/30 hover:text-ed-ink transition-colors"
              >
                Clear filters
              </button>
            ) : undefined
          }
        />
      ) : (
        <>
          {view === "cards" ? (
            <div className="grid gap-2 w-full max-w-full">
              {bookings.map((b, i) => (
                <QueueCard key={b._id} index={i}>
                  <BookingRouteSide
                    b={b}
                    showApproval
                    leading={<BookingStatusBadge status={b.bookingStatus} size="sm" />}
                  />
                  <BookingFareRail b={b}>{rowActions(b, true)}</BookingFareRail>
                </QueueCard>
              ))}
            </div>
          ) : (
            <GlassTable columns={bookingColumns} rows={bookings} rowKey={(b) => b._id} density="compact" minWidth="1000px" />
          )}
          <Pagination
            page={data?.page || 1}
            totalPages={data?.totalPages || 1}
            onPageChange={setPage}
          />
        </>
      )}

      <BookingDetailModal
        booking={selectedBooking}
        onClose={() => setSelectedBooking(null)}
        footer={
          selectedBooking && (
            <div className="flex flex-col sm:flex-row gap-2 pt-1">
              {isPendingApproval(selectedBooking) ? (
                <button
                  onClick={() => {
                    const id = selectedBooking._id;
                    setSelectedBooking(null);
                    verifyMutation.mutate(id);
                  }}
                  disabled={busy}
                  className="flex-1 py-2.5 min-h-[44px] bg-ed-wine text-ed-canvas text-sm font-semibold rounded-[6px] flex items-center justify-center gap-2 hover:bg-ed-wine/90 transition-colors disabled:opacity-50"
                >
                  <Check size={16} /> Verify
                </button>
              ) : (
                canAssign(selectedBooking) && (
                  <button
                    onClick={() => {
                      setAssignDialog({ open: true, bookingId: selectedBooking._id });
                      setSelectedBooking(null);
                    }}
                    disabled={busy}
                    className="flex-1 py-2.5 min-h-[44px] bg-ed-wine text-ed-canvas text-sm font-semibold rounded-[6px] flex items-center justify-center gap-2 hover:bg-ed-wine/90 transition-colors disabled:opacity-50"
                  >
                    <UserPlus size={16} /> Assign
                  </button>
                )
              )}
              {isPendingApproval(selectedBooking) ? (
                <button
                  onClick={() => {
                    setRejectDialog({ open: true, bookingId: selectedBooking._id });
                    setSelectedBooking(null);
                  }}
                  disabled={busy}
                  className="flex-1 py-2.5 min-h-[44px] bg-amber-50 border border-amber-200 text-amber-800 text-sm font-semibold rounded-[6px] flex items-center justify-center gap-2 hover:bg-amber-100 transition-colors disabled:opacity-50"
                >
                  <Ban size={16} /> Reject
                </button>
              ) : (
                isActive(selectedBooking) && (
                  <button
                    onClick={() => {
                      setCancelDialog({ open: true, bookingId: selectedBooking._id });
                      setSelectedBooking(null);
                    }}
                    disabled={busy}
                    className="flex-1 py-2.5 min-h-[44px] bg-red-50 text-red-700 border border-red-200 text-sm font-medium rounded-[6px] flex items-center justify-center gap-2 hover:bg-red-100 transition-colors disabled:opacity-50"
                  >
                    <XCircle size={16} /> Cancel
                  </button>
                )
              )}
              <button
                onClick={() => openBooking(selectedBooking._id)}
                className="flex-1 py-2.5 min-h-[44px] bg-ed-canvas border border-ed-rule text-ed-ink-soft text-sm font-medium rounded-[6px] flex items-center justify-center gap-2 hover:border-ed-ink/30 hover:text-ed-ink transition-colors"
              >
                <Navigation size={16} /> Track
              </button>
            </div>
          )
        }
      />

      <AssignDriverDialog
        open={assignDialog.open}
        onClose={() => setAssignDialog({ open: false, bookingId: null })}
        drivers={drivers}
        isPending={assignMutation.isPending}
        pendingDriverId={assigningDriverId}
        onSelect={handleSelectDriver}
        requiredVehicleType={
          bookings.find((b) => b._id === assignDialog.bookingId)?.vehicleType ||
          selectedBooking?.vehicleType ||
          null
        }
      />

      <CancelReasonDialog
        isOpen={rejectDialog.open}
        onClose={() => !rejectMutation.isPending && setRejectDialog({ open: false, bookingId: null })}
        onConfirm={(reason) =>
          rejectMutation.mutate({ bookingId: rejectDialog.bookingId, reason })
        }
        title="Reject Booking"
        message="The guest is notified. Rejected bookings never reach any driver."
        confirmText="Reject Booking"
        reasons={REJECT_REASONS}
        isPending={rejectMutation.isPending}
      />

      <ConfirmDialog
        isOpen={cancelDialog.open}
        onClose={() => setCancelDialog({ open: false, bookingId: null })}
        onConfirm={() => cancelMutation.mutate(cancelDialog.bookingId)}
        title="Cancel Booking"
        message="Are you sure you want to cancel this booking?"
        confirmText="Cancel Booking"
        variant="danger"
      />
    </Motion.div>
  );
};

export default AdminInstantBookings;
