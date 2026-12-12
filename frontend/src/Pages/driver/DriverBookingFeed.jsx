import React, { useEffect, useMemo, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import {
  Calendar,
  MapPin,
  Clock,
  Car,
  Navigation,
  Ban,
  RefreshCw,
  Wallet,
  ArrowRight,
  Repeat,
  Check,
  Eye,
  Loader2,
  User,
} from "lucide-react";
import { bookingAPI, driverAPI } from "../../services/endpoints";
import { TableSkeleton } from "../../components/shared/Skeleton";
import ErrorState from "../../components/shared/ErrorState";
import EmptyState from "../../components/shared/EmptyState";
import SearchBar from "../../components/shared/SearchBar";
import ViewToggle from "../../components/shared/ViewToggle";
import GlassTable from "../../components/shared/GlassTable";
import Pagination from "../../components/shared/Pagination";
import useDebounce from "../../hooks/useDebounce";
import { useSocket } from "../../Context/SocketContext";
import { BookingStatusBadge } from "../../utils/bookingStatus";
import { displayStatus } from "../../utils/bookingStatusMeta";
import { useMarkFeedSeen, useFreshIds } from "../../utils/driverFeedBadges";
import { motion as Motion } from "framer-motion";

const PAY_TABS = [
  { id: "all", label: "All rides" },
  { id: "Cash", label: "Cash" },
  { id: "Online", label: "Online" },
];

const SORTS = [
  { id: "newest", label: "Newest first" },
  { id: "fare", label: "Highest fare" },
  { id: "distance", label: "Shortest trip" },
];

// Parameterized opportunity feed. `mode` picks the source:
// - "instant": verified guest bookings (scope=instant)
// - "customer": registered-customer bookings (scope=customer)
// - "mine": rides assigned to the logged-in driver
const DriverBookingFeed = ({
  mode,
  queryKey,
  storageKey,
  eyebrow,
  title,
  subtitle,
  liveSubtitle,
  actionLabel,
  emptyTitle,
  emptyDescription,
  showStatus = false,
  gateOnActiveRide = true,
}) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { socket } = useSocket();
  const [payTab, setPayTab] = useState("all");
  const [sort, setSort] = useState("newest");
  const [search, setSearch] = useState("");
  // Client-side paging: the API returns a bounded queue, but rendering all of
  // it produced 6,000px-long pages. Ten rows per page keeps filters and the
  // first row on screen together.
  const PAGE_SIZE = 10;
  const [page, setPage] = useState(1);
  // Debounced client-side filter over the fetched queue (bounded rows by
  // the API, so no backend round-trip is needed per keystroke).
  const debouncedSearch = useDebounce(search, 300);
  const [view, setView] = useState(() => {
    // Drivers work from phones, and a seven-column table means horizontal
    // panning there — so cards is the default below lg. The table stays the
    // desktop default for "mine" and is still one tap away on mobile.
    const fallback = () => {
      if (mode !== "mine") return "cards";
      return typeof window !== "undefined" && window.innerWidth >= 1024
        ? "table"
        : "cards";
    };
    try {
      return localStorage.getItem(storageKey) || fallback();
    } catch {
      return fallback();
    }
  });
  const changeView = (v) => {
    setView(v);
    try {
      localStorage.setItem(storageKey, v);
    } catch {
      // private mode — preference simply won't persist
    }
  };

  const { data, isLoading, isFetching, isError, error, refetch } = useQuery({
    queryKey: [queryKey],
    queryFn: async () => {
      if (mode === "mine") {
        const { data } = await bookingAPI.getMyDriverBookings({
          page: 1,
          limit: 50,
        });
        return data;
      }
      const { data } = await bookingAPI.getAvailable({ scope: mode });
      return data;
    },
    refetchInterval: 10000,
    refetchIntervalInBackground: false,
    staleTime: 5_000,
  });

  // Active ride gates the available lists — one ride at a time.
  // "My bookings" are the driver's own rides, so they never gate.
  const { data: currentRideData } = useQuery({
    queryKey: ["currentRide"],
    queryFn: async () => {
      const { data } = await driverAPI.getCurrentBooking();
      return data;
    },
    refetchInterval: 15_000,
    refetchIntervalInBackground: false,
    staleTime: 10_000,
  });

  const activeRide = currentRideData?.data;
  const hasActiveRide =
    gateOnActiveRide &&
    !!activeRide &&
    !["Completed", "Cancelled"].includes(activeRide.bookingStatus);

  // Reject ≠ Cancel: the request stays open for other drivers (routed via
  // the dispatch queue) but never shows again to the rejecting driver.
  const rejectMutation = useMutation({
    mutationFn: async (id) => (await bookingAPI.reject(id)).data,
    onSuccess: () => {
      toast.success("Request rejected. It won't be shown again.");
      queryClient.invalidateQueries({ queryKey: [queryKey] });
      queryClient.invalidateQueries({ queryKey: ["currentRide"] });
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || "Failed to reject request");
    },
  });

  // Only unassigned pending requests can be accepted/rejected. Assigned
  // rides (My Bookings) use the driver-cancel policy instead.
  const canAct = (b) =>
    mode !== "mine" && !b.driver && b.bookingStatus === "Pending";

  const [acceptingId, setAcceptingId] = useState(null);
  const acceptMutation = useMutation({
    mutationFn: async (id) => (await bookingAPI.accept(id)).data,
    onSuccess: () => {
      toast.success("Booking accepted successfully!");
      [
        "driverAvailableBookings",
        "driverInstantBookings",
        "driverCustomerRequests",
        "driverMyBookings",
        "currentRide",
      ].forEach((k) => queryClient.invalidateQueries({ queryKey: [k] }));
      setAcceptingId(null);
      navigate("/driver/ride");
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || "Failed to accept booking", {
        duration: 4000,
      });
      setAcceptingId(null);
    },
  });

  // One-tap accept with the same live-GPS gate as the detail page: seed
  // the backend with a fresh fix (best-effort), then accept. Without a
  // fix, fall through to the detail page which explains the requirement.
  const handleAccept = (id) => {
    if (acceptMutation.isPending) return;
    setAcceptingId(id);
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setAcceptingId(null);
      openBooking(id);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          await driverAPI.updateLocation({
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
          });
        } catch {
          // Non-fatal: accept proceeds with the verified live fix.
        }
        acceptMutation.mutate(id);
      },
      () => {
        setAcceptingId(null);
        toast.error("Enable location to accept — opening details.", {
          duration: 4000,
        });
        openBooking(id);
      },
      { enableHighAccuracy: false, maximumAge: 60_000, timeout: 10_000 },
    );
  };

  // Return the list in real time when rides complete/cancel
  useEffect(() => {
    if (!socket) return;
    const handleRideUpdate = () => {
      queryClient.invalidateQueries({ queryKey: [queryKey] });
      queryClient.invalidateQueries({ queryKey: ["currentRide"] });
    };
    socket.on("ride-status-updated", handleRideUpdate);
    socket.on("booking-updated", handleRideUpdate);
    return () => {
      socket.off("ride-status-updated", handleRideUpdate);
      socket.off("booking-updated", handleRideUpdate);
    };
  }, [socket, queryClient, queryKey]);

  const bookingsSource = data?.bookings;
  const allBookings = useMemo(
    () => (hasActiveRide ? [] : bookingsSource || []),
    [hasActiveRide, bookingsSource],
  );

  const counts = useMemo(() => {
    const c = { all: allBookings.length, Cash: 0, Online: 0 };
    allBookings.forEach((b) => {
      if (b.paymentMethod === "Cash") c.Cash += 1;
      else if (b.paymentMethod === "Online") c.Online += 1;
    });
    return c;
  }, [allBookings]);

  const stats = useMemo(() => {
    const total = allBookings.reduce(
      (s, b) => s + (Number(b.estimatedFare) || 0),
      0,
    );
    const dist = allBookings
      .filter((b) => b.distance != null)
      .map((b) => Number(b.distance));
    const avg = dist.length ? dist.reduce((s, d) => s + d, 0) / dist.length : 0;
    return { total, avg };
  }, [allBookings]);

  const bookings = useMemo(() => {
    const list =
      payTab === "all"
        ? [...allBookings]
        : allBookings.filter((b) => b.paymentMethod === payTab);
    if (sort === "fare")
      list.sort(
        (a, b) =>
          (Number(b.estimatedFare) || 0) - (Number(a.estimatedFare) || 0),
      );
    else if (sort === "distance")
      list.sort(
        (a, b) =>
          (a.distance ?? Number.MAX_SAFE_INTEGER) -
          (b.distance ?? Number.MAX_SAFE_INTEGER),
      );
    else
      list.sort(
        (a, b) =>
          new Date(b.createdAt || b.pickupDateTime) -
          new Date(a.createdAt || a.pickupDateTime),
      );
    const q = debouncedSearch.trim().toLowerCase();
    if (!q) return list;
    // Trip types are stored with spaces ("One Way", "Round Trip",
    // "Airport Pickup", "Airport Drop"), so strip spaces/hyphens on both
    // sides — "oneway" and "roundtrip" must match too.
    const norm = (s) =>
      String(s || "")
        .toLowerCase()
        .replace(/[\s_-]+/g, "");
    const nq = norm(q);
    return list.filter(
      (b) =>
        norm(b.pickup?.address).includes(nq) ||
        norm(b.drop?.address).includes(nq) ||
        String(b._id || "")
          .toLowerCase()
          .includes(q) ||
        norm(b.customer?.name).includes(nq) ||
        norm(b.tripType).includes(nq),
    );
  }, [allBookings, payTab, sort, debouncedSearch]);

  // Visiting marks everything seen (clears the sidebar badge), including
  // arrivals streaming in while open. New arrivals flash for 3s so the
  // driver spots them instantly — same concept as admin queues.
  useMarkFeedSeen(
    queryKey,
    mode === "mine" ? [] : bookings.map((b) => b._id)
  );
  const isFresh = useFreshIds(bookings.map((b) => b._id));
  const freshRow = (b) =>
    isFresh(b._id) ? "bg-emerald-500/10 animate-pulse" : "";

  // Keep the page in range when filters shrink the result set.
  const totalPages = Math.max(1, Math.ceil(bookings.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageRows = useMemo(
    () => bookings.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE),
    [bookings, safePage],
  );

  // Any filter change resets to the first page.
  useEffect(() => {
    setPage(1);
  }, [payTab, sort, debouncedSearch]);

  if (isError) {
    return (
      <ErrorState
        message={error?.message || "Failed to load bookings"}
        onRetry={refetch}
      />
    );
  }

  const formatDateTime = (dateStr) => {
    if (!dateStr) return "N/A";
    const d = new Date(dateStr);
    return d.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const openBooking = (id) => navigate(`/driver/bookings/${id}`);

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
        className={`inline-flex items-center gap-1 rounded-[3px] border px-1.5 py-0.5 text-[10px] font-semibold ${
          round
            ? "border-ed-wine/25 bg-ed-wine/[0.06] text-ed-wine"
            : "border-ed-rule bg-ed-parchment/60 text-ed-ink-soft/80"
        }`}
      >
        {round ? <Repeat size={11} /> : <ArrowRight size={11} />}
        {type || "One Way"}
      </span>
    );
  };

  // Table view columns — same data and actions as the cards.
  const bookingColumns = [
    {
      header: "Booking",
      cell: (b) => (
        <div className="min-w-[130px]">
          <p className="font-mono text-[11px] text-ed-ink-soft/50">
            #{b._id?.slice(-6).toUpperCase()}
          </p>
          <p className="text-[11px] text-ed-ink-soft/50 mt-0.5 whitespace-nowrap">
            {formatBookedOn(b.createdAt)}
          </p>
        </div>
      ),
    },
    {
      header: "Route",
      cell: (b) => (
        <div className="min-w-[180px] max-w-[260px]">
          <p
            className="text-[12px] text-ed-ink truncate"
            title={b.pickup?.address}
          >
            <span className="text-emerald-700 font-bold">↑ </span>
            {b.pickup?.address || "N/A"}
          </p>
          <p
            className="text-[12px] text-ed-ink-soft/70 truncate mt-1"
            title={b.drop?.address}
          >
            <span className="text-red-700 font-bold">↓ </span>
            {b.drop?.address || "N/A"}
          </p>
        </div>
      ),
    },
    {
      header: "Customer",
      cell: (b) => (
        <div className="min-w-[120px] max-w-[180px]">
          <p className="text-[13px] font-semibold text-ed-ink truncate">
            {b.customer?.name || b.guestName || "Guest"}
          </p>
          <p className="text-[11px] text-ed-ink-soft/50 truncate">
            {b.customer?.phone || b.guestPhone || ""}
          </p>
        </div>
      ),
    },
    {
      header: "Type",
      cell: (b) => <TripTypeBadge type={b.tripType} />,
    },
    ...(showStatus
      ? [
          {
            header: "Status",
            cell: (b) => (
              <BookingStatusBadge status={b.bookingStatus} size="sm" />
            ),
          },
        ]
      : []),
    {
      header: "Fare",
      tdClassName: "text-right",
      thClassName: "text-right",
      cell: (b) => (
        <span className="font-editorial text-[13px] font-semibold text-ed-ink tabular-nums whitespace-nowrap">
          ₹{(b.estimatedFare ?? 0).toLocaleString("en-IN")}
        </span>
      ),
    },
    {
      header: "Pickup At",
      cell: (b) => (
        <span className="text-[12px] text-ed-ink-soft/70 whitespace-nowrap">
          {formatDateTime(b.pickupDateTime)}
        </span>
      ),
    },
    {
      header: "",
      tdClassName: "text-right",
      cell: (b) => {
        const acting = acceptingId === b._id || rejectMutation.isPending;
        return (
          <span className="inline-flex items-center justify-end gap-1.5">
            <button
              onClick={() => openBooking(b._id)}
              title="View details"
              aria-label={`View booking ${b._id?.slice(-6)}`}
              className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-[5px] border border-ed-rule bg-ed-canvas text-ed-ink-soft transition-colors hover:bg-ed-parchment hover:text-ed-ink"
            >
              <Eye size={14} />
            </button>
            {canAct(b) && (
              <>
                <button
                  onClick={() => handleAccept(b._id)}
                  disabled={acting}
                  title="Accept request"
                  aria-label={`Accept booking ${b._id?.slice(-6)}`}
                  className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-[5px] bg-ed-wine text-ed-canvas transition-colors hover:bg-ed-ink disabled:opacity-50"
                >
                  {acceptingId === b._id ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <Check size={14} />
                  )}
                </button>
                <button
                  onClick={() => rejectMutation.mutate(b._id)}
                  disabled={acting}
                  title="Reject request"
                  aria-label={`Reject request ${b._id?.slice(-6)}`}
                  className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-[5px] border border-red-300 bg-ed-canvas text-red-700 transition-colors hover:bg-red-50 disabled:opacity-50"
                >
                  <Ban size={14} />
                </button>
              </>
            )}
          </span>
        );
      },
    },
  ];

  return (
    <Motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="min-w-0 space-y-3.5"
    >
      {/* ── Compact header: title row + inline figures ─────────── */}
      <div className="border-b border-ed-rule pb-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 flex-col gap-1 sm:flex-row sm:items-center sm:gap-2.5">
            <h1 className="min-w-0 font-editorial text-xl font-semibold leading-tight text-ed-ink sm:text-2xl">
              {title}
            </h1>
            <span className="inline-flex shrink-0 items-center gap-1.5 text-[11px] font-medium text-ed-wine">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-ed-wine/50 opacity-60" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-ed-wine" />
              </span>
              {eyebrow}
            </span>
          </div>

          <button
            onClick={() => refetch()}
            disabled={isFetching}
            title={liveSubtitle}
            className="inline-flex min-h-[36px] shrink-0 items-center justify-center gap-1.5 rounded-[6px] border border-ed-rule bg-ed-canvas px-2.5 py-1.5 text-[12px] font-semibold text-ed-ink-soft transition-colors hover:bg-ed-parchment hover:text-ed-ink disabled:opacity-60 sm:min-h-0"
          >
            <RefreshCw size={13} className={isFetching ? "animate-spin" : ""} />
            <span>{isFetching ? "Refreshing…" : "Refresh"}</span>
          </button>
        </div>

        <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="line-clamp-2 text-[11px] text-ed-ink-soft/60 sm:max-w-[58%] sm:truncate">
            {isLoading ? "Finding rides near you…" : subtitle}
          </p>
          <dl className="grid shrink-0 grid-cols-3 divide-x divide-ed-rule overflow-hidden rounded-[6px] border border-ed-rule bg-ed-canvas sm:w-auto">
            {[
              { value: isLoading ? "–" : allBookings.length, label: "open", tone: "text-ed-ink" },
              {
                value: isLoading ? "–" : `₹${stats.total.toLocaleString("en-IN")}`,
                label: "value",
                tone: "text-ed-wine",
              },
              {
                value: isLoading ? "–" : `${stats.avg.toFixed(0)} km`,
                label: "avg trip",
                tone: "text-ed-ink",
              },
            ].map((s) => (
              <div
                key={s.label}
                className="flex min-w-0 flex-col items-center gap-0.5 px-2 py-1.5 sm:flex-row sm:items-baseline sm:gap-1.5 sm:px-3"
              >
                <dd className={`font-editorial text-[15px] font-semibold leading-none tabular-nums ${s.tone}`}>
                  {s.value}
                </dd>
                <dt className="truncate text-[10px] uppercase tracking-[0.1em] text-ed-ink-soft/50">
                  {s.label}
                </dt>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {hasActiveRide && (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-[8px] border border-amber-500/30 bg-amber-500/[0.06] px-3.5 py-2.5">
          <span className="inline-flex min-w-0 items-center gap-2 text-[12px] text-ed-ink">
            <Ban size={14} className="shrink-0 text-amber-700" />
            <span className="truncate">
              <span className="font-semibold">Active ride</span>
              <span className="text-ed-ink-soft/70">
                {" "}· {displayStatus(activeRide.bookingStatus)} — new requests paused
              </span>
            </span>
          </span>
          <button
            onClick={() => navigate("/driver/ride")}
            className="ml-auto inline-flex shrink-0 items-center gap-1 rounded-[5px] bg-ed-wine px-3 py-1.5 text-[11px] font-semibold text-ed-canvas transition-colors hover:bg-ed-ink"
          >
            Current ride <ArrowRight size={12} />
          </button>
        </div>
      )}

      {/* ── One toolbar row: search, payment filter, sort, view ─── */}
      {!isLoading && !hasActiveRide && allBookings.length > 0 && (
        <div className="flex flex-col gap-2 lg:flex-row lg:items-center min-w-0">
          <div className="relative min-w-0 flex-1">
            <SearchBar
              value={search}
              onChange={setSearch}
              placeholder="Search pickup, drop, booking ID, customer, trip type…"
            />
            {isFetching && !isLoading && (
              <span
                className="pointer-events-none absolute right-11 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin rounded-full border-2 border-ed-rule border-t-ed-wine"
                aria-label="Refreshing"
              />
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <div
              className="flex gap-1 overflow-x-auto rounded-[6px] border border-ed-rule bg-ed-canvas p-1 min-w-0"
              role="tablist"
              aria-label="Filter by payment"
            >
              {PAY_TABS.map((t) => (
                <button
                  key={t.id}
                  role="tab"
                  aria-selected={payTab === t.id}
                  onClick={() => setPayTab(t.id)}
                  className={`inline-flex min-h-[32px] items-center justify-center gap-1.5 whitespace-nowrap rounded-[5px] px-3 py-1 text-[12px] font-semibold transition-colors ${
                    payTab === t.id
                      ? "bg-ed-wine text-ed-canvas"
                      : "text-ed-ink-soft hover:bg-ed-parchment hover:text-ed-ink"
                  }`}
                >
                  {t.label}
                  <span
                    className={`rounded-[3px] px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${
                      payTab === t.id ? "bg-ed-canvas/20 text-ed-canvas" : "bg-ed-parchment text-ed-ink-soft/70"
                    }`}
                  >
                    {counts[t.id] ?? 0}
                  </span>
                </button>
              ))}
            </div>

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              aria-label="Sort bookings"
              className="min-h-[36px] rounded-[6px] border border-ed-rule bg-ed-canvas px-2.5 py-1 text-[12px] font-medium text-ed-ink-soft outline-none focus:border-ed-wine focus:ring-2 focus:ring-ed-wine/20"
            >
              {SORTS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>

            <div className="shrink-0">
              <ViewToggle view={view} onChange={changeView} />
            </div>
          </div>

          {debouncedSearch && (
            <p className="text-[11px] text-ed-ink-soft/70 lg:hidden" role="status">
              <span className="font-semibold text-ed-ink">{bookings.length}</span>{" "}
              result{bookings.length === 1 ? "" : "s"} for{" "}
              <span className="font-semibold text-ed-wine">“{debouncedSearch}”</span>
            </p>
          )}
        </div>
      )}

      {/* ── Feed ────────────────────────────────────────────────── */}
      {isLoading ? (
        <TableSkeleton rows={5} cols={5} />
      ) : bookings.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title={
            hasActiveRide
              ? "Paused while you ride"
              : debouncedSearch
                ? "No matching rides"
                : payTab === "all"
                  ? emptyTitle
                  : `No ${payTab} rides right now`
          }
          description={
            hasActiveRide
              ? "Finish your current ride to see new requests."
              : debouncedSearch
                ? `Nothing matches “${debouncedSearch}”. Try a place, ID, name, or trip type (one way, round trip).`
                : payTab === "all"
                  ? emptyDescription
                  : "Try another payment filter or refresh the feed."
          }
          action={
            debouncedSearch && !hasActiveRide ? (
              <button
                onClick={() => setSearch("")}
                className="rounded-[6px] border border-ed-rule bg-ed-canvas px-4 py-2 min-h-[40px] text-[12px] font-semibold text-ed-ink-soft transition-colors hover:bg-ed-parchment hover:text-ed-ink"
              >
                Clear search
              </button>
            ) : undefined
          }
        />
      ) : view === "cards" ? (
        <div className="grid gap-2 w-full max-w-full">
          {pageRows.map((b, i) => (
            <Motion.article
              key={b._id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(i * 0.05, 0.3), duration: 0.32 }}
              className={`group relative overflow-hidden rounded-[10px] border bg-ed-canvas transition-colors min-w-0 ${
                isFresh(b._id)
                  ? "border-ed-wine/50 bg-ed-parchment/50"
                  : "border-ed-rule hover:border-ed-wine/40"
              }`}
            >
              <div className="relative flex min-w-0 flex-col gap-2.5 p-3 sm:flex-row sm:items-center sm:gap-5 sm:px-3.5 sm:py-3">
                {/* ── Route side ── */}
                <div className="min-w-0 flex-1">
                  <div className="mb-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 min-w-0">
                    {mode !== "mine" && isFresh(b._id) && (
                      <span className="inline-flex items-center gap-1 rounded-[3px] border border-ed-wine/25 bg-ed-wine/[0.06] px-1.5 py-0.5 text-[10px] font-semibold text-ed-wine">
                        New
                      </span>
                    )}
                    <TripTypeBadge type={b.tripType} />
                    {showStatus && (
                      <BookingStatusBadge status={b.bookingStatus} size="sm" />
                    )}
                    <span className="inline-flex items-center gap-1 text-[11px] text-ed-ink-soft/50">
                      <Clock size={11} /> {formatDateTime(b.pickupDateTime)}
                    </span>
                    <span
                      className="inline-flex items-center gap-1 text-[11px] text-ed-ink-soft/50"
                      title={`Booked ${formatBookedOn(b.createdAt)}`}
                    >
                      <Calendar size={11} /> {formatBookedOn(b.createdAt)}
                    </span>
                  </div>

                  <div className="relative space-y-1 pl-3.5 min-w-0">
                    <span
                      aria-hidden
                      className="absolute left-[3px] top-[6px] bottom-[6px] w-px bg-ed-rule"
                    />
                    <div className="relative min-w-0 flex items-baseline gap-2">
                      <span
                        aria-hidden
                        className="absolute -left-3.5 mt-[4px] h-[7px] w-[7px] rounded-full bg-emerald-600"
                      />
                      <p
                        className="truncate text-[13px] font-medium text-ed-ink"
                        title={b.pickup?.address}
                      >
                        {b.pickup?.address || "N/A"}
                      </p>
                    </div>
                    <div className="relative min-w-0 flex items-baseline gap-2">
                      <span
                        aria-hidden
                        className="absolute -left-3.5 mt-[4px] h-[7px] w-[7px] rounded-full border border-ed-wine bg-ed-canvas"
                      />
                      <p
                        className="truncate text-[13px] text-ed-ink-soft/80"
                        title={b.drop?.address}
                      >
                        {b.drop?.address || "N/A"}
                      </p>
                    </div>
                  </div>

                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-ed-ink-soft/70">
                    <span className="inline-flex items-center gap-1">
                      <Navigation size={11} className="shrink-0 text-ed-ink-soft/40" />
                      {b.distance != null
                        ? `${Number(b.distance).toFixed(1)} km`
                        : "—"}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Wallet size={11} className="shrink-0 text-ed-ink-soft/40" />
                      {b.paymentMethod || "Cash"}
                    </span>
                    {(b.customer?.name || b.guestName) && (
                      <span className="inline-flex max-w-full items-center gap-1">
                        <User size={11} className="shrink-0 text-ed-ink-soft/40" />
                        <span className="truncate">{b.customer?.name || b.guestName}</span>
                      </span>
                    )}
                    {b.vehicleType?.name && (
                      <span className="inline-flex max-w-full items-center gap-1">
                        <Car size={11} className="shrink-0 text-ed-ink-soft/40" />
                        <span className="truncate">{b.vehicleType.name}</span>
                      </span>
                    )}
                    <span className="font-mono text-[10px] text-ed-ink-soft/40">
                      #{b._id?.slice(-6).toUpperCase()}
                    </span>
                  </div>
                </div>

                {/* ── Fare + actions. Mobile gets a fare line and a full-width
                     three-up action bar (finger-sized targets); sm+ keeps the
                     compact side rail. ── */}
                <div className="flex w-full shrink-0 flex-col gap-2 border-t border-ed-rule pt-2.5 sm:w-[300px] sm:items-end sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0">
                  <div className="flex w-full min-w-0 items-baseline justify-between gap-2 sm:w-auto sm:flex-col sm:items-end sm:justify-start sm:gap-0 sm:text-right">
                    <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-ed-ink-soft/50">
                      Est. fare
                    </span>
                    <p className="font-editorial text-lg font-semibold leading-tight tabular-nums text-ed-ink">
                      ₹{Number(b.estimatedFare ?? 0).toLocaleString("en-IN")}
                    </p>
                  </div>
                  <div className="flex w-full shrink-0 flex-wrap gap-1.5 sm:w-auto">
                    <button
                      onClick={() => openBooking(b._id)}
                      title="View details"
                      aria-label={`View booking ${b._id?.slice(-6)}`}
                      className="inline-flex min-h-[34px] flex-1 items-center justify-center gap-1 rounded-[5px] border border-ed-rule bg-ed-canvas px-2 py-1 text-[11px] font-semibold text-ed-ink-soft transition-colors hover:bg-ed-parchment hover:text-ed-ink sm:flex-none"
                    >
                      <Eye size={12} />
                      <span className="min-w-0 truncate">{actionLabel}</span>
                    </button>
                    {canAct(b) && (
                      <button
                        onClick={() => handleAccept(b._id)}
                        disabled={
                          acceptingId === b._id || rejectMutation.isPending
                        }
                        title="Accept request"
                        aria-label={`Accept booking ${b._id?.slice(-6)}`}
                        className="inline-flex min-h-[34px] flex-1 items-center justify-center gap-1 rounded-[5px] bg-ed-wine px-2 py-1 text-[11px] font-semibold text-ed-canvas transition-colors hover:bg-ed-ink disabled:opacity-50 sm:flex-none"
                      >
                        {acceptingId === b._id ? (
                          <Loader2 size={12} className="animate-spin" />
                        ) : (
                          <Check size={12} />
                        )}
                        <span>Accept</span>
                      </button>
                    )}
                    {canAct(b) && (
                      <button
                        onClick={() => rejectMutation.mutate(b._id)}
                        disabled={
                          rejectMutation.isPending || acceptingId === b._id
                        }
                        title="Reject request — it stays open for other drivers"
                        aria-label={`Reject request ${b._id?.slice(-6)}`}
                        className="inline-flex min-h-[34px] flex-1 items-center justify-center gap-1 rounded-[5px] border border-red-300 bg-ed-canvas px-2 py-1 text-[11px] font-semibold text-red-700 transition-colors hover:bg-red-50 disabled:opacity-50 sm:flex-none"
                      >
                        <Ban size={12} />
                        <span>Reject</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </Motion.article>
          ))}
        </div>
      ) : (
        <GlassTable
          columns={bookingColumns}
          rows={pageRows}
          rowKey={(b) => b._id}
          density="compact"
          rowClassName={freshRow}
        />
      )}

      {/* Paging — the queue can hold dozens of rides, and rendering all of
          them made the page several thousand pixels tall. */}
      {!isLoading && bookings.length > PAGE_SIZE && (
        <div className="flex flex-col items-center gap-2 sm:flex-row sm:justify-between">
          <p className="text-[11px] text-ed-ink-soft/60 tabular-nums">
            Showing {(safePage - 1) * PAGE_SIZE + 1}–
            {Math.min(safePage * PAGE_SIZE, bookings.length)} of {bookings.length}
          </p>
          <Pagination
            page={safePage}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        </div>
      )}
    </Motion.div>
  );
};

export default DriverBookingFeed;
