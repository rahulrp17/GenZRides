import React from "react";
import { motion as Motion } from "framer-motion";

export const Reveal = ({ children, delay = 0, y = 16, className = "" }) => (
  <Motion.div
    initial={{ opacity: 0, y }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "-80px" }}
    transition={{ duration: 0.42, delay, ease: "easeOut" }}
    className={className}
  >
    {children}
  </Motion.div>
);

export const SectionHeading = ({ eyebrow, title, sub, align = "left" }) => {
  const alignCls = align === "center" ? "text-center mx-auto" : "text-left";
  return (
    <Reveal className={`max-w-3xl ${alignCls} mb-10 md:mb-14`}>
      {eyebrow && (
        <span className="inline-flex items-center gap-3 font-editorial-mono text-[11px] font-medium uppercase tracking-[0.28em] text-ed-wine">
          <span aria-hidden className="h-px w-8 bg-ed-wine" />
          {eyebrow}
        </span>
      )}
      <h2 className="mt-4 font-editorial text-[2.25rem] font-bold leading-[1.15] tracking-[-0.02em] text-ed-ink sm:text-[2.5rem]">
        {title}
      </h2>
      {sub && (
        <p className="mt-4 max-w-[68ch] font-editorial-body text-[16px] leading-[1.7] text-ed-ink-soft">
          {sub}
        </p>
      )}
      <div aria-hidden className="mt-6 h-px w-full bg-ed-rule" />
    </Reveal>
  );
};

// Editorial sections sit on flat paper — keep a barely-there warm wash
// instead of the old neon glow blobs.
export const GlowBlobs = () => (
  <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
    <div className="absolute -left-32 -top-32 h-[28rem] w-[28rem] rounded-full bg-ed-parchment/50 blur-[130px]" />
    <div className="absolute -bottom-32 -right-32 h-[30rem] w-[30rem] rounded-full bg-ed-parchment/40 blur-[140px]" />
  </div>
);
