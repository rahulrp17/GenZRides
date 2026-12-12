import React, { useEffect, useState } from "react";
import { useLocation, Link } from "react-router-dom";
import { motion as Motion } from "framer-motion";
import { toast } from "react-hot-toast";
import {
  Search,
  Loader2,
  MapPin,
  Navigation,
  CalendarDays,
  CarFront,
  Clock3,
  CheckCircle2,
  XCircle,
  User,
  Phone,
  ArrowRight,
  Home,
  Wallet,
  Ban,
  ShieldCheck,
  RefreshCw,
  Receipt,
  History,
} from "lucide-react";
import SEO from "../../components/SEO";
import Navbar from "../../Component/Navbar/Navbar";
import Footer from "../../Component/Footer/Footer";
import PageHero from "../../Component/Landing/PageHero";
import Modal from "../../components/shared/Modal";
import { guestAPI } from "../../services/endpoints";
import { hero2 } from "../../assets/images";
import { Reveal } from "../../Component/Landing/Reveal";
import { formatTripDuration } from "../../utils/formatDuration";
import { BookingStatusBadge } from "../../utils/bookingStatus";
import { toBookingRef } from "../../utils/bookingText";

const fmtWhen = (iso) =>
  iso
    ? new Date(iso).toLocaleString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "N/A";

