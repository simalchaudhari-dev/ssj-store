"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { LuChevronLeft, LuChevronRight } from "react-icons/lu";

/**
 * One component for every tab / filter / segmented control.
 * items: [{ key, label?, count?, icon?, dot?, ariaLabel? }]   value: active key   onChange(key)
 * variant:
 *   "pill"    - separate rounded buttons (account tabs, order status filters)
 *   "segment" - one grey track with a white active chip (range switch, chart view, status stepper)
 *   "list"    - vertical list on desktop, scrolling chips on phones (category filter)
 * toggle: clicking the active item clears it (onChange("")), like a filter chip.
 * size: "md" | "sm" (segment only)
 * arrows: rows that scroll sideways (pill, and list on phones) show small < > buttons when there is more to see. Default on; arrows={false} turns them off.
 */
export default function Tabs({ items, value, onChange, variant = "pill", toggle = false, size = "md", label, arrows = true, className = "" }) {
  const scroller = useRef(null);
  const [edge, setEdge] = useState({ left: false, right: false });
  const scrolls = arrows && variant !== "segment";

  const measure = useCallback(() => {
    const el = scroller.current;
    if (!el) return;
    setEdge({ left: el.scrollLeft > 4, right: el.scrollLeft + el.clientWidth < el.scrollWidth - 4 });
  }, []);
  useEffect(() => {
    const el = scroller.current;
    if (!scrolls || !el) return undefined;
    measure();
    el.addEventListener("scroll", measure, { passive: true });
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => { el.removeEventListener("scroll", measure); ro.disconnect(); };
  }, [scrolls, measure, items.length]);
  const nudge = (dir) => scroller.current?.scrollBy({ left: dir * scroller.current.clientWidth * 0.7, behavior: "smooth" });

  const pick = (k) => onChange(toggle && k === value ? "" : k);
  const roles = toggle || variant === "list" ? {} : { role: "tab" };

  const body = (it, active) => (
    <>
      {it.icon && <it.icon className={variant === "list" ? "text-lg" : ""} />}
      {it.iconNode && <span className={variant === "list" ? "text-lg" : ""}>{it.iconNode}</span>}
      {it.label && <span className={variant === "list" ? "flex-1 whitespace-nowrap text-left" : ""}>{it.label}</span>}
      {it.count !== undefined && (
        <span className={`rounded-full px-2 text-xs ${variant === "list" ? "" : "ml-0.5 px-1.5"} ${active ? "bg-white/25" : "bg-surface-3 text-mute"}`}>{it.count}</span>
      )}
      {it.dot && <span className="h-2 w-2 rounded-full bg-gold" title="Unsaved changes" />}
    </>
  );

  const wrap = {
    pill: "flex gap-2 overflow-x-auto pb-1",
    segment: "inline-flex gap-0.5 rounded-lg bg-surface-3 p-0.5",
    list: "flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:gap-1 lg:overflow-visible",
  }[variant];

  const itemClass = (active) => ({
    pill: `flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg px-3.5 py-2 text-sm font-semibold ${active ? "bg-brand text-white" : "bg-surface text-ink-2 ring-1 ring-line hover:bg-surface-2"}`,
    segment: `flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md font-semibold ${size === "sm" ? "px-2 py-1 text-sm" : "px-3 py-1.5 text-sm"} ${active ? "bg-surface text-brand shadow-sm" : "text-ink-2 hover:text-heading"}`,
    list: `flex shrink-0 cursor-pointer items-center gap-2.5 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-semibold lg:w-full ${active ? "bg-brand text-white" : "bg-surface text-ink hover:bg-brand/10 lg:bg-transparent"}`,
  }[variant]);

  const row = (
    <div ref={scroller} className={`${wrap} ${className}`} role={toggle || variant === "list" ? undefined : "tablist"} aria-label={label}>
      {items.map((it) => {
        const active = it.key === value;
        return (
          <button key={String(it.key)} type="button" {...roles} aria-selected={roles.role ? active : undefined} aria-pressed={roles.role ? undefined : active}
            aria-label={it.ariaLabel} onClick={() => pick(it.key)} className={itemClass(active)}>
            {body(it, active)}
          </button>
        );
      })}
    </div>
  );
  if (!scrolls) return row;

  const arrow = "absolute top-1/2 z-10 grid h-8 w-8 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-surface text-lg text-heading shadow-md ring-1 ring-line hover:bg-surface-3";
  const hideOnDesktop = variant === "list" ? " lg:hidden" : "";
  return (
    <div className={`relative ${variant === "list" ? "lg:contents" : ""}`}>
      {edge.left && <button type="button" aria-label="Scroll left" onClick={() => nudge(-1)} className={`${arrow} left-0${hideOnDesktop}`}><LuChevronLeft /></button>}
      {row}
      {edge.right && <button type="button" aria-label="Scroll right" onClick={() => nudge(1)} className={`${arrow} right-0${hideOnDesktop}`}><LuChevronRight /></button>}
    </div>
  );
}
