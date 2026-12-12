import React from "react";
import {
  ArrowRight,
  Repeat,
  ShieldCheck,
  ShieldAlert,
  Clock3,
  RefreshCw,
  ChevronDown,
  Car,
  User,
  MapPin,
  Wallet,
  Clock,
  Calendar,
  Eye,
  Copy,
  Check,
  Mail,
  Phone,
  Navigation,
} from "lucide-react";
import { motion as Motion } from "framer-motion";
import { BookingStatusBadge } from "../../utils/bookingStatus";
import { fareTotal } from "../../utils/bookingStatusMeta";
import { useCopyBooking } from "../../utils/bookingText";
import { formatTripDuration } from "../../utils/formatDuration";
import Modal from "../../components/shared/Modal";
import SearchBar from "../../components/shared/SearchBar";
import ViewToggle from "../../components/shared/ViewToggle";
import {
  formatDateTime,
  customerName,
  customerPhone,
  customerEmail,
} from "./bookingUtils";

export const TripTypeBadge = ({ type }) => {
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

const APPROVAL_STYLES = {
  Approved: "bg-emerald-500/10 text-emerald-700 border-emerald-600/25",
  "Pending Approval": "bg-amber-500/10 text-amber-700 border-amber-600/25",
  Rejected: "bg-rose-500/10 text-rose-700 border-rose-600/25",
};

const APPROVAL_ICONS = {
  Approved: ShieldCheck,
  "Pending Approval": Clock3,
  Rejected: ShieldAlert,
};

export const ApprovalBadge = ({ value }) => {
  const v = value || "Approved";
  const Icon = APPROVAL_ICONS[v] || ShieldCheck;
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[4px] text-[11px] font-semibold border whitespace-nowrap ${
        APPROVAL_STYLES[v] || APPROVAL_STYLES.Approved
      }`}
    >
      <Icon size={11} />
      {v}
    </span>
  );
};

// Compact console header shared by all four booking queues. One rule under
// the masthead, figures in a divided strip that stays visible on phones.
// `wideStats` lays the strip out as six columns instead of three.
const QueueMasthead = ({
  icon: Icon,
  eyebrow,
  title,
  subtitle,
  stats = [],
  loading,
  refreshing,
  onRefresh,
  wideStats = false,
}) => (
  <div className="border-b border-ed-rule pb-3">
    <div className="flex items-start justify-between gap-3">
      <div className="flex min-w-0 flex-col gap-1 sm:flex-row sm:items-center sm:gap-2.5">
        <h1 className="min-w-0 font-editorial text-xl font-semibold leading-tight text-ed-ink sm:text-2xl">
          {title}
        </h1>
        <span className="inline-flex shrink-0 items-center gap-1.5 text-[11px] font-medium text-ed-wine">
          {Icon && <Icon size={12} />}
          {eyebrow}
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-ed-wine/50 opacity-60" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-ed-wine" />
          </span>
        </span>
      </div>

      {onRefresh && (
        <button
          onClick={onRefresh}
          disabled={refreshing}
          className="inline-flex min-h-[36px] shrink-0 items-center justify-center gap-1.5 rounded-[6px] border border-ed-rule bg-ed-canvas px-2.5 py-1.5 text-[12px] font-semibold text-ed-ink-soft transition-colors hover:bg-ed-parchment hover:text-ed-ink disabled:opacity-60 sm:min-h-0"
        >
          <RefreshCw size={13} className={refreshing ? "animate-spin" : ""} />
          <span>{refreshing ? "Refreshing…" : "Refresh"}</span>
        </button>
      )}
    </div>

    <div
      className={`mt-2 flex flex-col gap-2 ${
        wideStats ? "" : "sm:flex-row sm:items-center sm:justify-between"
      }`}
    >
      {subtitle && (
        <p className="line-clamp-2 text-[11px] text-ed-ink-soft/60 sm:max-w-[58%] sm:truncate">
          {subtitle}
        </p>
      )}
      <dl
        className={`grid gap-px overflow-hidden rounded-[6px] border border-ed-rule bg-ed-rule ${
          wideStats
            ? "w-full grid-cols-3 lg:grid-cols-6"
            : "w-full grid-cols-3 sm:flex sm:w-auto"
        }`}
      >
        {stats.map((s) => (
          <div
            key={s.label}
            className="flex min-w-0 flex-col items-center gap-0.5 bg-ed-canvas px-2 py-1.5 sm:flex-row sm:items-baseline sm:gap-1.5 sm:px-3"
          >
            <dd
              className={`font-editorial text-[15px] font-semibold leading-none tabular-nums ${
                loading ? "text-ed-ink-soft/40" : s.accent || "text-ed-ink"
              }`}
            >
              {loading ? "–" : s.value}
            </dd>
            <dt className="inline-flex min-w-0 items-center gap-1 truncate text-[10px] uppercase tracking-[0.08em] text-ed-ink-soft/50">
              {s.icon && <s.icon size={10} className="hidden shrink-0 sm:block" />}
              {s.label}
            </dt>
          </div>
        ))}
      </dl>
    </div>
  </div>
);

// Three-stat live queue (the two "requests" pages) with a refresh action.
export const QueueHero = (props) => <QueueMasthead {...props} />;

// Six-stat full queue (the two "all bookings" pages) — same masthead, wider strip.
export const QueueHeader = (props) => <QueueMasthead {...props} wideStats />;

// Search + vehicle filter + view toggle shared by all booking queues.
export const QueueToolbar = ({
  search,
  onSearch,
  searchPlaceholder,
  view,
  onViewChange,
  vehicleTypes = [],
  vehicleType,
  onVehicleType,
  fetching,
  loading,
}) => (
  <div className="flex flex-col sm:flex-row gap-2 sm:items-center">
    <div className="relative flex-1 min-w-0">
      <SearchBar
        value={search}
        onChange={onSearch}
        placeholder={searchPlaceholder}
      />
      {fetching && !loading && (
        <span
          className="absolute right-11 top-1/2 -translate-y-1/2 w-4 h-4 border-2 border-ed-rule border-t-ed-wine rounded-full animate-spin pointer-events-none"
          aria-label="Searching"
        />
      )}
    </div>
    <div className="flex items-center gap-2 shrink-0">
      <ViewToggle view={view} onChange={onViewChange} />
      {vehicleTypes.length > 0 && (
        <>
          <label className="text-[12px] font-medium text-ed-ink-soft/70 hidden sm:inline">
            Vehicle
          </label>
          <div className="relative flex-1 sm:flex-none">
            <select
              value={vehicleType}
              onChange={(e) => onVehicleType(e.target.value)}
              className="w-full sm:w-auto appearance-none bg-ed-canvas border border-ed-rule text-ed-ink text-[12px] font-medium rounded-[6px] pl-3 pr-9 py-2.5 min-h-[44px] outline-none cursor-pointer hover:border-ed-ink/30 focus:border-ed-wine focus:ring-2 focus:ring-ed-wine/10 transition"
            >
              <option value="">All Types</option>
              {vehicleTypes.map((v) => (
                <option key={v._id} value={v._id} className="bg-ed-canvas text-ed-ink">
                  {v.name}
                </option>
              ))}
            </select>
            <ChevronDown
              size={14}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-ed-ink-soft/60 pointer-events-none"
            />
          </div>
        </>
      )}
    </div>
  </div>
);

// Scrollable filter strip: one white box, hairline border, wine for the
// selected pill.
export const QueueTabs = ({ label, options, value, onChange }) => (
  <div
    className="flex gap-1 rounded-[8px] border border-ed-rule bg-ed-canvas p-1 overflow-x-auto min-w-0"
    role="tablist"
    aria-label={label}
  >
    {options.map((o) => {
      const active = value === o.value;
      return (
        <button
          key={o.value || "all"}
          role="tab"
          aria-selected={active}
          onClick={() => onChange(o.value)}
          className={`whitespace-nowrap rounded-[5px] px-3 py-1.5 min-h-[34px] text-[12px] font-medium transition-colors ${
            active
              ? "bg-ed-wine text-ed-canvas"
              : "text-ed-ink-soft/70 hover:bg-ed-parchment hover:text-ed-ink"
          }`}
        >
          {o.label}
          {o.count != null && (
            <span className={`ml-1.5 tabular-nums ${active ? "text-ed-canvas/70" : "text-ed-ink-soft/45"}`}>
              {o.count}
            </span>
          )}
        </button>
      );
    })}
  </div>
);

// Shared driver cell: assigned name or the "Driver Not Assigned" fallback.
// Pages spread it as `{ header: "Driver", cell: (b) => <DriverCell b={b} /> }`.
export const DriverCell = ({ b }) => (
  <div className="min-w-[130px] max-w-[190px]">
    {b.driver?.user?.name ? (
      <>
        <p className="text-[13px] font-semibold text-ed-ink truncate">{b.driver.user.name}</p>
        <p className="text-[11px] text-ed-ink-soft/60 truncate">{b.driver.user.phone || ""}</p>
      </>
    ) : (
      <p className="text-[12px] text-ed-ink-soft/50 italic whitespace-nowrap">Not assigned</p>
    )}
  </div>
);

// Left (route) side of a queue card: one meta line, a two-line timeline and
// one inline detail line. `leading` lets a page put its status badge into the
// meta line instead of stacking a second padded block above it.
export const BookingRouteSide = ({ b, showApproval, leading }) => {
  const bookedShort = b.createdAt
    ? new Date(b.createdAt).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
      })
    : "N/A";

  return (
    <div className="min-w-0 p-3">
      <div className="mb-1.5 flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
        {leading}
        <TripTypeBadge type={b.tripType} />
        {showApproval && <ApprovalBadge value={b.approvalStatus} />}
        <span className="font-editorial-mono text-[11px] text-ed-ink-soft/50">
          #{b._id?.slice(-6).toUpperCase()}
        </span>
        <span className="inline-flex items-center gap-1 text-[11px] text-ed-ink-soft/50">
          <Clock size={11} /> {formatDateTime(b.pickupDateTime)}
        </span>
        <span
          className="inline-flex items-center gap-1 text-[11px] text-ed-ink-soft/50"
          title={`Booked ${formatDateTime(b.createdAt)}`}
        >
          <Calendar size={11} />
          <span className="md:hidden">Booked {bookedShort}</span>
          <span className="hidden md:inline">Booked {formatDateTime(b.createdAt)}</span>
        </span>
      </div>

      <div className="relative space-y-1 pl-3.5 min-w-0">
        <span aria-hidden className="absolute left-[3px] top-[6px] bottom-[6px] w-px bg-ed-rule" />
        <div className="relative min-w-0">
          <span
            aria-hidden
            className="absolute -left-3.5 mt-[4px] h-[7px] w-[7px] rounded-full bg-ed-wine"
          />
          <p className="truncate text-[13px] font-medium text-ed-ink" title={b.pickup?.address}>
            {b.pickup?.address || "N/A"}
          </p>
        </div>
        <div className="relative min-w-0">
          <span
            aria-hidden
            className="absolute -left-3.5 mt-[4px] h-[7px] w-[7px] rounded-full border border-ed-wine bg-ed-canvas"
          />
          <p className="truncate text-[13px] text-ed-ink-soft/80" title={b.drop?.address}>
            {b.drop?.address || "N/A"}
          </p>
        </div>
      </div>

      <div className="mt-1.5 flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-ed-ink-soft/70">
        <span className="inline-flex min-w-0 max-w-full items-center gap-1">
          <User size={11} className="shrink-0 text-ed-ink-soft/40" />
          <span className="truncate">
            {customerName(b)}
            {customerPhone(b) ? ` · ${customerPhone(b)}` : ""}
          </span>
        </span>
        {b.distance != null && (
          <span className="inline-flex items-center gap-1">
            <MapPin size={11} className="shrink-0 text-ed-ink-soft/40" />
            {Number(b.distance).toFixed(1)} km
          </span>
        )}
        {b.paymentMethod && (
          <span className="inline-flex items-center gap-1">
            <Wallet size={11} className="shrink-0 text-ed-ink-soft/40" />
            {b.paymentMethod}
          </span>
        )}
        {(b.vehicleType?.name || b.driver?.vehicleType?.name) && (
          <span className="inline-flex min-w-0 max-w-full items-center gap-1">
            <Car size={11} className="shrink-0 text-ed-ink-soft/40" />
            <span className="truncate">
              {b.vehicleType?.name || b.driver?.vehicleType?.name}
            </span>
          </span>
        )}
      </div>
    </div>
  );
};

// Right (fare) rail of a queue card; action buttons go in as children and are
// laid out as an equal two-column grid so labels stay readable on phones too.
export const BookingFareRail = ({ b, children }) => (
  <div className="flex w-full min-w-0 shrink-0 flex-col gap-2 border-t border-ed-rule px-3 py-2.5 sm:w-[252px] sm:border-l sm:border-t-0 sm:px-3.5">
    {b?.estimatedFare != null && (
      <div className="flex min-w-0 items-baseline justify-between gap-2 sm:flex-col sm:items-end sm:gap-0">
        <span className="text-[10px] font-semibold uppercase tracking-[0.1em] text-ed-ink-soft/50">
          Est. fare
        </span>
        <p className="font-editorial text-lg font-semibold leading-tight tabular-nums text-ed-ink">
          ₹{(b.estimatedFare ?? 0).toLocaleString("en-IN")}
        </p>
      </div>
    )}
    <div className="grid w-full grid-cols-2 gap-1.5">{children}</div>
  </div>
);

const railBtn =
  "inline-flex w-full items-center justify-center gap-1 px-2 py-1 min-h-[36px] rounded-[5px] text-[11px] font-semibold transition-colors disabled:opacity-50";

export const RailDetailsBtn = ({ onClick }) => (
  <button
    onClick={onClick}
    aria-label="View details"
    className={`${railBtn} bg-ed-canvas border border-ed-rule text-ed-ink-soft hover:border-ed-ink/30 hover:text-ed-ink`}
  >
    <Eye size={13} />
    <span>Details</span>
  </button>
);

const RAIL_TONES = {
  primary: "bg-ed-wine text-ed-canvas hover:bg-ed-ink",
  emerald:
    "bg-emerald-500/10 border border-emerald-600/25 text-emerald-700 hover:bg-emerald-500/15",
  amber:
    "bg-amber-500/10 border border-amber-600/25 text-amber-700 hover:bg-amber-500/15",
  red: "bg-rose-500/10 border border-rose-600/25 text-rose-700 hover:bg-rose-500/15",
  ghost:
    "bg-ed-canvas border border-ed-rule text-ed-ink-soft hover:border-ed-ink/30 hover:text-ed-ink",
};

// Card-rail action button. Full width inside the rail grid with its label
// always visible (phones included). In table mode the same button renders
// icon-only, with `title`/`aria-label` carrying the meaning.
export const RailActionBtn = ({
  onClick,
  disabled,
  title,
  label,
  icon: Icon,
  tone = "ghost",
  rail = true,
}) => (
  <button
    onClick={onClick}
    disabled={disabled}
    title={title || label}
    aria-label={title || label}
    className={`${rail ? railBtn : "inline-flex items-center justify-center gap-1 rounded-[5px] p-2 min-h-[34px] min-w-[34px] text-[11px] font-semibold transition-colors disabled:opacity-50"} ${
      RAIL_TONES[tone] || RAIL_TONES.ghost
    }`}
  >
    {/* `Icon &&` value-reference keeps no-unused-vars happy (this config
        has no jsx-uses-vars); also guards a missing icon prop. */}
    {Icon && <Icon size={13} />}
    {rail && <span>{label}</span>}
  </button>
);

const DetailSection = ({ title, icon: Icon, children, className = "" }) => (
  <div className={`border border-ed-rule rounded-[8px] bg-ed-canvas p-3.5 ${className}`}>
    <p className="flex items-center gap-1.5 text-[10px] font-semibold text-ed-ink-soft/60 mb-2">
      {Icon && <Icon size={12} />} {title}
    </p>
    {children}
  </div>
);

// Detail modal shared by all booking queues; footer actions via prop.
export const BookingDetailModal = ({ booking: b, onClose, footer }) => {
  const { copied, copyBooking } = useCopyBooking();
  const contactEmail = customerEmail(b);
  return (
    <Modal
      isOpen={!!b}
      onClose={onClose}
      title="Booking details"
      maxWidth="max-w-xl"
    >
      {b && (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <p className="font-editorial-mono text-[13px] font-semibold text-ed-ink">
              #{b._id?.slice(-8).toUpperCase()}
            </p>
            <div className="flex items-center gap-1.5 flex-wrap">
              <BookingStatusBadge status={b.bookingStatus} size="sm" />
              <ApprovalBadge value={b.approvalStatus} />
              <button
                onClick={() => copyBooking(b)}
                title="Copy booking details"
                aria-label="Copy booking details"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[36px] bg-ed-canvas border border-ed-rule text-ed-ink-soft rounded-[6px] text-[11px] font-semibold hover:border-ed-ink/30 hover:text-ed-ink transition-colors"
              >
                {copied ? (
                  <Check size={13} className="text-emerald-600" />
                ) : (
                  <Copy size={13} />
                )}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
          </div>

          {/* Customer */}
          <DetailSection title="Customer" icon={User}>
            <div className="flex flex-wrap gap-1.5">
              <span className="inline-flex items-center gap-1.5 bg-[#faf9f5] border border-ed-rule rounded-[4px] px-2.5 py-1.5 text-[12px] text-ed-ink min-w-0 max-w-full">
                <User size={12} className="text-ed-ink-soft/60 shrink-0" />
                <span className="truncate">{customerName(b)}</span>
              </span>
              {customerPhone(b) && (
                <a
                  href={`tel:${customerPhone(b)}`}
                  className="inline-flex items-center gap-1.5 bg-[#faf9f5] border border-ed-rule rounded-[4px] px-2.5 py-1.5 text-[12px] text-ed-ink hover:border-ed-wine/40 hover:text-ed-wine transition-colors"
                >
                  <Phone size={12} className="text-ed-ink-soft/60 shrink-0" /> {customerPhone(b)}
                </a>
              )}
              {contactEmail && (
                <span className="inline-flex items-center gap-1.5 bg-[#faf9f5] border border-ed-rule rounded-[4px] px-2.5 py-1.5 text-[12px] text-ed-ink min-w-0 max-w-full">
                  <Mail size={12} className="text-ed-ink-soft/60 shrink-0" />
                  <span className="truncate">{contactEmail}</span>
                </span>
              )}
            </div>
          </DetailSection>

          {/* Trip */}
          <DetailSection title="Trip" icon={Navigation} className="bg-[#faf9f5]">
            <div className="relative pl-4 space-y-2.5 text-[13px]">
              <span
                aria-hidden
                className="absolute left-[4px] top-1.5 bottom-1.5 w-px bg-gradient-to-b from-ed-wine via-ed-rule to-ed-ink/30"
              />
              <div className="relative min-w-0">
                <span
                  aria-hidden
                  className="absolute left-[-15px] top-1.5 w-[9px] h-[9px] rounded-full bg-ed-wine ring-4 ring-ed-wine/10"
                />
                <p className="text-ed-ink font-medium break-words">{b.pickup?.address}</p>
              </div>
              <div className="relative min-w-0">
                <span
                  aria-hidden
                  className="absolute left-[-15px] top-1.5 w-[9px] h-[9px] rounded-full bg-ed-ink ring-4 ring-ed-ink/10"
                />
                <p className="text-ed-ink font-medium break-words">{b.drop?.address}</p>
              </div>
            </div>
            <div className="mt-2.5 flex flex-wrap gap-1.5 text-[11px]">
              <span className="inline-flex items-center gap-1.5 bg-ed-canvas border border-ed-rule rounded-[4px] px-2 py-1 text-ed-ink-soft">
                <Clock size={11} className="text-ed-ink-soft/60 shrink-0" />
                {formatDateTime(b.pickupDateTime)}
              </span>
              <span className="inline-flex items-center gap-1.5 bg-ed-canvas border border-ed-rule rounded-[4px] px-2 py-1 text-ed-ink-soft">
                <Car size={11} className="text-ed-ink-soft/60 shrink-0" />
                {b.vehicleType?.name || b.driver?.vehicleType?.name || "—"}
              </span>
              <span className="inline-flex items-center gap-1.5 bg-ed-canvas border border-ed-rule rounded-[4px] px-2 py-1 text-ed-ink-soft">
                <Navigation size={11} className="text-ed-ink-soft/60 shrink-0" />
                {b.tripType || "One Way"}
                {b.distance != null ? ` · ${Number(b.distance).toFixed(1)} km` : ""}
              </span>
            </div>
          </DetailSection>

          {/* Fare & driver */}
          <div className="grid grid-cols-2 gap-2">
            <div className="bg-ed-parchment border border-ed-rule rounded-[8px] p-3">
              <p className="text-[11px] text-ed-ink-soft/60">Total fare</p>
              <p className="font-editorial font-semibold text-ed-ink text-lg leading-tight tabular-nums">
                ₹{fareTotal(b).toLocaleString("en-IN")}
              </p>
              <p className="text-[10px] text-ed-ink-soft/60 mt-0.5">
                Approx ₹{(b.estimatedFare ?? 0).toLocaleString("en-IN")} · {b.paymentMethod || "Cash"} · {b.paymentStatus || "Pending"}
              </p>
            </div>
            <div className="bg-[#faf9f5] border border-ed-rule rounded-[8px] p-3 min-w-0">
              <p className="text-[11px] text-ed-ink-soft/60">Driver</p>
              {b.driver?.user?.name ? (
                <>
                  <p className="font-semibold text-ed-ink text-sm truncate">{b.driver.user.name}</p>
                  <p className="text-[11px] text-ed-ink-soft/60 mt-0.5 truncate">{b.driver.user.phone || ""}</p>
                </>
              ) : (
                <p className="font-medium text-ed-ink-soft/50 text-sm italic">Not assigned</p>
              )}
            </div>
            <div className="bg-[#faf9f5] border border-ed-rule rounded-[8px] p-3">
              <p className="text-[11px] text-ed-ink-soft/60">Duration</p>
              <p className="font-medium text-ed-ink text-sm">{formatTripDuration(b.duration)}</p>
            </div>
            <div className="bg-[#faf9f5] border border-ed-rule rounded-[8px] p-3">
              <p className="text-[11px] text-ed-ink-soft/60">Booked on</p>
              <p className="font-medium text-ed-ink text-sm">{formatDateTime(b.createdAt)}</p>
            </div>
          </div>
          {b.customerNotes && (
            <p className="text-[12px] text-ed-ink-soft bg-[#faf9f5] border border-ed-rule rounded-[8px] p-3">
              <span className="font-semibold text-ed-ink">Note: </span>
              {b.customerNotes}
            </p>
          )}
          {footer}
        </div>
      )}
    </Modal>
  );
};

// Card shell shared by all booking queues. `highlight` flashes a newly
// arrived booking for a few seconds (ring + glow + pulse).
export const QueueCard = ({ index, children, highlight = false }) => (
  <Motion.article
    initial={{ opacity: 0, y: 14 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: Math.min(index * 0.05, 0.3), duration: 0.32 }}
    className={`group relative overflow-hidden bg-ed-canvas rounded-[10px] border transition-all duration-300 min-w-0 ${
      highlight
        ? "border-ed-wine/60 shadow-[0_0_0_3px_rgba(128,0,0,0.08)] animate-pulse"
        : "border-ed-rule hover:border-ed-ink/25 hover:shadow-[0_8px_30px_rgba(26,26,26,0.06)]"
    }`}
  >
    <span
      aria-hidden
      className="pointer-events-none absolute -right-1 -top-4 font-editorial text-[64px] sm:text-[76px] font-bold text-ed-ink/[0.04] leading-none select-none"
    >
      {String(index + 1).padStart(2, "0")}
    </span>
    <div className="relative grid sm:grid-cols-[1fr_252px] min-w-0">{children}</div>
  </Motion.article>
);
