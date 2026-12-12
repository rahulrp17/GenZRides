import React from "react";
import SEO from "../../components/SEO";
import { localBusinessJsonLd, breadcrumbJsonLd } from "../../utils/StructuredData";
import { motion as Motion } from "framer-motion";
import { Link } from "react-router-dom";
import { MapPin, ArrowRight, Clock3, Route, Wallet, Eye } from "lucide-react";
import PageHero from "../../Component/Landing/PageHero";
import { Reveal, SectionHeading, GlowBlobs } from "../../Component/Landing/Reveal";
import { cardHover } from "../../Component/Landing/motion";
import FareNotes from "../../components/shared/FareNotes";
import { hero2, MaduraiRameshwaram, CoimbatoreSalem, ChennaiBangalore, ChennaiMadurai, TrichyChennai, ChennaiCoimbatore, MaduraiTrichy } from "../../assets/images";

const slugOf = (from, to) => `${from.toLowerCase()}-to-${to.toLowerCase()}`;

const ROUTES = [
  {
    from: "Chennai",
    to: "Bangalore",
    img: ChennaiBangalore,
    tag: "Most Booked",
    desc: "India's favourite tech-corridor run — smooth NH-48 cruising with Wi-Fi-ready sedans and SUVs.",
    meta: ["One-way & round-trip", "Airport pickup available"],
    distance: "≈ 350 km",
    fare: "≈ ₹4,550",
  },
  {
    from: "Chennai",
    to: "Madurai",
    img: ChennaiMadurai,
    tag: "Temple Trail",
    desc: "Ride down to the temple city in air-conditioned comfort with experienced highway chauffeurs.",
    meta: ["Temple tour friendly", "Night departures available"],
    distance: "≈ 460 km",
    fare: "≈ ₹5,980",
  },
  {
    from: "Madurai",
    to: "Rameshwaram",
    img: MaduraiRameshwaram,
    tag: "Pilgrim Special",
    desc: "A serene coastal pilgrimage with doorstep pickup, patient drivers and flexible temple-halt timings.",
    meta: ["Halt-friendly trips", "Family & group cabs"],
    distance: "≈ 170 km",
    fare: "≈ ₹2,210",
  },
  {
    from: "Coimbatore",
    to: "Salem",
    img: CoimbatoreSalem,
    tag: "Business Run",
    desc: "Sharp on-time transfers for the textile-city corridor — laptop-friendly, quiet cabins.",
    meta: ["Corporate billing", "Early-morning slots"],
    distance: "≈ 180 km",
    fare: "≈ ₹2,340",
  },
  {
    from: "Trichy",
    to: "Chennai",
    img: TrichyChennai,
    tag: "Homecoming",
    desc: "Our signature home route — rockfort to marina with fares that never surge, day or night.",
    meta: ["Fixed transparent fares", "24×7 availability"],
    distance: "≈ 330 km",
    fare: "≈ ₹4,290",
  },
  {
    from: "Trichy",
    to: "Madurai",
    img: MaduraiTrichy,
    tag: "Temple Run",
    desc: "Meenakshi shrine from Trichy in under three hours — same-day return friendly.",
    meta: ["Same-day return", "Temple-halt timings"],
    distance: "≈ 130 km",
    fare: "≈ ₹1,690",
  },
  {
    from: "Trichy",
    to: "Coimbatore",
    img: ChennaiCoimbatore,
    tag: "Industrial Run",
    desc: "Straight shot to the textile city — crisp departures and quiet, laptop-ready cabins.",
    meta: ["Corporate billing", "On-time promise"],
    distance: "≈ 290 km",
    fare: "≈ ₹3,770",
  },
  {
    from: "Trichy",
    to: "Rameshwaram",
    img: MaduraiRameshwaram,
    tag: "Pilgrim Special",
    desc: "Rameshwaram from Trichy direct — Pamban Bridge sunrise, halt-friendly drivers ready.",
    meta: ["Pamban Bridge drive", "Family & group cabs"],
    distance: "≈ 380 km",
    fare: "≈ ₹4,940",
  },
];

