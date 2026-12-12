import React from "react";
import SEO from "../../components/SEO";
import { localBusinessJsonLd, breadcrumbJsonLd } from "../../utils/StructuredData";
import { motion as Motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Plane, ArrowRight, Radar, Luggage, Clock3, BadgeCheck } from "lucide-react";
import PageHero from "../../Component/Landing/PageHero";
import { Reveal, SectionHeading, GlowBlobs } from "../../Component/Landing/Reveal";
import { cardHover } from "../../Component/Landing/motion";
import { CoimbatoreAirport, TrichyAirport, MaduraiAirport, hero10, ChennaiAirport, BangaloreAirport } from "../../assets/images";

const AIRPORTS = [
  {
    city: "Chennai",
    code: "MAA",
    img: ChennaiAirport,
    tag: "Busiest Hub",
    desc: "Flight-tracked pickups with meet-and-greet service at both terminals, day and night.",
  },
  {
    city: "Bangalore",
    code: "BLR",
    img: BangaloreAirport,
    tag: "Tech Corridor",
    desc: "KIAB transfers timed to your landing — your chauffeur waits, even when flights don't.",
  },
  {
    city: "Coimbatore",
    code: "CJB",
    img: CoimbatoreAirport,
    tag: "On-Time Promise",
    desc: "Early-morning and late-night CJB runs with buffer-planned routing and terminal drop-off.",
  },
  {
    city: "Trichy",
    code: "TRZ",
    img: TrichyAirport,
    tag: "Home Base",
    desc: "Our home airport — the fastest airport pickups in the city, guaranteed.",
  },
  {
    city: "Madurai",
    code: "IXM",
    img: MaduraiAirport,
    tag: "Temple Gateway",
    desc: "Land and glide straight to the temple city or onward to Rameshwaram.",
  },
];

const PERKS = [
  { icon: Radar, title: "Flight Tracking", desc: "We monitor delays and adjust pickup automatically." },
  { icon: Luggage, title: "Extra Luggage Room", desc: "SUVs and MUVs for heavy baggage, no extra fuss." },
  { icon: Clock3, title: "Zero Wait Stress", desc: "45 minutes of complimentary waiting on pickups." },
  { icon: BadgeCheck, title: "Meet & Greet", desc: "Name-board reception at the arrival gate on request." },
];

