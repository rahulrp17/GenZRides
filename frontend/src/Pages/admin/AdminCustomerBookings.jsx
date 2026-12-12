import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";
import {
  Calendar,
  Eye,
  MapPin,
  Navigation,
  User,
  Car,
  CheckCircle,
  Clock,
  Phone,
  XCircle,
  Wallet,
  CalendarCheck,
  Copy,
  Check,
  Repeat,
  ArrowRight,
  ChevronDown,
} from "lucide-react";
import { adminAPI, vehicleAPI } from "../../services/endpoints";
import { BookingStatusBadge } from "../../utils/bookingStatus";
import { fareTotal } from "../../utils/bookingStatusMeta";
import { TableSkeleton } from "../../components/shared/Skeleton";
import ErrorState from "../../components/shared/ErrorState";
import EmptyState from "../../components/shared/EmptyState";
import Pagination from "../../components/shared/Pagination";
import Modal from "../../components/shared/Modal";
import SearchBar from "../../components/shared/SearchBar";
import ViewToggle from "../../components/shared/ViewToggle";
import GlassTable from "../../components/shared/GlassTable";
import useDebounce from "../../hooks/useDebounce";
import CancelReasonDialog from "../../components/shared/CancelReasonDialog";
import AssignDriverDialog from "../../components/shared/AssignDriverDialog";
import { customerEmail } from "./bookingUtils";
import {
  QueueHeader,
  QueueTabs,
  DriverCell,
  QueueCard,
  BookingRouteSide,
  BookingFareRail,
  RailDetailsBtn,
  RailActionBtn,
  BookingDetailModal,
} from "./bookingShared";
// 

import { useSocket } from "../../Context/SocketContext";
import { motion as Motion } from "framer-motion";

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