const formatCurrency = (n) =>
  n == null ? "—" : `₹${Number(n).toLocaleString("en-IN", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;

// Raw backend statuses that still allow a guest cancel.
const CANCELLABLE = new Set(["Pending", "Accepted", "On The Way", "Arrived", "Started", "Reached"]);

// Compact labeled section card for the detail page.
const Section = ({ icon, title, action, children }) => (
  <div className="mt-4 rounded-[6px] border border-ed-rule bg-white p-4">
    <div className="mb-2 flex items-center justify-between gap-2">
      <p className="flex items-center gap-1.5 font-editorial-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-ed-ink-soft/60">
        {icon}
        {title}
      </p>
      {action}
    </div>
    {children}
  </div>
);


const readLs = (key) => {
  try {
    return localStorage.getItem(key) || "";
  } catch {
    return "";
  }
};

const GuestBookingLookup = () => {
  const location = useLocation();
  const navState = location.state || {};
  // Normalize to the canonical 8-char caps ref — heals legacy localStorage
  // values that stored the full 24-char ObjectId, and any pasted input.
  const [ref, setRef] = useState(toBookingRef(navState.ref || readLs("guestBookingRef")));
  const [phone, setPhone] = useState((navState.phone || readLs("guestBookingPhone") || "").replace(/\D/g, "").slice(0, 10));
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(false);
  const [lookedUp, setLookedUp] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [reason, setReason] = useState("");

  useEffect(() => {
    if (ref && phone) handleLookup();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLookup = async (e) => {
    e?.preventDefault();
    const cleanRef = toBookingRef(ref);
    const cleanPhone = phone.trim();
    if (cleanRef.length < 6) return toast.error("Enter the booking reference from your confirmation.");
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) return toast.error("Enter the 10-digit mobile number you booked with.");

    setLoading(true);
    setNotFound(false);
    setLookedUp(true);
    try {
      const { data } = await guestAPI.lookup({ ref: cleanRef, phone: cleanPhone });
      if (!data.success) throw new Error(data.message || "Couldn't find the booking.");
      setBooking(data.booking);
      try {
        localStorage.setItem("guestBookingRef", cleanRef);
        localStorage.setItem("guestBookingPhone", cleanPhone);
      } catch {
        // ignore
      }
      toast.success("Booking found!");
    } catch (err) {
      setBooking(null);
      setNotFound(true);
      toast.error(err.response?.data?.message || err.message || "Couldn't find the booking.");
    } finally {
      setLoading(false);
    }
  };

  const openCancel = () => {
    if (!booking || !CANCELLABLE.has(booking.bookingStatus)) return;
    setReason(booking.cancelReason && booking.cancelledBy === "Customer" ? booking.cancelReason : "");
    setCancelOpen(true);
  };

  const handleCancel = async () => {
    if (!booking) return;
    setCancelling(true);
    try {
      const { data } = await guestAPI.cancel(booking._id, {
        phone: phone.trim(),
        cancelReason: reason.trim() || "No reason provided",
      });
      if (!data.success) throw new Error(data.message || "Couldn't cancel.");
      setCancelOpen(false);
      setBooking({ ...booking, bookingStatus: "Cancelled", cancelledBy: data.booking?.cancelledBy, cancelReason: data.booking?.cancelReason, cancelledAt: data.booking?.cancelledAt });
      toast.success("Booking cancelled.");
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || "Couldn't cancel the booking.");
    } finally {
      setCancelling(false);
    }
  };

  const status = booking?.bookingStatus || "";
  const cancellable = CANCELLABLE.has(status);

  const inputCls =
    "w-full rounded-[6px] border border-ed-ink-soft bg-white px-4 py-3 font-editorial-body text-ed-ink placeholder:text-ed-ink-soft/40 transition focus:outline-none focus:ring-2 focus:ring-ed-navy focus:ring-offset-2 focus:ring-offset-white";

  return (
    <main className="overflow-x-clip bg-white font-editorial-body text-ed-ink">
      <SEO noindex title="Track My Booking" description="Look up your GenZRides guest booking by reference and phone." path="/booking/my-booking" />
      <Navbar variant="editorial" />
      <PageHero
        eyebrow="Guest Self-Service"
        title="Track my booking"
        sub="Enter your booking reference and phone to see live status, driver and fare — stored safely on our server."
        img={hero2}
      />

      <section className="relative bg-white py-[clamp(3.5rem,7vw,6rem)]">
        <div className="relative mx-auto w-full max-w-3xl px-6">
          {/* Lookup form */}
          <Reveal className="rounded-[8px] border border-ed-rule bg-white p-6 sm:p-8">
            <form onSubmit={handleLookup} className="grid items-end gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 flex items-center gap-1.5 font-editorial-body text-sm font-bold text-ed-ink">
                  <CheckCircle2 size={14} className="text-ed-navy" /> Booking ID
                </label>
                <input
                  value={ref}
                  onChange={(e) => setRef(toBookingRef(e.target.value))}
                  placeholder="e.g. 0D81F495 (from #ref)"
                  className={`${inputCls} font-editorial-mono`}
                />
              </div>
              <div>
                <label className="mb-1.5 flex items-center gap-1.5 font-editorial-body text-sm font-bold text-ed-ink">
                  <Phone size={14} className="text-ed-navy" /> Phone number
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                  placeholder="10-digit number you booked with"
                  className={inputCls}
                />
              </div>
              <Motion.button
                whileHover={{ y: -1 }}
                whileTap={{ y: 1 }}
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-[6px] bg-ed-ink px-6 py-3.5 font-editorial-body text-sm font-bold text-white transition-colors duration-200 hover:bg-ed-wine disabled:opacity-50 sm:col-span-2"
              >
                {loading ? (<><Loader2 size={18} className="animate-spin" /> Finding booking…</>) : (<><Search size={18} /> Find my booking</>)}
              </Motion.button>
            </form>
            <p className="mt-4 flex items-start gap-1.5 font-editorial-body text-xs leading-[1.7] text-ed-ink-soft/70">
              <ShieldCheck size={14} className="mt-0.5 shrink-0 text-ed-navy" />
              Your details are fetched live from our server — the reference + phone are the only keys to open them, so no one else can view or cancel your ride.
            </p>
          </Reveal>

          {notFound && (
            <Reveal delay={0.06} className="mt-5 rounded-[8px] border border-red-300 bg-red-50/50 p-6 text-center sm:p-8 md:mt-6">
              <XCircle size={34} className="mx-auto mb-3 text-red-600" />
              <h3 className="font-editorial text-lg font-bold text-ed-ink">Booking not found</h3>
              <p className="mt-2 font-editorial-body text-sm leading-[1.7] text-ed-ink-soft">
                Double-check the reference and the mobile number you used. If this is a logged-in account booking, sign in and open it from My Trips instead.
              </p>
            </Reveal>
          )}

          {booking && (
            <Reveal delay={0.08} className="mt-5 overflow-hidden rounded-[8px] border border-ed-rule bg-white p-5 sm:p-7 md:mt-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="font-editorial text-lg font-bold text-ed-ink sm:text-xl">Booking #{booking.ref}</h3>
                  <p className="mt-1 font-editorial-body text-sm text-ed-ink-soft/80">{booking.guestName ? `Booked by ${booking.guestName}` : "Instant booking"}</p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <BookingStatusBadge status={status} variant="editorial" />
                  <button
                    type="button"
                    onClick={() => handleLookup()}
                    disabled={loading}
                    title="Refresh status"
                    aria-label="Refresh status"
                    className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-[6px] border border-ed-rule bg-white p-2 text-ed-ink-soft transition-colors hover:border-ed-ink-soft hover:text-ed-ink disabled:opacity-50"
                  >
                    <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
                  </button>
                </div>
              </div>

              {booking.approvalStatus === "Pending Approval" && status !== "Cancelled" && (
                <div className="mt-4 rounded-[6px] border border-ed-gold/40 bg-ed-gold/[0.06] px-4 py-2.5 font-editorial-body text-[13px] text-ed-ink">
                  Waiting for booking confirmation — this usually takes a few minutes. Your driver is assigned right after.
                </div>
              )}
              {booking.approvalStatus === "Rejected" && (
                <div className="mt-4 rounded-[6px] border border-red-300 bg-red-50/60 px-4 py-2.5 font-editorial-body text-[13px] text-red-700">
                  Sorry, this request was not approved. Call us and we&apos;ll arrange your ride right away.
                </div>
              )}

              {status === "Cancelled" && (
                <div className="mt-4 rounded-[6px] border border-red-300 bg-red-50/60 px-4 py-3 font-editorial-body text-sm text-ed-ink">
                  {booking.cancelledAt && <>Cancelled on {fmtWhen(booking.cancelledAt)}. </>}
                  {booking.cancelReason && booking.cancelReason !== "No reason provided" && <span className="text-red-700">Reason: {booking.cancelReason}</span>}
                </div>
              )}

              {/* Customer */}
              <Section icon={<User size={12} className="text-ed-navy" />} title="Customer">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-editorial-body text-sm font-bold text-ed-ink">{booking.guestName || "Guest"}</p>
                    {booking.guestPhone && (
                      <p className="mt-0.5 font-editorial-body text-xs text-ed-ink-soft/80">{booking.guestPhone}</p>
                    )}
                  </div>
                  {booking.guestPhone && (
                    <a href={`tel:${booking.guestPhone}`} className="inline-flex shrink-0 items-center gap-1.5 rounded-[4px] border border-ed-rule bg-white px-4 py-2 font-editorial-body text-[13px] font-bold text-ed-ink-soft transition-colors hover:border-ed-wine hover:text-ed-wine">
                      <Phone size={13} className="text-ed-navy" /> {booking.guestPhone}
                    </a>
                  )}
                </div>
              </Section>

              {/* Route timeline */}
              <div className="relative mt-6 space-y-5 pl-6 sm:pl-7">
                <span aria-hidden className="absolute bottom-2 left-[10px] top-2 w-px bg-ed-rule sm:left-[14px]" />
                <div className="relative">
                  <span aria-hidden className="absolute left-[-18px] top-1.5 h-[9px] w-[9px] rounded-full bg-emerald-600 ring-4 ring-emerald-600/15 sm:left-[-18px]" />
                  <p className="flex items-center gap-1.5 font-editorial-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-ed-ink-soft/60"><MapPin size={12} className="text-emerald-700" /> Pickup</p>
                  <p className="break-words font-editorial-body text-sm font-medium text-ed-ink sm:text-base">{booking.pickup?.address}</p>
                </div>
                <div className="relative">
                  <span aria-hidden className="absolute left-[-18px] top-1.5 h-[9px] w-[9px] rounded-full bg-red-500 ring-4 ring-red-500/15 sm:left-[-18px]" />
                  <p className="flex items-center gap-1.5 font-editorial-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-ed-ink-soft/60"><Navigation size={12} className="text-red-500" /> Drop</p>
                  <p className="break-words font-editorial-body text-sm font-medium text-ed-ink sm:text-base">{booking.drop?.address}</p>
                </div>
              </div>

              {/* Info chips */}
              <div className="mt-6 grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
                {[
                  { icon: CalendarDays, label: "Date & Time", value: fmtWhen(booking.pickupDateTime) },
                  { icon: CarFront, label: "Vehicle", value: booking.vehicleType || "—" },
                  { icon: ArrowRight, label: "Trip", value: booking.tripType ? `${booking.tripType}${booking.tripType === "Round Trip" && booking.days > 1 ? ` · ${booking.days}d` : ""}` : "—" },
                  { icon: Wallet, label: "Payment", value: `${booking.paymentMethod || "Cash"} · ${booking.paymentStatus || "Pending"}` },
                ].map((c) => (
                  <div key={c.label} className="flex min-w-0 items-center gap-2.5 rounded-[6px] border border-ed-rule bg-ed-parchment/50 px-3 py-2.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[4px] border border-ed-rule bg-white">
                      <c.icon size={14} className="text-ed-navy" />
                    </span>
                    <div className="min-w-0">
                      <p className="font-editorial-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-ed-ink-soft/60">{c.label}</p>
                      <p className="truncate font-editorial-body text-[12px] font-bold text-ed-ink">{c.value}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Driver */}
              <Section icon={<CarFront size={12} className="text-ed-navy" />} title="Driver">
                {booking.driver ? (
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-editorial-body text-sm font-bold text-ed-ink">{booking.driver.name || "Driver assigned"}</p>
                      <p className="font-editorial-body text-xs text-ed-ink-soft/80">
                        {[booking.driver.vehicleBrand, booking.driver.vehicleModel, booking.driver.vehicleColor].filter(Boolean).join(" ")} · <span className="font-editorial-mono text-ed-ink">{booking.driver.vehicleNumber || "—"}</span>
                        {booking.driver.vehicleType ? ` · ${booking.driver.vehicleType}` : ""}
                      </p>
                    </div>
                    {booking.driver.phone && (
                      <a href={`tel:${booking.driver.phone}`} className="inline-flex shrink-0 items-center gap-1.5 rounded-[4px] border border-emerald-300 bg-emerald-50 px-4 py-2 font-editorial-body text-sm font-bold text-emerald-800 transition-colors hover:bg-emerald-100">
                        <Phone size={14} /> Call driver
                      </a>
                    )}
                  </div>
                ) : (
                  <p className="font-editorial-body text-sm text-ed-ink-soft/80">No driver assigned yet. Our dispatch team is finding the right cab for your route.</p>
                )}
              </Section>

              {/* Timestamps */}
              <Section icon={<History size={12} className="text-ed-navy" />} title="Timestamps">
                <div className="grid grid-cols-1 gap-1.5 font-editorial-body text-[13px] sm:grid-cols-2">
                  <div className="flex min-w-0 items-center gap-1.5 rounded-[4px] border border-ed-rule bg-ed-parchment/40 px-2.5 py-1.5 text-ed-ink-soft">
                    <Clock3 size={12} className="shrink-0 text-ed-ink-soft/50" />
                    <span className="truncate">Booked · {fmtWhen(booking.createdAt)}</span>
                  </div>
                  <div className="flex min-w-0 items-center gap-1.5 rounded-[4px] border border-ed-rule bg-ed-parchment/40 px-2.5 py-1.5 text-ed-ink-soft">
                    <CalendarDays size={12} className="shrink-0 text-ed-navy" />
                    <span className="truncate">Pickup · {fmtWhen(booking.pickupDateTime)}</span>
                  </div>
                  {booking.cancelledAt && (
                    <div className="flex min-w-0 items-center gap-1.5 rounded-[4px] border border-ed-rule bg-ed-parchment/40 px-2.5 py-1.5 text-ed-ink-soft">
                      <XCircle size={12} className="shrink-0 text-red-500" />
                      <span className="truncate">Cancelled · {fmtWhen(booking.cancelledAt)}</span>
                    </div>
                  )}
                </div>
              </Section>

              {/* Trip receipt — invoice-style fare summary */}
              <Section
                icon={<Receipt size={12} className="text-ed-navy" />}
                title="Trip Receipt"
                action={
                  <span className="font-editorial-mono text-[11px] tabular-nums text-ed-ink-soft/60">{fmtWhen(booking.pickupDateTime)}</span>
                }
              >
                <div className="font-editorial-body text-[13px]">
                  <div className="flex justify-between gap-3 border-b border-dashed border-ed-rule py-1.5">
                    <span className="text-ed-ink-soft">Distance travelled</span>
                    <span className="shrink-0 font-medium tabular-nums text-ed-ink">
                      {booking.distance != null ? `${Number(booking.distance).toFixed(1)} km` : "—"}
                      {booking.duration != null ? ` · ${formatTripDuration(booking.duration)}` : ""}
                    </span>
                  </div>
                  <div className="flex justify-between gap-3 border-b border-dashed border-ed-rule py-1.5">
                    <span className="text-ed-ink-soft">Cab & trip</span>
                    <span className="truncate font-medium text-ed-ink">
                      {booking.vehicleType || "—"}{booking.tripType ? ` · ${booking.tripType}` : ""}
                    </span>
                  </div>
                  <div className="flex justify-between gap-3 border-b border-dashed border-ed-rule py-1.5">
                    <span className="text-ed-ink-soft">Payment mode</span>
                    <span className="font-medium text-ed-ink">
                      {booking.paymentMethod || "Cash"} · {booking.paymentStatus || "Pending"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-3 pt-2">
                    <span className="font-bold text-ed-ink">
                      Amount payable
                      <span className="block font-editorial-body text-[11px] font-normal text-ed-ink-soft/60">
                        {booking.paymentMethod === "Cash" ? "pay cash to the driver" : "online payment"}
                      </span>
                    </span>
                    <span className="font-editorial text-xl font-bold tabular-nums text-ed-wine">
                      {formatCurrency(booking.finalFare || booking.estimatedFare)}
                    </span>
                  </div>
                </div>
                <p className="mt-2 font-editorial-body text-[11px] text-ed-ink-soft/60">
                  Tolls &amp; permits (if any) are charged at actuals on the road.
                </p>
              </Section>

              {/* Cancel */}
              {cancellable && (
                <div className="mt-6 flex items-center justify-between gap-3 rounded-[6px] border border-ed-rule bg-ed-parchment/40 p-4">
                  <p className="font-editorial-body text-sm text-ed-ink-soft">Changed your mind? You can cancel free before the ride starts.</p>
                  <button
                    type="button"
                    onClick={openCancel}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-[4px] border border-red-300 bg-red-50 px-4 py-2 font-editorial-body text-sm font-bold text-red-700 transition-colors hover:bg-red-100"
                  >
                    <Ban size={14} /> Cancel booking
                  </button>
                </div>
              )}
            </Reveal>
          )}

          {/* Actions */}
          {lookedUp && booking && (
            <Reveal delay={0.12} className="mt-5 rounded-[8px] border border-ed-rule bg-white p-6 text-center sm:p-8 md:mt-6">
              <div className="flex flex-col justify-center gap-3 sm:flex-row">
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
            </Reveal>
          )}

          <p className="mt-6 text-center font-editorial-body text-xs text-ed-ink-soft/60">
            Saved this on your device? We also keep your booking on our secure server — the reference + phone are all you need, from any phone.
          </p>
        </div>
      </section>

      {/* Cancel confirmation */}
      <Modal variant="editorial" isOpen={cancelOpen} onClose={() => !cancelling && setCancelOpen(false)} title="Cancel this booking?" maxWidth="max-w-md">
        <div className="space-y-4">
          <p className="font-editorial-body text-sm text-ed-ink-soft">Your request to cancel booking <span className="font-editorial-mono font-semibold text-ed-ink">#{booking?.ref}</span> will be sent immediately and the driver (if assigned) will be released.</p>
          <div>
            <label className="mb-1.5 block font-editorial-body text-sm font-bold text-ed-ink">Reason <span className="font-normal text-ed-ink-soft/60">(optional)</span></label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value.slice(0, 500))}
              rows={2}
              placeholder="Tell the driver / team why you're cancelling"
              className={`${inputCls} resize-none`}
            />
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <button type="button" onClick={() => setCancelOpen(false)} disabled={cancelling} className="min-h-[44px] rounded-[6px] border border-ed-ink-soft py-2.5 font-editorial-body text-sm font-bold text-ed-ink transition-colors hover:bg-ed-parchment disabled:opacity-50">
              Keep booking
            </button>
            <button
              type="button"
              onClick={handleCancel}
              disabled={cancelling}
              className="flex min-h-[44px] items-center justify-center gap-2 rounded-[6px] bg-red-600 py-2.5 font-editorial-body text-sm font-bold text-white transition-colors hover:bg-red-700 disabled:opacity-50"
            >
              {cancelling ? (<><Loader2 size={15} className="animate-spin" /> Cancelling…</>) : (<><Ban size={15} /> Cancel booking</>)}
            </button>
          </div>
        </div>
      </Modal>
      <Footer variant="editorial" />
    </main>
  );
};

export default GuestBookingLookup;
