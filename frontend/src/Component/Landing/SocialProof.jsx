import React from "react";
import { motion as Motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Star, Quote, ArrowRight, CarFront, Phone } from "lucide-react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import { hero8 } from "../../assets/images";
import { Reveal, SectionHeading, GlowBlobs } from "./Reveal";
import { cardHover } from "./motion";

const TESTIMONIALS = [
  {
    quote:
      "The 4 AM airport pickup was flawless — the driver arrived early, the car was spotless, and the fare was exactly as shown. My default cab service now.",
    name: "Priya Sharma",
    meta: "Frequent flyer · Chennai",
    route: "Airport Transfer · 42 km",
    initials: "PS",
  },
  {
    quote:
      "Booked an Innova for a Madurai–Rameshwaram family trip. Courteous driver, knew every temple stop, and the kids still talk about the ride.",
    name: "Karthik Raja",
    meta: "Family traveller · Trichy",
    route: "Outstation · 173 km",
    initials: "KR",
  },
  {
    quote:
      "Transparent pricing is real here. No surge games at midnight, live tracking for my team, and invoices that make expense reports painless.",
    name: "Ananya Iyer",
    meta: "Business traveller · Bangalore",
    route: "City Transfer · 28 km",
    initials: "AI",
  },
];

const Stars = () => (
  <div className="mb-4 flex gap-1" aria-label="5 out of 5 stars">
    {Array.from({ length: 5 }).map((_, i) => (
      <Star key={i} size={14} className="text-ed-gold" fill="currentColor" />
    ))}
  </div>
);

export const Testimonials = () => (
  <section className="relative overflow-hidden bg-white py-[clamp(4rem,8vw,8rem)]">
    <GlowBlobs />
    <div className="relative mx-auto w-full max-w-[1280px] px-6">
      <SectionHeading
        eyebrow="Rider Dispatches"
        title="Notes from the backseat"
        sub="4.9 stars across thousands of trips — these are the rides riders write back about."
      />
      <Reveal>
        <Swiper
          modules={[Autoplay, Pagination]}
          autoplay={{ delay: 4000, disableOnInteraction: false, pauseOnMouseEnter: true }}
          pagination={{ clickable: true }}
          loop
          spaceBetween={16}
          slidesPerView={1}
          breakpoints={{
            768: { slidesPerView: 2 },
            1024: { slidesPerView: 3 },
          }}
          className="ed-swiper testimonials-swiper !pb-10 !pt-2"
        >
          {TESTIMONIALS.map((t) => (
            <SwiperSlide key={t.name} className="h-auto">
              <Motion.figure
                {...cardHover}
                className="flex h-full flex-col rounded-[8px] border border-ed-rule bg-white p-7 transition-colors duration-200 hover:border-ed-ink-soft/50"
              >
                <div className="flex items-start justify-between">
                  <Quote size={26} className="text-ed-wine" fill="currentColor" />
                  <span className="rounded-[4px] border border-ed-rule bg-ed-parchment px-2 py-1 font-editorial-mono text-[9px] uppercase tracking-[0.12em] text-ed-ink-soft">
                    {t.route}
                  </span>
                </div>
                <div className="mt-5">
                  <Stars />
                  <blockquote className="font-editorial text-[19px] leading-[1.55] text-ed-ink">
                    “{t.quote}”
                  </blockquote>
                </div>
                <figcaption className="mt-6 flex items-center gap-3 border-t border-ed-rule pt-5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[6px] border border-ed-rule bg-ed-parchment font-editorial-mono text-[11px] font-medium text-ed-ink">
                    {t.initials}
                  </span>
                  <div>
                    <p className="font-editorial text-sm font-bold text-ed-ink">
                      {t.name}
                    </p>
                    <p className="mt-0.5 font-editorial-mono text-[10px] uppercase tracking-[0.1em] text-ed-ink-soft/60">
                      {t.meta}
                    </p>
                  </div>
                </figcaption>
              </Motion.figure>
            </SwiperSlide>
          ))}
        </Swiper>
      </Reveal>
    </div>
  </section>
);

