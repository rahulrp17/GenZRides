import React from "react";
import SEO from "../../components/SEO";
import { localBusinessJsonLd, breadcrumbJsonLd } from "../../utils/StructuredData";
import { motion as Motion } from "framer-motion";
import { Link, Navigate, useParams } from "react-router-dom";
import {
  Plane,
  ArrowRight,
  ArrowLeft,
  Radar,
  Luggage,
  Clock3,
  BadgeCheck,
  Phone,
} from "lucide-react";
import PageHero from "../../Component/Landing/PageHero";
import { Reveal, SectionHeading, GlowBlobs } from "../../Component/Landing/Reveal";
import { cardHover } from "../../Component/Landing/motion";
import { CoimbatoreAirport, TrichyAirport, MaduraiAirport, ChennaiAirport, BangaloreAirport } from "../../assets/images";

const AIRPORTS = {
  chennai: {
    city: "Chennai",
    code: "MAA",
    img: ChennaiAirport,
    tag: "Busiest Hub",
    desc: "Flight-tracked pickups with meet-and-greet service at both terminals, day and night.",
    points: ["Flight delay auto-tracking", "Meet & greet at arrivals", "45 min free waiting", "Sedan to SUV fleet"],
  },
  bangalore: {
    city: "Bangalore",
    code: "BLR",
    img: BangaloreAirport,
    tag: "Tech Corridor",
    desc: "KIAB transfers timed to your landing — your chauffeur waits, even when flights don't.",
    points: ["KIAB terminal expertise", "Red-eye arrival specialists", "Corporate billing", "Extra luggage room"],
  },
  coimbatore: {
    city: "Coimbatore",
    code: "CJB",
    img: CoimbatoreAirport,
    tag: "On-Time Promise",
    desc: "Early-morning and late-night CJB runs with buffer-planned routing and terminal drop-off.",
    points: ["Buffer-planned routing", "4 AM departure ready", "Fixed drop fares", "Quiet work cabins"],
  },
  trichy: {
    city: "Trichy",
    code: "TRZ",
    img: TrichyAirport,
    tag: "Home Base",
    desc: "Our home airport — the fastest airport pickups in the city, guaranteed.",
    points: ["Fastest city pickups", "Local chauffeurs", "Temple-town onward trips", "24×7 dispatch"],
  },
  madurai: {
    city: "Madurai",
    code: "IXM",
    img: MaduraiAirport,
    tag: "Temple Gateway",
    desc: "Land and glide straight to the temple city or onward to Rameshwaram.",
    points: ["Onward pilgrim trips", "Family & group cabs", "Patient temple-halt drivers", "Upfront fares"],
  },
};

const PERKS = [
  { icon: Radar, title: "Flight Tracking", desc: "We monitor delays and adjust pickup automatically." },
  { icon: Luggage, title: "Extra Luggage Room", desc: "SUVs and MUVs for heavy baggage, no extra fuss." },
  { icon: Clock3, title: "Zero Wait Stress", desc: "45 minutes of complimentary waiting on pickups." },
  { icon: BadgeCheck, title: "Meet & Greet", desc: "Name-board reception at the arrival gate on request." },
];

const CODE_TO_CITY = { maa: "chennai", blr: "bangalore", cjb: "coimbatore", trz: "trichy", ixm: "madurai" };

