import React from "react";
import { Clock3 } from "lucide-react";
import { displayStatus, STATUS_STYLE, STATUS_ICON } from "./bookingStatusMeta";

/* ===========================================================
   Status badge. Accepts the RAW backend status and maps it
   internally, so every view shows the same label/style/icon.
   Sizes: "md" (cards, banners, modals) and "sm" (tables, rows).
   Variant: "editorial" (paper — the default everywhere now) and
   "dark" (escape hatch for dark scrims and photos).
========================================================== */

const SIZES = {
  md: {
    pill: "px-3.5 py-1.5 text-xs sm:text-sm font-semibold gap-1.5",
    icon: 14,
  },
  sm: {
    pill: "px-2 py-0.5 text-[11px] font-semibold gap-1 whitespace-nowrap",
    icon: 11,
  },
};

// Paper-palette equivalents: light tint, hairline border, dark ink for the
// label. Same one-to-one mapping as the dark set.
const STATUS_STYLE_ED = {
  "Booking Pending": "bg-amber-50 border-amber-300 text-amber-800",
  "Driver Assigned": "bg-blue-50 border-blue-200 text-blue-800",
  "Driver On The Way": "bg-sky-50 border-sky-200 text-sky-800",
  "Driver Arrived": "bg-cyan-50 border-cyan-200 text-cyan-800",
  "Ride Started": "bg-indigo-50 border-indigo-200 text-indigo-800",
  "Reached Destination": "bg-emerald-50 border-emerald-200 text-emerald-800",
  "Ride Completed": "bg-emerald-50 border-emerald-200 text-emerald-800",
  "Booking Cancelled": "bg-red-50 border-red-200 text-red-700",
};

export const BookingStatusBadge = ({ status, size = "md", className = "", variant = "editorial" }) => {
  const label = displayStatus(status);
  const Icon = STATUS_ICON[label] || Clock3;
  const s = SIZES[size] || SIZES.md;
  const ed = variant === "editorial";
  const tone = ed
    ? STATUS_STYLE_ED[label] || "bg-ed-parchment border-ed-rule text-ed-ink-soft"
    : STATUS_STYLE[label] || "bg-white/5 border-white/10 text-gray-300";

  return (
    <span
      className={`inline-flex items-center rounded-full border ${ed ? "font-editorial-body" : "backdrop-blur"} ${tone} ${s.pill} ${className}`}
    >
      <Icon size={s.icon} className="shrink-0" />
      {label}
    </span>
  );
};
