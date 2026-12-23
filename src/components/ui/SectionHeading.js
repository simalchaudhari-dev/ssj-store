"use client";
import { useTheme } from "@/lib/ThemeContext";
import ShinyText from "../reactbits/ShinyText";

export default function SectionHeading({ eyebrow, title, text, center, light }) {
  const { theme } = useTheme();
  const brand = theme === "dark" ? "#2bb5c1" : "#0e7c86"; // ShinyText needs a real colour value, not a CSS variable
  return (
    <div className={`mb-8 ${center ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}`}>
      {eyebrow && <div className="mb-1 text-sm font-bold uppercase tracking-wider"><ShinyText text={eyebrow} color={light ? "#f5b50a" : brand} shineColor={light ? "#ffffff" : "#f5b50a"} speed={3.5} /></div>}
      <h2 className={`text-2xl font-extrabold sm:text-3xl ${light ? "text-white" : "text-heading"}`}>{title}</h2>
      {text && <p className={`mt-2 ${light ? "text-white/80" : "text-mute"}`}>{text}</p>}
    </div>
  );
}
