import React from "react";
import SEO from "../../components/SEO";
import { organizationJsonLd, breadcrumbJsonLd } from "../../utils/StructuredData";
import { motion as Motion } from "framer-motion";
import {
  ShieldCheck,
  PhoneCall,
  BadgeDollarSign,
  CarFront,
  ArrowRight,
  Target,
  Eye,
  HeartHandshake,
  Cpu,
  MapPin,
} from "lucide-react";
import { Link } from "react-router-dom";
import PageHero from "../../Component/Landing/PageHero";
import { Reveal, SectionHeading, GlowBlobs } from "../../Component/Landing/Reveal";
import { cardHover } from "../../Component/Landing/motion";
import { hero11, hero4, hero8 } from "../../assets/images";

const features = [
  {
    icon: CarFront,
    title: "Fast Pickup",
    desc: "Get instant cab booking with professional drivers.",
  },
  {
    icon: BadgeDollarSign,
    title: "Affordable Fare",
    desc: "Transparent pricing without hidden charges.",
  },
  {
    icon: ShieldCheck,
    title: "Safe Journey",
    desc: "Verified drivers and well-maintained vehicles.",
  },
  {
    icon: PhoneCall,
    title: "24/7 Support",
    desc: "Customer support anytime, anywhere.",
  },
];

const pillars = [
  {
    icon: Target,
    title: "Our Mission",
    desc: "To make premium, safe and honest cab travel accessible to every town and city we serve — one ride at a time.",
  },
  {
    icon: Eye,
    title: "Our Vision",
    desc: "To be South India's most trusted mobility brand, known for chauffeurs who care and fares that never surprise.",
  },
  {
    icon: HeartHandshake,
    title: "Customer First",
    desc: "Every policy, from cancellations to support SLAs, is written from the rider's seat — not the boardroom.",
  },
  {
    icon: Cpu,
    title: "Technology",
    desc: "Live GPS tracking, smart dispatch, digital invoices and instant notifications power every journey.",
  },
];

const values = [
  { title: "Safety", desc: "Verified drivers, GPS-tracked rides, SOS-ready support." },
  { title: "Honesty", desc: "Upfront tariffs. No surge games, no hidden extras." },
  { title: "Comfort", desc: "Sanitised AC cabins, courteous chauffeurs, quiet rides." },
  { title: "Reliability", desc: "On-time pickups backed by live dispatch, 24×7." },
];

const stats = [
  { value: "50K+", label: "Happy Riders" },
  { value: "120+", label: "Towns Served" },
  { value: "4.9", label: "Average Rating" },
  { value: "24×7", label: "Live Support" },
];

