"use client";
import { useMediaQuery } from "@/lib/useMediaQuery";
import ScrollVelocity from "../reactbits/ScrollVelocity";

/* A gold ribbon, slightly tilted, with big words that slide sideways and speed up while you scroll (React Bits ScrollVelocity). */
export default function TextRibbon() {
  const reduceMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  return (
    <div className="relative z-10 -mt-7 overflow-x-clip py-5" aria-hidden="true">
      <div className="-rotate-1 scale-x-[1.04] overflow-hidden bg-gold py-3 shadow-xl">
        <ScrollVelocity
          texts={["CEMENT ✦ STEEL ✦ PIPES ✦ ROOFING ✦ WATER TANKS ✦ PUMPS ✦ GENERATORS ✦ FARM MACHINERY ✦"]}
          velocity={reduceMotion ? 0 : 55} numCopies={4} className="font-heading text-2xl uppercase tracking-widest text-neutral-900 sm:text-3xl"
        />
      </div>
    </div>
  );
}
