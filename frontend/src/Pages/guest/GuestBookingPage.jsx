import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import Navbar from "../../Component/Navbar/Navbar";
import Footer from "../../Component/Footer/Footer";
import PageHero from "../../Component/Landing/PageHero";
import GuestBookingForm from "./GuestBookingForm";
import { hero10 } from "../../assets/images";
import { Reveal } from "../../Component/Landing/Reveal";
import SEO from "../../components/SEO";
import { serviceJsonLd, breadcrumbJsonLd } from "../../utils/StructuredData";

/**
 * Public /booking route: full guest booking flow entry (no login required).
 * Step 1 collects the trip; submit continues to /booking/vehicles.
 */
const GuestBookingPage = () => (
  <main className="overflow-x-clip bg-white font-editorial-body text-ed-ink">
    <SEO
      title="Book a Cab Online — No Login Needed"
      description="Book your cab in 3 quick steps without signing up: enter trip, choose Sedan/SUV with live fares, confirm. Tamil Nadu-wide service."
      keywords="book cab without login, guest cab booking, one way drop booking, round trip cab booking, one way cab Tamil Nadu, online taxi booking Tamil Nadu"
      path="/booking"
      jsonLd={serviceJsonLd("Guest Cab Booking", "Book your cab in 3 quick steps without signing up: enter trip, choose Sedan/SUV with live fares, confirm.", "TaxiService", "Tamil Nadu", "booking")}
      breadcrumbs={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Book a Cab", path: "/booking" }])}
    />
    <Navbar variant="editorial" />
    <PageHero
      eyebrow="Step 1 of 3 — Your Trip"
      title="Book your ride"
      sub="No login needed. Tell us where you're going — pick your car next."
      img={hero10}
    />

    <section className="relative overflow-hidden bg-white py-[clamp(3.5rem,7vw,6rem)]">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute -right-40 top-10 h-[24rem] w-[24rem] rounded-full bg-ed-parchment/60 blur-[130px]" />
        <div className="absolute -left-40 bottom-0 h-[24rem] w-[24rem] rounded-full bg-ed-parchment/40 blur-[130px]" />
      </div>
      <div className="relative mx-auto w-full max-w-3xl px-6">
        <Link
          to="/"
          className="mb-6 inline-flex items-center gap-1.5 text-sm font-bold text-ed-ink-soft transition-colors duration-200 hover:text-ed-wine"
        >
          <ArrowLeft size={16} /> Back to Home
        </Link>
        <Reveal>
          <div className="rounded-[8px] border-[1.5px] border-ed-ink-soft bg-white p-5 sm:p-8">
            <GuestBookingForm variant="editorial" />
          </div>
        </Reveal>
      </div>
    </section>
    <Footer variant="editorial" />
  </main>
);

export default GuestBookingPage;