const About = () => {
  return (
    <main className="overflow-x-clip bg-white font-editorial-body text-ed-ink">
      <SEO
        title="About Us — Our Story & Mission"
        description="About GenZRides: premium cab service born on Tamil Nadu highways. Verified chauffeurs, honest fares, 24/7 support."
        keywords="about cab company Tamil Nadu, premium taxi service, verified cab drivers"
        path="/about"
        jsonLd={organizationJsonLd}
        breadcrumbs={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "About", path: "/about" }])}
      />
      <PageHero
        eyebrow="About GenZRides"
        title="Travel smarter with GenZRides"
        sub="Born on the highways of Tamil Nadu — premium cabs, verified chauffeurs and honest fares for every kind of journey."
        img={hero11}
      />

      {/* Story */}
      <section className="relative overflow-hidden bg-white py-[clamp(3.5rem,7vw,6rem)]">
        <GlowBlobs />
        <div className="relative mx-auto grid w-full max-w-[1280px] grid-cols-1 items-center gap-10 px-6 lg:grid-cols-12 lg:gap-12">
          <Reveal className="lg:col-span-7">
            <span className="inline-flex items-center gap-3 font-editorial-mono text-[11px] font-medium uppercase tracking-[0.28em] text-ed-wine">
              <span aria-hidden className="h-px w-8 bg-ed-wine" />
              Our Story
            </span>
            <h2 className="mt-4 font-editorial text-[2.25rem] font-bold leading-[1.15] tracking-[-0.02em] text-ed-ink">
              A better ride, built from the road up
            </h2>
            <p className="mt-5 font-editorial-body text-[16px] leading-[1.75] text-ed-ink-soft">
              Experience reliable, affordable, and comfortable rides with
              professional drivers and modern vehicles. Whether it&apos;s airport
              transfers, city rides, or outstation trips — we make every journey
              smooth and stress-free.
            </p>
            <p className="mt-4 font-editorial-body text-[16px] leading-[1.75] text-ed-ink-soft">
              From a single Trichy office to 120+ towns, our promise never
              changed: show up early, drive safe, charge fair.
            </p>

            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              {features.map((item) => (
                <div
                  key={item.title}
                  className="rounded-[8px] border border-ed-rule bg-white p-5 transition-colors duration-200 hover:border-ed-ink-soft/50"
                >
                  <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-[6px] border border-ed-rule bg-ed-parchment">
                    <item.icon size={20} className="text-ed-navy" />
                  </div>
                  <h3 className="font-editorial text-lg font-bold text-ed-ink">
                    {item.title}
                  </h3>
                  <p className="mt-1 font-editorial-body text-[13px] leading-[1.7] text-ed-ink-soft/80">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal delay={0.1} className="relative lg:col-span-5">
            <div className="relative">
              <div
                aria-hidden
                className="absolute -right-2 -top-2 h-full w-full rounded-[8px] border border-ed-rule"
              />
              <Motion.div
                whileHover={{ y: -4 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
                className="relative overflow-hidden rounded-[8px] border-[1.5px] border-ed-ink-soft bg-ed-parchment"
              >
                <img
                  src={hero4}
                  alt="Joyful GenZRides road trip"
                  loading="lazy"
                  className="h-[380px] w-full object-cover md:h-[520px]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ed-ink/70 via-transparent to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 flex items-center gap-4 rounded-[6px] border border-white/20 bg-ed-ink/55 p-4 backdrop-blur-md">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[6px] border border-ed-gold/40 bg-ed-ink/40">
                    <MapPin size={20} className="text-ed-gold" />
                  </div>
                  <div>
                    <p className="font-editorial text-lg font-bold leading-tight text-white">
                      10K+ happy customers
                    </p>
                    <p className="font-editorial-body text-sm text-white/75">
                      Trusted for safe &amp; affordable rides
                    </p>
                  </div>
                </div>
              </Motion.div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Mission / Vision / Customer-first / Technology */}
      <section className="relative overflow-hidden bg-ed-parchment py-[clamp(3.5rem,7vw,6rem)]">
        <div className="relative mx-auto w-full max-w-[1280px] px-6">
          <SectionHeading
            eyebrow="What drives us"
            title="Mission, vision & values"
            sub="Four pillars behind every pickup, every fare, every mile."
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {pillars.map((p, i) => (
              <Reveal key={p.title} delay={i * 0.07}>
                <Motion.div
                  {...cardHover}
                  className="flex h-full flex-col rounded-[8px] border border-ed-rule bg-white p-7 transition-colors duration-200 hover:border-ed-ink-soft/50"
                >
                  <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-[6px] border border-ed-rule bg-ed-parchment">
                    <p.icon size={22} className="text-ed-navy" />
                  </div>
                  <h3 className="font-editorial text-xl font-bold text-ed-ink">
                    {p.title}
                  </h3>
                  <p className="mt-2 font-editorial-body text-[14px] leading-[1.7] text-ed-ink-soft/80">
                    {p.desc}
                  </p>
                </Motion.div>
              </Reveal>
            ))}
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {values.map((v, i) => (
              <Reveal key={v.title} delay={i * 0.06}>
                <div className="h-full rounded-[8px] border border-ed-rule bg-white/70 p-5 text-center">
                  <h3 className="font-editorial text-base font-bold text-ed-wine">
                    {v.title}
                  </h3>
                  <p className="mt-1.5 font-editorial-body text-[12.5px] leading-[1.65] text-ed-ink-soft/80">
                    {v.desc}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Safety banner */}
      <section className="relative overflow-hidden bg-white py-[clamp(3rem,6vw,5rem)]">
        <div className="relative mx-auto w-full max-w-[1280px] px-6">
          <Reveal>
            <div className="relative overflow-hidden rounded-[8px] border-[1.5px] border-ed-ink-soft">
              <img
                src={hero8}
                alt="Night highway cab drive Tamil Nadu"
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-ed-ink/75" />
              <div className="relative grid items-center gap-6 p-8 sm:p-12 md:grid-cols-[auto_1fr_auto]">
                <div className="flex h-16 w-16 items-center justify-center rounded-[6px] border border-ed-gold/40 bg-ed-ink/50">
                  <ShieldCheck size={30} className="text-ed-gold" />
                </div>
                <div>
                  <h3 className="font-editorial text-2xl font-bold text-white sm:text-3xl">
                    Safety isn&apos;t a feature. It&apos;s the foundation.
                  </h3>
                  <p className="mt-2 max-w-xl font-editorial-body text-sm leading-[1.7] text-white/75">
                    Verified chauffeurs, GPS-tracked trips shared live with family,
                    and 24×7 human support on every single ride.
                  </p>
                </div>
                <Link
                  to="/booking"
                  className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[6px] bg-ed-parchment px-7 py-3.5 font-editorial-body text-sm font-bold text-ed-ink transition-colors duration-200 hover:bg-ed-gold"
                >
                  Book your ride <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Statistics */}
      <section className="relative overflow-hidden bg-ed-parchment py-[clamp(3.5rem,7vw,6rem)]">
        <div className="relative mx-auto w-full max-w-[1280px] px-6">
          <SectionHeading eyebrow="By the numbers" title="Trusted at scale" />
          <div className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
            {stats.map((s, i) => (
              <Reveal key={s.label} delay={i * 0.07}>
                <div className="h-full rounded-[8px] border border-ed-rule bg-white p-7 text-center md:p-9">
                  <p className="font-editorial text-4xl font-bold tabular-nums text-ed-wine md:text-5xl">
                    {s.value}
                  </p>
                  <p className="mt-2 font-editorial-mono text-[10px] uppercase tracking-[0.16em] text-ed-ink-soft/70">
                    {s.label}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal className="mt-10">
            <div className="flex flex-col items-start justify-between gap-5 rounded-[8px] border border-ed-rule bg-white p-7 sm:flex-row sm:items-center sm:p-9">
              <div>
                <h3 className="font-editorial text-2xl font-bold leading-tight text-ed-ink">
                  Ride with us this week
                </h3>
                <p className="mt-2 max-w-[52ch] font-editorial-body text-sm leading-[1.7] text-ed-ink-soft/80">
                  Tell us the route — we&apos;ll quote a fixed fare before you confirm.
                </p>
              </div>
              <Link
                to="/booking"
                className="group inline-flex shrink-0 items-center gap-2 rounded-[6px] bg-ed-ink px-6 py-3.5 font-editorial-body text-sm font-bold text-white transition-colors duration-200 hover:bg-ed-wine"
              >
                Book your ride
                <ArrowRight size={16} className="transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </main>
  );
};

export default About;