const AirportTransfers = () => (
  <main className="overflow-x-clip bg-white font-editorial-body text-ed-ink">
    <SEO
      title="Airport Taxi Transfers — Chennai, Bangalore, Coimbatore & More"
      description="Flight-tracked airport pickups and drops at MAA, BLR, CJB, TRZ and IXM. Meet-and-greet, 45 min free waiting, 24/7 service."
      keywords="Chennai airport taxi, one way airport drop, airport round trip taxi, airport pickup drop one way, Bangalore airport cab, airport transfer taxi, flight tracking cab"
      path="/airport-transfers"
      jsonLd={localBusinessJsonLd}
      breadcrumbs={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Airport Transfers", path: "/airport-transfers" }])}
    />
    <PageHero
      eyebrow="Airport Transfers"
      title="Never miss a flight again"
      sub="Flight-synced airport taxis across Tamil Nadu and Bangalore — early arrivals, zero waiting-time stress."
      img={hero10}
    />

    <section className="relative overflow-hidden bg-white py-[clamp(3.5rem,7vw,6rem)]">
      <GlowBlobs />
      <div className="relative mx-auto w-full max-w-[1280px] px-6">
        <SectionHeading
          eyebrow="Airports Served"
          title="Five airports, one standard"
          sub="The same premium pickup experience at every terminal."
        />

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {AIRPORTS.map((a, i) => (
            <Reveal key={a.code} delay={(i % 3) * 0.08} className="h-full">
              <Motion.div
                {...cardHover}
                className="group relative flex h-80 flex-col overflow-hidden rounded-[8px] border border-ed-rule bg-white transition-colors duration-200 hover:border-ed-ink-soft/50 sm:h-96"
              >
                <div className="relative flex-1 overflow-hidden">
                  <img
                    src={a.img}
                    alt={`${a.city} Airport taxi`}
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ed-ink/85 via-ed-ink/25 to-transparent" />
                  <div className="absolute left-3 top-3 flex items-center gap-2">
                    <span className="rounded-full border border-white/30 bg-ed-ink/55 px-2.5 py-1 font-editorial-mono text-[10px] font-bold tracking-[0.14em] text-white backdrop-blur-sm">
                      {a.code}
                    </span>
                    <span className="rounded-full border border-ed-gold/50 bg-ed-ink/55 px-2.5 py-1 font-editorial-mono text-[9px] font-medium uppercase tracking-[0.12em] text-ed-gold backdrop-blur-sm">
                      {a.tag}
                    </span>
                  </div>
                  <div className="absolute bottom-0 left-0 right-0 p-5">
                    <p className="flex items-center gap-1.5 font-editorial-mono text-[10px] font-medium uppercase tracking-[0.16em] text-ed-gold">
                      <Plane size={12} /> {a.city} Airport Taxi
                    </p>
                    <p className="mt-1.5 font-editorial-body text-[13px] leading-[1.65] text-white/80">
                      {a.desc}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4 border-t border-ed-rule bg-white p-4">
                  <Link
                    to={`/airport/${a.city.toLowerCase()}`}
                    className="inline-flex items-center gap-1.5 font-editorial-body text-[12px] font-bold text-ed-ink transition-colors duration-200 hover:text-ed-wine"
                  >
                    View details
                    <ArrowRight size={14} className="transition-transform duration-200 group-hover:translate-x-0.5" />
                  </Link>
                  <Link
                    to="/booking"
                    className="ml-auto inline-flex items-center gap-1.5 rounded-[6px] bg-ed-ink px-3 py-1.5 font-editorial-body text-[12px] font-bold text-white transition-colors duration-200 hover:bg-ed-wine"
                  >
                    Book cab
                  </Link>
                </div>
              </Motion.div>
            </Reveal>
          ))}

          {/* CTA tile */}
          <Reveal delay={0.2} className="h-full">
            <Motion.div
              {...cardHover}
              className="relative flex h-80 flex-col justify-center overflow-hidden rounded-[8px] border border-ed-rule bg-ed-parchment/50 p-6 sm:h-96 sm:p-8"
            >
              <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-[6px] border border-ed-rule bg-white">
                <Plane size={22} className="text-ed-navy" />
              </span>
              <h3 className="font-editorial text-2xl font-bold leading-tight text-ed-ink sm:text-[1.75rem]">
                Flying tonight?
              </h3>
              <p className="mt-2 font-editorial-body text-sm leading-[1.7] text-ed-ink-soft/80">
                Red-eye arrivals and 4 AM departures are our specialty. Book in under a minute.
              </p>
              <Link
                to="/booking"
                className="mt-5 inline-flex w-fit items-center gap-2 rounded-[6px] bg-ed-ink px-6 py-3 font-editorial-body text-sm font-bold text-white transition-colors duration-200 hover:bg-ed-wine"
              >
                Book now <ArrowRight size={16} />
              </Link>
            </Motion.div>
          </Reveal>
        </div>

        {/* Perks */}
        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 md:mt-14">
          {PERKS.map((p, i) => (
            <Reveal key={p.title} delay={i * 0.07}>
              <div className="flex h-full flex-col rounded-[8px] border border-ed-rule bg-white p-5 sm:p-6">
                <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-[6px] border border-ed-rule bg-ed-parchment">
                  <p.icon size={20} className="text-ed-navy" />
                </div>
                <h3 className="font-editorial text-lg font-bold text-ed-ink">{p.title}</h3>
                <p className="mt-1.5 font-editorial-body text-[13px] leading-[1.7] text-ed-ink-soft/80">
                  {p.desc}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  </main>
);

export default AirportTransfers;
