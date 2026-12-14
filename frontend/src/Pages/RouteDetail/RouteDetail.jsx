import React from "react";
import SEO from "../../components/SEO";
import { motion as Motion } from "framer-motion";
import { Link, useParams } from "react-router-dom";
import {
  MapPin,
  ArrowRight,
  ArrowLeft,
  Clock3,
  Route as RouteIcon,
  Wallet,
  ShieldCheck,
  CarFront,
  Phone,
} from "lucide-react";
import PageHero from "../../Component/Landing/PageHero";
import {
  Reveal,
  SectionHeading,
  GlowBlobs,
} from "../../Component/Landing/Reveal";
import { cardHover } from "../../Component/Landing/motion";
import FareNotes from "../../components/shared/FareNotes";
import {
  MaduraiTrichy,
  MaduraiRameshwaram,
  ChennaiBangalore,
  ChennaiMadurai,
  TrichyChennai,
  CoimbatoreSalem,
  CoimbatoreOoty,
  CoimbatoreTrichy,
  ChennaiRameshwaram,
  ChennaiCoimbatore,
  CoimbatoreDindigul,
  MaduraiChennai,
  MaduraiCoimbatore,
  TrichyRameshwaram,
  TrichyCoimbatore,
} from "../../assets/images";
const ROUTES = {
  "trichy-to-chennai": {
    from: "Trichy",
    to: "Chennai",
    img: TrichyChennai,
    tag: "Homecoming",
    distance: "≈ 330 km",
    duration: "≈ 6 hrs",
    startFare: " ₹ 4,290",
    desc: "Our signature home route — rockfort to marina with fares that never surge, day or night.",
    highlights: [
      "Fixed transparent fares",
      "24×7 availability",
      "Airport pickup available",
      "One-way & round-trip",
    ],
  },
  "trichy-to-rameshwaram": {
    from: "Trichy",
    to: "Rameshwaram",
    img: TrichyRameshwaram,
    tag: "Pilgrim Special",
    distance: "≈ 235.5 km",
    duration: "≈ 4 hrs",
    startFare: " ₹ 3,918",
    desc: "Rameshwaram from Trichy direct — Pamban Bridge sunrise, halt-friendly drivers and group cabs ready.",
    highlights: [
      "Halt-friendly trips",
      "Pamban Bridge drive",
      "Family & group cabs",
      "Upfront fares",
    ],
  },
  "trichy-to-coimbatore": {
    from: "Trichy",
    to: "Coimbatore",
    img: TrichyCoimbatore,
    tag: "Industrial Run",
    distance: "≈ 258.4 km",
    duration: "≈ 4hrs",
    startFare: " ₹ 4,277",
    desc: "Straight shot to the textile city — crisp departures and quiet, laptop-ready cabins.",
    highlights: [
      "Corporate billing",
      "Early-morning slots",
      "Quiet work cabins",
      "On-time promise",
    ],
  },
  "trichy-to-madurai": {
    from: "Trichy",
    to: "Madurai",
    img: MaduraiTrichy,
    tag: "Temple Run",
    distance: "≈ 131.4 km",
    duration: "≈ 2 hrs",
    startFare: " ₹ 2,371",
    desc: "Meenakshi shrine from Trichy in under three hours — same-day return friendly.",
    highlights: [
      "Same-day return friendly",
      "Temple-halt timings",
      "Upfront fares",
      "Doorstep pickup",
    ],
  },
  "chennai-to-rameshwaram": {
    from: "Chennai",
    to: "Rameshwaram",
    img: ChennaiRameshwaram,
    tag: "Pilgrim Special",
    distance: "≈ 553.9 km",
    duration: "≈ 9.4 hrs",
    startFare: " ₹ 8,908",
    desc: "Chennai to Rameshwaram overnight run — coastal NH-49 with experienced long-haul chauffeurs.",
    highlights: [
      "Night departures",
      "Pamban Bridge drive",
      "Halt-friendly trips",
      "Spacious SUVs",
    ],
  },
  "chennai-to-coimbatore": {
    from: "Chennai",
    to: "Coimbatore",
    img: ChennaiCoimbatore,
    tag: "Cross-State",
    distance: "≈ 503.3 km",
    duration: "≈8.5 hrs",
    startFare: " ₹ 8,149",
    desc: "Chennai to Coimbatore through the ghats — buffer-planned routing with refreshment stops.",
    highlights: [
      "Refreshment stops",
      "Ghat-experienced drivers",
      "Corporate billing",
      "Fixed drop fares",
    ],
  },
  "coimbatore-to-ooty": {
    from: "Coimbatore",
    to: "Ooty",
    img: CoimbatoreOoty,
    tag: "Hill Escape",
    distance: "≈ 90 km",
    duration: "≈ 3 hrs",
    startFare: " ₹ 2,350",
    desc: "The classic hill run — toothed ghats handled by drivers who know every hairpin.",
    highlights: [
      "Ghat-ready cars",
      "Scenic stopovers",
      "Family & group cabs",
      "On-time promise",
    ],
  },
  "madurai-to-trichy": {
    from: "Madurai",
    to: "Trichy",
    img: MaduraiTrichy,
    tag: "Temple Connector",
    desc: "A quick temple-town hop between Madurai's Meenakshi shrine and Trichy's Rockfort in air-conditioned comfort.",
    distance: "≈ 131.4 km",
    duration: "≈ 2 hrs",
    startFare: " ₹ 2,371",
    highlights: [
      "Same-day return friendly",
      "Temple-halt timings",
      "Family & group cabs",
      "Upfront fares",
    ],
  },
  "chennai-to-bangalore": {
    from: "Chennai",
    to: "Bangalore",
    img: ChennaiBangalore,
    tag: "Most Booked",
    desc: "India's favourite tech-corridor run — smooth NH-48 cruising with Wi-Fi-ready sedans and SUVs.",
    distance: "≈ 342.7 km",
    duration: "≈ 6.5 hrs",
    startFare: " ₹ 5,541",
    highlights: [
      "One-way & round-trip",
      "Airport pickup available",
      "Corporate billing",
      "Night departures",
    ],
  },
  "chennai-to-madurai": {
    from: "Chennai",
    to: "Madurai",
    img: ChennaiMadurai,
    tag: "Temple Trail",
    desc: "Ride down to the temple city in air-conditioned comfort with experienced highway chauffeurs.",
    distance: "≈ 450.7 km",
    duration: "≈ 7.3 hrs",
    startFare: " ₹ 7,361",
    highlights: [
      "Temple tour friendly",
      "Night departures available",
      "Spacious SUVs on request",
      "Upfront fares",
    ],
  },
  "madurai-to-rameshwaram": {
    from: "Madurai",
    to: "Rameshwaram",
    img: MaduraiRameshwaram,
    tag: "Pilgrim Special",
    desc: "A serene coastal pilgrimage with doorstep pickup, patient drivers and flexible temple-halt timings.",
    distance: "≈ 172 km",
    duration: "≈ 3 hrs",
    startFare: " ₹ 2,989",
    highlights: [
      "Halt-friendly trips",
      "Family & group cabs",
      "Pamban Bridge drive",
      "Same-day return",
    ],
  },
  "coimbatore-to-salem": {
    from: "Coimbatore",
    to: "Salem",
    img: CoimbatoreSalem,
    tag: "Business Run",
    desc: "Sharp on-time transfers for the textile-city corridor — laptop-friendly, quiet cabins.",
    distance: "≈ 166.4 km",
    duration: "≈ 2.5 hrs",
    startFare: " ₹ 2,896",
    highlights: [
      "Corporate billing",
      "Early-morning slots",
      "Quiet work cabins",
      "On-time promise",
    ],
  },
  "coimbatore-to-dindigul": {
    from: "Coimbatore",
    to: "Dindigul",
    img: CoimbatoreDindigul,
    tag: "Business Run",
    desc: "Sharp on-time transfers for the textile-city corridor — laptop-friendly, quiet cabins.",
    distance: "≈ 157 km",
    duration: "≈ 2.5 hrs",
    startFare: " ₹ 2,755",
    highlights: [
      "Corporate billing",
      "Early-morning slots",
      "Quiet work cabins",
      "On-time promise",
    ],
  },
  "madurai-to-chennai": {
    from: "Madurai",
    to: "Chennai",
    img: MaduraiChennai,
    tag: "Business Run",
    desc: "Sharp on-time transfers for the textile-city corridor — laptop-friendly, quiet cabins.",
    distance: "≈ 450.7 km",
    duration: "≈ 7.3 hrs",
    startFare: " ₹ 7,361",
    highlights: [
      "Corporate billing",
      "Early-morning slots",
      "Quiet work cabins",
      "On-time promise",
    ],
  },
  "madurai-to-coimbatore": {
    from: "Madurai",
    to: "Coimbatore",
    img: MaduraiCoimbatore,
    tag: "Business Run",
    desc: "Sharp on-time transfers for the textile-city corridor — laptop-friendly, quiet cabins.",
    distance: "≈ 220 km",
    duration: "≈ 3.5 hrs",
    startFare: " ₹ 3,654",
    highlights: [
      "Corporate billing",
      "Early-morning slots",
      "Quiet work cabins",
      "On-time promise",
    ],
  },
  "Trichy-to-coimbatore": {
    from: "Trichy",
    to: "Coimbatore",
    img: TrichyCoimbatore,
    tag: "Business Run",
    desc: "Sharp on-time transfers for the textile-city corridor — laptop-friendly, quiet cabins.",
    distance: "≈ 254 km",
    duration: "≈ 4 hrs",
    startFare: " ₹ 4,206",
    highlights: [
      "Corporate billing",
      "Early-morning slots",
      "Quiet work cabins",
      "On-time promise",
    ],
  },
  "Coimbatore-to-trichy": {
    from: "Coimbatore",
    to: "Trichy",
    img: CoimbatoreTrichy,
    tag: "Business Run",
    desc: "Sharp on-time transfers for the textile-city corridor — laptop-friendly, quiet cabins.",
    distance: "≈ 254 km",
    duration: "≈ 4 hrs",
    startFare: " ₹ 4,206",
    highlights: [
      "Corporate billing",
      "Early-morning slots",
      "Quiet work cabins",
      "On-time promise",
    ],
  },
};

