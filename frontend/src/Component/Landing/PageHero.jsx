import React from "react";
import { motion as Motion } from "framer-motion";

/**
 * Shared editorial page hero for public pages.
 * Matches the landing "Editorial Contemporâneo" system: white canvas,
 * wine eyebrow rule, Playfair display type, framed image plate.
 * Pure presentation — no logic.
 */
const PageHero = ({ eyebrow, title, sub, img, caption }) => (
  <section className="relative overflow-hidden border-b border-ed-rule bg-white pt-28 pb-14 text-ed-ink md:pt-36 md:pb-20">
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <div className="absolute -right-40 -top-40 h-[26rem] w-[26rem] rounded-full bg-ed-parchment/60 blur-[130px]" />
      <div className="absolute -bottom-40 -left-40 h-[24rem] w-[24rem] rounded-full bg-ed-parchment/40 blur-[130px]" />
    </div>

    <div className="relative mx-auto grid w-full max-w-[1280px] grid-cols-1 items-center gap-10 px-6 lg:grid-cols-12 lg:gap-12">
      <Motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className={img ? "lg:col-span-7" : "lg:col-span-12"}
      >
        {eyebrow && (
          <span className="inline-flex items-center gap-3 font-editorial-mono text-[11px] font-medium uppercase tracking-[0.28em] text-ed-wine">
            <span aria-hidden className="h-px w-8 bg-ed-wine" />
            {eyebrow}
          </span>
        )}
        <h1 className="mt-4 font-editorial text-[clamp(2.1rem,4.4vw,3.4rem)] font-bold leading-[1.1] tracking-[-0.02em] text-ed-ink">
          {title}
        </h1>
        {sub && (
          <p className="mt-5 max-w-[62ch] font-editorial-body text-[16px] leading-[1.7] text-ed-ink-soft">
            {sub}
          </p>
        )}
        {caption && (
          <p className="mt-6 font-editorial-mono text-[10px] uppercase tracking-[0.2em] text-ed-ink-soft/50">
            {caption}
          </p>
        )}
      </Motion.div>

      {img && (
        <Motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1, ease: "easeOut" }}
          className="lg:col-span-5"
        >
          <div className="relative">
            <div
              aria-hidden
              className="absolute -right-2 -top-2 h-full w-full rounded-[8px] border border-ed-rule"
            />
            <div className="relative overflow-hidden rounded-[8px] border-[1.5px] border-ed-ink-soft bg-ed-parchment">
              <img
                src={img}
                alt=""
                aria-hidden
                decoding="async"
                className="h-[220px] w-full object-cover sm:h-[280px] lg:h-[300px]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ed-ink/45 via-transparent to-transparent" />
            </div>
          </div>
        </Motion.div>
      )}
    </div>
  </section>
);

export default PageHero;
