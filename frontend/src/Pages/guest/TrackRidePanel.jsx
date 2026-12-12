import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import {
  Search,
  CheckCircle2,
  Phone,
  ShieldCheck,
  ArrowRight,
} from "lucide-react";
import { toBookingRef } from "../../utils/bookingText";

const readLs = (key) => {
  try {
    return localStorage.getItem(key) || "";
  } catch {
    return "";
  }
};

/**
 * Track Ride step of the guest booking form. It has NO own <form> element:
 * it lives inside the booking form, so malformed nested forms (and their
 * submit events) are avoided entirely. Validation happens here, then the
 * guest is sent to the dedicated tracking page (/booking/my-booking).
 */
const TrackRidePanel = ({ variant = "dark" }) => {
  const ed = variant === "editorial";
  const navigate = useNavigate();
  // Pre-fill from this device's last booking (canonical 8-char caps ref).
  // Stored values from older builds may hold the full booking ID — the
  // helper normalizes those too. The guest can still overwrite / clear it.
  const [ref, setRef] = useState(() => toBookingRef(readLs("guestBookingRef")));
  const [phone, setPhone] = useState(readLs("guestBookingPhone"));

  const handleTrack = (e) => {
    e.preventDefault();
    e.stopPropagation();

    const cleanRef = ref.trim().replace(/^#/, "").toUpperCase();
    const cleanPhone = phone.trim();

    // Last-8-characters only — validated against the existing guest lookup
    // API, which suffix-matches the booking reference server-side.
    if (!/^[0-9A-F]{8}$/.test(cleanRef)) {
      toast.error("Enter the last 8 characters of your booking reference.");
      return;
    }
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      toast.error("Enter the 10-digit mobile number you booked with.");
      return;
    }

    try {
      localStorage.setItem("guestBookingRef", cleanRef);
      localStorage.setItem("guestBookingPhone", cleanPhone);
    } catch {
      // ignore — the tracking page still accepts manual entry
    }

    navigate("/booking/my-booking", { state: { ref: cleanRef, phone: cleanPhone } });
  };

  const fieldCls = ed
    ? "w-full mt-1.5 bg-white border border-ed-ink-soft px-4 py-3 rounded-[8px] text-ed-ink placeholder:text-ed-ink-soft/40 focus:outline-none focus:ring-2 focus:ring-ed-navy focus:ring-offset-2 focus:ring-offset-white transition text-[15px]"
    : "w-full mt-1.5 bg-white/5 border border-white/10 px-4 py-3 rounded-xl text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-green-500/40 focus:border-green-500/50 transition text-[15px]";

  const labelCls = ed
    ? "text-sm font-editorial-body font-bold text-ed-ink flex items-center gap-1.5"
    : "text-sm font-medium text-gray-300 flex items-center gap-1.5";

  return (
    <div className="min-w-0">
      <div className="flex items-center gap-2.5 mb-4">
        <span
          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
            ed
              ? "bg-ed-parchment border border-ed-rule"
              : "bg-emerald-500/15 border border-emerald-500/30"
          }`}
        >
          <Search
            size={16}
            className={ed ? "text-ed-navy" : "text-emerald-400"}
          />
        </span>
        <div>
          <p
            className={`text-sm font-semibold ${
              ed ? "text-ed-ink" : "text-white"
            }`}
          >
            Track your existing booking
          </p>
          <p
            className={`text-xs ${
              ed ? "text-ed-ink-soft/60" : "text-gray-400"
            }`}
          >
            Enter your reference + phone — we'll open live status for you.
          </p>
        </div>
      </div>

      <div className="grid hide gap-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="min-w-0">
            <label className={labelCls}>
              <CheckCircle2
                size={14}
                className={ed ? "text-ed-navy" : "text-green-400"}
              />{" "}
              Booking ID
            </label>
            <input
              value={ref}
              onChange={(e) =>
                setRef(
                  e.target.value
                    .toUpperCase()
                    .replace(/[^0-9A-F]/g, "")
                    .slice(0, 8)
                )
              }
              onKeyDown={(e) => e.key === "Enter" && handleTrack(e)}
              placeholder="Enter last 8 characters"
              autoComplete="off"
              maxLength={8}
              className={`${fieldCls} font-mono uppercase`}
            />
          </div>
          <div className="min-w-0">
            <label className={labelCls}>
              <Phone
                size={14}
                className={ed ? "text-ed-navy" : "text-green-400"}
              />{" "}
              Phone number
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) =>
                setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))
              }
              onKeyDown={(e) => e.key === "Enter" && handleTrack(e)}
              placeholder="10-digit number you booked with"
              autoComplete="off"
              className={fieldCls}
            />
          </div>
        </div>

        <button
          type="button"
          onClick={handleTrack}
          className={
            ed
              ? "w-full flex items-center justify-center gap-2 bg-ed-ink text-white font-editorial-body font-semibold px-6 py-3.5 rounded-[8px] transition-colors duration-200 hover:bg-ed-wine"
              : "w-full flex items-center justify-center gap-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-semibold px-6 py-3.5 rounded-2xl hover:shadow-[0_0_25px_rgba(34,197,94,0.5)] transition-all"
          }
        >
          Track my ride <ArrowRight size={18} />
        </button>
      </div>

      <p
        className={`flex items-start gap-1.5 text-xs mt-4 leading-relaxed ${
          ed ? "text-ed-ink-soft/60" : "text-gray-500"
        }`}
      >
        <ShieldCheck
          size={13}
          className={`shrink-0 mt-0.5 ${
            ed ? "text-ed-navy" : "text-green-500"
          }`}
        />
        Fetching live from our server — ref + phone are the only keys, so only
        you can view or cancel this ride.
      </p>
    </div>
  );
};

export default TrackRidePanel;
