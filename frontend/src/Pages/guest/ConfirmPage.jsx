import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion as Motion } from "framer-motion";
import { toast } from "react-hot-toast";
import { ArrowLeft, MapPin, Navigation, CalendarDays, CarFront, Loader2, Repeat, ArrowRight, User, Mail, Phone, Home, StickyNote, Info, Receipt, Clock3, BadgeCheck, XCircle, Wallet } from "lucide-react";
import SEO from "../../components/SEO";
import { formatTripDuration } from "../../utils/formatDuration";
import Navbar from "../../Component/Navbar/Navbar";
import Footer from "../../Component/Footer/Footer";
import Modal from "../../components/shared/Modal";
import FareNotes from "../../components/shared/FareNotes";
import PageHero from "../../Component/Landing/PageHero";
import { bookingAPI, guestAPI, vehicleAPI } from "../../services/endpoints";
import { hero8 } from "../../assets/images";
import { loadDraft, saveDraft, clearDraft } from "./guestDraft";
import { toBookingRef } from "../../utils/bookingText";
import { Reveal } from "../../Component/Landing/Reveal";

const formatCurrency = (n) =>
  `₹${Number(n ?? 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const perKmLabel = (n) =>
  n == null
    ? "—"
    : `₹${Number(n) % 1 === 0 ? Number(n).toFixed(0) : Number(n).toFixed(2)}/km`;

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

const ConfirmPage = () => {
  const navigate = useNavigate();
  const draft = useMemo(() => loadDraft(), []);
  const [vehicle, setVehicle] = useState(null);
  const [name, setName] = useState(draft?.guest?.name || "");
  const [email, setEmail] = useState(draft?.guest?.email || "");
  const [phone, setPhone] = useState(draft?.guest?.phone || "");
  const [pickupAddress, setPickupAddress] = useState(draft?.guest?.address || draft?.pickup?.address || "");
  const [note, setNote] = useState(draft?.guest?.note || "");
  const [booking, setBooking] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  // Temporary visitor hold created by "Book Now" (guests only). "Confirm
  // Booking" converts this hold into the real instant booking.
  const [visitor, setVisitor] = useState(null);
  const [reserving, setReserving] = useState(false);
  const [nowTs, setNowTs] = useState(0);
  // Terms & Conditions must be explicitly accepted before booking.
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [termsOpen, setTermsOpen] = useState(false);

  useEffect(() => {
    if (!draft?.pickup?.lat || !draft?.drop?.lat || !draft?.vehicleType || !draft?.fareEstimate) {
      navigate("/booking", { replace: true });
      return;
    }
    (async () => {
      try {
        const { data } = await vehicleAPI.getAll();
        setVehicle((data?.vehicles || []).find((v) => v._id === draft.vehicleType) || null);
      } catch {
        // vehicle name falls back below; fare already in draft
      }
    })();
  }, [draft, navigate]);

  // Keep the customer's inputs across a page refresh — every keystroke is
  // written back into the draft so a refresh never empties the fields.
  useEffect(() => {
    if (!draft) return;
    saveDraft({
      ...draft,
      guest: {
        ...(draft.guest || {}),
        name,
        email,
        phone,
        note,
        address: pickupAddress,
      },
    });
  }, [draft, name, email, phone, note, pickupAddress]);

  // Ticking clock for the 10-minute trip hold shown in the modal.
  // (Above the early return — hooks must run on every render.)
  useEffect(() => {
    if (!confirmOpen || !visitor?.expiresAt) return;
    setNowTs(Date.now());
    const t = setInterval(() => setNowTs(Date.now()), 1000);
    return () => clearInterval(t);
  }, [confirmOpen, visitor?.expiresAt]);

  if (!draft?.fareEstimate) return null;

  const fare = draft.fareEstimate;
  const days = draft.tripType === "Round Trip" ? (draft.days || 1) : 1;

  // Per-km tariff straight from the estimate (oneWayPerKm / roundTripPerKm).
  // Fallback derives it from the breakdown for drafts made before the API
  // started returning perKm, so old in-memory drafts never show a dash.
  const perKm =
    fare?.perKm ||
    (fare?.fareBreakdown?.chargeableDistance > 0
      ? fare.fareBreakdown.distanceFare / fare.fareBreakdown.chargeableDistance
      : null);

  // Billed figure shown on the invoice comes straight from the backend
  // (billedDistanceKm already nets the daily-minimum block on round
  // trips). totalRunningKm is only used for the "Total distance" row and
  // for detecting whether the per-day floor lifted the total.
  const rtLegs = draft.tripType === "Round Trip" ? 2 : 1;
  const billedTotalKm =
    fare.fareBreakdown?.billedDistanceKm ??
    fare.fareBreakdown?.totalRunningKm ??
    fare.distance;
  const totalKm =
    fare.fareBreakdown?.totalRunningKm ??
    fare.fareBreakdown?.billedDistanceKm ??
    fare.distance;
  const minimumApplied =
    (fare.distance ?? 0) > 0 && (totalKm ?? 0) > rtLegs * fare.distance;

  const validateDetails = () => {
    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanPhone = phone.trim();
    if (cleanName.length < 2 || cleanName.length > 50) {
      toast.error("Please enter your full name.");
      return null;
    }
    if (!/^\S+@\S+\.\S+$/.test(cleanEmail)) {
      toast.error("Please enter a valid email address.");
      return null;
    }
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      toast.error("Please enter a valid 10-digit Indian mobile number.");
      return null;
    }
    if (!pickupAddress.trim()) {
      toast.error("Please confirm your pickup address.");
      return null;
    }
    return { cleanName, cleanEmail, cleanPhone };
  };

  const holdLeftMs = visitor?.expiresAt
    ? new Date(visitor.expiresAt).getTime() - nowTs
    : null;
  const holdCountdown =
    holdLeftMs == null || nowTs === 0
      ? ""
      : holdLeftMs <= 0
        ? "expired"
        : `${Math.floor(holdLeftMs / 60000)}:${String(
            Math.floor((holdLeftMs % 60000) / 1000),
          ).padStart(2, "0")}`;

  const buildVisitPayload = (validated) => ({
    pickup: {
      address: pickupAddress.trim(),
      latitude: draft.pickup.lat,
      longitude: draft.pickup.lng,
    },
    drop: {
      address: draft.drop.address,
      latitude: draft.drop.lat,
      longitude: draft.drop.lng,
    },
    pickupDateTime: new Date(draft.pickupDateTime).toISOString(),
    tripType: draft.tripType,
    days,
    vehicleType: draft.vehicleType,
    customerNotes: note.trim(),
    guestName: validated.cleanName,
    guestEmail: validated.cleanEmail,
    guestPhone: validated.cleanPhone,
  });

  // Did the guest edit anything after the hold was created?
  const holdIsStale = (validated) =>
    !visitor ||
    visitor.guestName !== validated.cleanName ||
    visitor.guestEmail !== validated.cleanEmail ||
    visitor.guestPhone !== validated.cleanPhone ||
    visitor.pickup?.address !== pickupAddress.trim() ||
    (visitor.customerNotes || "") !== note.trim();

  const openConfirm = async (e) => {
    e.preventDefault();
    if (booking || reserving) return;
    const validated = validateDetails();
    if (!validated) return;
    if (!termsAccepted) {
      toast.error("Please accept the Terms & Conditions to continue.");
      return;
    }
    // Logged-in users book directly on their account (unchanged flow).
    if (localStorage.getItem("accessToken")) {
      setConfirmOpen(true);
      return;
    }
    // Guests: "Book Now" only reserves a temporary 10-minute hold.
    setReserving(true);
    try {
      const { data } = await guestAPI.visit(buildVisitPayload(validated));
      if (!data.success) throw new Error(data.message || "Could not hold your trip.");
      setVisitor(data.visitor);
      setConfirmOpen(true);
    } catch (err) {
      toast.error(
        err.response?.data?.message || err.message || "Could not hold your trip. Please try again.",
      );
    } finally {
      setReserving(false);
    }
  };

  const handleBook = async () => {
    const validated = validateDetails();
    if (!validated) {
      setConfirmOpen(false);
      return;
    }
    if (!termsAccepted) {
      setConfirmOpen(false);
      toast.error("Please accept the Terms & Conditions to continue.");
      return;
    }
    const { cleanName, cleanEmail, cleanPhone } = validated;

    setBooking(true);
    try {
      const payload = {
        pickup: { address: pickupAddress.trim(), latitude: draft.pickup.lat, longitude: draft.pickup.lng },
        drop: { address: draft.drop.address, latitude: draft.drop.lat, longitude: draft.drop.lng },
        pickupDateTime: new Date(draft.pickupDateTime).toISOString(),
        tripType: draft.tripType,
        days,
        vehicleType: draft.vehicleType,
        paymentMethod: "Cash",
        customerNotes: note.trim(),
      };

      let bookingRef;
      let duplicate = false;
      let createdResponse = null;
      const token = localStorage.getItem("accessToken");
      if (token) {
        // Logged-in guest-flow users keep the booking on their account
        const { data } = await bookingAPI.create(payload);
        if (!data.success) throw new Error(data.message || "Booking failed.");
        bookingRef = data.booking?._id || data.data?._id;
        createdResponse = data;
      } else {
        // Guests: "Confirm Booking" converts the temporary hold into the
        // real instant booking (Pending Approval until admin verifies).
        // Details edited after the hold refresh it first so the booking
        // carries exactly what the guest confirmed.
        let visitorId = visitor?._id;
        if (holdIsStale(validated)) {
          const { data: hold } = await guestAPI.visit(
            buildVisitPayload(validated),
          );
          if (!hold.success) throw new Error(hold.message || "Booking failed.");
          visitorId = hold.visitor._id;
          setVisitor(hold.visitor);
        }
        const { data } = await guestAPI.confirm({ visitorId });
        if (!data.success) throw new Error(data.message || "Booking failed.");
        bookingRef = data.booking?._id;
        duplicate = !!data.duplicate;
        createdResponse = data;
      }

      if (duplicate) toast.success("Booking already received — showing its status.");
      else toast.success("Booking confirmed! Waiting for approval.");

      // Snapshot the confirmed trip so the Waiting page can show full booking
      // details — and survives a refresh (the guest has no account to fetch
      // the booking from).
      const bookingInfo = createdResponse?.booking || createdResponse?.data || null;
      // Canonical tracking ref (last 8 of the _id, uppercase) — this is what
      // the track-ride form, Waiting page and backend lookup all key on.
      const shortRef = toBookingRef(bookingRef);
      const summary = {
        ref: shortRef,
        pickupAddress: pickupAddress.trim(),
        dropAddress: draft.drop.address,
        pickupDateTime: new Date(draft.pickupDateTime).toISOString(),
        tripType: draft.tripType,
        days,
        vehicleName: bookingInfo?.vehicleType?.name || vehicle?.name || "Selected car",
        distance: bookingInfo?.distance ?? fare?.distance ?? null,
        duration: bookingInfo?.duration ?? fare?.duration ?? null,
        estimatedFare: bookingInfo?.estimatedFare ?? fare?.estimatedFare ?? null,
        guestName: cleanName,
        guestEmail: cleanEmail,
        guestPhone: cleanPhone,
        note: note.trim(),
      };
      try {
        sessionStorage.setItem("guestBookingSummary", JSON.stringify(summary));
      } catch {
        // ignore — details just won't survive a refresh
      }

      // Backend is the source of truth: the booking (with guestName/guestPhone)
      // is stored server-side and fetched live by the My Booking page. These
      // keys are just the reference handle that lets the page auto-fill the
      // lookup form on this device.
      if (!token) {
        try {
          localStorage.setItem("guestBookingRef", shortRef);
          localStorage.setItem("guestBookingPhone", cleanPhone);
          localStorage.setItem("guestBookingName", cleanName);
        } catch {
          // ignore — the guest can type ref + phone manually on My Booking
        }
      }

      clearDraft();
      navigate("/booking/waiting", { state: { ref: shortRef, name: cleanName, note: note.trim(), booking: summary } });
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || "Booking failed. Please try again.");
      // Expired hold — drop it so "Book Now" reserves a fresh one.
      if (err.response?.status === 410) {
        setConfirmOpen(false);
        setVisitor(null);
      }
    } finally {
      setBooking(false);
    }
  };

  const fieldCls =
    "w-full rounded-[6px] border border-ed-ink-soft bg-white px-4 py-3 font-editorial-body text-ed-ink placeholder:text-ed-ink-soft/40 transition focus:outline-none focus:ring-2 focus:ring-ed-navy focus:ring-offset-2 focus:ring-offset-white";
  const labelCls =
    "mb-1.5 flex items-center gap-1.5 font-editorial-body text-sm font-bold text-ed-ink";
  const rowCls = "flex justify-between gap-3 border-b border-dashed border-ed-rule py-1.5";

  return (
    <main className="overflow-x-clip bg-white font-editorial-body text-ed-ink">
      <SEO noindex title="Confirm Your Booking" description="Review your trip details and confirm your cab booking with GenZRides." path="/booking/confirm" />
      <Navbar variant="editorial" />
      <PageHero
        eyebrow="Step 3 of 3 — Confirmation"
        title="Confirm your ride"
        sub="Review the trip, share your contact details, and book."
        img={hero8}
      />

      <section className="relative bg-white py-[clamp(3.5rem,7vw,6rem)]">
        <div className="relative mx-auto w-full max-w-6xl px-6 lg:px-10">
          <Link to="/booking/vehicles" className="mb-8 inline-flex items-center gap-1.5 font-editorial-body text-sm font-bold text-ed-ink-soft transition-colors duration-200 hover:text-ed-wine">
            <ArrowLeft size={16} /> Back to car types
          </Link>

          <div className="grid items-start gap-5 md:gap-6 lg:grid-cols-2">
            {/* LEFT — trip summary */}
            <Reveal className="rounded-[8px] border border-ed-rule bg-white p-6 sm:p-8">
              <h2 className="mb-5 font-editorial text-xl font-bold text-ed-ink">Trip summary</h2>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[6px] border border-emerald-300 bg-emerald-50">
                    <MapPin size={16} className="text-emerald-700" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-editorial-mono text-[10px] uppercase tracking-[0.14em] text-ed-ink-soft/60">Pickup</p>
                    <p className="break-words font-editorial-body text-sm font-medium text-ed-ink">{draft.pickup.address}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[6px] border border-red-300 bg-red-50">
                    <Navigation size={16} className="text-red-600" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-editorial-mono text-[10px] uppercase tracking-[0.14em] text-ed-ink-soft/60">Drop</p>
                    <p className="break-words font-editorial-body text-sm font-medium text-ed-ink">{draft.drop.address}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[6px] border border-ed-navy/25 bg-ed-parchment">
                    <CalendarDays size={16} className="text-ed-navy" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-editorial-mono text-[10px] uppercase tracking-[0.14em] text-ed-ink-soft/60">Date &amp; Time</p>
                    <p className="font-editorial-body text-sm font-medium text-ed-ink">{fmtWhen(draft.pickupDateTime)} · {draft.tripType}{draft.tripType === "Round Trip" ? ` · ${days} day${days > 1 ? "s" : ""}` : ""}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[6px] border border-ed-rule bg-ed-parchment">
                    <CarFront size={16} className="text-ed-navy" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-editorial-mono text-[10px] uppercase tracking-[0.14em] text-ed-ink-soft/60">Vehicle</p>
                    <p className="font-editorial-body text-sm font-medium text-ed-ink">{vehicle?.name || "Selected car"}</p>
                  </div>
                </div>
                {note.trim() && (
                  <div className="flex items-start gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[6px] border border-ed-gold/50 bg-ed-gold/10">
                      <StickyNote size={16} className="text-ed-gold" />
                    </span>
                    <div className="min-w-0">
                      <p className="font-editorial-mono text-[10px] uppercase tracking-[0.14em] text-ed-ink-soft/60">Booking Note</p>
                      <p className="break-words font-editorial-body text-sm font-medium text-ed-ink">{note.trim()}</p>
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-6 border-t border-ed-rule pt-5 font-editorial-body text-sm">
                <div className="flex items-center justify-between gap-3 border-b border-dashed border-ed-rule pb-2">
                  <span className="inline-flex items-center gap-1.5 font-editorial-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-ed-ink-soft/70">
                    <Receipt size={13} className="text-ed-navy" /> PAYMENT SUMMARY
                  </span>
                  <span className="font-editorial-mono text-[11px] tabular-nums text-ed-ink-soft/60">
                    {fare.distance?.toFixed(1)} km · {formatTripDuration(fare.duration)}
                  </span>
                </div>
                {draft.tripType === "Round Trip" && days > 1 && (
                  <div className={`${rowCls} text-ed-ink-soft`}>
                    <span>Total distance ({days} days)</span>
                    <span className="shrink-0 tabular-nums text-ed-ink">{(totalKm ?? 0).toFixed(1)} km{minimumApplied ? " (minimum applied)" : ""}</span>
                  </div>
                )}
                 {(draft.tripType === "Round Trip" || minimumApplied) && billedTotalKm != null && (
                      <div className={`${rowCls} text-ed-ink-soft`}>
                        <span>
                          Billed distance
                          
                            <span className="block font-editorial-body text-[11px] font-normal text-ed-ink-soft/60">{totalKm } km - {fare.fareBreakdown.baseKm} km</span>
                          
                        </span>
                        <span className="shrink-0 tabular-nums text-ed-ink">{Number(billedTotalKm).toFixed(1)} km</span>
                      </div>
                    )}
                {fare.fareBreakdown && (
                  <>
                    <div className={`${rowCls} text-ed-ink-soft`}>
                      <span>
                        Base fare
                        {fare.fareBreakdown.baseKm > 0 && (
                          <span className="block font-editorial-body text-[11px] font-normal text-ed-ink-soft/60">first {fare.fareBreakdown.baseKm} km included</span>
                        )}
                      </span>
                      <span className="shrink-0 tabular-nums text-ed-ink">{formatCurrency(fare.fareBreakdown.baseFare)}</span>
                    </div>
                    <div className={`${rowCls} text-ed-ink-soft`}>
                      <span>
                        Distance fare
                        {fare.fareBreakdown.chargeableDistance > 0 && perKm != null && (
                          <span className="block font-editorial-body text-[11px] font-normal text-ed-ink-soft/60"> {fare.fareBreakdown.chargeableDistance} km x ₹{(perKm)} /perKm</span>
                        )}
                      </span>
                      <span className="shrink-0 tabular-nums text-ed-ink">{formatCurrency(fare.fareBreakdown.distanceFare)}</span>
                    </div>
                   
                    {fare.fareBreakdown.driverAllowance > 0 && (
                      <div className="flex justify-between gap-3 border-b-2 border-ed-rule py-1.5 text-ed-ink-soft">
                        <span>
                          Driver bata
                          <span className="block font-editorial-body text-[11px] font-normal text-ed-ink-soft/60">driver food & stay{fare.fareBreakdown.bataPerDay ? ` · ₹${fare.fareBreakdown.bataPerDay}/day${fare.fareBreakdown.billableDays > 1 ? ` × ${fare.fareBreakdown.billableDays} days` : ""}` : ""}</span>
                        </span>
                        <span className="shrink-0 tabular-nums text-ed-ink">{formatCurrency(fare.fareBreakdown.driverAllowance)}</span>
                      </div>
                    )}
                    {fare.fareBreakdown.waitingCharge > 0 && (
                      <div className={`${rowCls} text-ed-ink-soft`}>
                        <span>
                          Waiting fee
                          <span className="block font-editorial-body text-[11px] font-normal text-ed-ink-soft/60">first 30 min free</span>
                        </span>
                        <span className="shrink-0 tabular-nums text-ed-ink">{formatCurrency(fare.fareBreakdown.waitingCharge)}</span>
                      </div>
                    )}
                    {fare.fareBreakdown.airportCharge > 0 && (
                      <div className={`${rowCls} text-ed-ink-soft`}>
                        <span>
                          Airport charge
                          <span className="block font-editorial-body text-[11px] font-normal text-ed-ink-soft/60">airport pickup / drop fee</span>
                        </span>
                        <span className="shrink-0 tabular-nums text-ed-ink">{formatCurrency(fare.fareBreakdown.airportCharge)}</span>
                      </div>
                    )}
                    {fare.fareBreakdown.tollCharges > 0 && (
                      <div className={`${rowCls} text-ed-ink-soft`}>
                        <span>
                          Toll charges
                          <span className="block font-editorial-body text-[11px] font-normal text-ed-ink-soft/60">toll plazas on your route</span>
                        </span>
                        <span className="shrink-0 tabular-nums text-ed-ink">{formatCurrency(fare.fareBreakdown.tollCharges)}</span>
                      </div>
                    )}
                    {fare.fareBreakdown.permitCharges > 0 && (
                      <div className={`${rowCls} text-ed-ink-soft`}>
                        <span>
                          Permit charges
                          <span className="block font-editorial-body text-[11px] font-normal text-ed-ink-soft/60">interstate permit, if applicable</span>
                        </span>
                        <span className="shrink-0 tabular-nums text-ed-ink">{formatCurrency(fare.fareBreakdown.permitCharges)}</span>
                      </div>
                    )}
                  </>
                )}
                <div className="flex items-center justify-between gap-3 pt-2.5">
                  <span className="font-bold text-ed-ink">
                    Amount payable
                    <span className="block font-editorial-body text-[11px] font-normal text-ed-ink-soft/60">pay cash to the driver for</span>
                  </span>
                  <span className="font-editorial text-2xl font-bold tabular-nums text-ed-wine">{formatCurrency(fare.estimatedFare)}</span>
                </div>
                <p className="font-editorial-body text-xs text-ed-ink-soft/60">Tolls &amp; permits extra at actuals.</p>
              </div>
            </Reveal>

            {/* RIGHT — guest details */}
            <Reveal delay={0.1} className="rounded-[8px] border border-ed-rule bg-white p-6 sm:p-8">
              <h2 className="mb-1 font-editorial text-xl font-bold text-ed-ink">Your details</h2>
              <p className="mb-6 font-editorial-body text-sm text-ed-ink-soft/80">The driver will contact you on these details.</p>
              <form onSubmit={openConfirm} className="space-y-4">
                <div>
                  <label className={labelCls}><User size={14} className="text-ed-navy" /> Full Name</label>
                  <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter your name" required minLength={2} maxLength={50}
                    className={fieldCls} />
                </div>
                <div>
                  <label className={labelCls}><Mail size={14} className="text-ed-navy" /> Email</label>
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required
                    className={fieldCls} />
                </div>
                <div>
                  <label className={labelCls}><Phone size={14} className="text-ed-navy" /> Phone</label>
                  <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))} placeholder="10-digit mobile number" required pattern="[6-9]\d{9}" title="Enter a valid 10-digit Indian mobile number"
                    className={fieldCls} />
                </div>
                <div>
                  <label className={labelCls}><Home size={14} className="text-ed-navy" /> Pickup Address</label>
                  <textarea value={pickupAddress} onChange={(e) => setPickupAddress(e.target.value)} rows={2} required
                    placeholder="Flat, street, landmark for the driver"
                    className={`${fieldCls} resize-none`} />
                </div>
                <div>
                  <label className={labelCls}><StickyNote size={14} className="text-ed-navy" /> Booking Note <span className="font-normal text-ed-ink-soft/60"></span></label>
                  <textarea value={note} onChange={(e) => setNote(e.target.value.slice(0, 500))} rows={2} required
                    placeholder="Exact Picup Address,Flight number, luggage, pet, extra stop…"
                    className={`${fieldCls} resize-none`} />
                </div>
                <label className="flex cursor-pointer select-none items-start gap-3 rounded-[6px] border border-ed-rule bg-ed-parchment/40 px-3.5 py-3 transition-colors hover:border-ed-ink-soft/50">
                  <input
                    type="checkbox"
                    checked={termsAccepted}
                    onChange={(e) => setTermsAccepted(e.target.checked)}
                    required
                    aria-required="true"
                    className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer accent-ed-wine"
                  />
                  <span className="font-editorial-body text-[13px] leading-5 text-ed-ink-soft">
                    I accept the{" "}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setTermsOpen(true);
                      }}
                      className="cursor-pointer font-bold text-ed-wine underline underline-offset-2 transition-colors hover:text-ed-ink"
                    >
                      Terms &amp; Conditions
                    </button>
                    {" "}including toll, waiting &amp; permit charges and the cancellation policy.
                  </span>
                </label>
                <Motion.button
                  whileHover={{ y: -1 }}
                  whileTap={{ y: 1 }}
                  type="submit"
                  disabled={booking || reserving}
                  className="flex w-full items-center justify-center gap-2 rounded-[6px] bg-ed-ink py-4 font-editorial-body text-sm font-bold text-white transition-colors duration-200 hover:bg-ed-wine disabled:opacity-50"
                >
                  {reserving ? (
                    <>
                      <Loader2 size={18} className="animate-spin" /> Holding your trip…
                    </>
                  ) : (
                    "Book Now"
                  )}
                </Motion.button>
              </form>
            </Reveal>
          </div>

          {/* Informational note — good to know before you ride */}
          <Reveal className="mt-5 rounded-[8px] border border-ed-rule bg-ed-parchment/40 p-6 sm:p-8 md:mt-6">
            <div className="mb-4 flex items-center gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[6px] border border-ed-rule bg-white">
                <Info size={16} className="text-ed-navy" />
              </span>
              <h2 className="font-editorial text-lg font-bold text-ed-ink">Good to know</h2>
            </div>
            <ul className="grid gap-x-8 gap-y-3 font-editorial-body text-sm text-ed-ink-soft sm:grid-cols-2">
              <li className="flex gap-2.5"><span className="shrink-0 text-ed-wine">✓</span> Free cancellation any time before the ride starts, right from your bookings.</li>
              <li className="flex gap-2.5"><span className="shrink-0 text-ed-wine">✓</span> Pay cash to the driver. Tolls, permits and waiting beyond free limits apply at actuals.</li>
              <li className="flex gap-2.5"><span className="shrink-0 text-ed-wine">✓</span> Your driver calls you on confirmation — keep your phone reachable.</li>
              <li className="flex gap-2.5"><span className="shrink-0 text-ed-wine">✓</span> Be ready 10 minutes early. Night allowance may apply 11 PM – 5 AM, shown upfront.</li>
            </ul>
          </Reveal>

          {/* Fare & cancellation notes near the price */}
          <div className="mt-5 md:mt-6">
            <FareNotes variant="editorial" />
          </div>
        </div>
      </section>

      {/* Confirm popup — Confirm converts the temporary visitor hold into the
          real instant booking (guests) or books directly (logged-in); Cancel
          just closes. Submit is disabled while booking so no duplicate
          booking can be created. */}
      <Modal variant="editorial" isOpen={confirmOpen} onClose={() => !booking && setConfirmOpen(false)} title="Confirm your booking" maxWidth="max-w-md">
        <div className="space-y-3">
          {/* Trip hold — guests only: reference + live 10-minute countdown */}
          {visitor && !localStorage.getItem("accessToken") && (
            <div className="flex items-center justify-between gap-3 rounded-[6px] border border-emerald-300 bg-emerald-50 px-3.5 py-2.5 font-editorial-body text-[13px]">
              <span className="min-w-0 text-ed-ink-soft">
                Trip hold{" "}
                <span className="font-editorial-mono font-semibold text-emerald-800">
                  {visitor.reference}
                </span>
              </span>
              {holdCountdown && (
                <span
                  className={`shrink-0 font-semibold tabular-nums ${
                    holdCountdown === "expired" ? "text-red-600" : "text-emerald-800"
                  }`}
                >
                  {holdCountdown === "expired" ? "expired" : `reserved ${holdCountdown}`}
                </span>
              )}
            </div>
          )}
          {/* Guest details — compact contact strip */}
          <div className="divide-y divide-ed-rule rounded-[6px] border border-ed-rule bg-white">
            {[
              ["Customer", name.trim() || "—"],
              ["Email", email.trim() || "—"],
              ["Phone", phone.trim() || "—"],
            ].map(([label, value]) => (
              <div key={label} className="flex min-w-0 items-center justify-between gap-3 px-3.5 py-2 font-editorial-body text-[13px]">
                <span className="shrink-0 font-editorial-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-ed-ink-soft/60">{label}</span>
                <span className="truncate font-medium text-ed-ink">{value}</span>
              </div>
            ))}
          </div>

          {/* Trip card — route, schedule, vehicle */}
          <div className="rounded-[6px] border border-ed-rule bg-ed-parchment/40 p-3.5">
            <div className="relative space-y-2 pl-4 font-editorial-body text-[13px]">
              <span aria-hidden className="absolute bottom-1 left-[4px] top-1 w-px bg-ed-rule" />
              <div className="relative min-w-0">
                <span aria-hidden className="absolute left-[-15px] top-1 h-[9px] w-[9px] rounded-full bg-emerald-600 ring-4 ring-emerald-600/15" />
                <p className="font-editorial-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-ed-ink-soft/60">Pickup</p>
                <p className="break-words font-medium text-ed-ink">{draft.pickup.address}</p>
              </div>
              <div className="relative min-w-0">
                <span aria-hidden className="absolute left-[-15px] top-3 h-[9px] w-[9px] rounded-full bg-red-500 ring-4 ring-red-500/15" />
                <p className="font-editorial-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-ed-ink-soft/60">Drop</p>
                <p className="break-words font-medium text-ed-ink">{draft.drop.address}</p>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-1.5 font-editorial-body text-[12px] sm:grid-cols-2">
              <div className="flex min-w-0 items-center gap-1.5 rounded-[4px] border border-ed-rule bg-white px-2.5 py-1.5 text-ed-ink-soft">
                <CalendarDays size={12} className="shrink-0 text-ed-navy" />
                <span className="truncate text-[11px] font-medium">{fmtWhen(draft.pickupDateTime)}</span>
              </div>
              <div className="flex min-w-0 items-center gap-1.5 rounded-[4px] border border-ed-rule bg-white px-2.5 py-1.5 text-ed-ink-soft">
                <CarFront size={12} className="shrink-0 text-ed-navy" />
                <span className="truncate">{vehicle?.name || "Selected car"}</span>
              </div>
              <div className="flex min-w-0 items-center gap-1.5 rounded-[4px] border border-ed-rule bg-white px-2.5 py-1.5 text-ed-ink-soft">
                <Navigation size={12} className="shrink-0 text-ed-navy" />
                <span className="truncate">{fare.distance?.toFixed(1)} km · {formatTripDuration(fare.duration)}</span>
              </div>
              <div className="flex min-w-0 items-center gap-1.5 rounded-[4px] border border-ed-rule bg-white px-2.5 py-1.5 text-ed-ink-soft">
                {draft.tripType === "Round Trip"
                  ? <Repeat size={12} className="shrink-0 text-ed-navy" />
                  : <ArrowRight size={12} className="shrink-0 text-ed-navy" />}
                <span className="truncate">{draft.tripType}{draft.tripType === "Round Trip" ? ` · ${days} day${days > 1 ? "s" : ""}` : ""}</span>
              </div>
            </div>
          </div>

          {/* Trip invoice — plain-language fare receipt */}
          <div className="rounded-[6px] border border-ed-rule bg-white px-3.5 py-3 font-editorial-body text-[13px]">
            <div className="flex items-center justify-between gap-3 border-b border-dashed border-ed-rule pb-2">
              <span className="inline-flex items-center gap-1.5 font-editorial-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-ed-ink-soft/70">
                <Receipt size={13} className="text-ed-navy" /> PAYMENT SUMMARY
              </span>
              <span className="font-editorial-mono text-[11px] tabular-nums text-ed-ink-soft/60">
                {fare.distance?.toFixed(1)} km · {formatTripDuration(fare.duration)}
              </span>
            </div>
            <div className="py-1">
              <div className={rowCls}>
                <span className="text-ed-ink-soft">
                  Base fare
                  {fare.fareBreakdown?.baseKm > 0 && (
                    <span className="block font-editorial-body text-[11px] font-normal text-ed-ink-soft/60">first {fare.fareBreakdown.baseKm} km included</span>
                  )}
                </span>
                <span className="shrink-0 font-medium tabular-nums text-ed-ink">{formatCurrency(fare.fareBreakdown?.baseFare)}</span>
              </div>
              <div className={rowCls}>
                <span className="text-ed-ink-soft">
                  Distance fare
                  {fare.fareBreakdown?.chargeableDistance > 0 && perKm != null && (
                    <span className="block font-editorial-body text-[11px] font-normal text-ed-ink-soft/60"> ({fare.fareBreakdown.chargeableDistance} km) x ₹{perKmLabel(perKm)}/perKm </span>
                  )}
                </span>
                <span className="shrink-0 font-medium tabular-nums text-ed-ink">{formatCurrency(fare.fareBreakdown?.distanceFare)}</span>
              </div>
              {fare.fareBreakdown?.driverAllowance > 0 && (
                <div className={rowCls}>
                  <span className="text-ed-ink-soft">
                    Driver bata
                    <span className="block font-editorial-body text-[11px] font-normal text-ed-ink-soft/60">driver food & stay{draft.tripType === "Round Trip" ? ` × ${fare.fareBreakdown.billableDays || days} day(s)` : ""}</span>
                  </span>
                  <span className="shrink-0 font-medium tabular-nums text-ed-ink">{formatCurrency(fare.fareBreakdown?.driverAllowance)}</span>
                </div>
              )}
              {fare.fareBreakdown?.tollCharges > 0 && (
                <div className={rowCls}>
                  <span className="text-ed-ink-soft">
                    Toll fee
                    <span className="block font-editorial-body text-[11px] font-normal text-ed-ink-soft/60">toll plazas on your route</span>
                  </span>
                  <span className="shrink-0 font-medium tabular-nums text-ed-ink">{formatCurrency(fare.fareBreakdown?.tollCharges)}</span>
                </div>
              )}
              {fare.fareBreakdown?.permitCharges > 0 && (
                <div className={rowCls}>
                  <span className="text-ed-ink-soft">
                    Permit fee
                    <span className="block font-editorial-body text-[11px] font-normal text-ed-ink-soft/60">interstate permit, if applicable</span>
                  </span>
                  <span className="shrink-0 font-medium tabular-nums text-ed-ink">{formatCurrency(fare.fareBreakdown?.permitCharges)}</span>
                </div>
              )}
              {fare.fareBreakdown?.waitingCharge > 0 && (
                <div className={rowCls}>
                  <span className="text-ed-ink-soft">
                    Waiting fee
                    <span className="block font-editorial-body text-[11px] font-normal text-ed-ink-soft/60">first 30 min free</span>
                  </span>
                  <span className="shrink-0 font-medium tabular-nums text-ed-ink">{formatCurrency(fare.fareBreakdown?.waitingCharge)}</span>
                </div>
              )}
            </div>
            <div className="flex items-center justify-between gap-3 pt-2.5">
              <span className="font-bold text-ed-ink">
                Amount payable
                <span className="block font-editorial-body text-[11px] font-normal text-ed-ink-soft/60">pay cash to the driver</span>
              </span>
              <span className="font-editorial text-xl font-bold tabular-nums text-ed-wine">₹{Number(fare.estimatedFare ?? 0).toLocaleString("en-IN")}</span>
            </div>
          </div>

          {/* Good-to-know charges — 3-bullet note */}
          <div className="rounded-[6px] border border-ed-gold/40 bg-ed-gold/[0.06] px-3.5 py-3">
            <p className="flex items-center gap-1.5 font-editorial-mono text-[10px] font-bold uppercase tracking-[0.14em] text-ed-ink-soft/70">
              <Info size={12} className="text-ed-gold" /> Good to know — extra charges
            </p>
            <ul className="mt-2 space-y-1.5 font-editorial-body text-[12px] leading-5 text-ed-ink-soft">
              <li className="flex gap-2">
                <Receipt size={13} className="mt-0.5 shrink-0 text-ed-gold" />
                <span><span className="font-bold text-ed-ink">Toll charges</span> on your route are extra — pay cash at actuals.</span>
              </li>
              <li className="flex gap-2">
                <Clock3 size={13} className="mt-0.5 shrink-0 text-ed-gold" />
                <span><span className="font-bold text-ed-ink">Waiting charge</span> — first 30 min free at pickup, then ₹2.5/min (one-way).</span>
              </li>
              <li className="flex gap-2">
                <BadgeCheck size={13} className="mt-0.5 shrink-0 text-ed-gold" />
                <span><span className="font-bold text-ed-ink">Permit charges</span> for interstate travel, if any, are extra at actuals.</span>
              </li>
            </ul>
            {note.trim() && (
              <p className="mt-2 border-t border-ed-rule pt-2 font-editorial-body text-[12px] leading-5 text-ed-ink-soft">
                <span className="font-bold text-ed-wine">Your note: </span>{note.trim()}
              </p>
            )}
          </div>

          {/* Actions */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setConfirmOpen(false)}
              disabled={booking}
              className="min-h-[44px] rounded-[6px] border border-ed-ink-soft bg-white py-2.5 font-editorial-body text-sm font-bold text-ed-ink transition-colors hover:bg-ed-parchment disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleBook}
              disabled={booking}
              className="flex min-h-[44px] items-center justify-center gap-2 rounded-[6px] bg-ed-ink py-2.5 font-editorial-body text-sm font-bold text-white transition-colors hover:bg-ed-wine disabled:opacity-50"
            >
              {booking ? (<><Loader2 size={15} className="animate-spin" /> Booking…</>) : "Confirm Booking"}
            </button>
          </div>
        </div>
      </Modal>
      {/* Terms & Conditions — full policy summary, responsive */}
      <Modal variant="editorial" isOpen={termsOpen} onClose={() => setTermsOpen(false)} title="Terms & Conditions" maxWidth="max-w-lg">
        <div className="space-y-3">
          <div className="rounded-[6px] border border-ed-rule bg-ed-parchment/50 px-3.5 py-3 font-editorial-body text-[13px] leading-5 text-ed-ink-soft">
            By confirming this booking you agree to the points below. The full
            policy lives on our{" "}
            <Link to="/info/terms" className="font-bold text-ed-wine underline underline-offset-2 hover:text-ed-ink">
              Terms page
            </Link>
            .
          </div>
          {[
            {
              icon: Receipt,
              tint: "text-ed-gold",
              title: "Toll charges",
              body: "Toll fees on your route are extra and payable in cash at actuals — the estimate never includes them.",
            },
            {
              icon: Clock3,
              tint: "text-ed-navy",
              title: "Waiting charges",
              body: "One-way trips: first 30 minutes at pickup are free, then ₹2.5/min applies while the driver waits.",
            },
            {
              icon: BadgeCheck,
              tint: "text-ed-navy",
              title: "Permit charges",
              body: "Interstate permits, where applicable, are extra at actuals and settled with the driver.",
            },
            {
              icon: XCircle,
              tint: "text-red-600",
              title: "Cancellation policy",
              body: "Free cancellation any time before the ride starts. Cancelling after the driver arrives at pickup: ₹300. Details on our Cancellation page.",
            },
            {
              icon: Wallet,
              tint: "text-emerald-700",
              title: "Payment",
              body: "Pay cash to the driver unless stated otherwise. Night allowance may apply between 11 PM – 5 AM and is shown upfront.",
            },
          ].map((s) => (
            <div key={s.title} className="flex gap-3 rounded-[6px] border border-ed-rule bg-white px-3.5 py-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[4px] border border-ed-rule bg-ed-parchment">
                {s.icon ? <s.icon size={15} className={s.tint} /> : null}
              </span>
              <div className="min-w-0">
                <p className="font-editorial-body text-sm font-bold text-ed-ink">{s.title}</p>
                <p className="mt-0.5 font-editorial-body text-[13px] leading-5 text-ed-ink-soft">{s.body}</p>
              </div>
            </div>
          ))}
          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => setTermsOpen(false)}
              className="min-h-[44px] rounded-[6px] border border-ed-ink-soft py-2.5 font-editorial-body text-sm font-bold text-ed-ink transition-colors hover:bg-ed-parchment"
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => {
                setTermsAccepted(true);
                setTermsOpen(false);
                toast.success("Terms accepted — you can book now.");
              }}
              className="min-h-[44px] rounded-[6px] bg-ed-ink py-2.5 font-editorial-body text-sm font-bold text-white transition-colors hover:bg-ed-wine"
            >
              Accept &amp; Continue
            </button>
          </div>
        </div>
      </Modal>
      <Footer variant="editorial" />
    </main>
  );
};

export default ConfirmPage;
