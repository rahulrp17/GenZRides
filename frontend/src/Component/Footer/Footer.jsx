import React from "react";
import { Link } from "react-router-dom";
import {
  Phone,
  Mail,
  MapPin,
  Facebook,
  Instagram,
  Linkedin,
  Twitter,
} from "lucide-react";
import GenZRides from "../../assets/images/GenZRides.png";

const ROUTE_LINKS = [
  { to: "/routes/chennai-to-bangalore", label: "Chennai to Bangalore" },
  { to: "/routes/chennai-to-madurai", label: "Chennai to Madurai" },
  { to: "/routes/madurai-to-rameshwaram", label: "Madurai to Rameshwaram" },
  { to: "/routes/coimbatore-to-salem", label: "Coimbatore to Salem" },
  { to: "/routes/trichy-to-chennai", label: "Trichy to Chennai" },
];

const AIRPORT_LINKS = [
  { to: "/airport/chennai", label: "Chennai Airport Taxi" },
  { to: "/airport/bangalore", label: "Bangalore Airport Taxi" },
  { to: "/airport/coimbatore", label: "Coimbatore Airport Taxi" },
  { to: "/airport/trichy", label: "Trichy Airport Taxi" },
  { to: "/airport/madurai", label: "Madurai Airport Taxi" },
];

const INFO_LINKS = [
  { to: "/info/terms", label: "Terms of Use" },
  { to: "/info/privacy", label: "Privacy Policy" },
  { to: "/info/cancellation", label: "Cancellation Policy" },
  { to: "/info/disclaimer", label: "Disclaimer" },
  { to: "/info/faqs", label: "FAQs" },
];

const SOCIALS = [
  { icon: Facebook, label: "Facebook" },
  { icon: Twitter, label: "Twitter" },
  { icon: Linkedin, label: "LinkedIn" },
  { icon: Instagram, label: "Instagram" },
];

const Footer = ({ variant = "dark" }) => {
  const ed = variant === "editorial";

  const shellCls = ed
    ? "relative overflow-hidden border-t border-ed-rule bg-white py-16 text-ed-ink"
    : "relative overflow-hidden border-t border-white/10 bg-black py-14 text-white";

  const headingCls = ed
    ? "mb-4 font-editorial-mono text-[10px] font-medium uppercase tracking-[0.24em] text-ed-wine"
    : "mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-green-400";

  const linkCls = ed
    ? "transition-colors duration-200 hover:text-ed-wine"
    : "transition-colors hover:text-white";

  const mutedCls = ed ? "text-ed-ink-soft/70" : "text-gray-400";

  const socialCls = ed
    ? "flex h-9 w-9 cursor-pointer items-center justify-center rounded-[6px] border border-ed-rule bg-white text-ed-ink-soft transition-colors duration-200 hover:border-ed-wine hover:text-ed-wine"
    : "flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-gray-300 transition-all hover:border-green-500/50 hover:text-green-400 hover:shadow-[0_0_15px_rgba(34,197,94,0.4)] cursor-pointer";

  return (
    <footer className={shellCls}>
      {!ed && (
        <>
          <div
            aria-hidden
            className="pointer-events-none absolute -top-24 left-1/4 h-96 w-96 rounded-full bg-green-500/10 blur-[120px]"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -bottom-24 right-1/4 h-96 w-96 rounded-full bg-blue-500/10 blur-[120px]"
          />
        </>
      )}

      <div className="relative mx-auto grid max-w-[1280px] grid-cols-1 gap-10 px-6 md:grid-cols-2 lg:grid-cols-12">
        {/* Brand & contact */}
        <div className="lg:col-span-4">
          {ed ? (
            <div className="leading-none">
              <p className="font-editorial text-2xl font-bold tracking-[-0.02em] text-ed-ink">
                GenZRides
              </p>
              <p className="mt-1.5 font-editorial-mono text-[9px] uppercase tracking-[0.24em] text-ed-wine">
                Regional &amp; City Dispatch
              </p>
            </div>
          ) : (
            <img
              src={GenZRides}
              alt="GenZRides cab service logo"
              className="mb-4 h-10 w-30 rounded-[10px] object-fill ring-1 ring-green-500/40"
            />
          )}
          <p
            className={`mt-5 max-w-[34ch] font-editorial-body text-sm leading-[1.7] ${mutedCls}`}
          >
            Punctual city transfers, verified outstation chauffeurs and
            transparent per-km billing across Tamil Nadu.
          </p>
          <div
            className={`mt-5 space-y-3 font-editorial-body text-sm leading-relaxed ${mutedCls}`}
          >
            <p className="flex items-start gap-2">
              <MapPin
                size={15}
                className={`mt-0.5 shrink-0 ${ed ? "text-ed-navy" : "text-green-400"}`}
              />
              <span>
                1/86 AMBALAKARA STREET, NEHRU PLAY GROUND,
                <br />
                VENGAIMANDALAM, TRICHY, Tamil Nadu - 621005
              </span>
            </p>
            <p
              className={`flex items-center gap-2 ${
                ed ? "text-ed-ink" : "text-green-400"
              }`}
            >
              <Phone size={15} /> +91 93428 30199
            </p>
            <p
              className={`flex items-center gap-2 ${
                ed ? "text-ed-ink" : "text-green-400"
              }`}
            >
              <Mail size={15} /> support@genzrides.com
            </p>
          </div>
        </div>

        {/* Popular Routes */}
        <div className="lg:col-span-3">
          <h3 className={headingCls}>Popular Routes</h3>
          <ul className={`space-y-2.5 font-editorial-body text-sm ${mutedCls}`}>
            {ROUTE_LINKS.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className={linkCls}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Airport Transfers */}
        <div className="lg:col-span-3">
          <h3 className={headingCls}>Airport Transfers</h3>
          <ul className={`space-y-2.5 font-editorial-body text-sm ${mutedCls}`}>
            {AIRPORT_LINKS.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className={linkCls}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Information & social */}
        <div className="lg:col-span-2">
          <h3 className={headingCls}>Information</h3>
          <ul className={`space-y-2.5 font-editorial-body text-sm ${mutedCls}`}>
            {INFO_LINKS.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className={linkCls}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-5 flex flex-wrap gap-2">
            {SOCIALS.map((s) => (
              <span key={s.label} className={socialCls} aria-label={s.label}>
                <s.icon size={15} />
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom copyright */}
      <div
        className={`relative mx-auto mt-12 flex max-w-[1280px] flex-col gap-3 border-t px-6 pt-6 font-editorial-body text-sm sm:flex-row sm:items-center sm:justify-between ${
          ed ? "border-ed-rule text-ed-ink-soft/70" : "border-white/10 text-gray-500"
        }`}
      >
        <p>
          &copy; 2026{" "}
          <span
            className={`font-bold ${ed ? "text-ed-ink" : "text-green-400"}`}
          >
            GENZRIDES INDIA PVT LTD
          </span>
          . All Rights Reserved.
        </p>
        <div className="flex items-center gap-4">
          <Link to="/info/privacy" className={linkCls}>
            Privacy Policy
          </Link>
          <span aria-hidden className={ed ? "text-ed-rule" : "text-white/20"}>
            /
          </span>
          <Link to="/info/terms" className={linkCls}>
            Terms of Service
          </Link>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