const AdminCustomerBookings = () => {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState("");
  const [vehicleTypeFilter, setVehicleTypeFilter] = useState("");
  const [search, setSearch] = useState("");
  // Debounced so typing "Trichy" fires one request per pause, not per key.
  const debouncedSearch = useDebounce(search, 300);
  // Table/cards preference persists; switching never refetches or resets
  // search, filters or page — all live outside the view branch.
  const [view, setView] = useState(
    () => localStorage.getItem("adminCustomerBookingsView") || "cards"
  );
  const changeView = (v) => {
    setView(v);
    try {
      localStorage.setItem("adminCustomerBookingsView", v);
    } catch {
      // private mode — preference simply won't persist
    }
  };
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [actionDialog, setActionDialog] = useState({
    open: false,
    action: null,
    id: null,
  });
  const [assignDialog, setAssignDialog] = useState({
    open: false,
    bookingId: null,
  });
  const [assigningDriverId, setAssigningDriverId] = useState(null);
  const queryClient = useQueryClient();
  const { socket } = useSocket();
  const navigate = useNavigate();
 const openBooking = (id) => navigate(`/admin/bookings/${id}`);

  // Real-time list updates on driver/customer/admin ride changes.
  // If the Eye details modal is open for the updated booking, refresh it
  // too so payment/status changes reflect immediately.
  useEffect(() => {
    if (!socket) return;
    const handleRideUpdate = (data) => {
      queryClient.invalidateQueries({ queryKey: ["adminCustomerBookings"] });
      queryClient.invalidateQueries({ queryKey: ["adminCounts"] });
      queryClient.invalidateQueries({ queryKey: ["adminDashboard"] });
      if (data?._id) {
        setSelectedBooking((prev) =>
          prev && prev._id === data._id ? { ...prev, ...data } : prev,
        );
      }
      if (data?.bookingStatus === "Cancelled") {
        toast.success("A booking was cancelled");
      }
    };
    socket.on("ride-status-updated", handleRideUpdate);
    socket.on("booking-updated", handleRideUpdate);
    socket.on("admin-counts-updated", handleRideUpdate);
    return () => {
      socket.off("ride-status-updated", handleRideUpdate);
      socket.off("booking-updated", handleRideUpdate);
      socket.off("admin-counts-updated", handleRideUpdate);
    };
  }, [socket, queryClient]);

  const { data: vehicleData } = useQuery({
    queryKey: ["vehicles"],
    queryFn: async () => {
      const { data } = await vehicleAPI.getAll();
      return data;
    },
    staleTime: 300_000,
  });
  const vehicleTypes = vehicleData?.vehicles || [];

  const { data, isLoading, isFetching, isError, error } = useQuery({
    queryKey: ["adminCustomerBookings", page, statusFilter, vehicleTypeFilter, debouncedSearch],
    queryFn: async () => {
      // Registered customers only — guest bookings live in Instant Bookings.
      const params = { page, limit: 10, scope: "registered" };
      if (statusFilter) params.status = statusFilter;
      if (vehicleTypeFilter) params.vehicleType = vehicleTypeFilter;
      if (debouncedSearch) params.search = debouncedSearch;
      const { data } = await adminAPI.getBookings(params);
      return data;
    },
    staleTime: 30_000,
    // Keep the previous page visible while search/pagination refetches.
    placeholderData: (prev) => prev,
  });

  const { data: driversData } = useQuery({
    queryKey: ["approvedDrivers"],
    queryFn: async () => {
      const { data } = await adminAPI.getApprovedDrivers();
      return data;
    },
    staleTime: 30_000,
  });

  // Hero aggregates — reuse adminDashboard cache to avoid duplicate fetches.
  const { data: statsData } = useQuery({
    queryKey: ["adminDashboard"],
    queryFn: async () => {
      const { data } = await adminAPI.getDashboard();
      return data;
    },
    staleTime: 30_000,
  });
  const stats = statsData?.stats || {};

  const completeMutation = useMutation({
    mutationFn: (id) => adminAPI.completeBooking(id),
    onSuccess: () => {
      toast.success("Booking completed");
      queryClient.invalidateQueries({ queryKey: ["adminCustomerBookings"] });
      queryClient.invalidateQueries({ queryKey: ["adminDashboard"] });
      queryClient.invalidateQueries({ queryKey: ["adminCounts"] });
    },
    onError: (err) =>
      toast.error(err?.response?.data?.message || "Failed to complete booking"),
  });

  const cancelMutation = useMutation({
    mutationFn: ({ id, reason }) => adminAPI.cancelBooking(id, { reason }),
    onSuccess: () => {
      toast.success("Booking cancelled");
      queryClient.invalidateQueries({ queryKey: ["adminCustomerBookings"] });
      queryClient.invalidateQueries({ queryKey: ["adminDashboard"] });
      queryClient.invalidateQueries({ queryKey: ["adminCounts"] });
      setActionDialog({ open: false, action: null, id: null });
    },
    onError: (err) =>
      toast.error(err?.response?.data?.message || "Failed to cancel booking"),
  });

  const assignMutation = useMutation({
    mutationFn: ({ bookingId, driverId }) =>
      adminAPI.assignDriver(bookingId, { driverId }),
    onSuccess: () => {
      toast.success("Driver assigned successfully!");
      queryClient.invalidateQueries({ queryKey: ["adminCustomerBookings"] });
      queryClient.invalidateQueries({ queryKey: ["adminCustomerRequests"] });
      queryClient.invalidateQueries({ queryKey: ["adminCounts"] });
      setAssignDialog({ open: false, bookingId: null });
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || "Failed to assign driver");
    },
    onSettled: () => setAssigningDriverId(null),
  });

  const approveMutation = useMutation({
    mutationFn: (id) => adminAPI.approveBooking(id),
    onSuccess: (res) => {
      toast.success(res?.data?.message || "Booking approved!");
      queryClient.invalidateQueries({ queryKey: ["adminCustomerBookings"] });
      queryClient.invalidateQueries({ queryKey: ["adminCustomerRequests"] });
      queryClient.invalidateQueries({ queryKey: ["adminDashboard"] });
      queryClient.invalidateQueries({ queryKey: ["adminCounts"] });
    },
    onError: (err) =>
      toast.error(err?.response?.data?.message || "Failed to approve booking"),
  });

  const handleSelectDriver = (driverId) => {
    setAssigningDriverId(driverId);
    assignMutation.mutate({ bookingId: assignDialog.bookingId, driverId });
  };

  const bookings = data?.bookings || [];
  const drivers = driversData?.drivers || driversData || [];
  const pagination = data || {};

  if (isError)
    return (
      <ErrorState
        message={error?.message || "Failed to load bookings"}
        onRetry={() =>
          queryClient.invalidateQueries({ queryKey: ["adminCustomerBookings"] })
        }
      />
    );

  const canAct = (b) =>
    b.bookingStatus !== "Completed" && b.bookingStatus !== "Cancelled";

  const formatBookedOn = (iso) => {
    if (!iso) return "—";
    try {
      return new Date(iso).toLocaleString("en-IN", {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return "—";
    }
  };

  const TripTypeBadge = ({ type }) => {
    const round = type === "Round Trip";
    return (
      <span
        className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[4px] text-[11px] font-semibold border whitespace-nowrap ${
          round
            ? "bg-ed-wine/5 text-ed-wine border-ed-wine/25"
            : "bg-ed-canvas text-ed-ink-soft border-ed-rule"
        }`}
      >
        {round ? <Repeat size={11} className="shrink-0" /> : <ArrowRight size={11} className="shrink-0" />}
        {type || "One Way"}
      </span>
    );
  };

  // Table view columns — same data and actions as the cards.
  const bookingColumns = [
    {
      header: "Booking",
      cell: (b) => (
        <div className="min-w-[90px]">
          <p className="font-editorial-mono font-bold text-[11px] text-ed-wine">#{b._id?.slice(-6).toUpperCase()}</p>
          <p className="text-[11px] text-ed-ink-soft/60 mt-0.5 whitespace-nowrap tabular-nums">{formatBookedOn(b.createdAt)}</p>
          <p className="xl:hidden text-[11px] font-semibold text-ed-ink tabular-nums whitespace-nowrap mt-0.5">₹{fareTotal(b).toLocaleString("en-IN")}</p>
        </div>
      ),
    },
    {
      header: "Customer",
      cell: (b) => (
        <div className="min-w-[150px] max-w-[190px]">
          <p className="text-[13px] font-semibold text-ed-ink truncate">{b.customer?.name || "N/A"}</p>
          <p className="text-[11px] text-ed-ink-soft/60 truncate">{customerEmail(b) || b.customer?.phone || ""}</p>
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
        <div className="min-w-[140px] max-w-[220px]">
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
        <span className="inline-flex items-center justify-end gap-1">
          <button onClick={() => setSelectedBooking(b)} title="Details" aria-label="View details" className="p-2 min-w-[34px] min-h-[34px] inline-flex items-center justify-center bg-ed-canvas border border-ed-rule text-ed-ink-soft/70 rounded-[6px] text-xs hover:border-ed-ink/30 hover:text-ed-ink transition-colors">
            <Eye size={14} />
          </button>
          <button onClick={() => openBooking(b._id)} title="Track ride" aria-label="Track ride" className="p-2 min-w-[34px] min-h-[34px] inline-flex items-center justify-center bg-ed-canvas border border-ed-rule text-ed-wine rounded-[6px] text-xs hover:border-ed-wine/40 hover:bg-ed-wine/5 transition-colors">
            <Navigation size={14} />
          </button>
          {!b.driver && b.bookingStatus === "Pending" && (
            <>
              <button onClick={() => approveMutation.mutate(b._id)} disabled={approveMutation.isPending} title="Approve & dispatch to drivers" aria-label="Approve and dispatch" className="p-2 min-w-[34px] min-h-[34px] inline-flex items-center justify-center bg-ed-wine text-ed-canvas rounded-[6px] text-xs hover:bg-ed-ink transition-colors disabled:opacity-50">
                <CheckCircle size={14} />
              </button>
              <button onClick={() => setAssignDialog({ open: true, bookingId: b._id })} title="Assign driver" aria-label="Assign driver" className="p-2 min-w-[34px] min-h-[34px] inline-flex items-center justify-center bg-ed-canvas border border-ed-rule text-ed-ink-soft/70 rounded-[6px] text-xs hover:border-ed-ink/30 hover:text-ed-ink transition-colors">
                <User size={14} />
              </button>
            </>
          )}
          {canAct(b) && (
            <>
              <button onClick={() => completeMutation.mutate(b._id)} disabled={completeMutation.isPending} title="Complete" aria-label="Complete booking" className="p-2 min-w-[34px] min-h-[34px] inline-flex items-center justify-center bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-[6px] text-xs hover:bg-emerald-100 transition-colors disabled:opacity-50">
                <Check size={14} />
              </button>
              <button onClick={() => setActionDialog({ open: true, action: "cancel", id: b._id })} title="Cancel" aria-label="Cancel booking" className="p-2 min-w-[34px] min-h-[34px] inline-flex items-center justify-center bg-red-50 border border-red-200 text-red-700 rounded-[6px] text-xs hover:bg-red-100 transition-colors">
                <XCircle size={14} />
              </button>
            </>
          )}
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
      {/* ── Header panel ─────────────────────────────────────── */}
      <QueueHeader
        icon={CalendarCheck}
        eyebrow="Operations"
        title="Customer Bookings"
        subtitle="Every registered-customer ride — track, approve, assign drivers, complete or cancel. Updates live."
        stats={[
          { label: "Total rides", value: stats.totalBookings ?? "–", icon: Calendar },
          { label: "Pending", value: stats.pendingBookings ?? "–", icon: Clock },
          { label: "Accepted", value: stats.customerAccepted ?? "–", icon: Car },
          { label: "Completed", value: stats.completedBookings ?? "–", icon: CheckCircle },
          {
            label: "Accepted revenue",
            value:
              stats.customerAcceptedRevenue != null
                ? `₹${Number(stats.customerAcceptedRevenue).toLocaleString("en-IN")}`
                : "–",
            icon: CheckCircle,
          },
          {
            label: "Total revenue",
            value:
              stats.totalRevenue != null
                ? `₹${Number(stats.totalRevenue).toLocaleString("en-IN")}`
                : "–",
            icon: Wallet,
          },
        ]}
      />

      {/* ── Status tabs — scrollable on mobile ─────────────────── */}
      <QueueTabs
        label="Filter by status"
        value={statusFilter}
        onChange={(v) => {
          setStatusFilter(v);
          setPage(1);
        }}
        options={[
          { value: "", label: "All" },
          ...STATUSES.map((s) => ({ value: s, label: s })),
        ]}
      />

      {/* ── Search + vehicle filter + view toggle ── */}
      <div className="flex flex-col sm:flex-row gap-2 sm:items-center">
        <div className="relative flex-1 min-w-0">
          <SearchBar
            value={search}
            onChange={(v) => {
              setSearch(v);
              setPage(1);
            }}
            placeholder="Search name, email, booking ID, pickup, drop, trip type…"
          />
          {isFetching && !isLoading && (
            <span className="absolute right-11 top-1/2 -translate-y-1/2 w-4 h-4 border-2 border-ed-rule border-t-ed-wine rounded-full animate-spin pointer-events-none" aria-label="Searching" />
          )}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <ViewToggle view={view} onChange={changeView} />
          {vehicleTypes.length > 0 && (
            <>
              <label className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ed-ink-soft/70 hidden sm:inline">Vehicle</label>
              <div className="relative flex-1 sm:flex-none">
              <select
                value={vehicleTypeFilter}
                onChange={(e) => {
                  setVehicleTypeFilter(e.target.value);
                  setPage(1);
                }}
                className="w-full sm:w-auto appearance-none bg-ed-canvas border border-ed-rule text-ed-ink text-[12px] font-semibold rounded-[6px] pl-3.5 pr-9 py-2.5 min-h-[44px] outline-none cursor-pointer hover:border-ed-ink/30 focus:border-ed-wine transition-colors"
              >
                <option value="">All types</option>
                {vehicleTypes.map((v) => (
                  <option key={v._id} value={v._id}>
                    {v.name}
                  </option>
                ))}
              </select>
              <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-ed-ink-soft/60 pointer-events-none" />
              </div>
            </>
          )}
        </div>
      </div>
      {debouncedSearch && !isLoading && (
        <p className="text-[12px] text-ed-ink-soft/70 -mt-1" role="status">
          {pagination.total != null ? (
            <>
              <span className="text-ed-ink font-semibold tabular-nums">{pagination.total}</span> result{pagination.total === 1 ? "" : "s"} for{" "}
              <span className="text-ed-wine font-semibold">“{debouncedSearch}”</span>
            </>
          ) : (
            <>Searching for <span className="text-ed-wine font-semibold">“{debouncedSearch}”</span>…</>
          )}
        </p>
      )}

      {/* ── Feed ───────────────────────────────────────────────── */}
      {/* <FareNotes compact /> */}
      {isLoading ? (
        <TableSkeleton rows={5} cols={6} />
      ) : bookings.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title={debouncedSearch ? "No matching bookings" : "No bookings found"}
          description={
            debouncedSearch
              ? `Nothing matches “${debouncedSearch}”. Try a name, email, booking ID, place, or trip type (one way, round trip).`
              : statusFilter
                ? `No ${statusFilter.toLowerCase()} bookings.`
                : "Bookings will appear here."
          }
          action={
            debouncedSearch ? (
              <button
                onClick={() => {
                  setSearch("");
                  setPage(1);
                }}
                className="px-5 py-2.5 min-h-[44px] rounded-[6px] bg-ed-canvas border border-ed-rule text-sm font-semibold text-ed-ink-soft hover:border-ed-ink/30 hover:text-ed-ink transition-colors"
              >
                Clear search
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
                  leading={<BookingStatusBadge status={b.bookingStatus} size="sm" />}
                />
                <BookingFareRail b={b}>
                  <RailDetailsBtn onClick={() => setSelectedBooking(b)} />
                  <RailActionBtn
                    onClick={() => openBooking(b._id)}
                    disabled={completeMutation.isPending}
                    title="Track ride"
                    label="Track"
                    icon={Navigation}
                  />
                  {!b.driver && b.bookingStatus === "Pending" && (
                    <RailActionBtn
                      onClick={() => approveMutation.mutate(b._id)}
                      disabled={approveMutation.isPending}
                      title="Approve & dispatch to drivers"
                      label="Approve"
                      icon={CheckCircle}
                      tone="primary"
                    />
                  )}
                  {canAct(b) && (
                    <>
                      <RailActionBtn
                        onClick={() => completeMutation.mutate(b._id)}
                        disabled={completeMutation.isPending}
                        title="Complete booking"
                        label="Complete"
                        icon={Check}
                        tone="emerald"
                      />
                      <RailActionBtn
                        onClick={() => setActionDialog({ open: true, action: "cancel", id: b._id })}
                        title="Cancel booking"
                        label="Cancel"
                        icon={XCircle}
                        tone="red"
                      />
                    </>
                  )}
                </BookingFareRail>
              </QueueCard>
            ))}
          </div>
          ) : (
            <GlassTable columns={bookingColumns} rows={bookings} rowKey={(b) => b._id} density="compact" minWidth="820px" />
          )}

          <Pagination
            page={pagination.page || 1}
            totalPages={pagination.totalPages || 1}
            onPageChange={setPage}
          />
        </>
      )}

      <BookingDetailModal
        booking={selectedBooking}
        onClose={() => setSelectedBooking(null)}
        footer={
          selectedBooking && (
            <>
              {!selectedBooking.driver && selectedBooking.bookingStatus === "Pending" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    onClick={() => {
                      approveMutation.mutate(selectedBooking._id);
                      setSelectedBooking(null);
                    }}
                    disabled={approveMutation.isPending}
                    className="inline-flex items-center justify-center gap-2 py-2.5 min-h-[44px] bg-ed-wine text-ed-canvas text-[11px] font-semibold uppercase tracking-[0.14em] hover:bg-ed-ink transition-colors disabled:opacity-50"
                  >
                    <CheckCircle size={15} /> Approve
                  </button>
                  <button
                    onClick={() => {
                      const id = selectedBooking._id;
                      setSelectedBooking(null);
                      setAssignDialog({ open: true, bookingId: id });
                    }}
                    className="inline-flex items-center justify-center gap-2 py-2.5 min-h-[44px] border border-ed-rule text-ed-ink-soft text-[11px] font-semibold uppercase tracking-[0.14em] hover:bg-ed-parchment transition-colors"
                  >
                    <User size={15} /> Assign driver
                  </button>
                </div>
              )}
              {canAct(selectedBooking) && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    onClick={() => {
                      completeMutation.mutate(selectedBooking._id);
                      setSelectedBooking(null);
                    }}
                    disabled={completeMutation.isPending}
                    className="inline-flex items-center justify-center gap-2 py-2.5 min-h-[44px] bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-semibold uppercase tracking-[0.14em] hover:bg-emerald-100 transition-colors disabled:opacity-50"
                  >
                    <Check size={15} /> Complete
                  </button>
                  <button
                    onClick={() => {
                      const id = selectedBooking._id;
                      setSelectedBooking(null);
                      setActionDialog({ open: true, action: "cancel", id });
                    }}
                    className="inline-flex items-center justify-center gap-2 py-2.5 min-h-[44px] bg-red-50 border border-red-200 text-red-700 text-[11px] font-semibold uppercase tracking-[0.14em] hover:bg-red-100 transition-colors"
                  >
                    <XCircle size={15} /> Cancel
                  </button>
                </div>
              )}
            </>
          )
        }
      />

      <CancelReasonDialog
        isOpen={actionDialog.open}
        onClose={() => setActionDialog({ open: false, action: null, id: null })}
        onConfirm={(reason) =>
          cancelMutation.mutate({ id: actionDialog.id, reason })
        }
        title="Cancel Booking"
        message="Please provide a cancellation reason. The customer and driver will be notified."
        confirmText="Cancel Booking"
        isPending={cancelMutation.isPending}
      />

      {/* Assign Driver — offline drivers disabled (backend rejects them) */}
      <AssignDriverDialog
        open={assignDialog.open}
        onClose={() => setAssignDialog({ open: false, bookingId: null })}
        drivers={drivers}
        isPending={assignMutation.isPending}
        pendingDriverId={assigningDriverId}
        onSelect={handleSelectDriver}
        requiredVehicleType={bookings.find((b) => b._id === assignDialog.bookingId)?.vehicleType || selectedBooking?.vehicleType || null}
      />
    </Motion.div>
  );
};

export default AdminCustomerBookings;
