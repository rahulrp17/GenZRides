import React, { useEffect, useState } from "react";
import { useLocation, Link } from "react-router-dom";
import { motion as Motion } from "framer-motion";
import {
  Clock3,
  CheckCircle2,
  ArrowRight,
  Home,
  Phone,
  MapPin,
  Navigation,
  CalendarDays,
  CarFront,
  Repeat,
  Route,
  Timer,
  Wallet,
  User,
  Mail,
} from "lucide-react";
import SEO from "../../components/SEO";
import Navbar from "../../Component/Navbar/Navbar";
import Footer from "../../Component/Footer/Footer";
import PageHero from "../../Component/Landing/PageHero";
import { hero2 } from "../../assets/images";
import { Reveal } from "../../Component/Landing/Reveal";
import { formatTripDuration } from "../../utils/formatDuration";
import { BookingStatusBadge } from "../../utils/bookingStatus";
import { toBookingRef } from "../../utils/bookingText";
import { guestAPI } from "../../services/endpoints";

const LIVE_POLL_MS = 10_000;

// Editorial tones: a hairline border plus a tinted icon well, no glow.
const BANNER_TONES = {
  amber: "border-ed-gold/60",
  red: "border-red-300",
  green: "border-emerald-300",
  blue: "border-ed-navy/25",
};

const BANNER_DOT = {
  amber: "bg-ed-gold/10 border-ed-gold/40 text-ed-gold",
  red: "bg-red-50 border-red-300 text-red-600",
  green: "bg-emerald-50 border-emerald-300 text-emerald-700",
  blue: "bg-ed-parchment border-ed-navy/25 text-ed-navy",
};

const readJSON = (raw) => {
  try {
    const val = JSON.parse(raw);
    return val && typeof val === "object" ? val : null;
  } catch {
    return null;
  }
};

const fmtWhen = (iso) =>
  iso
    ? new Date(iso).toLocaleString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";

