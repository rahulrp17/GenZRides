import { motion as Motion, useScroll, useSpring } from "framer-motion";

/**
 * Scroll progress rule.
 *
 * The whole app — public site, auth screens and all three dashboards — renders
 * the editorial paper palette, so there is one treatment: a thin wine rule.
 * (It used to switch to a neon green glow on dark routes; that palette is gone.)
 */
const ScrollProgress = () => {
  const { scrollYProgress } = useScroll();

  const progress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 25,
    mass: 0.3,
    restDelta: 0.001,
  });

  return (
    <Motion.div
      style={{ scaleX: progress }}
      className="fixed top-0 left-0 right-0 h-[3px] origin-left z-[9999] bg-ed-wine"
    />
  );
};

export default ScrollProgress;