const AirportDetail = () => {
  const { code } = useParams();
  const key = (code || "").toLowerCase();
  const airport = AIRPORTS[key] || AIRPORTS[CODE_TO_CITY[key]];

  if (!airport) return <Navigate to="/airport-transfers" replace />;

  return (
    <main className="overflow-x-clip bg-white font-editorial-body text-ed-ink">
      <SEO
        title={`${airport.city} Airport Taxi (${airport.code}) — Pickup & Drop`}
        description={`Flight-tracked ${airport.city} airport (${airport.code}) taxi pickups and drops with meet-and-greet, 45 min free waiting and 24/7 service.`}
        keywords={`${airport.city.toLowerCase()} airport taxi, ${airport.code} airport cab pickup, one way airport drop, round trip airport taxi, airport transfer Tamil Nadu`}
        path={`/airport/${airport.city.toLowerCase()}`}
        jsonLd={localBusinessJsonLd}
        breadcrumbs={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Airport Transfers", path: "/airport-transfers" },
          { name: airport.city, path: `/airport/${airport.city.toLowerCase()}` },
        ])}
      />
      <PageHero
        eyebrow={`${airport.city} Airport (${airport.code})`}
        title={`${airport.city} airport taxi`}
        sub={airport.desc}
        img={airport.img}
      />

      <section className="relative overflow-hidden bg-white py-[clamp(3.5rem,7vw,6rem)]">
        <GlowBlobs />
        <div className="relative mx-auto w-full max-w-[1280px] px-6">
          <Link
            to="/airport-transfers"
            className="mb-8 inline-flex items-center gap-1.5 font-editorial-body text-sm font-bold text-ed-ink-soft transition-colors duration-200 hover:text-ed-wine"
          >
            <ArrowLeft size={16} /> All airport transfers
          </Link>

          <div className="mb-10 grid items-stretch gap-5 lg:grid-cols-12 md:mb-14">
            <Reveal className="lg:col-span-7">
              <Motion.div
                {...cardHover}
                className="relative h-72 overflow-hidden rounded-[8px] border-[1.5px] border-ed-ink-soft sm:h-96 lg:h-full lg:min-h-[440px]"
              >
                <img
                  src={airport.img}
                  alt={`${airport.city} airport transfer`}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ed-ink/85 via-ed-ink/20 to-transparent" />
                <div className="absolute left-4 top-4 flex items-center gap-2">
                  <span className="rounded-full border border-white/30 bg-ed-ink/55 px-2.5 py-1 font-editorial-mono text-[10px] font-bold tracking-[0.14em] text-white backdrop-blur-sm">
                    {airport.code}
                  </span>
                  <span className="rounded-full border border-ed-gold/50 bg-ed-ink/55 px-2.5 py-1 font-editorial-mono text-[9px] font-medium uppercase tracking-[0.12em] text-ed-gold backdrop-blur-sm">
                    {airport.tag}
                  </span>
                </div>
                <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-7">
                  <p className="flex items-center gap-2 font-editorial text-xl font-bold text-white sm:text-2xl">
                    <Plane size={20} className="shrink-0 text-ed-gold" /> {airport.city} Airport
                  </p>
                </div>
              </Motion.div>
            </Reveal>

            <Reveal delay={0.08} className="lg:col-span-5">
              <div className="flex h-full flex-col rounded-[8px] border border-ed-rule bg-white p-6 sm:p-8">
                <span className="mb-3 inline-flex items-center gap-1.5 font-editorial-mono text-[10px] font-medium uppercase tracking-[0.2em] text-ed-wine">
                  <Plane size={13} /> What&apos;s included
                </span>
                <ul className="flex-1 space-y-3">
                  {airport.points.map((p) => (
                    <li
                      key={p}
                      className="flex items-start gap-2.5 font-editorial-body text-[14px] leading-[1.7] text-ed-ink-soft"
                    >
                      <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-ed-navy" />
                      {p}
                    </li>
                  ))}
                </ul>
                <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
                  <Link
                    to="/booking"
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-[6px] bg-ed-ink px-6 py-3.5 font-editorial-body text-sm font-bold text-white transition-colors duration-200 hover:bg-ed-wine"
                  >
                    Book airport cab <ArrowRight size={16} />
                  </Link>
                  <a
                    href="tel:+919342830199"
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-[6px] border border-ed-ink-soft px-6 py-3.5 font-editorial-body text-sm font-bold text-ed-ink transition-colors duration-200 hover:bg-ed-parchment"
                  >
                    <Phone size={16} /> Call us
                  </a>
                </div>
              </div>
            </Reveal>
          </div>

          <SectionHeading eyebrow="Every Transfer" title="The airport standard" />
          <div className="mb-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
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

          <SectionHeading eyebrow="More Airports" title="Other airport transfers" />
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {Object.entries(AIRPORTS)
              .filter(([k]) => k !== (code || "").toLowerCase())
              .slice(0, 4)
              .map(([k, a], i) => (
                <Reveal key={k} delay={i * 0.07}>
                  <Link to={`/airport/${k}`}>
                    <Motion.div
                      {...cardHover}
                      className="group relative h-44 overflow-hidden rounded-[8px] border border-ed-rule transition-colors duration-200 hover:border-ed-ink-soft/50 sm:h-52"
                    >
                      <img
                        src={a.img}
                        alt={`${a.city} airport`}
                        loading="lazy"
                        className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-ed-ink/85 via-ed-ink/25 to-transparent" />
                      <div className="absolute bottom-0 left-0 right-0 flex items-center justify-between gap-2 p-4">
                        <p className="font-editorial text-base font-bold text-white sm:text-lg">
                          {a.city}{" "}
                          <span className="font-editorial-mono text-[10px] font-medium tracking-[0.12em] text-white/60">
                            {a.code}
                          </span>
                        </p>
                        <ArrowRight
                          size={16}
                          className="shrink-0 text-ed-gold transition-transform duration-200 group-hover:translate-x-0.5"
                        />
                      </div>
                    </Motion.div>
                  </Link>
                </Reveal>
              ))}
          </div>
        </div>
      </section>
    </main>
  );
};

export default AirportDetail;
export { AIRPORTS };
