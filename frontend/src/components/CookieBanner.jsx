import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Cookie } from "lucide-react";
import { getConsent, setConsent, initGA } from "../utils/analytics";

// GDPR-style cookie banner. Shows once until the visitor chooses.
// Accept => loads GA4 (if VITE_GA_MEASUREMENT_ID is set). Decline => no tracking.
// One palette across the app now: editorial paper.
const CookieBanner = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (getConsent() === null) {
      const t = setTimeout(() => setVisible(true), 1200);
      return () => clearTimeout(t);
    }
    if (getConsent() === "accepted") initGA();
  }, []);

  if (!visible) return null;

  const choose = (accepted) => {
    setConsent(accepted);
    if (accepted) initGA();
    setVisible(false);
  };

  return (
    <div
      role="dialog"
      aria-live="polite"
      aria-label="Cookie consent"
      className="fixed bottom-0 inset-x-0 z-[60] px-3 pb-3 sm:px-6 sm:pb-5"
    >
      <div className="mx-auto flex max-w-3xl flex-col gap-3 rounded-[8px] border border-ed-rule bg-ed-canvas p-4 font-editorial-body text-ed-ink shadow-[0_20px_60px_rgba(26,26,26,0.14)] sm:flex-row sm:items-center sm:gap-5 sm:p-5">
        <div className="flex min-w-0 items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[6px] border border-ed-rule bg-ed-parchment">
            <Cookie size={18} className="text-ed-navy" />
          </span>
          <p className="text-xs leading-[1.7] text-ed-ink-soft sm:text-sm">
            We use cookies to improve your booking experience and measure site
            traffic. Read our{" "}
            <Link to="/info/privacy" className="font-bold text-ed-wine underline underline-offset-2 hover:text-ed-ink">
              Privacy Policy
            </Link>
            .
          </p>
        </div>
        <div className="flex shrink-0 gap-2 sm:ml-auto">
          <button
            onClick={() => choose(false)}
            className="flex-1 rounded-[6px] border border-ed-ink-soft px-5 py-2.5 font-editorial-body text-sm font-bold text-ed-ink transition-colors hover:bg-ed-parchment sm:flex-none"
          >
            Decline
          </button>
          <button
            onClick={() => choose(true)}
            className="flex-1 rounded-[6px] bg-ed-ink px-5 py-2.5 font-editorial-body text-sm font-bold text-white transition-colors hover:bg-ed-wine sm:flex-none"
          >
            Accept
          </button>
        </div>
      </div>
    </div>
  );
};

export default CookieBanner;
