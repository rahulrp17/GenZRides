import React, { useEffect, useState } from "react";
import SEO from "../../components/SEO";
import { breadcrumbJsonLd } from "../../utils/StructuredData";
import { motion as Motion, AnimatePresence } from "framer-motion";
import { useLocation, Link } from "react-router-dom";
import {
  FileText,
  ShieldCheck,
  XCircle,
  AlertTriangle,
  HelpCircle,
  ChevronDown,
  ArrowRight,
  Phone,
} from "lucide-react";
import PageHero from "../../Component/Landing/PageHero";
import { Reveal, SectionHeading, GlowBlobs } from "../../Component/Landing/Reveal";
import { hero8 } from "../../assets/images";

const SECTIONS = [
  {
    id: "terms",
    icon: FileText,
    title: "Terms of Use",
    body: [
      "By booking with GenZRides you agree to provide accurate pickup, drop and contact details for every trip.",
      "Fares are confirmed upfront at booking time. Tolls, interstate permits and waiting charges beyond the free limits apply at actuals.",
      "Passengers are expected to wear seatbelts and follow the chauffeur's safety instructions at all times.",
      "We reserve the right to refuse or cancel trips involving unsafe, unlawful or abusive conduct, with a full fare review.",
    ],
  },
  {
    id: "privacy",
    icon: ShieldCheck,
    title: "Privacy Policy",
    body: [
      "We collect only what a ride needs: name, phone, email, trip locations and payment status.",
      "Live location is used solely for tracking, ETA and safety during an active trip — never sold or shared for marketing.",
      "Booking invoices and trip history stay visible only to you, your assigned driver and authorised admins.",
      "Write to support@genzrides.com anytime to access, correct or delete your personal data.",
    ],
  },
  {
    id: "cancellation",
    icon: XCircle,
    title: "Cancellation Policy",
    body: [
      "Cancel free of charge any time before the ride starts, from your bookings page — a reason helps us improve.",
      "Once the trip has started, the fare for distance covered applies; the balance is waived.",
      "If a driver cancels, you are reassigned on priority and notified instantly with the reason.",
      "Refunds for online payments are processed to the source within 5–7 working days.",
    ],
  },
  {
    id: "disclaimer",
    icon: AlertTriangle,
    title: "Disclaimer",
    body: [
      "Estimated arrival times depend on live traffic, weather and road conditions and are indicative, not guaranteed.",
      "Flight delays are tracked on a best-effort basis; please share updated PNR details for red-eye arrivals.",
      "We are not liable for loss of personal belongings left in vehicles, though our team will always help trace them.",
    ],
  },
];

const FAQS = [
  {
    q: "How do I book a cab?",
    a: "Enter pickup and drop on the booking page, choose your car and confirm. No login is needed for guest bookings.",
  },
  {
    q: "How do airport pickups work?",
    a: "Share your flight number while booking. We track delays, include 45 minutes of free waiting, and offer meet-and-greet on request.",
  },
  {
    q: "What are the waiting charges?",
    a: "₹2 per minute after the free limits — 30 minutes for food halts and 45 minutes on airport pickups.",
  },
  {
    q: "Is there a night driving charge?",
    a: "A small night allowance may apply for trips between 11 PM and 5 AM, shown upfront before you confirm.",
  },
  {
    q: "How do I become a driver?",
    a: "Open Drive With Us, register with your licence, Aadhaar and vehicle documents, and start earning after verification.",
  },
  {
    q: "Who do I contact for support?",
    a: "Call +91 93428 30199 any time — our support team works 24×7, including holidays.",
  },
];

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