export const DriverCTA = () => (
  <section className="relative overflow-hidden bg-ed-parchment py-[clamp(4rem,8vw,8rem)]">
    <div className="relative mx-auto grid w-full max-w-[1280px] grid-cols-1 gap-10 px-6 lg:grid-cols-12 lg:items-center lg:gap-12">
      <Reveal className="lg:col-span-5">
        <div className="relative">
          <div
            aria-hidden
            className="absolute -left-2 -top-2 h-full w-full rounded-[8px] border border-ed-rule"
          />
          <div className="relative overflow-hidden rounded-[8px] border-[1.5px] border-ed-ink-soft">
            <img
              src={hero8}
              alt="Open highway at dusk"
              loading="lazy"
              className="h-[300px] w-full object-cover md:h-[420px]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ed-ink/60 via-transparent to-transparent" />
            <p className="absolute bottom-4 left-4 font-editorial-mono text-[10px] uppercase tracking-[0.2em] text-white/90">
              Drive with GenZRides
            </p>
          </div>
        </div>
      </Reveal>

      <div className="lg:col-span-7">
        <Reveal delay={0.08}>
          <span className="inline-flex items-center gap-3 font-editorial-mono text-[11px] font-medium uppercase tracking-[0.28em] text-ed-wine">
            <span aria-hidden className="h-px w-8 bg-ed-wine" />
            Drive with us
          </span>
          <h2 className="mt-4 font-editorial text-[2.25rem] font-bold leading-[1.15] tracking-[-0.02em] text-ed-ink">
            Turn your car into a paycheck
          </h2>
          <p className="mt-4 max-w-[60ch] font-editorial-body text-[16px] leading-[1.7] text-ed-ink-soft">
            Join hundreds of verified chauffeurs earning more with fair
            commissions, weekly payouts and trips that respect your time.
          </p>

          <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {[
              { v: "Zero joining fee", s: "Start earning today" },
              { v: "Weekly payouts", s: "Direct to your bank" },
              { v: "Fair commission", s: "You keep more per trip" },
              { v: "24/7 support", s: "Humans, not bots" },
            ].map((f) => (
              <div
                key={f.v}
                className="rounded-[6px] border border-ed-rule bg-white p-4"
              >
                <p className="font-editorial text-base font-bold leading-snug text-ed-ink">
                  {f.v}
                </p>
                <p className="mt-1 font-editorial-body text-sm text-ed-ink-soft/70">
                  {f.s}
                </p>
              </div>
            ))}
          </div>

          <Link
            to="/driver/continue"
            className="mt-7 inline-flex items-center gap-2 rounded-[8px] bg-ed-ink px-6 py-3.5 font-editorial-body text-sm font-bold text-white transition-colors duration-200 hover:bg-ed-wine"
          >
            <CarFront size={18} /> Become a Driver
          </Link>
        </Reveal>
      </div>
    </div>
  </section>
);

export const FinalCTA = () => {
  const scrollToBooking = () => {
    document
      .getElementById("book-ride")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section className="relative overflow-hidden bg-ed-ink py-[clamp(4rem,8vw,8rem)]">
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-24 top-0 h-72 w-72 rounded-full bg-ed-wine/20 blur-[120px]" />
        <div className="absolute -right-24 bottom-0 h-72 w-72 rounded-full bg-ed-navy/20 blur-[120px]" />
      </div>
      <div className="relative mx-auto w-full max-w-[1280px] px-6">
        <Reveal>
          <div className="grid grid-cols-1 gap-8 border-t border-white/15 pt-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <div className="flex items-center gap-3">
                <span aria-hidden className="h-px w-10 bg-ed-gold" />
                <span className="font-editorial-mono text-[11px] font-medium uppercase tracking-[0.28em] text-ed-gold">
                  Dispatch desk
                </span>
              </div>
              <h2 className="mt-5 font-editorial text-[clamp(2.25rem,5vw,3.75rem)] font-bold leading-[1.1] tracking-[-0.02em] text-ed-parchment">
                Ready when you are.
              </h2>
              <p className="mt-4 max-w-[56ch] font-editorial-body text-[16px] leading-[1.7] text-white/70">
                Your chauffeur is minutes away. Book in under a minute — pay
                online or in cash, your call.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
              <button
                type="button"
                onClick={scrollToBooking}
                className="inline-flex items-center gap-2 rounded-[8px] bg-ed-parchment px-6 py-3.5 font-editorial-body text-sm font-bold text-ed-ink transition-colors duration-200 hover:bg-ed-gold"
              >
                Book your ride <ArrowRight size={17} />
              </button>
              <a
                href="tel:+919342830199"
                className="inline-flex items-center gap-2 rounded-[8px] border border-white/30 px-6 py-3.5 font-editorial-body text-sm font-bold text-ed-parchment transition-colors duration-200 hover:border-ed-gold hover:text-ed-gold"
              >
                <Phone size={16} /> +91 93428 30199
              </a>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
};