const WaitingPage = () => {
  const location = useLocation();

  let storedRef = null;
  let storedName = "";
  let storedBooking = null;
  try {
    storedRef = JSON.parse(sessionStorage.getItem("guestBookingDone") || "null");
    storedName = sessionStorage.getItem("guestBookingName") || "";
    storedBooking = readJSON(sessionStorage.getItem("guestBookingSummary"));
  } catch {
    // ignore
  }

  const rawRef = location.state?.ref || storedRef;
  // Normalize to the canonical 8-char caps ref — also heals legacy
  // sessionStorage values that stored the full 24-char ObjectId.
  const ref = toBookingRef(rawRef) || null;
  const name = location.state?.name || storedName;
  const note = (location.state?.note || location.state?.booking?.note || storedBooking?.note || "").trim();
  const booking = location.state?.booking || storedBooking || null;

  // Live status: guests have no socket session, so the approval/driver
  // state is polled from the backend lookup (ref + phone prove ownership).
  let storedPhone = "";
  try {
    storedPhone = localStorage.getItem("guestBookingPhone") || "";
  } catch {
    // ignore — page stays static
  }
  const lookupRef = ref || null;
  const [live, setLive] = useState(null);
  const terminal = ["Completed", "Cancelled"].includes(live?.bookingStatus);

  useEffect(() => {
    if (!lookupRef || !storedPhone || terminal) return;
    let stop = false;
    const fetchStatus = async () => {
      try {
        const { data } = await guestAPI.lookup({
          ref: lookupRef,
          phone: storedPhone,
        });
        if (!stop && data.success) setLive(data.booking);
      } catch {
        // keep the last known state
      }
    };
    fetchStatus();
    const t = setInterval(fetchStatus, LIVE_POLL_MS);
    return () => {
      stop = true;
      clearInterval(t);
    };
  }, [lookupRef, storedPhone, terminal]);

  const statusBanner = (() => {
    if (!live) return null;
    const approval = live.approvalStatus || "Approved";
    const st = live.bookingStatus;
    if (st === "Cancelled")
      return {
        tone: "red",
        title: "Booking cancelled",
        sub: live.cancelReason
          ? `Reason: ${live.cancelReason}`
          : "This booking was cancelled.",
      };
    if (approval === "Rejected")
      return {
        tone: "red",
        title: "Booking not approved",
        sub: "Sorry, this request was not approved. Call us and we'll arrange your ride right away.",
      };
    if (st === "Completed")
      return {
        tone: "green",
        title: "Trip completed",
        sub: "Thanks for riding with GenZRides!",
      };
    if (["Started", "Reached"].includes(st))
      return {
        tone: "green",
        title: "Trip in progress",
        sub: "Have a safe journey!",
      };
    if (live.driver && ["Accepted", "On The Way", "Arrived"].includes(st)) {
      const bits = [
        live.driver.vehicleBrand,
        live.driver.vehicleModel,
        live.driver.vehicleNumber,
      ].filter(Boolean);
      return {
        tone: "green",
        title: `Driver assigned — ${live.driver.name || "your driver"}`,
        sub: `${live.driver.phone || ""}${bits.length ? ` · ${bits.join(" ")}` : ""}`.trim(),
      };
    }
    if (approval === "Pending Approval")
      return {
        tone: "amber",
        title: "Waiting for approval",
        sub: "Our team is reviewing your request — this usually takes a few minutes.",
      };
    return {
      tone: "blue",
      title: "Approved — finding your driver",
      sub: "Your request is approved. A driver will accept it shortly.",
    };
  })();

  try {
    if (location.state?.ref) {
      sessionStorage.setItem("guestBookingDone", JSON.stringify(location.state.ref));
      sessionStorage.setItem("guestBookingName", location.state?.name || "");
      if (location.state?.booking) {
        sessionStorage.setItem("guestBookingSummary", JSON.stringify(location.state.booking));
      }
    }
  } catch {
    // ignore
  }

  const infoChips = [
    {
      icon: CalendarDays,
      label: "Date & Time",
      value: booking?.pickupDateTime ? fmtWhen(booking.pickupDateTime) : "",
    },
    {
      icon: CarFront,
      label: "Vehicle",
      value: booking?.vehicleName || "",
    },
    {
      icon: booking?.tripType === "Round Trip" ? Repeat : ArrowRight,
      label: "Trip",
      value: booking?.tripType
        ? `${booking.tripType}${booking.tripType === "Round Trip" && booking.days > 1 ? ` · ${booking.days} day${booking.days > 1 ? "s" : ""}` : ""}`
        : "",
    },
    {
      icon: Timer,
      label: "Distance",
      value: booking?.distance
        ? `${Number(booking.distance).toFixed(1)} km${booking.duration != null ? ` · ${formatTripDuration(booking.duration)}` : ""}`
        : "",
    },
  ];

  return (
    <main className="overflow-x-clip bg-white font-editorial-body text-ed-ink">
      <SEO noindex title="Booking Received" description="Thanks for booking with GenZRides — your ride request is with our dispatch team." path="/booking/waiting" />
      <Navbar variant="editorial" />
      <PageHero
        eyebrow="Booking Received"
        title="Waiting for booking confirmation"
        sub={name ? `Thanks ${name.split(" ")[0]} — your ride request is with our dispatch team.` : "Your ride request is with our dispatch team."}
        img={hero2}
      />

      <section className="relative bg-white py-[clamp(3.5rem,7vw,6rem)]">
        <div className="relative mx-auto w-full max-w-3xl px-6">
          <Reveal className="rounded-[8px] border border-ed-rule bg-white p-6 text-center sm:p-8 md:p-10">
            <Motion.div
              animate={{ scale: [1, 1.06, 1] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full border border-ed-gold/40 bg-ed-gold/10 sm:h-20 sm:w-20"
            >
              <Clock3 size={30} className="text-ed-gold sm:h-8 sm:w-8" />
            </Motion.div>
            <h2 className="font-editorial text-2xl font-bold tracking-[-0.01em] text-ed-ink sm:text-3xl">
              Waiting for booking confirmation
            </h2>
            <p className="mt-3 font-editorial-body text-sm leading-[1.75] text-ed-ink-soft sm:text-base">
              A driver will accept your ride shortly. You will receive a call on
              your registered phone number once confirmed.
            </p>
          </Reveal>

          {/* Live status */}
          {statusBanner && (
            <Reveal
              delay={0.04}
              className={`mt-5 rounded-[8px] border bg-white p-5 text-left sm:p-6 md:mt-6 ${BANNER_TONES[statusBanner.tone]}`}
            >
              <div className="flex items-start gap-3">
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-[6px] border ${BANNER_DOT[statusBanner.tone]}`}
                >
                  {statusBanner.tone === "green" ? (
                    <CheckCircle2 size={18} />
                  ) : (
                    <Clock3 size={18} />
                  )}
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-editorial text-base font-bold text-ed-ink sm:text-lg">
                      {statusBanner.title}
                    </p>
                    <BookingStatusBadge status={live.bookingStatus} size="sm" variant="editorial" />
                  </div>
                  <p className="mt-0.5 break-words font-editorial-body text-sm text-ed-ink-soft">
                    {statusBanner.sub}
                  </p>
                </div>
              </div>
            </Reveal>
          )}

          {/* Booking details */}
          {booking && (
            <Reveal delay={0.08} className="mt-5 overflow-hidden rounded-[8px] border border-ed-rule bg-white p-6 sm:p-8 md:mt-6">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h3 className="font-editorial text-lg font-bold text-ed-ink sm:text-xl">Your booking details</h3>
                  <p className="mt-1 font-editorial-body text-sm text-ed-ink-soft/80">Everything you need while the driver is assigned.</p>
                </div>
                {ref && (
                  <span className="inline-flex items-center gap-1.5 rounded-[4px] border border-ed-rule bg-ed-parchment px-3 py-1.5 text-xs sm:text-sm">
                    <CheckCircle2 size={14} className="shrink-0 text-emerald-700" />
                    <span className="text-ed-ink-soft">
                      Ref: <span className="font-editorial-mono font-semibold text-ed-ink">#{ref}</span>
                    </span>
                  </span>
                )}
              </div>

              {/* Route timeline */}
              <div className="relative mt-6 space-y-5 pl-6 sm:pl-7">
                <span aria-hidden className="absolute bottom-2 left-[10px] top-2 w-px bg-ed-rule sm:left-[14px]" />
                <div className="relative">
                  <span aria-hidden className="absolute left-[-18px] top-1.5 h-[9px] w-[9px] rounded-full bg-emerald-600 ring-4 ring-emerald-600/15 sm:left-[-18px]" />
                  <p className="flex items-center gap-1.5 font-editorial-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-ed-ink-soft/60">
                    <MapPin size={12} className="text-emerald-700" /> Pickup
                  </p>
                  <p className="break-words font-editorial-body text-sm font-medium text-ed-ink sm:text-base">{booking.pickupAddress}</p>
                </div>
                <div className="relative">
                  <span aria-hidden className="absolute left-[-18px] top-1.5 h-[9px] w-[9px] rounded-full bg-red-500 ring-4 ring-red-500/15 sm:left-[-18px]" />
                  <p className="flex items-center gap-1.5 font-editorial-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-ed-ink-soft/60">
                    <Navigation size={12} className="text-red-500" /> Drop
                  </p>
                  <p className="break-words font-editorial-body text-sm font-medium text-ed-ink sm:text-base">{booking.dropAddress}</p>
                </div>
              </div>

              {/* Info chips */}
              <div className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3 lg:grid-cols-4">
                {infoChips.map(
                  (c) =>
                    c.value && (
                      <div key={c.label} className="flex min-w-0 items-center gap-2.5 rounded-[6px] border border-ed-rule bg-ed-parchment/50 px-2.5 py-2.5">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[4px] border border-ed-rule bg-white">
                          <c.icon size={13} className="text-ed-navy" />
                        </span>
                        <div className="min-w-0">
                          <p className="font-editorial-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-ed-ink-soft/60">{c.label}</p>
                          <p className="truncate font-editorial-body text-[11px] font-bold text-ed-ink">{c.value}</p>
                        </div>
                      </div>
                    )
                )}
              </div>

              {(booking.guestName || booking.guestPhone || booking.guestEmail) && (
                <div className="mt-6">
                  <p className="mb-2.5 font-editorial-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-ed-ink-soft/60">Customer details</p>
                  <div className="flex flex-wrap gap-2.5">
                    {booking.guestName && (
                      <span className="inline-flex items-center gap-1.5 rounded-[4px] border border-ed-rule bg-white px-3 py-1.5 text-[13px] text-ed-ink-soft">
                        <User size={13} className="shrink-0 text-ed-navy" /> {booking.guestName}
                      </span>
                    )}
                    {booking.guestPhone && (
                      <a href={`tel:${booking.guestPhone}`} className="inline-flex items-center gap-1.5 rounded-[4px] border border-ed-rule bg-white px-3 py-1.5 text-[13px] text-ed-ink-soft transition-colors hover:border-ed-wine hover:text-ed-wine">
                        <Phone size={13} className="shrink-0 text-ed-navy" /> {booking.guestPhone}
                      </a>
                    )}
                    {booking.guestEmail && (
                      <span className="inline-flex min-w-0 items-center gap-1.5 rounded-[4px] border border-ed-rule bg-white px-3 py-1.5 text-[13px] text-ed-ink-soft">
                        <Mail size={13} className="shrink-0 text-ed-navy" /> <span className="truncate">{booking.guestEmail}</span>
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* Fare */}
              <div className="mt-6 flex flex-col justify-between gap-3 border-t border-ed-rule pt-5 sm:flex-row sm:items-center">
                <div className="flex min-w-0 items-center gap-2 text-ed-ink-soft">
                  <Wallet size={16} className="shrink-0 text-ed-navy" />
                  <span className="font-editorial-body text-sm">
                    Fare estimate · pay cash to the driver
                    <span className="hidden text-ed-ink-soft/60 sm:inline"> — tolls &amp; permits at actuals</span>
                  </span>
                </div>
                <span className="font-editorial text-2xl font-bold tabular-nums text-ed-wine sm:text-3xl">₹{Number(booking.estimatedFare ?? 0).toLocaleString("en-IN")}</span>
              </div>

              {note && (
                <div className="mt-5 rounded-[6px] border border-ed-gold/40 bg-ed-gold/[0.06] px-4 py-3 text-left">
                  <p className="flex items-center gap-1.5 font-editorial-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-ed-ink-soft/60">
                    <Route size={12} className="text-ed-gold" /> Note for the driver
                  </p>
                  <p className="mt-1 break-words font-editorial-body text-sm text-ed-ink">{note}</p>
                </div>
              )}
            </Reveal>
          )}

          {/* Actions */}
          <Reveal delay={0.14} className="mt-5 rounded-[8px] border border-ed-rule bg-white p-6 text-center sm:p-8 md:mt-6">
            <div className="flex flex-col justify-center gap-3 sm:flex-row">
              {ref && (
                <Link
                  to="/booking/my-booking"
                  state={{ ref, phone: storedPhone }}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-[6px] border border-ed-ink-soft px-7 py-3.5 font-editorial-body text-sm font-bold text-ed-ink transition-colors duration-200 hover:bg-ed-parchment sm:w-auto"
                >
                  <Clock3 size={17} /> Track my booking
                </Link>
              )}
              <Link
                to="/booking"
                className="inline-flex w-full items-center justify-center gap-2 rounded-[6px] bg-ed-ink px-7 py-3.5 font-editorial-body text-sm font-bold text-white transition-colors duration-200 hover:bg-ed-wine sm:w-auto"
              >
                Book another ride <ArrowRight size={17} />
              </Link>
              <Link
                to="/"
                className="inline-flex w-full items-center justify-center gap-2 rounded-[6px] border border-ed-rule px-7 py-3.5 font-editorial-body text-sm font-bold text-ed-ink-soft transition-colors duration-200 hover:border-ed-ink-soft hover:text-ed-ink sm:w-auto"
              >
                <Home size={17} /> Home
              </Link>
            </div>

            <a href="tel:+919342830199" className="mt-6 inline-flex items-center gap-1.5 font-editorial-body text-sm text-ed-ink-soft/70 transition-colors hover:text-ed-wine">
              <Phone size={15} /> Need help? +91 93428 30199
            </a>
          </Reveal>
        </div>
      </section>
      <Footer variant="editorial" />
    </main>
  );
};

export default WaitingPage;
