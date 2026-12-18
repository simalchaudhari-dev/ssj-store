"use client";
import { useEffect, useRef } from "react";
import { LuCheck, LuMinus } from "react-icons/lu";

/**
 * Custom-styled checkbox (still a real <input>, so it works with forms, keyboard and screen readers).
 * label / hint optional. indeterminate = "some selected" state for a select-all box.
 */
export default function Checkbox({ label, hint, indeterminate = false, className = "", ...props }) {
  const ref = useRef(null);
  useEffect(() => { if (ref.current) ref.current.indeterminate = indeterminate; }, [indeterminate]);

  const box = (
    <span className="relative inline-grid h-[18px] w-[18px] shrink-0 place-items-center">
      <input ref={ref} type="checkbox" className="peer absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed" {...props} />
      <span className="pointer-events-none absolute inset-0 rounded-[5px] border border-slate-400 bg-surface transition peer-checked:border-brand peer-checked:bg-brand peer-indeterminate:border-brand peer-indeterminate:bg-brand peer-focus-visible:ring-2 peer-focus-visible:ring-brand/40 peer-disabled:opacity-50" />
      <LuCheck className="pointer-events-none relative hidden text-[13px] text-white peer-checked:block peer-indeterminate:hidden" />
      <LuMinus className="pointer-events-none relative hidden text-[13px] text-white peer-indeterminate:block" />
    </span>
  );
  if (!label) return box;
  return (
    <label className={`inline-flex cursor-pointer items-start gap-2 text-sm text-ink ${className}`}>
      {box}
      <span className="leading-tight"><span className="font-semibold">{label}</span>{hint && <span className="block text-xs text-mute">{hint}</span>}</span>
    </label>
  );
}
