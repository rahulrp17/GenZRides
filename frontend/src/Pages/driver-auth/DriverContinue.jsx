import React from 'react';
import { Link, Navigate } from 'react-router-dom';
import { motion as Motion } from 'framer-motion';
import { Car, Shield, Clock, Banknote, ChevronRight, Star, MapPin } from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import SEO from '../../components/SEO';
import { hero10 } from '../../assets/images';

const benefits = [
  { icon: Banknote, title: 'Earn More', desc: 'Competitive fares with tips and bonuses. Cash out anytime.' },
  { icon: Clock, title: 'Flexible Hours', desc: 'Drive when you want. No fixed shifts. Be your own boss.' },
  { icon: Shield, title: 'Safe & Secure', desc: 'GPS tracking, SOS support, and insurance coverage on every ride.' },
  { icon: Star, title: 'Top Rated', desc: 'Build your reputation. Higher ratings = more ride requests.' },
];

const requirements = [
  'Valid driving license (2+ years)',
  'Aadhaar card for identity verification',
  'Vehicle registration (RC book)',
  'Vehicle insurance certificate',
  'Profile photo',
];

const steps = [
  { num: '01', title: 'Register', desc: 'Create your driver account in minutes' },
  { num: '02', title: 'Submit Documents', desc: 'Upload your license, RC, and Aadhaar' },
  { num: '03', title: 'Get Approved', desc: 'Our team verifies your documents' },
  { num: '04', title: 'Start Earning', desc: 'Go online and accept ride requests' },
];

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
};

