import React from "react";
import SEO from "../../components/SEO";
import { localBusinessJsonLd, breadcrumbJsonLd } from "../../utils/StructuredData";
import { motion as Motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  Building2,
  Plane,
  PlaneTakeoff,
  Mountain,
  KeyRound,
  Repeat,
  ArrowRight,
  CheckCircle2,
  MapPin,
  CalendarCheck,
  CarFront,
} from "lucide-react";
import PageHero from "../../Component/Landing/PageHero";
import { Reveal, SectionHeading, GlowBlobs } from "../../Component/Landing/Reveal";
import { cardHover as cardHoverMotion } from "../../Component/Landing/motion";
import {
  AirportPickup,
  AirportDrop,
  RoundTrip,
  hero2,
  hero4,
  SUV,
  sedan,
  innova,
} from "../../assets/images";

const SERVICES = [
  {
    icon: Building2,
    img: hero2,
    ratio: 1.5,
    name: "One Way",
    tag: "One-Way",
    desc: "Swift doorstep pickups across town — commutes, errands, dinners and nights out with upfront fares and live tracking.",
    points: ["Instant booking", "Upfront city fares", "Live trip tracking", "24×7 availability"],
  },
  {
    icon: Repeat,
    img: RoundTrip,
    ratio: 1.86,
    name: "Round Trips",
    tag: "Return",
    desc: "Go and return on your schedule with the same trusted car and chauffeur waiting for you.",
    points: ["Same car both ways", "Flexible return timing", "Driver bata included options", "Multi-day packages"],
  },
  {
    icon: PlaneTakeoff,
    img: AirportPickup,
    ratio: 1.3,
    name: "Airport Pickup",
    tag: "Arrivals",
    desc: "Land to a waiting chauffeur with meet-and-greet service, flight tracking and zero waiting-time stress.",
    points: ["Flight-synced arrival", "Meet & greet", "Extra luggage space", "Toll-inclusive options"],
  },
  {
    icon: Plane,
    img: AirportDrop,
    ratio: 1.3,
    name: "Airport Drop",
    tag: "Departures",
    desc: "On-time departures with early arrivals, terminal guidance and buffer-planned routing.",
    points: ["On-time promise", "Terminal drop-off", "Early-morning availability", "Fixed drop fares"],
  },
  {
    icon: Mountain,
    img: hero4,
    ratio: 1.73,
    name: "Outstation Trips",
    tag: "Intercity",
    desc: "Temple trails, hill stations and highway escapes in road-trip-ready cars with expert drivers.",
    points: ["One-way & round-trip", "Ghat-experienced drivers", "Transparent per-km tariff", "Night-halt clarity"],
  },
  {
    icon: KeyRound,
    img: sedan,
    ratio: 1.78,
    name: "Hourly Rentals",
    tag: "Chauffeur Packs",
    desc: "A car at your disposal by the hour — shopping, weddings, business days and full itineraries.",
    points: ["Hourly chauffeur packs", "Multi-stop itineraries", "Premium cabin options", "Priority support"],
  },
];

const FLEET_STRIP = [
  { img: sedan, name: "Sedan" },
  { img: SUV, name: "SUV" },
  { img: innova, name: "MUV" },
];

const STEPS = [
  {
    icon: MapPin,
    t: "Tell us where",
    d: "Enter pickup and drop with smart address suggestions.",
  },
  {
    icon: CalendarCheck,
    t: "Pick your service",
    d: "Choose the service, car and schedule that fits.",
  },
  {
    icon: CarFront,
    t: "Ride in comfort",
    d: "Track your chauffeur live and arrive relaxed.",
  },
];

