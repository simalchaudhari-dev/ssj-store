"use client";
import { Children, useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { LuCheck, LuChevronDown } from "react-icons/lu";
import FormField from "./FormField";

const SIZES = { sm: "px-2.5 py-1.5 text-sm", md: "px-3 py-2 text-sm" };
const MAX_H = 264;

/* <option> children (or options=[...]) -> [{ value, label, color? }] */
function readOptions(options, children) {
  if (options) return options.map((o) => (typeof o === "object" ? o : { value: String(o), label: String(o) }));
  return Children.toArray(children)
    .filter((c) => c && c.type === "option")
    .map((c) => {
      const label = Children.toArray(c.props.children).map(String).join("");
      return { value: String(c.props.value ?? label), label, disabled: c.props.disabled };
    });
}

/**
 * Custom dropdown (replaces the browser's native select list).
 * Same API as <select>: value / defaultValue, onChange(e) with e.target.value, name (works inside forms), <option> children.
 * Or pass options=[{ value, label, color? }] (color shows a dot, e.g. order status).
 * Props: label / error / hint (wraps in a form field), size "sm" | "md", className (sets the width of the wrapper).
 */
export default function Select({
  label, error, hint, invalid, size = "md", options, className = "", children, name, value, defaultValue, onChange, disabled, placeholder = "Select…", ...rest
}) {
  const list = useMemo(() => readOptions(options, children), [options, children]);
  const [inner, setInner] = useState(defaultValue !== undefined ? String(defaultValue) : list[0]?.value ?? "");
  const current = value !== undefined ? String(value) : inner;
  const selected = list.find((o) => o.value === current);

  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [pos, setPos] = useState(null);
  const btnRef = useRef(null);
  const panelRef = useRef(null);
  const listId = useId();

  const choose = useCallback((o) => {
    if (o.disabled) return;
    if (value === undefined) setInner(o.value);
    onChange?.({ target: { value: o.value, name } });
    setOpen(false);
    btnRef.current?.focus();
  }, [onChange, name, value]);

  const openMenu = () => {
    if (disabled) return;
    setActive(Math.max(0, list.findIndex((o) => o.value === current)));
    setOpen(true);
  };

  // place the panel under (or above) the trigger; it is fixed + portalled so tables and modals never clip it
  useLayoutEffect(() => {
    if (!open || !btnRef.current) return;
    const r = btnRef.current.getBoundingClientRect();
    const need = Math.min(MAX_H, list.length * 38 + 10);
    const up = window.innerHeight - r.bottom < need + 8 && r.top > window.innerHeight - r.bottom;
    const width = Math.max(r.width, 160);
    setPos({
      left: Math.max(8, Math.min(r.left, window.innerWidth - width - 8)),
      width: r.width, minWidth: Math.min(width, window.innerWidth - 16),
      ...(up ? { bottom: window.innerHeight - r.top + 4 } : { top: r.bottom + 4 }),
    });
  }, [open, list.length]);

  useEffect(() => {
    if (!open) return;
    const down = (e) => { if (!panelRef.current?.contains(e.target) && !btnRef.current?.contains(e.target)) setOpen(false); };
    const away = (e) => { if (!panelRef.current?.contains(e.target)) setOpen(false); };
    const width = window.innerWidth;
    const resized = () => { if (window.innerWidth !== width) setOpen(false); }; // ignore height-only changes (mobile address bar)
    document.addEventListener("pointerdown", down);
    window.addEventListener("scroll", away, true);
    window.addEventListener("resize", resized);
    return () => { document.removeEventListener("pointerdown", down); window.removeEventListener("scroll", away, true); window.removeEventListener("resize", resized); };
  }, [open]);

  useEffect(() => { // keep the highlighted option in view
    if (open) panelRef.current?.querySelector('[data-active="true"]')?.scrollIntoView({ block: "nearest" });
  }, [open, active]);

  const onKeyDown = (e) => {
    if (disabled) return;
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) { e.preventDefault(); openMenu(); }
      return;
    }
    const move = (d) => { e.preventDefault(); setActive((a) => { let i = a; do { i = (i + d + list.length) % list.length; } while (list[i].disabled && i !== a); return i; }); };
    if (e.key === "ArrowDown") move(1);
    else if (e.key === "ArrowUp") move(-1);
    else if (e.key === "Home") { e.preventDefault(); setActive(0); }
    else if (e.key === "End") { e.preventDefault(); setActive(list.length - 1); }
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); list[active] && choose(list[active]); }
    else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); setOpen(false); }
    else if (e.key === "Tab") setOpen(false);
    else if (e.key.length === 1) { const i = list.findIndex((o) => o.label.toLowerCase().startsWith(e.key.toLowerCase())); if (i >= 0) setActive(i); }
  };

  const bad = invalid || !!error;
  const dot = (o) => o?.color && <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: o.color }} />;

  const control = (
    <div className={`relative ${className}`}>
      {name && <input type="hidden" name={name} value={current} />}
      <button
        ref={btnRef} type="button" role="combobox" aria-haspopup="listbox" aria-expanded={open} aria-controls={open ? listId : undefined}
        disabled={disabled} onClick={() => (open ? setOpen(false) : openMenu())} onKeyDown={onKeyDown}
        {...(({ required, ...r }) => r)(rest)}
        className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg border bg-surface text-left font-normal text-ink outline-none transition focus-visible:ring-2 disabled:cursor-not-allowed disabled:bg-surface-3 disabled:opacity-60 ${SIZES[size]} ${
          bad ? "border-red-500 focus-visible:ring-red-200" : open ? "border-brand ring-2 ring-brand/20" : "border-line hover:border-slate-400 focus-visible:border-brand focus-visible:ring-brand/20"}`}
      >
        <span className="flex min-w-0 items-center gap-2">{dot(selected)}<span className={`truncate ${selected ? "" : "text-slate-400"}`}>{selected ? selected.label : placeholder}</span></span>
        <LuChevronDown className={`shrink-0 text-mute transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && pos && createPortal(
        <div
          ref={panelRef} id={listId} role="listbox" style={{ position: "fixed", zIndex: 120, maxHeight: MAX_H, ...pos }}
          className="dialog-pop overflow-y-auto rounded-xl border border-line bg-surface p-1 shadow-xl print:hidden"
        >
          {list.map((o, i) => {
            const isSel = o.value === current;
            return (
              <div
                key={o.value} role="option" aria-selected={isSel} aria-disabled={o.disabled || undefined} data-active={i === active}
                onMouseEnter={() => setActive(i)} onClick={() => choose(o)}
                className={`flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm ${o.disabled ? "cursor-not-allowed opacity-40" : ""} ${i === active ? "bg-surface-3" : ""} ${isSel ? "font-semibold text-heading" : "text-ink"}`}
              >
                {dot(o)}<span className="flex-1 truncate">{o.label}</span>{isSel && <LuCheck className="shrink-0 text-brand" />}
              </div>
            );
          })}
        </div>,
        document.body,
      )}
    </div>
  );

  return label || error || hint ? <FormField label={label} error={error} hint={hint} required={rest.required}>{control}</FormField> : control;
}