const Info = () => {
  const location = useLocation();
  const [openFaq, setOpenFaq] = useState(null);

  useEffect(() => {
    if (location.hash) {
      const el = document.getElementById(location.hash.slice(1));
      if (el) setTimeout(() => el.scrollIntoView({ behavior: "smooth" }), 150);
    }
  }, [location.hash]);

  return (
    <main className="overflow-x-clip bg-white font-editorial-body text-ed-ink">
      <SEO
        title="Information — Terms, Privacy, Cancellation & FAQs"
        description="GenZRides policies: terms of use, privacy, cancellation and disclaimers, plus answers to frequently asked cab booking questions."
        keywords="cab booking terms, taxi cancellation policy, cab service FAQs"
        path="/info"
        jsonLd={faqJsonLd}
        breadcrumbs={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Information", path: "/info" }])}
      />
      <PageHero
        eyebrow="Information"
        title="The fine print, made clear"
        sub="Terms, privacy, cancellations and answers — everything about riding with GenZRides in one place."
        img={hero8}
      />

      {/* Policy sections */}
      <section className="relative overflow-hidden bg-white py-[clamp(3.5rem,7vw,6rem)]">
        <GlowBlobs />
        <div className="relative mx-auto w-full max-w-[1280px] px-6">
          <SectionHeading
            eyebrow="Policies"
            title="The rules we ride by"
            sub="Four short documents that cover fare, privacy, cancellation and the limits of any promise we make."
          />

          <div className="grid gap-4 md:grid-cols-2">
            {SECTIONS.map((s, i) => (
              <Reveal key={s.id} delay={i * 0.06} className="h-full">
                <div
                  id={s.id}
                  className="flex h-full scroll-mt-28 flex-col rounded-[8px] border border-ed-rule bg-white p-6 transition-colors duration-200 hover:border-ed-ink-soft/50 sm:p-7"
                >
                  <div className="mb-4 flex items-center gap-3.5">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[6px] border border-ed-rule bg-ed-parchment">
                      <s.icon size={20} className="text-ed-navy" />
                    </span>
                    <h2 className="font-editorial text-xl font-bold tracking-[-0.01em] text-ed-ink sm:text-2xl">
                      {s.title}
                    </h2>
                  </div>
                  <ul className="flex-1 space-y-2.5">
                    {s.body.map((line, j) => (
                      <li
                        key={j}
                        className="flex items-start gap-2.5 text-[13.5px] leading-[1.7] text-ed-ink-soft/85"
                      >
                        <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-ed-navy" />
                        {line}
                      </li>
                    ))}
                  </ul>
                  <Link
                    to={`/info/${s.id}`}
                    className="mt-5 inline-flex w-fit items-center gap-1.5 font-editorial-body text-sm font-bold text-ed-wine transition-colors duration-200 hover:text-ed-ink"
                  >
                    Read full policy
                    <ArrowRight size={15} />
                  </Link>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faqs" className="relative scroll-mt-20 overflow-hidden bg-ed-parchment py-[clamp(3.5rem,7vw,6rem)]">
        <div className="relative mx-auto w-full max-w-4xl px-6">
          <SectionHeading eyebrow="FAQs" title="Questions, answered" align="center" />

          <div className="space-y-3">
            {FAQS.map((f, i) => {
              const open = openFaq === i;
              return (
                <Reveal key={f.q} delay={i * 0.04}>
                  <div
                    className={`overflow-hidden rounded-[8px] border bg-white transition-colors duration-200 ${
                      open ? "border-ed-wine/40" : "border-ed-rule"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(open ? null : i)}
                      className="flex w-full cursor-pointer items-center justify-between gap-3 px-5 py-4 text-left sm:px-6"
                    >
                      <span className="font-editorial-body text-sm font-bold text-ed-ink sm:text-[15px]">
                        {f.q}
                      </span>
                      <ChevronDown
                        size={18}
                        className={`shrink-0 text-ed-navy transition-transform duration-200 ${open ? "rotate-180" : ""}`}
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {open && (
                        <Motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.22, ease: "easeOut" }}
                        >
                          <p className="px-5 pb-5 text-[14px] leading-[1.7] text-ed-ink-soft/80 sm:px-6">
                            {f.a}
                          </p>
                        </Motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </Reveal>
              );
            })}
          </div>

          <Reveal className="mt-10">
            <div className="flex flex-col justify-center gap-2.5 sm:flex-row">
              <Link
                to="/booking"
                className="inline-flex items-center justify-center gap-2 rounded-[6px] bg-ed-ink px-7 py-3.5 text-sm font-bold text-white transition-colors duration-200 hover:bg-ed-wine"
              >
                Book your ride <ArrowRight size={16} />
              </Link>
              <a
                href="tel:+919342830199"
                className="inline-flex items-center justify-center gap-2 rounded-[6px] border border-ed-ink-soft px-7 py-3.5 text-sm font-bold text-ed-ink transition-colors duration-200 hover:bg-white"
              >
                <Phone size={16} /> +91 93428 30199
              </a>
            </div>
          </Reveal>
        </div>
      </section>
    </main>
  );
};

export default Info;
