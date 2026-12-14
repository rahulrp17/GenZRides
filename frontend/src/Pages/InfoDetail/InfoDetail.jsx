import React, { useState } from "react";
import SEO from "../../components/SEO";
import { breadcrumbJsonLd } from "../../utils/StructuredData";
import { motion as Motion, AnimatePresence } from "framer-motion";
import { Link, useParams } from "react-router-dom";
import {
  FileText,
  ShieldCheck,
  XCircle,
  AlertTriangle,
  HelpCircle,
  ChevronDown,
  ArrowLeft,
  ArrowRight,
  Phone,
} from "lucide-react";
import PageHero from "../../Component/Landing/PageHero";
import { Reveal, GlowBlobs } from "../../Component/Landing/Reveal";
import { cardHover } from "../../Component/Landing/motion";
import { hero8 } from "../../assets/images";

const TOPICS = {
  terms: {
    icon: FileText,
    title: "Terms of Use",
    intro: "The ground rules that keep every GenZRides trip safe, fair and smooth.",
    body: [
      "By booking with GenZRides you agree to provide accurate pickup, drop and contact details for every trip.",
      "Fares are confirmed upfront at booking time. Tolls, interstate permits and waiting charges beyond the free limits apply at actuals.",
      "Passengers are expected to wear seatbelts and follow the chauffeur's safety instructions at all times.",
      "We reserve the right to refuse or cancel trips involving unsafe, unlawful or abusive conduct, with a full fare review.",
      "One-way trips are billed per the confirmed tariff; round trips follow calendar-day billing with the stated minimum kilometres.",
    ],
  },
  privacy: {
    icon: ShieldCheck,
    title: "Privacy Policy",
    intro: "What we collect, why we collect it, and the control you keep.",
    body: [
      "We collect only what a ride needs: name, phone, email, trip locations and payment status.",
      "Live location is used solely for tracking, ETA and safety during an active trip — never sold or shared for marketing.",
      "Booking invoices and trip history stay visible only to you, your assigned driver and authorised admins.",
      "Documents uploaded for driver verification are stored securely and reviewed only by our onboarding team.",
      "Write to support@genzrides.com anytime to access, correct or delete your personal data.",
    ],
  },
  cancellation: {
    icon: XCircle,
    title: "Cancellation Policy",
    intro: "Plans change — cancelling with us is free, fast and fair.",
    body: [
      "Cancel free of charge any time before the ride starts, from your bookings page — a reason helps us improve.",
      "Once the trip has started, the fare for distance covered applies; the balance is waived.",
      "If a driver cancels, you are reassigned on priority and notified instantly with the reason.",
      "Refunds for online payments are processed to the source within 5–7 working days.",
      "Repeated no-shows may lead to advance-payment requirements on future bookings.",
    ],
  },
  disclaimer: {
    icon: AlertTriangle,
    title: "Disclaimer",
    intro: "The honest limits of what any cab service can promise.",
    body: [
      "Estimated arrival times depend on live traffic, weather and road conditions and are indicative, not guaranteed.",
      "Flight delays are tracked on a best-effort basis; please share updated PNR details for red-eye arrivals.",
      "We are not liable for loss of personal belongings left in vehicles, though our team will always help trace them.",
      "Third-party links and app-store listings belong to their owners; our terms apply only to rides booked with us.",
    ],
  },
  faqs: {
    icon: HelpCircle,
    title: "FAQs",
    intro: "Quick answers to the questions riders ask us most.",
    body: [],
  },
};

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

const ORDER = ["terms", "privacy", "cancellation", "disclaimer", "faqs"];
const TITLES = {
  terms: "Terms of Use",
  privacy: "Privacy Policy",
  cancellation: "Cancellation Policy",
  disclaimer: "Disclaimer",
  faqs: "FAQs",
};

