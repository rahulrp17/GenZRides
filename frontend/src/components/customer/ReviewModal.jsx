import React, { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";
import { motion as Motion } from "framer-motion";
import { Star, User, MapPin, CheckCircle2, Loader2 } from "lucide-react";
import Modal from "../shared/Modal";
import { reviewAPI } from "../../services/endpoints";

const RATING_LABELS = ["", "Poor", "Fair", "Good", "Very Good", "Excellent"];

const StarInput = ({ value, onChange, size = 34, label, hint }) => {
  const [hover, setHover] = useState(0);
  const shown = hover || value;
  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-semibold text-ed-ink">{label}</p>
        <span
          className={`text-xs font-semibold tabular-nums transition-colors ${
            shown ? "text-amber-700" : "text-ed-ink-soft/60"
          }`}
        >
          {shown ? `${shown}/5 · ${RATING_LABELS[shown]}` : hint || "Tap to rate"}
        </span>
      </div>
      <div className="flex items-center gap-1.5 sm:gap-2 mt-2" role="radiogroup" aria-label={label}>
        {[1, 2, 3, 4, 5].map((s) => (
          <Motion.button
            key={s}
            type="button"
            role="radio"
            aria-checked={value === s}
            aria-label={`${s} star${s > 1 ? "s" : ""}`}
            whileHover={{ scale: 1.12 }}
            whileTap={{ scale: 0.92 }}
            onMouseEnter={() => setHover(s)}
            onMouseLeave={() => setHover(0)}
            onFocus={() => setHover(s)}
            onBlur={() => setHover(0)}
            onClick={() => onChange(s)}
            className="min-w-[44px] min-h-[44px] -m-1 p-1 flex items-center justify-center rounded-[6px] focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/40"
          >
            <Star
              style={{ width: size, height: size }}
              className={`transition-colors duration-150 ${
                s <= shown
                  ? "text-amber-500 fill-amber-500"
                  : "text-ed-rule fill-ed-parchment"
              }`}
            />
          </Motion.button>
        ))}
      </div>
    </div>
  );
};

/**
 * Premium post-ride review dialog.
 * Collects the overall trip rating + the driver rating + an optional note,
 * then posts { rating, driverRating, review } for the booking.
 */