const Services = () => (
  <main className="overflow-x-clip bg-white font-editorial-body text-ed-ink">
    <SEO
      title="Our Cab Services — City, Airport, Outstation & Rentals"
      description="City rides, airport transfers, outstation trips and hourly rentals with verified drivers and upfront fares across Tamil Nadu."
      keywords="cab services, one way cab service, round trip taxi, one way drop outstation cab, airport transfer taxi, outstation cab booking, hourly car rental with driver"
      path="/services"
      jsonLd={localBusinessJsonLd}
      breadcrumbs={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Services", path: "/services" }])}
    />
    <PageHero
      eyebrow="Our Services"
      title="Every trip, perfected"
      sub="Six signature services, one promise — a premium car with a professional chauffeur, booked in under a minute."
      img={hero2}
    />

    {/* Service details */}
    <section className="relative overflow-hidden bg-white py-[clamp(3.5rem,7vw,6rem)]">
      <GlowBlobs />
      <div className="relative mx-auto w-full max-w-[1280px] px-6">
        <SectionHeading
          eyebrow="Signature services"
          title="Pick the shape of your journey"
          sub="City hops, airport runs, highway escapes and chauffeur packs — each one priced before you confirm."
        />

        <div className="mt-10 border-t border-ed-rule sm:mt-12">
          {SERVICES.map((s, i) => (
            <Reveal key={s.name} delay={(i % 3) * 0.05}>
              <article className="group grid gap-6 border-b border-ed-rule py-8 lg:grid-cols-12 lg:items-center lg:gap-10 lg:py-10">
                {/* Image — framed at its native ratio so nothing is cropped */}
                <div className={`min-w-0 lg:col-span-5 ${i % 2 === 0 ? "lg:order-1" : "lg:order-2"}`}>
                  <div className="relative rounded-[8px] border border-ed-rule bg-ed-parchment p-2 transition-colors duration-300 group-hover:border-ed-ink-soft/40">
                    <img
                      src={s.img}
                      alt={s.name}
                      loading="lazy"
                      style={{ aspectRatio: s.ratio }}
                      className="w-full rounded-[5px] object-cover"
                    />
                    <span className="absolute left-4 top-4 rounded-[4px] border border-ed-rule bg-ed-canvas/95 px-2.5 py-1 font-editorial-mono text-[9px] font-semibold uppercase tracking-[0.16em] text-ed-wine shadow-sm backdrop-blur-sm">
                      {s.tag}
                    </span>
                  </div>
                </div>

                {/* Copy */}
                <div className={`min-w-0 lg:col-span-7 ${i % 2 === 0 ? "lg:order-2" : "lg:order-1"}`}>
                  <div className="flex items-center gap-3">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[6px] border border-ed-rule bg-ed-parchment">
                      <s.icon size={19} className="text-ed-navy" />
                    </span>
                    <span className="font-editorial-mono text-[10px] uppercase tracking-[0.2em] text-ed-wine">
                      0{i + 1} · {s.tag}
                    </span>
                  </div>

                  <h3 className="mt-4 font-editorial text-2xl font-bold leading-tight text-ed-ink sm:text-[28px]">
                    {s.name}
                  </h3>
                  <p className="mt-2 max-w-[58ch] font-editorial-body text-[14.5px] leading-[1.75] text-ed-ink-soft/80">
                    {s.desc}
                  </p>

                  <ul className="mt-4 grid gap-x-6 gap-y-2 sm:grid-cols-2">
                    {s.points.map((p) => (
                      <li
                        key={p}
                        className="flex items-start gap-1.5 font-editorial-body text-[13px] leading-[1.6] text-ed-ink-soft"
                      >
                        <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-ed-navy" />
                        {p}
                      </li>
                    ))}
                  </ul>

                  <Link
                    to="/booking"
                    className="mt-5 inline-flex w-fit items-center gap-1.5 border-b border-ed-wine/30 pb-0.5 font-editorial-body text-sm font-bold text-ed-wine transition-colors duration-200 hover:border-ed-ink hover:text-ed-ink"
                  >
                    Book {s.name} <ArrowRight size={15} />
                  </Link>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>

    {/* Fleet strip */}
    <section className="relative overflow-hidden bg-ed-parchment py-[clamp(3.5rem,7vw,6rem)]">
      <div className="relative mx-auto w-full max-w-[1280px] px-6">
        <SectionHeading
          eyebrow="Matched Fleet"
          title="The right car for every service"
          sub="Sedans for the city, spacious MUVs for the highway — all air-conditioned and chauffeur-driven."
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FLEET_STRIP.map((f, i) => (
            <Reveal key={f.name} delay={i * 0.08}>
              <Motion.div
                {...cardHoverMotion}
                className="group relative h-64 overflow-hidden rounded-[8px] border border-ed-rule sm:h-72"
              >
                <img
                  src={f.img}
                  alt={f.name}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ed-ink/85 via-ed-ink/20 to-transparent" />
                <p className="absolute bottom-5 left-6 font-editorial text-2xl font-bold text-white">
                  {f.name}
                </p>
              </Motion.div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>

    {/* Process */}
    <section className="relative overflow-hidden bg-white py-[clamp(3.5rem,7vw,6rem)]">
      <div className="relative mx-auto w-full max-w-[1280px] px-6">
        <SectionHeading
          eyebrow="How it works"
          title="Book any service in 3 steps"
          sub="No haggling, no phone calls — the fare is fixed before you confirm."
        />
        <div className="grid gap-4 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <Reveal key={s.t} delay={i * 0.08}>
              <Motion.div
                {...cardHoverMotion}
                className="flex h-full flex-col rounded-[8px] border border-ed-rule bg-white p-7 transition-colors duration-200 hover:border-ed-ink-soft/50"
              >
                <div className="flex items-start justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-[6px] border border-ed-rule bg-ed-parchment">
                    <s.icon size={22} className="text-ed-navy" />
                  </div>
                  <span className="select-none font-editorial text-5xl font-bold leading-none text-ed-rule">
                    0{i + 1}
                  </span>
                </div>
                <h3 className="mt-6 font-editorial text-xl font-bold text-ed-ink">
                  {s.t}
                </h3>
                <p className="mt-2 font-editorial-body text-[14px] leading-[1.7] text-ed-ink-soft/80">
                  {s.d}
                </p>
              </Motion.div>
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-10">
          <Motion.div
            className="flex flex-col items-start justify-between gap-5 rounded-[8px] border border-ed-rule bg-ed-parchment/50 p-7 sm:flex-row sm:items-center sm:p-9"
          >
            <div>
              <h3 className="font-editorial text-2xl font-bold leading-tight text-ed-ink">
                Ready when you are
              </h3>
              <p className="mt-2 max-w-[52ch] font-editorial-body text-sm leading-[1.7] text-ed-ink-soft/80">
                Check live fares for your exact route — premiums, tolls and waiting
                charges are all listed before you pay.
              </p>
            </div>
            <Link
              to="/booking"
              className="inline-flex shrink-0 items-center gap-2 rounded-[6px] bg-ed-ink px-6 py-3.5 font-editorial-body text-sm font-bold text-white transition-colors duration-200 hover:bg-ed-wine"
            >
              Book your ride <ArrowRight size={16} />
            </Link>
          </Motion.div>
        </Reveal>
      </div>
    </section>
  </main>
);

export default Services;