const InfoDetail = () => {
  const { topic } = useParams();
  const key = (topic || "").toLowerCase();
  const detail = TOPICS[key];
  const [openFaq, setOpenFaq] = useState(null);

  if (!detail)
    return (
      <>
        <SEO noindex title="Information Not Found" path={`/info/${key}`} />
        <div className="flex min-h-[60vh] flex-col items-center justify-center bg-white px-6 text-center font-editorial-body">
          <h1 className="font-editorial text-3xl font-bold text-ed-ink">Information not found</h1>
          <p className="mt-2 text-ed-ink-soft">That topic doesn't exist.</p>
          <Link
            to="/info"
            className="mt-6 inline-flex items-center gap-2 rounded-[6px] bg-ed-ink px-6 py-3 text-sm font-bold text-white transition-colors duration-200 hover:bg-ed-wine"
          >
            All information <ArrowRight size={16} />
          </Link>
        </div>
      </>
    );

  const Icon = detail.icon;

  return (
    <main className="overflow-x-clip bg-white font-editorial-body text-ed-ink">
      <SEO
        title={`${detail.title} — GenZRides`}
        description={`${detail.title} for GenZRides cab bookings: clear policies on fares, privacy, cancellations and support across Tamil Nadu.`}
        keywords={`genzrides ${detail.title.toLowerCase()} Tamil Nadu, cab booking ${key}`}
        path={`/info/${key}`}
        jsonLd={
          key === "faqs"
            ? {
                "@context": "https://schema.org",
                "@type": "FAQPage",
                mainEntity: FAQS.map((f) => ({
                  "@type": "Question",
                  name: f.q,
                  acceptedAnswer: { "@type": "Answer", text: f.a },
                })),
              }
            : null
        }
        breadcrumbs={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Information", path: "/info" },
          { name: detail.title, path: `/info/${key}` },
        ])}
      />
      <PageHero
        eyebrow="Information"
        title={detail.title}
        sub={detail.intro}
        img={hero8}
      />

      <section className="relative overflow-hidden bg-white py-[clamp(3.5rem,7vw,6rem)]">
        <GlowBlobs />
        <div className="relative mx-auto w-full max-w-[1280px] px-6">
          <div className="mx-auto max-w-4xl">
            <Link
              to="/info"
              className="mb-8 inline-flex items-center gap-1.5 text-sm font-bold text-ed-ink-soft transition-colors duration-200 hover:text-ed-wine"
            >
              <ArrowLeft size={16} /> All information
            </Link>

            <Reveal>
              <div className="rounded-[8px] border border-ed-rule bg-white p-6 sm:p-10">
                <div className="mb-6 flex items-center gap-4">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[6px] border border-ed-rule bg-ed-parchment sm:h-14 sm:w-14">
                    <Icon size={24} className="text-ed-navy" />
                  </span>
                  <h2 className="font-editorial text-2xl font-bold tracking-[-0.01em] text-ed-ink sm:text-3xl">
                    {detail.title}
                  </h2>
                </div>

                {key === "faqs" ? (
                  <div className="space-y-3">
                    {FAQS.map((f, i) => {
                      const open = openFaq === i;
                      return (
                        <div
                          key={f.q}
                          className={`overflow-hidden rounded-[8px] border bg-white transition-colors duration-200 ${
                            open ? "border-ed-wine/40" : "border-ed-rule"
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => setOpenFaq(open ? null : i)}
                            className="flex w-full cursor-pointer items-center justify-between gap-3 px-5 py-4 text-left"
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
                                <p className="px-5 pb-5 text-[14px] leading-[1.7] text-ed-ink-soft/80">
                                  {f.a}
                                </p>
                              </Motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <ul className="space-y-3.5">
                    {detail.body.map((line, j) => (
                      <li
                        key={j}
                        className="flex items-start gap-3 text-[14px] leading-[1.75] text-ed-ink-soft sm:text-[15px]"
                      >
                        <span className="mt-[8px] h-1.5 w-1.5 shrink-0 rounded-full bg-ed-navy" />
                        {line}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </Reveal>

            {/* Sibling topics */}
            <div className="mt-8">
              <p className="mb-4 font-editorial-mono text-[10px] uppercase tracking-[0.2em] text-ed-ink-soft/50">
                Keep reading
              </p>
              <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                {ORDER.filter((k) => k !== key).map((k, i) => (
                  <Reveal key={k} delay={i * 0.05}>
                    <Link to={`/info/${k}`}>
                      <Motion.div
                        {...cardHover}
                        className="h-full rounded-[8px] border border-ed-rule bg-white p-4 transition-colors duration-200 hover:border-ed-ink-soft/50 sm:p-5"
                      >
                        <p className="font-editorial text-base font-bold leading-snug text-ed-ink sm:text-lg">
                          {TITLES[k]}
                        </p>
                        <p className="mt-1.5 inline-flex items-center gap-1 font-editorial-body text-[12px] font-bold text-ed-wine">
                          Read <ArrowRight size={13} />
                        </p>
                      </Motion.div>
                    </Link>
                  </Reveal>
                ))}
              </div>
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
                  className="inline-flex items-center justify-center gap-2 rounded-[6px] border border-ed-ink-soft px-7 py-3.5 text-sm font-bold text-ed-ink transition-colors duration-200 hover:bg-ed-parchment"
                >
                  <Phone size={16} /> +91 93428 30199
                </a>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </main>
  );
};

export default InfoDetail;