const DriverContinue = () => {
  const { user } = useAuth();

  if (user) {
    if (user.role === 'driver') return <Navigate to="/driver" replace />;
    if (user.role === 'admin') return <Navigate to="/admin" replace />;
  }

  return (
    <div className="overflow-x-clip bg-ed-canvas font-editorial-body text-ed-ink">
      <SEO title="Drive With Us" description="Earn driving with GenZRides. Flexible hours, fair commission, weekly payouts." path="/driver/continue" noindex />

      {/* Hero — photo panel, so it keeps its own dark scrim */}
      <section className="relative overflow-hidden bg-ed-ink">
        <img
          src={hero10}
          alt=""
          aria-hidden
          className="absolute inset-0 h-full w-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/65 to-black/90" />

        <div className="relative mx-auto max-w-6xl px-4 pt-32 pb-20 sm:px-6">
          <Motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }} className="text-center">
            <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5">
              <Car size={16} className="text-white/80" />
              <span className="font-editorial-mono text-[11px] uppercase tracking-[0.22em] text-white/85">
                Drive with GenZRides
              </span>
            </span>

            <h1 className="mx-auto mb-6 max-w-3xl font-editorial text-4xl leading-[1.05] font-bold text-white md:text-6xl">
              Turn your car into{' '}
              <span className="italic text-ed-gold">a money-making machine</span>
            </h1>

            <p className="mx-auto mb-10 max-w-2xl text-base leading-[1.75] text-white/75 sm:text-lg">
              Join thousands of drivers earning on their own schedule. Flexible hours,
              competitive pay, and full support — all you need is a car and a license.
            </p>

            <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link
                to="/driver/register"
                className="group inline-flex items-center gap-2 rounded-[6px] bg-ed-wine px-6 py-3.5 text-sm font-bold text-white transition-colors hover:bg-white hover:text-ed-ink sm:px-8 sm:text-base"
              >
                Continue to Driver Registration
                <ChevronRight size={20} className="transition-transform group-hover:translate-x-1" />
              </Link>
              <Link
                to="/driver/login"
                className="inline-flex items-center gap-2 rounded-[6px] border border-white/30 px-6 py-3.5 text-sm font-semibold text-white/85 transition-colors hover:border-white hover:text-white sm:px-8 sm:text-base"
              >
                Already registered? Login
              </Link>
            </div>
          </Motion.div>
        </div>
      </section>

      {/* Benefits */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <Motion.div {...fadeUp} className="mb-14 text-center">
          <p className="mb-3 font-editorial-mono text-[11px] uppercase tracking-[0.25em] text-ed-wine">
            The Upside
          </p>
          <h2 className="font-editorial text-3xl font-bold text-ed-ink md:text-4xl">Why drive with us?</h2>
          <p className="mt-3 text-base text-ed-ink-soft">Everything you need to succeed as a driver</p>
        </Motion.div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {benefits.map((b, i) => (
            <Motion.div
              key={b.title}
              {...fadeUp}
              transition={{ delay: i * 0.1 }}
              className="rounded-[8px] border border-ed-rule bg-white p-6 transition-colors hover:border-ed-wine/40"
            >
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-[6px] border border-ed-rule bg-ed-parchment">
                <b.icon size={24} className="text-ed-wine" />
              </div>
              <h3 className="mb-2 font-editorial text-lg font-bold text-ed-ink">{b.title}</h3>
              <p className="text-sm leading-[1.7] text-ed-ink-soft">{b.desc}</p>
            </Motion.div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="border-t border-ed-rule">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <Motion.div {...fadeUp} className="mb-14 text-center">
            <p className="mb-3 font-editorial-mono text-[11px] uppercase tracking-[0.25em] text-ed-wine">
              The Process
            </p>
            <h2 className="font-editorial text-3xl font-bold text-ed-ink md:text-4xl">How it works</h2>
            <p className="mt-3 text-base text-ed-ink-soft">Get started in 4 simple steps</p>
          </Motion.div>

          <div className="grid gap-5 md:grid-cols-4">
            {steps.map((s, i) => (
              <Motion.div
                key={s.num}
                {...fadeUp}
                transition={{ delay: i * 0.1 }}
                className="rounded-[8px] border border-ed-rule bg-white p-6 transition-colors hover:border-ed-wine/40"
              >
                <div className="mb-4 font-editorial text-5xl font-bold leading-none text-ed-wine/25">
                  {s.num}
                </div>
                <h3 className="mb-2 font-editorial text-lg font-bold text-ed-ink">{s.title}</h3>
                <p className="text-sm leading-[1.7] text-ed-ink-soft">{s.desc}</p>
              </Motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Requirements */}
      <section className="border-t border-ed-rule">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-20 sm:px-6 md:grid-cols-2">
          <Motion.div initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
            <h2 className="mb-5 font-editorial text-3xl font-bold text-ed-ink md:text-4xl">What you&apos;ll need</h2>
            <p className="mb-8 text-base leading-[1.75] text-ed-ink-soft">
              Make sure you have these documents ready before starting registration.
            </p>
            <div className="space-y-4">
              {requirements.map((r, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-emerald-200 bg-emerald-50">
                    <svg className="h-3.5 w-3.5 text-emerald-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <span className="text-ed-ink">{r}</span>
                </div>
              ))}
            </div>
          </Motion.div>

          <Motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="rounded-[8px] border border-ed-rule bg-ed-parchment p-8"
          >
            <div className="mb-5 flex items-center gap-3">
              <MapPin size={24} className="text-ed-wine" />
              <h3 className="font-editorial text-xl font-bold text-ed-ink">Service Areas</h3>
            </div>
            <p className="mb-4 text-sm leading-[1.75] text-ed-ink-soft">
              We operate across major cities and towns. During registration, you can select
              your preferred service area.
            </p>
            <div className="flex flex-wrap gap-2">
              {['Tamil Nadu', 'Bangalore', 'Puducherry', 'Kerala'].map((city) => (
                <span key={city} className="rounded-full border border-ed-rule bg-white px-3 py-1 text-sm font-semibold text-ed-ink">
                  {city}
                </span>
              ))}
            </div>
          </Motion.div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
        <Motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="rounded-[8px] border border-ed-rule bg-ed-parchment p-8 text-center sm:p-12"
        >
          <h2 className="mb-4 font-editorial text-3xl font-bold text-ed-ink md:text-4xl">Ready to start earning?</h2>
          <p className="mx-auto mb-8 max-w-xl text-base leading-[1.75] text-ed-ink-soft">
            Join our growing network of drivers. Sign up today and start making money on your own schedule.
          </p>
          <Link
            to="/driver/register"
            className="inline-flex items-center gap-2 rounded-[6px] bg-ed-wine px-8 py-4 text-base font-bold text-white transition-colors hover:bg-ed-ink"
          >
            Get Started Now
            <ChevronRight size={20} />
          </Link>
        </Motion.div>
      </section>
    </div>
  );
};

export default DriverContinue;
