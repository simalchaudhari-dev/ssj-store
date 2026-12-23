"use client";
import dynamic from "next/dynamic";
import { useMediaQuery } from "@/lib/useMediaQuery";

// WebGL glow from React Bits: loaded in the browser only
const Aurora = dynamic(() => import("../reactbits/Aurora"), { ssr: false });

/**
 * Animated aurora glow that fills its parent. The parent must be `relative isolate overflow-hidden` and have a dark / brand background.
 * Stands still for visitors who asked for reduced motion.
 */
export default function AuroraBackdrop({ opacity = 0.7, colorStops = ["#0a5b63", "#2fd3c9", "#f5b50a"], height = 0.65, amplitude = 1.1, speed = 0.7, className = "" }) {
  const reduceMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  return (
    <div className={`pointer-events-none absolute inset-0 -z-10 ${className}`} style={{ opacity }} aria-hidden="true">
      <Aurora colorStops={colorStops} amplitude={amplitude} blend={0.7} speed={speed} height={height} glow={0.8} mouseInteraction={false} paused={reduceMotion} />
    </div>
  );
}
