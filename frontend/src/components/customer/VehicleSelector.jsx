import React, { useState } from "react";
import { motion as Motion } from "framer-motion";
import { Car, Users, Luggage, Snowflake, ChevronDown, ChevronUp, Loader2, Receipt, Check } from "lucide-react";
import { sedan, innova } from "../../assets/images";
import { formatTripDuration } from "../../utils/formatDuration";

// Real vehicle imagery: backend `image` first, then a local asset matched
// by cab type (sedan.jpg for Mini/Sedan, innova.jpg for SUV/Innova/MUV and
// larger people-movers). The icon remains only as a load-failure fallback.
const LARGE_CAB_RE = /suv|innova|muv|tempo|traveller|crysta|ertiga|xuv|scorpio|7|12/i;

const vehicleImageFor = (vehicle) => {
  if (vehicle?.image) return vehicle.image;
  const name = vehicle?.name || "";
  return LARGE_CAB_RE.test(name) ? innova : sedan;
};

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.07 },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 16, scale: 0.97 },
  visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.3, ease: "easeOut" } },
};

const SkeletonCard = () => (
  <div className="min-w-[220px] animate-pulse rounded-[8px] border border-ed-rule bg-ed-canvas p-3.5">
    <div className="mb-3 h-20 rounded-[4px] bg-ed-parchment" />
    <div className="mb-2 h-4 w-2/3 rounded bg-ed-parchment" />
    <div className="mb-3 h-3 w-1/2 rounded bg-ed-parchment" />
    <div className="flex gap-3">
      <div className="h-3 w-12 rounded bg-ed-parchment" />
      <div className="h-3 w-12 rounded bg-ed-parchment" />
    </div>
    <div className="mt-3 h-5 w-16 rounded bg-ed-parchment" />
  </div>
);

