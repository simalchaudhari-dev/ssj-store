"use client";
import { useRef } from "react";
import FormField from "./FormField";

/**
 * One-time-code input: a row of single-digit boxes.
 * Typing moves to the next box, Backspace goes back, arrow keys move, and pasting a code (or the autofill
 * suggestion from the phone / browser) fills every box. value is a string of digits; onChange gets the new string.
 */
export default function OtpInput({ value = "", onChange, length = 6, label, error, hint, autoFocus = false, disabled = false }) {
  const refs = useRef([]);
  const digits = Array.from({ length }, (_, i) => value[i] || "");

  const focus = (i) => { const el = refs.current[Math.max(0, Math.min(length - 1, i))]; el?.focus(); el?.select(); };
  const commit = (arr) => onChange(arr.join("").replace(/\D/g, "").slice(0, length));

  const onInput = (i, raw) => {
    const d = raw.replace(/\D/g, "");
    if (!d) return;
    const arr = [...digits];
    if (d.length > 1) { // paste / autofill into one box
      d.slice(0, length - i).split("").forEach((ch, k) => { arr[i + k] = ch; });
      commit(arr);
      focus(i + d.length);
      return;
    }
    arr[i] = d;
    commit(arr);
    if (i < length - 1) focus(i + 1);
  };

  const onKeyDown = (i, e) => {
    if (e.key === "Backspace") {
      e.preventDefault();
      const arr = [...digits];
      if (arr[i]) { arr[i] = ""; onChange(arr.join("")); }
      else if (i > 0) { arr[i - 1] = ""; onChange(arr.join("")); focus(i - 1); }
    } else if (e.key === "ArrowLeft") { e.preventDefault(); focus(i - 1); }
    else if (e.key === "ArrowRight") { e.preventDefault(); focus(i + 1); }
  };

  const onPaste = (e) => {
    const d = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, length);
    if (!d) return;
    e.preventDefault();
    onChange(d);
    focus(d.length >= length ? length - 1 : d.length);
  };

  const box = (
    <div className="flex justify-between gap-2" onPaste={onPaste} role="group" aria-label={label || "One-time code"}>
      {digits.map((d, i) => (
        <input
          key={i}
          ref={(el) => { refs.current[i] = el; }}
          value={d}
          onChange={(e) => onInput(i, e.target.value)}
          onKeyDown={(e) => onKeyDown(i, e)}
          onFocus={(e) => e.target.select()}
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={length}
          autoComplete={i === 0 ? "one-time-code" : "off"}
          autoFocus={autoFocus && i === 0}
          disabled={disabled}
          aria-label={`Digit ${i + 1} of ${length}`}
          aria-invalid={!!error}
          className={`h-14 w-full min-w-0 rounded-xl border bg-surface text-center text-2xl font-extrabold text-heading outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/30 disabled:opacity-60 sm:h-16 ${error ? "border-danger" : d ? "border-brand" : "border-line"}`}
        />
      ))}
    </div>
  );
  return label || error || hint ? <FormField label={label} error={error} hint={hint}>{box}</FormField> : box;
}
