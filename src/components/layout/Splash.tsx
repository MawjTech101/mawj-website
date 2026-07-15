"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { LogoMark } from "./LogoMark";

// Full-screen loading splash shown once on initial page load. It plays the same
// left-to-right wave-draw animation as the navbar logo, centered, then fades out.
export function Splash() {
  const [done, setDone] = useState(false);

  useEffect(() => {
    // Wave draw is 1.1s; hold briefly, then dismiss.
    const timer = setTimeout(() => setDone(true), 1900);
    return () => clearTimeout(timer);
  }, []);

  // Lock scroll while the splash is up
  useEffect(() => {
    if (done) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [done]);

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          key="mawj-splash"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6, ease: "easeInOut" }}
          className="fixed inset-0 z-[200] flex items-center justify-center bg-mawj-dark"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
          >
            <LogoMark waveOnly className="w-[120px] md:w-[150px] h-auto" />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