const RouteDetail = () => {
  const { slug } = useParams();
  const route = ROUTES[slug];

  if (!route)
    return (
      <>
        <SEO noindex title="Route Not Found" path={`/routes/${slug}`} />
        <div className="flex min-h-[60vh] flex-col items-center justify-center bg-white px-6 text-center font-editorial-body">
          <h1 className="font-editorial text-3xl font-bold text-ed-ink">Route not found</h1>
          <p className="mt-2 text-ed-ink-soft">We couldn't find that route.</p>
          <Link
            to="/popular-routes"
            className="mt-6 inline-flex items-center gap-2 rounded-[6px] bg-ed-ink px-6 py-3 text-sm font-bold text-white transition-colors duration-200 hover:bg-ed-wine"
          >
            Popular Routes <ArrowRight size={16} />
          </Link>
        </div>
      </>
    );

  // "Keep Exploring" — only routes that share a hub with the one being viewed
  // (same origin city first, then same destination), so suggestions stay relevant.
  const related = Object.entries(ROUTES)
    .filter(([key]) => key !== slug)
    .filter(([, r]) => r.from === route.from || r.to === route.to)
    .sort((a, b) => Number(b[1].from === route.from) - Number(a[1].from === route.from))
    .slice(0, 3);
  const exploreRoutes = related.length
    ? related
    : Object.entries(ROUTES).filter(([key]) => key !== slug).slice(0, 3);

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: "https://www.genzrides.com/",
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Popular Routes",
        item: "https://www.genzrides.com/popular-routes",
      },
      {
        "@type": "ListItem",
        position: 3,
        name: `${route.from} to ${route.to}`,
        item: `https://www.genzrides.com/routes/${slug}`,
      },
    ],
  };

  const routeServiceJsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `https://www.genzrides.com/routes/${slug}/#service`,
    name: `${route.from} to ${route.to} Cab`,
    description: route.desc,
    serviceType: "Intercity TaxiService",
    provider: { "@type": "LocalBusiness", name: "GenZRides" },
    areaServed: [
      { "@type": "City", name: route.from },
      { "@type": "City", name: route.to },
    ],
  };

  const atAGlance = [
    { icon: RouteIcon, label: "Distance", value: route.distance },
    { icon: Clock3, label: "Duration", value: route.duration },
    { icon: Wallet, label: "Sedan Starting At", value: route.startFare },
    { icon: ShieldCheck, label: "Fare Promise", value: "No Surge" },
  ];

  return (
    <main className="overflow-x-clip bg-white font-editorial-body text-ed-ink">
      <SEO
        title={`${route.from} to ${route.to} Cab — Fixed-Fare Taxi`}
        description={`Book a ${route.from.toLowerCase()} to ${route.to.toLowerCase()} cab with verified drivers, transparent fixed fares and 24/7 support. One-way and round-trip available.`}
        keywords={`${route.from.toLowerCase()} to ${route.to.toLowerCase()} cab, ${route.from.toLowerCase()} to ${route.to.toLowerCase()} taxi fare, one way drop ${route.from.toLowerCase()} to ${route.to.toLowerCase()}, round trip ${route.from.toLowerCase()} to ${route.to.toLowerCase()}, intercity cab Tamil Nadu`}
        path={`/routes/${slug}`}
        jsonLd={routeServiceJsonLd}
        breadcrumbs={breadcrumbJsonLd}
      />
      <PageHero
        eyebrow={`${route.from} → ${route.to}`}
        title={`${route.from} to ${route.to}`}
        sub={route.desc}
        img={route.img}
      />

      <section className="relative overflow-hidden bg-white py-[clamp(3.5rem,7vw,6rem)]">
        <GlowBlobs />
        <div className="relative mx-auto w-full max-w-[1280px] px-6">
          <Link
            to="/popular-routes"
            className="mb-8 inline-flex items-center gap-1.5 text-sm font-bold text-ed-ink-soft transition-colors duration-200 hover:text-ed-wine"
          >
            <ArrowLeft size={16} /> All popular routes
          </Link>

          {/* At-a-glance */}
          <div className="mb-10 grid grid-cols-2 gap-3 md:mb-14 lg:grid-cols-4 md:gap-4">
            {atAGlance.map((s, i) => (
              <Reveal key={s.label} delay={i * 0.06} className="h-full">
                <div className="h-full rounded-[8px] border border-ed-rule bg-white p-5 text-center sm:p-6">
                  <s.icon size={20} className="mx-auto mb-2.5 text-ed-navy" />
                  <p className="font-editorial text-lg font-bold tabular-nums leading-tight text-ed-ink sm:text-2xl">
                    {s.value}
                  </p>
                  <p className="mt-1 font-editorial-mono text-[9px] uppercase tracking-[0.14em] text-ed-ink-soft/60">
                    {s.label}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>

          <div className="mb-10 grid items-stretch gap-5 md:mb-14 lg:grid-cols-12">
            {/* Route visual */}
            <Reveal className="lg:col-span-7">
              <Motion.div
                {...cardHover}
                className="relative h-72 overflow-hidden rounded-[8px] border-[1.5px] border-ed-ink-soft sm:h-96 lg:h-full lg:min-h-[420px]"
              >
                <img
                  src={route.img}
                  alt={`${route.from} to ${route.to}`}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ed-ink/85 via-ed-ink/20 to-transparent" />
                <span className="absolute left-4 top-4 rounded-full border border-ed-gold/50 bg-ed-ink/55 px-2.5 py-1 font-editorial-mono text-[9px] font-medium uppercase tracking-[0.12em] text-ed-gold backdrop-blur-sm">
                  {route.tag}
                </span>
                <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-7">
                  <p className="flex items-center gap-2 font-editorial-mono text-[11px] uppercase tracking-[0.12em] text-white/85">
                    <MapPin size={14} className="shrink-0 text-ed-gold" />
                    {route.from}
                    <ArrowRight size={14} className="shrink-0 text-ed-gold" />
                    {route.to}
                  </p>
                </div>
              </Motion.div>
            </Reveal>

            {/* Highlights + booking */}
            <Reveal delay={0.08} className="lg:col-span-5">
              <div className="flex h-full flex-col rounded-[8px] border border-ed-rule bg-white p-6 sm:p-8">
                <span className="mb-3 inline-flex items-center gap-1.5 font-editorial-mono text-[10px] font-medium uppercase tracking-[0.2em] text-ed-wine">
                  <CarFront size={13} /> Why ride this route with us
                </span>
                <ul className="flex-1 space-y-3">
                  {route.highlights.map((h) => (
                    <li
                      key={h}
                      className="flex items-start gap-2.5 text-[14px] leading-[1.7] text-ed-ink-soft"
                    >
                      <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-ed-navy" />
                      {h}
                    </li>
                  ))}
                </ul>
                <p className="mt-5 font-editorial-body text-[11.5px] leading-[1.6] text-ed-ink-soft/60">
                  Fares approx from Sedan ₹15/km tariff. Tolls &amp; permits
                  extra at actuals.
                </p>
                <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
                  <Link
                    to="/booking"
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-[6px] bg-ed-ink px-6 py-3.5 text-sm font-bold text-white transition-colors duration-200 hover:bg-ed-wine"
                  >
                    Book this route <ArrowRight size={16} />
                  </Link>
                  <a
                    href="tel:+919342830199"
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-[6px] border border-ed-ink-soft px-6 py-3.5 text-sm font-bold text-ed-ink transition-colors duration-200 hover:bg-ed-parchment"
                  >
                    <Phone size={16} /> Call us
                  </a>
                </div>
              </div>
            </Reveal>
          </div>

          <Reveal>
            <FareNotes variant="editorial" />
          </Reveal>

          {/* Related routes — same hub as the one being viewed */}
          <div className="mt-14">
            <SectionHeading
              eyebrow="Keep Exploring"
              title={related.length ? `More ${route.from} ↔ routes` : "More popular routes"}
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {exploreRoutes.map(([key, r], i) => (
                <Reveal key={key} delay={i * 0.07}>
                  <Link to={`/routes/${key}`}>
                    <Motion.div
                      {...cardHover}
                      className="group relative h-52 overflow-hidden rounded-[8px] border border-ed-rule transition-colors duration-200 hover:border-ed-ink-soft/50 sm:h-60"
                    >
                      <img
                        src={r.img}
                        alt={`${r.from} to ${r.to}`}
                        loading="lazy"
                        className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-ed-ink/85 via-ed-ink/25 to-transparent" />
                      <div className="absolute bottom-0 left-0 right-0 flex items-center justify-between gap-2 p-5">
                        <p className="font-editorial text-lg font-bold text-white sm:text-xl">
                          {r.from} → {r.to}
                        </p>
                        <ArrowRight
                          size={17}
                          className="shrink-0 text-ed-gold transition-transform duration-200 group-hover:translate-x-0.5"
                        />
                      </div>
                    </Motion.div>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};

export default RouteDetail;
export { ROUTES };
