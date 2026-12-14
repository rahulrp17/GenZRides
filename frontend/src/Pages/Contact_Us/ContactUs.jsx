import React, { useRef, useState } from "react";
import { motion as Motion, useInView, AnimatePresence } from "framer-motion";
import {
  Phone,
  Mail,
  MapPin,
  Clock3,
  Send,
  MessageCircle,
  ChevronDown,
} from "lucide-react";
import { FaFacebookF as FaFb, FaInstagram as FaIg, FaLinkedinIn as FaLi, FaTwitter as FaTw } from "react-icons/fa";
import PageHero from "../../Component/Landing/PageHero";
import SEO from "../../components/SEO";
import { localBusinessJsonLd, breadcrumbJsonLd } from "../../utils/StructuredData";
import { Reveal, SectionHeading, GlowBlobs } from "../../Component/Landing/Reveal";
import { hero10 } from "../../assets/images";

const FAQS = [
  {
    q: "How do I book a cab?",
    a: "Enter your pickup and drop locations on the booking page, pick a date and vehicle, and confirm. Your chauffeur details arrive instantly.",
  },
  {
    q: "What is your cancellation policy?",
    a: "Cancel free of charge from your bookings any time before the ride starts. A reason helps us serve you better.",
  },
  {
    q: "Are tolls and permits included?",
    a: "Toll fees and interstate permits are extra at actuals. Waiting beyond 30 minutes is billed at ₹2/min.",
  },
  {
    q: "Do you operate at night?",
    a: "Yes — our dispatch and support run 24×7, including airport pickups and outstation departures.",
  },
  {
    q: "How can drivers join?",
    a: "Head to Drive With Us, register with your documents, and start earning after quick verification.",
  },
];

const CONTACT_CARDS = [
  { icon: Phone, title: "Call Us", value: "+91 99436 91718" },
  { icon: Mail, title: "Email Address", value: "support@genzrides.com" },
  {
    icon: MapPin,
    title: "Office Location",
    value: "1/86 Ambalakara Street, Nehru Play Ground, Vengaimandalam, Trichy 621005, Tamil Nadu",
  },
  { icon: Clock3, title: "Working Hours", value: "24/7 Available" },
];

const SOCIALS = [
  { icon: FaFb, label: "Facebook" },
  { icon: FaTw, label: "Twitter" },
  { icon: FaLi, label: "LinkedIn" },
  { icon: FaIg, label: "Instagram" },
];

const fieldCls =
  "w-full rounded-[8px] border border-ed-ink-soft bg-white px-4 py-3 text-ed-ink placeholder:text-ed-ink-soft/40 transition focus:outline-none focus:ring-2 focus:ring-ed-navy focus:ring-offset-2 focus:ring-offset-white";
const labelCls =
  "mb-1.5 block font-editorial-body text-sm font-bold text-ed-ink";

