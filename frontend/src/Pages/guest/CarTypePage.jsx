import React, { useEffect, useMemo, useState } from "react";
import SEO from "../../components/SEO";
import { useNavigate, Link } from "react-router-dom";
import { motion as Motion } from "framer-motion";
import { toast } from "react-hot-toast";
import { ArrowLeft, ArrowRight, Users, Luggage, Snowflake, Loader2, CarFront } from "lucide-react";
import Navbar from "../../Component/Navbar/Navbar";
import Footer from "../../Component/Footer/Footer";
import PageHero from "../../Component/Landing/PageHero";
import { vehicleAPI, guestAPI } from "../../services/endpoints";
import { sedan, innova, hero4 } from "../../assets/images";
import { loadDraft, saveDraft } from "./guestDraft";
import { Reveal } from "../../Component/Landing/Reveal";
import { cardHover } from "../../Component/Landing/motion";
import { formatTripDuration } from "../../utils/formatDuration";

const imageFor = (v) => {
  if (v?.image) return v.image;
  const name = (v?.name || "").toLowerCase();
  if (name.includes("innova") || name.includes("suv") || name.includes("ertiga")) return innova;
  return sedan;
};

const CarTypePage = () => {
  const navigate = useNavigate();
  const draft = useMemo(() => loadDraft(), []);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fares, setFares] = useState({});
  const [estimatingId, setEstimatingId] = useState(null);
  const [selected, setSelected] = useState(draft?.vehicleType || null);

  useEffect(() => {
    if (!draft?.pickup?.lat || !draft?.drop?.lat) {
      navigate("/booking", { replace: true });
    }
  }, [draft, navigate]);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await vehicleAPI.getAll();
        const list = (data?.vehicles || []).filter((v) => v.isActive !== false);
        setVehicles(list);
      } catch {
        toast.error("Could not load vehicles. Please try again.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const estimateFor = async (vehicle) => {
    if (!draft) return;
    setEstimatingId(vehicle._id);
    try {
      const days = draft.tripType === "Round Trip" ? (draft.days || 1) : 1;
      const { data } = await guestAPI.estimateFare({
        pickup: { latitude: draft.pickup.lat, longitude: draft.pickup.lng },
        drop: { latitude: draft.drop.lat, longitude: draft.drop.lng },
        vehicleType: vehicle._id,
        tripType: draft.tripType,
        days,
        pickupDateTime: draft.pickupDateTime,
      });
      if (data.success) {
        setFares((prev) => ({ ...prev, [vehicle._id]: data.data }));
        return data.data;
      }
      toast.error(data.message || "Fare calculation failed for this vehicle.");
      return null;
    } catch (err) {
      toast.error(err.response?.data?.message || "Fare calculation failed for this vehicle.");
      return null;
    } finally {
      setEstimatingId(null);
    }
  };

  useEffect(() => {
    if (vehicles.length === 0 || !draft) return;
    vehicles.forEach((v) => {
      if (!fares[v._id]) estimateFor(v);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vehicles]);

  const handleSelect = async (vehicle) => {
    let fare = fares[vehicle._id];
    if (!fare) {
      fare = await estimateFor(vehicle);
      if (!fare) return;
    }
    setSelected(vehicle._id);
    saveDraft({ ...draft, vehicleType: vehicle._id, fareEstimate: fare });
  };

  const [bookingNowId, setBookingNowId] = useState(null);

  const handleBookNow = async (vehicle) => {
    let fare = fares[vehicle._id];
    if (!fare) {
      fare = await estimateFor(vehicle);
      if (!fare) return;
    }
    setBookingNowId(vehicle._id);
    try {
      setSelected(vehicle._id);
      saveDraft({ ...draft, vehicleType: vehicle._id, fareEstimate: fare });
      navigate("/booking/confirm");
    } finally {
      setBookingNowId(null);
    }
  };

  return (
    <main className="overflow-x-clip bg-white font-editorial-body text-ed-ink">
      <SEO noindex title="Choose Your Car" description="Pick your Sedan, SUV or premium cab with live upfront fares for your exact route." path="/booking/vehicles" />
      <Navbar variant="editorial" />
      <PageHero
        eyebrow="Step 2 of 3 — Car Type"
        title="Choose your car"
        sub="Live fares calculated on your exact route by our pricing engine."
        img={hero4}
      />

      <section className="relative bg-white py-[clamp(3.5rem,7vw,6rem)]">
        <div className="relative mx-auto max-w-[1280px] px-6">
          <Link
            to="/booking"
            className="mb-8 inline-flex items-center gap-1.5 font-editorial-body text-sm font-bold text-ed-ink-soft transition-colors duration-200 hover:text-ed-wine"
          >
            <ArrowLeft size={16} /> Back to trip details
          </Link>

          {draft && (
            <div className="mb-8 flex flex-wrap items-center gap-2 rounded-[8px] border border-ed-rule bg-ed-parchment/60 px-5 py-3.5 font-editorial-body text-sm text-ed-ink-soft">
              <span className="truncate">{draft.pickup?.address}</span>
              <ArrowRight size={15} className="shrink-0 text-ed-wine" />
              <span className="truncate">{draft.drop?.address}</span>
              <span className="ml-auto shrink-0 font-editorial-mono text-[10px] uppercase tracking-[0.14em] text-ed-ink-soft/60">
                {draft.tripType}
              </span>
            </div>
          )}

          {loading ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="animate-pulse overflow-hidden rounded-[8px] border border-ed-rule bg-white"
                >
                  <div className="h-52 bg-ed-parchment" />
                  <div className="space-y-3 p-6">
                    <div className="h-5 w-2/3 rounded bg-ed-parchment" />
                    <div className="h-6 w-1/3 rounded bg-ed-parchment" />
                  </div>
                </div>
              ))}
            </div>
          ) : vehicles.length === 0 ? (
            <div className="mx-auto max-w-lg rounded-[8px] border border-ed-rule bg-white p-10 text-center">
              <CarFront size={36} className="mx-auto mb-3 text-ed-navy" />
              <p className="font-editorial text-lg font-bold text-ed-ink">
                No vehicles available right now
              </p>
              <p className="mt-1 font-editorial-body text-sm text-ed-ink-soft/70">
                Please try again in a moment.
              </p>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {vehicles.map((v, i) => {
                const fare = fares[v._id];
                const isSelected = selected === v._id;
                return (
                  <Reveal key={v._id} delay={(i % 3) * 0.08}>
                    <Motion.div
                      {...cardHover}
                      onClick={() => handleSelect(v)}
                      className={`relative flex h-full cursor-pointer flex-col overflow-hidden rounded-[8px] border bg-white transition-colors duration-200 ${
                        isSelected
                          ? "border-ed-wine"
                          : "border-ed-rule hover:border-ed-ink-soft/50"
                      }`}
                    >
                      {isSelected && (
                        <div className="absolute right-4 top-4 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-ed-wine shadow-sm">
                          <svg
                            className="h-4 w-4 text-white"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth={3}
                          >
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                          </svg>
                        </div>
                      )}
                      <div className="relative h-52 overflow-hidden">
                        <img src={imageFor(v)} alt={v.name} loading="lazy" className="h-full w-full object-cover" />
                        <div className="absolute inset-0 bg-gradient-to-t from-ed-ink/80 via-ed-ink/10 to-transparent" />
                        <p className="absolute bottom-4 left-5 font-editorial text-2xl font-bold text-white">
                          {v.name}
                        </p>
                        {v.isAC && (
                          <span className="absolute bottom-4 right-4 inline-flex items-center gap-1 rounded-full border border-white/30 bg-ed-ink/55 px-2.5 py-1 font-editorial-mono text-[10px] uppercase tracking-[0.12em] text-white backdrop-blur-sm">
                            <Snowflake size={11} /> AC
                          </span>
                        )}
                      </div>
                      <div className="flex flex-1 flex-col p-5">
                        <div className="mb-3 flex items-center gap-4 font-editorial-mono text-[10px] uppercase tracking-[0.12em] text-ed-ink-soft/70">
                          <span className="inline-flex items-center gap-1.5">
                            <Users size={14} className="text-ed-navy" /> {v.seats} seats
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <Luggage size={14} className="text-ed-navy" /> {v.luggage} bags
                          </span>
                        </div>
                        <div className="flex min-h-[44px] items-center border-t border-ed-rule pt-3">
                          {estimatingId === v._id ? (
                            <span className="inline-flex items-center gap-2 font-editorial-body text-sm text-ed-ink-soft/70">
                              <Loader2 size={15} className="animate-spin text-ed-navy" /> Calculating fare…
                            </span>
                          ) : fare ? (
                            <p className="font-editorial text-xl font-bold tabular-nums text-ed-ink">
                              ₹{fare.estimatedFare.toLocaleString("en-IN")}
                              <span className="ml-2 font-editorial-mono text-[10px] uppercase tracking-[0.1em] text-ed-ink-soft/60">
                                {fare.distance?.toFixed(1)} km · {formatTripDuration(fare.duration)}
                              </span>
                            </p>
                          ) : (
                            <p className="font-editorial-body text-sm text-ed-ink-soft/60">
                              Tap to calculate fare
                            </p>
                          )}
                        </div>
                        <Motion.button
                          whileHover={{ y: -1 }}
                          whileTap={{ y: 1 }}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleBookNow(v);
                          }}
                          disabled={estimatingId === v._id || bookingNowId === v._id}
                          className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-[6px] bg-ed-ink px-6 py-3 font-editorial-body text-sm font-bold text-white transition-colors duration-200 hover:bg-ed-wine disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {bookingNowId === v._id ? (
                            <>
                              <Loader2 size={16} className="animate-spin" /> Booking…
                            </>
                          ) : (
                            <>
                              Book Now <ArrowRight size={16} />
                            </>
                          )}
                        </Motion.button>
                      </div>
                    </Motion.div>
                  </Reveal>
                );
              })}
            </div>
          )}
        </div>
      </section>
      <Footer variant="editorial" />
    </main>
  );
};

export default CarTypePage;
