import { motion as Motion } from "framer-motion";
import { Car } from "lucide-react";

/**
 * Full-screen boot loader.
 *
 * Editorial paper treatment to match the rest of the app: ink wordmark on
 * canvas, wine accent, hairline track.
 */
export default function Loader() {
  return (
    <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center overflow-hidden bg-ed-canvas font-editorial-body">

      {/* Moving Cab */}
      <Motion.div
        animate={{
          x: [-150, 150, -150],
        }}
        transition={{
          duration: 3,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="mb-8"
      >
        <Car size={70} className="text-ed-wine" strokeWidth={1.5} />
      </Motion.div>

      {/* Logo Text */}
      <Motion.h1
        initial={{ opacity: 0, y: 30 }}
        animate={{
          opacity: 1,
          y: 0,
        }}
        transition={{
          duration: 0.8,
        }}
        className="font-editorial text-5xl font-bold tracking-tight text-ed-ink md:text-7xl"
      >
        GenZRides
      </Motion.h1>

      {/* Tagline */}
      <Motion.p
        initial={{ opacity: 0 }}
        animate={{
          opacity: 1,
        }}
        transition={{
          delay: 0.5,
        }}
        className="mt-4 font-editorial text-lg italic text-ed-ink-soft"
      >
        Reliable • Affordable • Everywhere
      </Motion.p>

      {/* Loading Bar */}
      <div className="mt-8 h-[3px] w-64 overflow-hidden rounded-full bg-ed-rule">
        <Motion.div
          className="h-full bg-ed-wine"
          initial={{ width: 0 }}
          animate={{ width: "100%" }}
          transition={{
            duration: 2.5,
            repeat: Infinity,
          }}
        />
      </div>

      {/* Loading Text */}
      <Motion.p
        animate={{
          opacity: [0.3, 1, 0.3],
        }}
        transition={{
          duration: 1.5,
          repeat: Infinity,
        }}
        className="mt-4 font-editorial-mono text-[11px] uppercase tracking-[0.26em] text-ed-wine"
      >
        Finding your ride…
      </Motion.p>
    </div>
  );
}