const ReviewModal = ({ booking, isOpen, onClose, onSubmitted }) => {
  const queryClient = useQueryClient();
  const [overall, setOverall] = useState(0);
  const [driver, setDriver] = useState(0);
  const [text, setText] = useState("");

  // Fresh state every time a (different) booking is opened.
  useEffect(() => {
    if (isOpen) {
      setOverall(0);
      setDriver(0);
      setText("");
    }
  }, [isOpen, booking?._id]);

  const mutation = useMutation({
    mutationFn: ({ bookingId, rating, driverRating, review }) =>
      reviewAPI.create(bookingId, {
        rating,
        driverRating,
        review: review || undefined,
      }),
    onSuccess: () => {
      toast.success("Thanks for your feedback!");
      queryClient.invalidateQueries({ queryKey: ["myBookings"] });
      queryClient.invalidateQueries({ queryKey: ["rideHistory"] });
      queryClient.invalidateQueries({ queryKey: ["currentRideCustomer"] });
      queryClient.invalidateQueries({ queryKey: ["customerReviews"] });
      onSubmitted?.();
      onClose?.();
    },
    onError: (err) => {
      const msg = err.response?.data?.message || "Failed to submit review";
      if (msg.toLowerCase().includes("already")) {
        toast.success("Review already submitted");
        onSubmitted?.();
        onClose?.();
      } else {
        toast.error(msg);
      }
    },
  });

  const handleSubmit = () => {
    if (!overall) return toast.error("Please rate your overall trip");
    if (!driver) return toast.error("Please rate your driver");
    if (!booking?._id) return toast.error("Booking not found");
    mutation.mutate({
      bookingId: booking._id,
      rating: overall,
      driverRating: driver,
      review: text.trim().slice(0, 500),
    });
  };

  const driverName = booking?.driver?.user?.name || "your driver";
  const pending = mutation.isPending;

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => !pending && onClose?.()}
      title="Rate your ride"
      maxWidth="max-w-md"
    >
      <div className="space-y-5">
        {/* Trip summary */}
        <div className="relative overflow-hidden rounded-[6px] border border-ed-rule bg-ed-parchment p-4">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-10 h-10 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center shrink-0">
              <CheckCircle2 size={19} className="text-emerald-700" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-bold text-ed-ink truncate">
                Trip completed
              </p>
              <p className="text-xs text-ed-ink-soft/70 truncate flex items-center gap-1">
                <MapPin size={11} className="shrink-0 text-emerald-700" />
                {booking?.pickup?.address || "Pickup"} → {booking?.drop?.address || "Drop"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2.5 mt-3 bg-ed-canvas border border-ed-rule rounded-[6px] px-3 py-2">
            <span className="w-8 h-8 rounded-full bg-ed-parchment border border-ed-rule flex items-center justify-center shrink-0 overflow-hidden">
              {booking?.driver?.user?.profileImage ? (
                <img
                  src={booking.driver.user.profileImage}
                  alt=""
                  className="w-8 h-8 rounded-full object-cover"
                />
              ) : (
                <User size={15} className="text-ed-ink-soft/60" />
              )}
            </span>
            <p className="text-[13px] text-ed-ink-soft/80 truncate">
              Driven by <span className="text-ed-ink font-semibold">{driverName}</span>
              {booking?.driver?.vehicleNumber && (
                <span className="text-ed-ink-soft/50"> · {booking.driver.vehicleNumber}</span>
              )}
            </p>
          </div>
        </div>

        {/* Overall trip rating */}
        <div className="rounded-[6px] border border-ed-rule bg-ed-canvas p-4">
          <StarInput value={overall} onChange={setOverall} label="Overall trip rating" />
        </div>

        {/* Driver rating */}
        <div className="rounded-[6px] border border-ed-rule bg-ed-canvas p-4">
          <StarInput
            value={driver}
            onChange={setDriver}
            label={`Driver rating — ${driverName.split(" ")[0]}`}
          />
        </div>

        {/* Written feedback */}
        <div>
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <label htmlFor="ride-review-text" className="text-sm font-semibold text-ed-ink">
              Your review <span className="text-ed-ink-soft/50 font-normal">(optional)</span>
            </label>
            <span className="text-[11px] text-ed-ink-soft/50 tabular-nums">{text.length}/500</span>
          </div>
          <textarea
            id="ride-review-text"
            value={text}
            onChange={(e) => setText(e.target.value.slice(0, 500))}
            rows={3}
            placeholder="Clean car? Polite driver? On time? Tell us…"
            className="w-full px-3.5 py-3 bg-ed-canvas border border-ed-rule rounded-[6px] text-ed-ink text-sm placeholder:text-ed-ink-soft/40 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500/50 transition resize-none min-h-[88px]"
          />
        </div>

        {/* Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => onClose?.()}
            disabled={pending}
            className="py-3 min-h-[48px] border border-ed-rule bg-ed-canvas text-ed-ink rounded-[6px] text-sm font-semibold hover:bg-ed-parchment transition-colors disabled:opacity-50"
          >
            Later
          </button>
          <Motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={handleSubmit}
            disabled={pending || !overall || !driver}
            className="py-3 min-h-[48px] bg-ed-wine text-ed-canvas rounded-[6px] text-sm font-bold hover:bg-ed-wine/90 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {pending ? (
              <>
                <Loader2 size={16} className="animate-spin" /> Submitting…
              </>
            ) : (
              <>
                <Star size={16} /> Submit review
              </>
            )}
          </Motion.button>
        </div>
      </div>
    </Modal>
  );
};

export default ReviewModal;
