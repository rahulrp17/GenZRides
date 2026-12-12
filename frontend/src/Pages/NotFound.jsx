import { Link } from "react-router-dom";
import { MapPin, ArrowRight, Home } from "lucide-react";
import SEO from "../components/SEO";

const NotFound = () => (
  <main className="flex min-h-[70vh] flex-col items-center justify-center overflow-x-clip bg-white px-6 py-24 text-center font-editorial-body text-ed-ink">
    <SEO noindex title="Page Not Found — 404" description="The page you are looking for does not exist. Explore popular cab routes or book a ride with GenZRides." path="/404" />
    <span className="mb-6 flex h-16 w-16 items-center justify-center rounded-[8px] border border-ed-rule bg-ed-parchment">
      <MapPin size={26} className="text-ed-navy" />
    </span>
    <p className="font-editorial-mono text-[11px] font-medium uppercase tracking-[0.28em] text-ed-wine">
      Error 404
    </p>
    <h1 className="mt-3 font-editorial text-[clamp(2rem,4vw,2.75rem)] font-bold leading-[1.15] tracking-[-0.02em] text-ed-ink">
      Page not found
    </h1>
    <p className="mt-3 max-w-md text-[15px] leading-[1.7] text-ed-ink-soft">
      We couldn&apos;t find that page. It may have moved or the link is incorrect. Try a
      popular route or go home.
    </p>
    <div className="mt-8 flex flex-col gap-2.5 sm:flex-row">
      <Link
        to="/"
        className="inline-flex items-center justify-center gap-2 rounded-[6px] bg-ed-ink px-6 py-3.5 text-sm font-bold text-white transition-colors duration-200 hover:bg-ed-wine"
      >
        <Home size={16} /> Go Home
      </Link>
      <Link
        to="/popular-routes"
        className="inline-flex items-center justify-center gap-2 rounded-[6px] border border-ed-ink-soft px-6 py-3.5 text-sm font-bold text-ed-ink transition-colors duration-200 hover:bg-ed-parchment"
      >
        Popular Routes <ArrowRight size={16} />
      </Link>
    </div>
  </main>
);
export default NotFound;
