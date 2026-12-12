import { motion as Motion } from "framer-motion";
import { Car, CarFront, CheckCircle2 } from "lucide-react";
import { Reveal, SectionHeading } from "../Landing/Reveal";

const rows = [
  { label: "One Way Drop", sedan: "₹15 /Per Km", suv: "₹20 /Per Km" },
  { label: "Round Trip Per Day", sedan: "₹14 /Per Km", suv: "₹19 /Per Km" },
  { label: "Driver Bata", sedan: "₹400", suv: "₹400" },
];

const fadeIn = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0 },
};

const FarePricing = () => {
  return (
    <section className="relative overflow-hidden bg-ed-parchment py-[clamp(4rem,8vw,8rem)]">
      <div className="relative mx-auto w-full max-w-[1280px] px-6">
        <SectionHeading
          eyebrow="Transparent Pricing"
          title="Fares that read plainly"
          sub="Short drop or long round trip, the rate card is the same one our booking engine uses. No surge, no fine print."
        />

        {/* Desktop / tablet table */}
        <div className="relative hidden w-full overflow-hidden rounded-[8px] border border-ed-rule bg-white md:block">
          <div className="grid grid-cols-3 border-b border-ed-rule bg-ed-wine ">
            <div className="px-5 py-4 font-editorial-mono text-[11px] font-bold uppercase tracking-[0.18em] text-white">
              Vehicle Type
            </div>
            <div className="flex items-center justify-center gap-2 border-l border-ed-rule px-5 py-4 font-editorial-mono text-[11px] font-bold uppercase tracking-[0.18em] text-white">
              <Car size={15} className="text-red-300" />
              Sedan
            </div>
            <div className="flex items-center justify-center gap-2 border-l border-ed-rule px-5 py-4 font-editorial-mono text-[11px] font-bold uppercase tracking-[0.18em] text-white">
              <CarFront size={15} className="text-red-300" />
              SUV
            </div>
          </div>

          {rows.map((row, idx) => (
            <Motion.div
              key={row.label}
              className="grid grid-cols-3 border-b border-ed-rule last:border-0"
              variants={fadeIn}
              initial="hidden"
              whileInView="visible"
              transition={{ delay: 0.08 + idx * 0.06, duration: 0.42 }}
              viewport={{ once: true, amount: 0.2 }}
            >
              <div className="px-5 py-5 font-editorial-body text-sm font-bold text-ed-ink">
                {row.label}
              </div>
              <div className="flex items-center justify-center gap-2 border-l border-ed-rule px-5 py-5 font-editorial-mono text-sm tabular-nums text-ed-ink-soft">
                <CheckCircle2 size={14} className="shrink-0 text-ed-navy" />
                {row.sedan}
              </div>
              <div className="flex items-center justify-center gap-2 border-l border-ed-rule px-5 py-5 font-editorial-mono text-sm tabular-nums text-ed-ink-soft">
                <CheckCircle2 size={14} className="shrink-0 text-ed-navy" />
                {row.suv}
              </div>
            </Motion.div>
          ))}
        </div>

        {/* Mobile cards */}
        <div className="relative space-y-4 md:hidden">
          {rows.map((row, idx) => (
            <Motion.div
              key={row.label}
              className="rounded-[8px] border border-ed-rule bg-white p-5"
              variants={fadeIn}
              initial="hidden"
              whileInView="visible"
              transition={{ delay: 0.06 + idx * 0.06, duration: 0.42 }}
              viewport={{ once: true, amount: 0.2 }}
            >
              <p className="font-editorial text-base font-bold text-ed-ink">
                {row.label}
              </p>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <div className="rounded-[6px] border border-ed-rule bg-ed-parchment px-3 py-3 text-center">
                  <p className="mb-1 flex items-center justify-center gap-1.5 font-editorial-mono text-[10px] font-medium uppercase tracking-[0.14em] text-ed-ink-soft">
                    <Car size={12} className="text-ed-navy" /> Sedan
                  </p>
                  <p className="flex items-center justify-center gap-1.5 font-editorial-mono text-sm tabular-nums text-ed-ink">
                    <CheckCircle2 className="shrink-0 text-ed-navy" size={13} />
                    {row.sedan}
                  </p>
                </div>
                <div className="rounded-[6px] border border-ed-rule bg-ed-parchment px-3 py-3 text-center">
                  <p className="mb-1 flex items-center justify-center gap-1.5 font-editorial-mono text-[10px] font-medium uppercase tracking-[0.14em] text-ed-ink-soft">
                    <CarFront size={12} className="text-ed-navy" /> SUV
                  </p>
                  <p className="flex items-center justify-center gap-1.5 font-editorial-mono text-sm tabular-nums text-ed-ink">
                    <CheckCircle2 className="shrink-0 text-ed-navy" size={13} />
                    {row.suv}
                  </p>
                </div>
              </div>
            </Motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FarePricing;
