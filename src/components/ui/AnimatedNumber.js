"use client";
import { useEffect, useRef, useState } from "react";
import { animate } from "motion/react";
import { useMediaQuery } from "@/lib/useMediaQuery";

/** A number that rolls up to its value (used for rupee amounts, formatted the Indian way: ₹2,24,263). */
export default function AnimatedNumber({ value, prefix = "", duration = 1.2 }) {
  const reduceMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const [shown, setShown] = useState(reduceMotion ? value : 0);
  const from = useRef(0);

  useEffect(() => {
    if (reduceMotion) { setShown(value); return undefined; }
    const controls = animate(from.current, value, { duration, ease: "easeOut", onUpdate: (v) => { from.current = v; setShown(v); } });
    return () => controls.stop();
  }, [value, duration, reduceMotion]);

  return <>{prefix}{Math.round(shown).toLocaleString("en-IN")}</>;
}