const RouteCard = ({ r, i }) => (
  <Reveal key={`${r.from}-${r.to}`} delay={(i % 3) * 0.08} className="h-full">
    <Motion.div
      {...cardHover}
      className="group relative flex h-full flex-col overflow-hidden rounded-[8px] border border-ed-rule bg-white transition-colors duration-200 hover:border-ed-ink-soft/50"
    >
      <div className="relative h-44 shrink-0 overflow-hidden sm:h-48">
        <img
          src={r.img}
          alt={`${r.from} to ${r.to}`}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ed-ink/60 via-transparent to-transparent" />
        <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-ed-ink/55 px-2.5 py-1 font-editorial-mono text-[9px] font-medium uppercase tracking-[0.14em] text-white backdrop-blur-sm">
          <Route size={10} /> {r.tag}
        </span>
      </div>

      <div className="relative flex flex-1 flex-col p-5 sm:p-6">
        <p className="flex items-center gap-1.5 font-editorial-mono text-[10px] font-medium uppercase tracking-[0.14em] text-ed-wine">
          <MapPin size={11} />
          {r.from}
          <ArrowRight size={11} className="text-ed-ink-soft/40" />
          {r.to}
        </p>
        <h3 className="mt-1.5 font-editorial text-2xl font-bold leading-tight text-ed-ink">
          {r.from} → {r.to}
        </h3>
        <p className="mt-1.5 font-editorial-body text-[13px] leading-[1.7] text-ed-ink-soft/80">
          {r.desc}
        </p>

        <div className="mt-3 flex flex-wrap gap-2">
          {r.meta.map((m) => (
            <span
              key={m}
              className="inline-flex items-center gap-1 rounded-[4px] border border-ed-rule px-2 py-1 font-editorial-mono text-[10px] text-ed-ink-soft/80"
            >
              <Clock3 size={10} className="text-ed-navy" /> {m}
            </span>
          ))}
        </div>

        <div className="mt-3.5 flex flex-1 flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-[4px] border border-ed-rule bg-ed-parchment px-2.5 py-1.5 font-editorial-mono text-[11px] font-medium tabular-nums text-ed-ink">
            <Wallet size={12} /> {r.fare}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-[4px] border border-ed-rule px-2.5 py-1.5 font-editorial-mono text-[11px] text-ed-ink-soft/70">
            <Route size={12} /> {r.distance}
          </span>
        </div>

        <div className="mt-4 flex flex-col gap-2 border-t border-ed-rule pt-4 sm:flex-row">
          <Link
            to={`/routes/${slugOf(r.from, r.to)}`}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-[6px] border border-ed-ink-soft px-3 py-2.5 font-editorial-body text-[12px] font-bold text-ed-ink transition-colors duration-200 hover:bg-ed-parchment"
          >
            <Eye size={13} /> View Details
          </Link>
          <Link
            to="/booking"
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-[6px] bg-ed-ink px-3 py-2.5 font-editorial-body text-[12px] font-bold text-white transition-colors duration-200 hover:bg-ed-wine"
          >
            Book This Route <ArrowRight size={13} />
          </Link>
        </div>
      </div>
    </Motion.div>
  </Reveal>
);

const PopularRoutes = () => (
  <main className="overflow-x-clip bg-white font-editorial-body text-ed-ink">
    <SEO
      title="Popular Cab Routes — Chennai, Madurai, Bangalore & More"
      description="Top intercity cab routes: Chennai to Bangalore, Madurai, Trichy to Chennai and more. Fixed transparent fares with verified drivers."
      keywords="Chennai to Bangalore cab, one way drop intercity cab, round trip taxi Tamil Nadu, one way cab route, Chennai to Madurai taxi, intercity cab Tamil Nadu, popular cab routes"
      path="/popular-routes"
      jsonLd={localBusinessJsonLd}
      breadcrumbs={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Popular Routes", path: "/popular-routes" }])}
    />
    <PageHero
      eyebrow="Popular Routes"
      title="Routes riders love"
      sub="Handpicked corridors served daily by verified GenZRides chauffeurs — transparent fares, zero surge."
      img={hero2}
    />

    <section className="relative overflow-hidden bg-white py-[clamp(3.5rem,7vw,6rem)]">
      <GlowBlobs />
      <div className="relative mx-auto w-full max-w-[1280px] px-6">
        <SectionHeading
          eyebrow="Top journeys"
          title="Our most-booked routes"
          sub="Tap any card to view route details or start an instant booking."
        />

        <div className="grid grid-cols-1 items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {ROUTES.map((r, i) => (
            <RouteCard key={`${r.from}-${r.to}`} r={r} i={i} />
          ))}

          {/* CTA tile */}
          <Reveal delay={0.2} className="h-full">
            <Motion.div
              {...cardHover}
              className="relative flex h-full flex-col justify-center overflow-hidden rounded-[8px] border border-ed-rule bg-ed-parchment/50 p-6 sm:p-8"
            >
              <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-[6px] border border-ed-rule bg-white">
                <Route size={22} className="text-ed-navy" />
              </span>
              <h3 className="font-editorial text-2xl font-bold leading-tight text-ed-ink sm:text-[1.75rem]">
                Make your own journey
              </h3>
              <p className="mt-2 font-editorial-body text-sm leading-[1.7] text-ed-ink-soft/80">
                120+ towns served across Tamil Nadu and beyond. If there&apos;s a road, we&apos;ll drive it.
              </p>
              <Link
                to="/booking"
                className="mt-5 inline-flex w-fit items-center gap-2 rounded-[6px] bg-ed-ink px-6 py-3 font-editorial-body text-sm font-bold text-white transition-colors duration-200 hover:bg-ed-wine"
              >
                Book custom trip <ArrowRight size={16} />
              </Link>
            </Motion.div>
          </Reveal>
        </div>

        <Reveal delay={0.15} className="mt-10">
          <FareNotes variant="editorial" />
        </Reveal>
      </div>
    </section>
  </main>
);

export default PopularRoutes;