const formatCurrency = (n) =>
  `₹${Number(n ?? 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const perKmLabel = (n) =>
  n == null
    ? "—"
    : `₹${Number(n) % 1 === 0 ? Number(n).toFixed(0) : Number(n).toFixed(2)}/km`;

const VehicleSelector = ({
  vehicles = [],
  selectedVehicle,
  onSelect,
  fareEstimate,
  fareEstimates = {},
  estimating = false,
  pickupSet = false,
  dropSet = false,
  tripType = "One Way",
  days = 1,
}) => {
  const [breakdownOpen, setBreakdownOpen] = useState(false);

  const bothSet = pickupSet && dropSet;
  const hasAnyFare = Object.keys(fareEstimates || {}).length > 0;

  if (!bothSet) {
    return (
      <section className="overflow-hidden rounded-[8px] border border-ed-rule bg-ed-canvas">
        <header className="flex items-center justify-between gap-2 border-b border-ed-rule px-4 py-2.5">
          <h2 className="font-editorial text-[15px] font-bold tracking-[-0.01em] text-ed-ink">
            Choose your car
          </h2>
          <span className="font-editorial-mono text-[10px] uppercase tracking-[0.16em] text-ed-ink-soft/40">
            03
          </span>
        </header>
        <div className="p-6 text-center">
          <Car className="mx-auto mb-3 text-ed-ink-soft/40" size={32} strokeWidth={1.5} />
          <p className="text-[13px] font-medium text-ed-ink-soft/70">
            Set pickup and drop locations to see fares
          </p>
        </div>
      </section>
    );
  }

  if (estimating && !hasAnyFare) {
    return (
      <div className="flex gap-3 overflow-x-auto pb-1 scrollbar-hide md:grid md:grid-cols-2 md:overflow-x-visible">
        {Array.from({ length: 3 }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    );
  }

  const fareBreakdown = fareEstimate?.fareBreakdown;

  // Billed figure comes straight from the backend (billedDistanceKm
  // already nets the daily-minimum block on round trips). totalRunningKm
  // is only used for the minimum-floor check.
  const vsLegs = tripType === "Round Trip" ? 2 : 1;
  const vsBilledTotal =
    fareBreakdown?.billedDistanceKm ??
    fareBreakdown?.totalRunningKm ??
    fareEstimate?.distance;
  const vsRunningTotal =
    fareBreakdown?.totalRunningKm ??
    fareBreakdown?.billedDistanceKm ??
    fareEstimate?.distance;
  const vsMinimumApplied =
    (fareEstimate?.distance ?? 0) > 0 &&
    (vsRunningTotal ?? 0) > vsLegs * fareEstimate.distance;

  return (
    <div>
      <div className="mb-2 flex items-end justify-between gap-2 px-0.5">
        <h2 className="font-editorial text-[15px] font-bold tracking-[-0.01em] text-ed-ink">
          Choose your car
        </h2>
        <span className="font-editorial-mono text-[10px] uppercase tracking-[0.16em] text-ed-ink-soft/40">
          03 · {vehicles.length} available
        </span>
      </div>

      <Motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="flex gap-3 overflow-x-auto pb-1 scrollbar-hide md:grid md:grid-cols-2 md:overflow-x-visible"
      >
        {vehicles.map((vehicle) => {
          const isSelected = selectedVehicle === vehicle._id;
          const imgSrc = vehicleImageFor(vehicle);
          // Each card shows its own calculated total from the per-vehicle
          // estimate map; base fare only until its estimate arrives.
          const cardEstimate = fareEstimates?.[vehicle._id] || null;
          const cardTotal =
            cardEstimate?.fareBreakdown?.total ??
            cardEstimate?.estimatedFare ??
            null;

          return (
            <Motion.div
              key={vehicle._id}
              variants={cardVariants}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.99 }}
              onClick={() => onSelect(vehicle._id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelect(vehicle._id);
                }
              }}
              className={`
                relative w-[230px] flex-shrink-0 cursor-pointer select-none rounded-[8px] border p-3 transition-all duration-200
                md:w-auto
                ${
                  isSelected
                    ? "border-ed-wine bg-ed-canvas shadow-[0_8px_24px_rgba(128,0,0,0.10)] ring-1 ring-ed-wine/25"
                    : "border-ed-rule bg-ed-canvas hover:border-ed-ink/25 hover:shadow-sm"
                }
              `}
            >
              {isSelected && (
                <span className="absolute right-2.5 top-2.5 z-10 grid h-5 w-5 place-items-center rounded-full bg-ed-wine text-ed-canvas">
                  <Check size={12} strokeWidth={3} />
                </span>
              )}

              <div className="mb-2.5 flex h-[86px] items-center justify-center overflow-hidden rounded-[4px] border border-ed-rule bg-ed-parchment">
                <img
                  src={imgSrc}
                  alt={vehicle.name}
                  className="h-full w-full object-contain"
                  onError={(e) => {
                    e.target.style.display = "none";
                    if (e.target.nextSibling) e.target.nextSibling.style.display = "flex";
                  }}
                />
                <div className="hidden h-full w-full items-center justify-center">
                  <Car
                    size={36}
                    className={isSelected ? "text-ed-wine" : "text-ed-ink-soft/40"}
                    strokeWidth={1.5}
                  />
                </div>
              </div>

              <div className="mb-1 flex items-center gap-1.5">
                <h3
                  className={`truncate font-editorial text-[15px] font-bold tracking-[-0.01em] ${
                    isSelected ? "text-ed-wine" : "text-ed-ink"
                  }`}
                >
                  {vehicle.name}
                </h3>
                {vehicle.isAC && (
                  <span className="inline-flex shrink-0 items-center gap-0.5 rounded-[3px] border border-ed-rule bg-ed-parchment px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.06em] text-ed-ink-soft/70">
                    <Snowflake size={9} /> AC
                  </span>
                )}
              </div>

              <div className="mb-2.5 flex items-center gap-3 text-[11px] text-ed-ink-soft/60">
                <span className="inline-flex items-center gap-1">
                  <Users size={12} /> {vehicle.seats} Seats
                </span>
                <span className="inline-flex items-center gap-1">
                  <Luggage size={12} /> {vehicle.luggage} Luggage
                </span>
              </div>

              <div className="flex items-end justify-between gap-2 border-t border-ed-rule pt-2">
                <div className="min-w-0">
                  {cardTotal != null ? (
                    <p className={`text-[17px] font-bold tabular-nums ${isSelected ? "text-ed-wine" : "text-ed-ink"}`}>
                      ₹{Number(cardTotal ?? 0).toLocaleString("en-IN")}
                    </p>
                  ) : (
                    <p className="text-[13px] font-semibold text-ed-ink">
                      ₹{Number(vehicle.oneWayBaseFare ?? 0).toLocaleString("en-IN")}{" "}
                      <span className="text-[10px] font-normal text-ed-ink-soft/50">base</span>
                    </p>
                  )}
                  {cardTotal != null && (
                    <p className="mt-0.5 truncate text-[10px] text-ed-ink-soft/50">
                      ₹{vehicle.oneWayPerKm ?? "—"}/km one-way
                      {vehicle.roundTripPerKm ? ` · ₹${vehicle.roundTripPerKm}/km round` : ""}
                    </p>
                  )}
                </div>
                <span
                  className={`shrink-0 rounded-[3px] border px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.08em] ${
                    isSelected
                      ? "border-ed-wine/25 bg-ed-wine/5 text-ed-wine"
                      : "border-ed-rule text-ed-ink-soft/50"
                  }`}
                >
                  {isSelected ? "Selected" : "Select"}
                </span>
              </div>
            </Motion.div>
          );
        })}
      </Motion.div>

      {fareEstimate && fareBreakdown && selectedVehicle && (
        <Motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="mt-3 overflow-hidden rounded-[8px] border border-ed-rule bg-ed-canvas"
        >
          <button
            type="button"
            onClick={() => setBreakdownOpen((prev) => !prev)}
            className="flex w-full items-center justify-between px-4 py-3 text-left transition-colors hover:bg-ed-parchment/60"
          >
            <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ed-ink-soft/70">
              Fare breakdown
            </span>
            <div className="flex items-center gap-2">
              <span className="text-[15px] font-bold text-ed-wine tabular-nums">
                ₹{Number(fareBreakdown.total ?? 0).toLocaleString("en-IN")}
              </span>
              {breakdownOpen ? (
                <ChevronUp size={16} className="text-ed-ink-soft/50" />
              ) : (
                <ChevronDown size={16} className="text-ed-ink-soft/50" />
              )}
            </div>
          </button>

          {breakdownOpen && (
            <Motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="px-4 pb-4 text-[13px]"
            >
              <div className="flex items-center justify-between gap-3 border-b border-dashed border-ed-rule pb-2 pt-3">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-ed-ink-soft/60">
                  <Receipt size={13} className="text-ed-wine" /> Payment summary
                </span>
                <span className="text-[10px] text-ed-ink-soft/50 tabular-nums">
                  {fareEstimate.distance?.toFixed(1)} km · {formatTripDuration(fareEstimate.duration)}
                </span>
              </div>
              {tripType === "Round Trip" && days > 1 && (
                <div className="flex justify-between gap-3 border-b border-dashed border-ed-rule py-1.5">
                  <span className="text-ed-ink-soft/80">Total distance ({days} days){vsMinimumApplied ? " (minimum applied)" : ""}
                    <span className="block text-[11px] font-normal text-ed-ink-soft/50">{fareEstimate.distance?.toFixed(1)} km * {days} days</span>
                  </span>
                  <span className="shrink-0 font-medium tabular-nums text-ed-ink">{(vsRunningTotal ?? 0).toFixed(1)} km</span>
                </div>
              )}
              {(tripType === "Round Trip" || vsMinimumApplied) && vsBilledTotal != null && (
                <div className="flex justify-between gap-3 border-b border-ed-rule py-1.5">
                  <span className="text-ed-ink-soft/80">
                    Billed distance
                    <span className="block text-[11px] font-normal text-ed-ink-soft/50">{vsRunningTotal?.toFixed(1)} km - {fareBreakdown.baseKm} Km</span>
                  </span>
                  <span className="shrink-0 font-medium tabular-nums text-ed-ink">{Number(vsBilledTotal).toFixed(1)} km</span>
                </div>
              )}
              <div className="py-1">
                <div className="flex justify-between gap-3 border-b border-dashed border-ed-rule py-1.5">
                  <span className="text-ed-ink-soft/80">
                    Base fare
                    {fareBreakdown.baseKm > 0 && (
                      <span className="block text-[11px] font-normal text-ed-ink-soft/50">first {fareBreakdown.baseKm} km included</span>
                    )}
                  </span>
                  <span className="shrink-0 font-medium tabular-nums text-ed-ink">{formatCurrency(fareBreakdown.baseFare)}</span>
                </div>
                <div className="flex justify-between gap-3 border-b border-dashed border-ed-rule py-1.5">
                  <span className="text-ed-ink-soft/80">
                    Distance fare
                    {fareBreakdown.chargeableDistance > 0 && fareEstimate.perKm != null && (
                      <span className="block text-[11px] font-normal text-ed-ink-soft/50">{(fareBreakdown.chargeableDistance).toFixed(1)} km × ₹{perKmLabel(fareEstimate.perKm)}/perKm</span>
                    )}
                  </span>
                  <span className="shrink-0 font-medium tabular-nums text-ed-ink">{formatCurrency(fareBreakdown.distanceFare)}</span>
                </div>

                {fareBreakdown.driverAllowance > 0 && (
                  <div className="flex justify-between gap-3 border-b border-ed-rule py-1.5">
                    <span className="text-ed-ink-soft/80">
                      Driver bata
                      <span className="block text-[11px] font-normal text-ed-ink-soft/50">driver food & stay{fareBreakdown.bataPerDay ? ` · ₹${fareBreakdown.bataPerDay}/day${fareBreakdown.billableDays > 1 ? ` × ${fareBreakdown.billableDays} days` : ""}` : ""}</span>
                    </span>
                    <span className="shrink-0 font-medium tabular-nums text-ed-ink">{formatCurrency(fareBreakdown.driverAllowance)}</span>
                  </div>
                )}
                {fareBreakdown.waitingCharge > 0 && (
                  <div className="flex justify-between gap-3 border-b border-dashed border-ed-rule py-1.5">
                    <span className="text-ed-ink-soft/80">
                      Waiting fee
                      <span className="block text-[11px] font-normal text-ed-ink-soft/50">first 30 min free</span>
                    </span>
                    <span className="shrink-0 font-medium tabular-nums text-ed-ink">{formatCurrency(fareBreakdown.waitingCharge)}</span>
                  </div>
                )}
                {fareBreakdown.nightCharge > 0 && (
                  <div className="flex justify-between gap-3 border-b border-dashed border-ed-rule py-1.5">
                    <span className="text-ed-ink-soft/80">Night charge</span>
                    <span className="shrink-0 font-medium tabular-nums text-ed-ink">{formatCurrency(fareBreakdown.nightCharge)}</span>
                  </div>
                )}
                {fareBreakdown.airportCharge > 0 && (
                  <div className="flex justify-between gap-3 border-b border-dashed border-ed-rule py-1.5">
                    <span className="text-ed-ink-soft/80">
                      Airport charge
                      <span className="block text-[11px] font-normal text-ed-ink-soft/50">airport pickup / drop fee</span>
                    </span>
                    <span className="shrink-0 font-medium tabular-nums text-ed-ink">{formatCurrency(fareBreakdown.airportCharge)}</span>
                  </div>
                )}
                {fareBreakdown.tollCharges > 0 && (
                  <div className="flex justify-between gap-3 border-b border-dashed border-ed-rule py-1.5">
                    <span className="text-ed-ink-soft/80">
                      Toll charges
                      <span className="block text-[11px] font-normal text-ed-ink-soft/50">toll plazas on your route</span>
                    </span>
                    <span className="shrink-0 font-medium tabular-nums text-ed-ink">{formatCurrency(fareBreakdown.tollCharges)}</span>
                  </div>
                )}
                {fareBreakdown.permitCharges > 0 && (
                  <div className="flex justify-between gap-3 border-b border-dashed border-ed-rule py-1.5">
                    <span className="text-ed-ink-soft/80">
                      Permit charges
                      <span className="block text-[11px] font-normal text-ed-ink-soft/50">interstate permit, if applicable</span>
                    </span>
                    <span className="shrink-0 font-medium tabular-nums text-ed-ink">{formatCurrency(fareBreakdown.permitCharges)}</span>
                  </div>
                )}
              </div>
              <div className="flex items-center justify-between gap-3 pt-2.5">
                <span className="font-semibold text-ed-ink">
                  Amount payable
                  <span className="block text-[11px] font-normal text-ed-ink-soft/50">pay cash to the driver for toll and permit charges</span>
                </span>
                <span className="font-editorial text-lg font-bold text-ed-wine tabular-nums">{formatCurrency(fareBreakdown.total)}</span>
              </div>
            </Motion.div>
          )}
        </Motion.div>
      )}

      {estimating && (
        <div className="flex items-center justify-center gap-2 py-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-ed-ink-soft/60">
          <Loader2 size={14} className="animate-spin text-ed-wine" />
          Calculating fare…
        </div>
      )}
    </div>
  );
};

export default VehicleSelector;
