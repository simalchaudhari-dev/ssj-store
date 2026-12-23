"use client";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { LuChevronDown } from "react-icons/lu";
import Checkbox from "./Checkbox";
import FormField from "./FormField";

const SIZES = { sm: "px-2.5 py-1.5 text-sm", md: "px-3 py-2 text-sm" };
const MAX_H = 320;

/**
 * Dropdown where several options can be ticked at once (same look as <Select>).
 * options: [{ value, label, count? }]   value: array of selected values   onChange(newArray)
 * placeholder: shown when nothing is ticked (e.g. "All categories").  label / error / hint wrap it in a form field.
 * The list stays open while you tick; close it with Done, Escape, or by tapping outside.
 */
export default function MultiSelect({ options, value = [], onChange, placeholder = "Select…", label, error, hint, size = "md", className = "", disabled = false, "aria-label": ariaLabel }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [pos, setPos] = useState(null);
  const btnRef = useRef(null);
  const panelRef = useRef(null);
  const listId = useId();

  const chosen = options.filter((o) => value.includes(o.value));
  const summary = chosen.length === 0 ? "" : chosen.length === 1 ? chosen[0].label : chosen.length === 2 ? `${chosen[0].label}, ${chosen[1].label}` : `${chosen[0].label} +${chosen.length - 1} more`;

  const toggle = (v) => onChange(value.includes(v) ? value.filter((x) => x !== v) : [...value, v]);

  // fixed + portalled panel, so sticky bars and tables never clip it
  useLayoutEffect(() => {
    if (!open || !btnRef.current) return;
    const r = btnRef.current.getBoundingClientRect();
    const need = Math.min(MAX_H, options.length * 40 + 64);
    const up = window.innerHeight - r.bottom < need + 8 && r.top > window.innerHeight - r.bottom;
    const width = Math.max(r.width, 220);
    setPos({
      left: Math.max(8, Math.min(r.left, window.innerWidth - width - 8)),
      width: Math.min(width, window.innerWidth - 16),
      ...(up ? { bottom: window.innerHeight - r.top + 4 } : { top: r.bottom + 4 }),
    });
  }, [open, options.length]);

  useEffect(() => {
    if (!open) return undefined;
    const down = (e) => { if (!panelRef.current?.contains(e.target) && !btnRef.current?.contains(e.target)) setOpen(false); };
    const away = (e) => { if (!panelRef.current?.contains(e.target)) setOpen(false); };
    const width = window.innerWidth;
    const resized = () => { if (window.innerWidth !== width) setOpen(false); }; // ignore height-only changes (mobile address bar)
    document.addEventListener("pointerdown", down);
    window.addEventListener("scroll", away, true);
    window.addEventListener("resize", resized);
    return () => { document.removeEventListener("pointerdown", down); window.removeEventListener("scroll", away, true); window.removeEventListener("resize", resized); };
  }, [open]);

  useEffect(() => { if (open) panelRef.current?.querySelector('[data-active="true"]')?.scrollIntoView({ block: "nearest" }); }, [open, active]);

  const onKeyDown = (e) => {
    if (disabled) return;
    if (!open) { if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) { e.preventDefault(); setActive(0); setOpen(true); } return; }
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => (a + 1) % options.length); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => (a - 1 + options.length) % options.length); }
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); options[active] && toggle(options[active].value); }
    else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); setOpen(false); }
    else if (e.key === "Tab") setOpen(false);
  };

  const bad = !!error;
  const control = (
    <div className={`relative ${className}`}>
      <button
        ref={btnRef} type="button" role="combobox" aria-haspopup="listbox" aria-expanded={open} aria-controls={open ? listId : undefined} aria-label={ariaLabel}
        disabled={disabled} onClick={() => { setActive(0); setOpen((o) => !o); }} onKeyDown={onKeyDown}
        className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg border bg-surface text-left font-normal text-ink outline-none transition focus-visible:ring-2 disabled:cursor-not-allowed disabled:opacity-60 ${SIZES[size]} ${
          bad ? "border-red-500 focus-visible:ring-red-200" : open ? "border-brand ring-2 ring-brand/20" : "border-line hover:border-slate-400 focus-visible:border-brand focus-visible:ring-brand/20"}`}
      >
        <span className={`truncate ${summary ? "" : "text-mute"}`}>{summary || placeholder}</span>
        <span className="flex shrink-0 items-center gap-1.5">
          {chosen.length > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-brand px-1.5 text-xs font-bold text-white">{chosen.length}</span>}
          <LuChevronDown className={`text-mute transition-transform ${open ? "rotate-180" : ""}`} />
        </span>
      </button>

      {open && pos && createPortal(
        <div ref={panelRef} id={listId} role="listbox" aria-multiselectable="true" style={{ position: "fixed", zIndex: 120, ...pos }}
          className="dialog-pop overflow-hidden rounded-xl border border-line bg-surface shadow-xl print:hidden">
          <div className="flex items-center justify-between border-b border-line px-3 py-2 text-xs">
            <span className="font-semibold text-mute">{chosen.length ? `${chosen.length} selected` : "Select one or more"}</span>
            <button type="button" disabled={!chosen.length} onClick={() => onChange([])} className="cursor-pointer font-bold text-brand disabled:cursor-default disabled:opacity-40">Clear</button>
          </div>
          <div className="overflow-y-auto p-1" style={{ maxHeight: MAX_H - 88 }}>
            {options.map((o, i) => {
              const on = value.includes(o.value);
              return (
                <div key={o.value} role="option" aria-selected={on} data-active={i === active} onMouseEnter={() => setActive(i)} onClick={() => toggle(o.value)}
                  className={`flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-sm ${i === active ? "bg-surface-3" : ""} ${on ? "font-semibold text-heading" : "text-ink"}`}>
                  <Checkbox checked={on} readOnly tabIndex={-1} aria-hidden="true" onChange={() => {}} className="pointer-events-none" />
                  <span className="flex-1 truncate">{o.label}</span>
                  {o.count !== undefined && <span className="rounded-full bg-surface-3 px-2 text-xs text-mute">{o.count}</span>}
                </div>
              );
            })}
          </div>
          <div className="border-t border-line p-2">
            <button type="button" onClick={() => setOpen(false)} className="w-full cursor-pointer rounded-lg bg-brand py-2 text-sm font-semibold text-white hover:brightness-95">Done</button>
          </div>
        </div>,
        document.body,
      )}
    </div>
  );

  return label || error || hint ? <FormField label={label} error={error} hint={hint}>{control}</FormField> : control;
}
