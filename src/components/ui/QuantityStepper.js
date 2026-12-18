"use client";
import { useState } from "react";
import { LuMinus, LuPlus } from "react-icons/lu";

const SIZES = { sm: { btn: "h-7 w-7", box: "h-7 min-w-9 text-sm", input: "h-7 w-11" }, md: { btn: "h-8 w-8", box: "h-8 min-w-10 text-sm", input: "h-8 w-14" } };

/**
 * − [ n ] + control for cart quantities and stock levels.
 * editable: the number can be typed (commits on Enter / blur).  min / max clamp the value.
 * valueClassName: colour the number (e.g. low stock).  label: accessible name, e.g. "Stock".
 */
export default function QuantityStepper({ value, onChange, min = 0, max = Infinity, editable = false, size = "md", label = "Quantity", valueClassName = "text-ink" }) {
  const s = SIZES[size];
  const [draft, setDraft] = useState(null);
  const clamp = (n) => Math.min(max, Math.max(min, n));
  const commit = () => {
    if (draft !== null) { const n = clamp(parseInt(draft, 10) || min); if (n !== value) onChange(n); }
    setDraft(null);
  };
  const btn = "grid cursor-pointer place-items-center bg-surface-3 text-ink-2 hover:text-heading disabled:cursor-not-allowed disabled:opacity-40";
  return (
    <div className="inline-flex items-center overflow-hidden rounded-lg border border-line bg-surface" role="group" aria-label={label}>
      <button type="button" className={`${btn} ${s.btn}`} disabled={value <= min} onClick={() => onChange(clamp(value - 1))} aria-label={`Decrease ${label.toLowerCase()}`}><LuMinus /></button>
      {editable ? (
        <input
          value={draft ?? value} inputMode="numeric" aria-label={label}
          onChange={(e) => setDraft(e.target.value.replace(/\D/g, ""))} onBlur={commit} onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
          className={`${s.input} border-x border-line bg-surface text-center text-sm font-bold outline-none ${valueClassName}`}
        />
      ) : (
        <span className={`grid place-items-center border-x border-line bg-surface px-2 font-semibold ${s.box} ${valueClassName}`} aria-live="polite">{value}</span>
      )}
      <button type="button" className={`${btn} ${s.btn}`} disabled={value >= max} onClick={() => onChange(clamp(value + 1))} aria-label={`Increase ${label.toLowerCase()}`}><LuPlus /></button>
    </div>
  );
}