const ContactUs = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: false });
  const [openFaq, setOpenFaq] = useState(null);

  return (
    <main className="overflow-x-clip bg-white font-editorial-body text-ed-ink">
      <SEO
        title="Contact Us — 24/7 Cab Support"
        description="Contact GenZRides support anytime: +91 93428 30199, support@genzrides.com. Coimbatore, Tamil Nadu. Bookings, pricing and trip help."
        keywords="cab booking support, taxi helpline Tamil Nadu, contact cab service"
        path="/contact"
        jsonLd={localBusinessJsonLd}
        breadcrumbs={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Contact", path: "/contact" }])}
      />
      <PageHero
        eyebrow="Contact GenZRides"
        title="Get in touch"
        sub="Need a cab instantly or planning your next trip? Reach out to our support team anytime — we're available 24/7."
        img={hero10}
      />

      <section
        ref={ref}
        className="relative overflow-hidden bg-white py-[clamp(3.5rem,7vw,6rem)]"
      >
        <GlowBlobs />

        <div className="relative mx-auto w-full max-w-[1280px] px-6">
          <div className="grid items-start gap-8 lg:grid-cols-12 lg:gap-10">
            {/* LEFT SIDE */}
            <Motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.45, ease: "easeOut" }}
              className="space-y-3 lg:col-span-5"
            >
              {CONTACT_CARDS.map((item, index) => (
                <Motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 14 }}
                  animate={isInView ? { opacity: 1, y: 0 } : {}}
                  transition={{ delay: index * 0.07, duration: 0.4 }}
                  className="group flex items-center gap-4 rounded-[8px] border border-ed-rule bg-white p-5 transition-colors duration-200 hover:border-ed-ink-soft/50 sm:p-6"
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[6px] border border-ed-rule bg-ed-parchment">
                    <item.icon size={22} className="text-ed-navy" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-editorial text-lg font-bold text-ed-ink">
                      {item.title}
                    </h3>
                    <p className="mt-0.5 break-words font-editorial-body text-[13.5px] leading-[1.6] text-ed-ink-soft/80">
                      {item.value}
                    </p>
                  </div>
                </Motion.div>
              ))}

              <div className="rounded-[8px] border border-ed-rule bg-ed-parchment/50 p-6 sm:p-7">
                <div className="mb-4 flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[6px] border border-ed-rule bg-white">
                    <MessageCircle size={20} className="text-ed-navy" />
                  </div>
                  <div>
                    <h3 className="font-editorial text-lg font-bold text-ed-ink">
                      Quick response
                    </h3>
                    <p className="font-editorial-mono text-[10px] uppercase tracking-[0.1em] text-ed-ink-soft/60">
                      Usually replies within minutes
                    </p>
                  </div>
                </div>
                <p className="font-editorial-body text-[13.5px] leading-[1.7] text-ed-ink-soft/80">
                  Our support team is always ready to help you with bookings,
                  pricing, trip planning, and travel assistance.
                </p>
                <div className="mt-4 flex gap-2">
                  {SOCIALS.map((s) => (
                    <span
                      key={s.label}
                      title={s.label}
                      className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-[6px] border border-ed-rule bg-white text-ed-ink-soft transition-colors duration-200 hover:border-ed-wine hover:text-ed-wine"
                    >
                      <s.icon size={15} />
                    </span>
                  ))}
                </div>
              </div>
            </Motion.div>

            {/* RIGHT SIDE FORM */}
            <Motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.45, delay: 0.1, ease: "easeOut" }}
              className="lg:col-span-7 lg:sticky lg:top-28"
            >
              <div className="rounded-[8px] border border-ed-rule bg-white p-6 sm:p-8 md:p-10">
                <span className="inline-flex items-center gap-3 font-editorial-mono text-[11px] font-medium uppercase tracking-[0.28em] text-ed-wine">
                  <span aria-hidden className="h-px w-8 bg-ed-wine" />
                  Send a message
                </span>
                <h2 className="mt-4 font-editorial text-[2rem] font-bold leading-[1.15] tracking-[-0.02em] text-ed-ink">
                  Talk to our dispatch desk
                </h2>
                <p className="mt-2 font-editorial-body text-[14px] leading-[1.7] text-ed-ink-soft/80">
                  Fill out the form below and our team will contact you shortly.
                </p>

                <form className="mt-7 space-y-4">
                  <div>
                    <label className={labelCls}>Full Name</label>
                    <input type="text" placeholder="Enter your name" className={fieldCls} />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className={labelCls}>Email Address</label>
                      <input type="email" placeholder="Enter your email" className={fieldCls} />
                    </div>
                    <div>
                      <label className={labelCls}>Phone Number</label>
                      <input type="tel" placeholder="Enter your mobile number" className={fieldCls} />
                    </div>
                  </div>

                  <div>
                    <label className={labelCls}>Message</label>
                    <textarea
                      rows="5"
                      placeholder="Write your message..."
                      className={`${fieldCls} resize-none`}
                    />
                  </div>

                  <Motion.button
                    whileHover={{ y: -1 }}
                    whileTap={{ y: 1 }}
                    className="flex w-full items-center justify-center gap-2 rounded-[6px] bg-ed-ink px-6 py-3.5 font-editorial-body text-sm font-bold text-white transition-colors duration-200 hover:bg-ed-wine"
                  >
                    <Send size={16} />
                    Send Message
                  </Motion.button>
                </form>
              </div>
            </Motion.div>
          </div>

          {/* FAQ */}
          <div className="mx-auto mt-16 max-w-4xl md:mt-24">
            <SectionHeading eyebrow="FAQ" title="Questions, answered" align="center" />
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
                            <p className="px-5 pb-5 font-editorial-body text-[14px] leading-[1.7] text-ed-ink-soft/80 sm:px-6">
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
          </div>
        </div>
      </section>
    </main>
  );
};

export default ContactUs;
