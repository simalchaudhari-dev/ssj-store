"use client";
import { LuTrendingDown, LuTrendingUp } from "react-icons/lu";
import { useTheme } from "@/lib/ThemeContext";
import AnimatedNumber from "../ui/AnimatedNumber";
import CountUp from "../reactbits/CountUp";
import SpotlightCard from "../reactbits/SpotlightCard";

/*
 * KPI tile with a pointer-following spotlight (React Bits). Pass `to` (a number) to make the value count up,
 * add `money` for rupee amounts; otherwise `value` is shown as it is.
 * delta: % change vs previous period (null = not comparable). Icon + sign + label, not colour alone.
 */
export default function StatCard({ icon: Icon, label, value, to, money = false, tone = "text-brand bg-brand/10", delta = null, deltaLabel, onClick, className = "" }) {
  const { theme } = useTheme();
  const clickable = typeof onClick === "function";
  return (
    <SpotlightCard
      theme={theme} spotlightColor="#14949f" intensity={theme === "dark" ? 0.2 : 0.3}
      style={{ "--spotlight-card-surface": "var(--color-surface)", "--spotlight-card-border": "var(--color-line)" }}
      className={`flex w-full flex-col items-start gap-2 p-3 text-left sm:flex-row sm:items-center sm:gap-3 sm:p-4 ${clickable ? "cursor-pointer" : ""} ${className}`}
      {...(clickable ? { role: "button", tabIndex: 0, onClick, onKeyDown: (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onClick(); } } } : {})}
    >
      <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl text-xl sm:h-12 sm:w-12 sm:text-2xl ${tone}`}><Icon /></span>
      <div className="min-w-0">
        <small className="block truncate text-mute">{label}</small>
        <b className="block text-xl leading-tight text-heading sm:text-2xl">
          {typeof to !== "number" ? value : money ? <AnimatedNumber value={to} prefix="₹" /> : <CountUp to={to} duration={1.2} />}
        </b>
        {delta !== null && (
          <span className={`mt-0.5 inline-flex items-center gap-1 text-xs font-semibold ${delta >= 0 ? "text-success" : "text-danger"}`}>
            {delta >= 0 ? <LuTrendingUp /> : <LuTrendingDown />}{delta >= 0 ? "+" : ""}{delta}% {deltaLabel}
          </span>
        )}
      </div>
    </SpotlightCard>
  );
}
