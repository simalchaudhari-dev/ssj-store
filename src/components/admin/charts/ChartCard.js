"use client";
import { useState } from "react";
import { LuChartColumn, LuTable } from "react-icons/lu";
import { useTheme } from "@/lib/ThemeContext";
import { Tabs } from "../../ui";
import SpotlightCard from "../../reactbits/SpotlightCard";

const VIEWS = [
  { key: "chart", icon: LuChartColumn, ariaLabel: "Chart view" },
  { key: "table", icon: LuTable, ariaLabel: "Table view" },
];

/* Chart card with a pointer-following spotlight, a gold accent on the title, and a Chart/Table switch (the table is the accessible twin of every chart). */
export default function ChartCard({ title, subtitle, table, children, className = "" }) {
  const [view, setView] = useState("chart");
  const { theme } = useTheme();
  return (
    <SpotlightCard
      theme={theme} spotlightColor="#14949f" intensity={theme === "dark" ? 0.16 : 0.25} spotlightSize={360}
      style={{ "--spotlight-card-surface": "var(--color-surface)", "--spotlight-card-border": "var(--color-line)" }}
      className={`p-4 sm:p-5 ${className}`}
    >
      <div className="mb-3 flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <span className="mt-0.5 h-9 w-1 shrink-0 rounded-full bg-gradient-to-b from-gold to-brand" aria-hidden="true" />
          <div><h3 className="font-bold text-heading">{title}</h3>{subtitle && <p className="text-[13px] text-mute">{subtitle}</p>}</div>
        </div>
        <Tabs variant="segment" size="sm" label="View" items={VIEWS} value={view} onChange={setView} />
      </div>
      {view === "chart" ? <div className="h-64">{children}</div> : (
        <div className="h-64 overflow-auto">
          <table className="w-full text-sm">
            <thead><tr>{table.head.map((h, i) => <th key={i} className={`sticky top-0 bg-surface-2 px-2 py-1.5 text-xs uppercase text-mute ${i ? "text-right" : "text-left"}`}>{h}</th>)}</tr></thead>
            <tbody>{table.rows.map((r, k) => <tr key={k}>{r.map((c, i) => <td key={i} className={`border-b border-line px-2 py-1.5 ${i ? "text-right" : ""}`}>{c}</td>)}</tr>)}</tbody>
          </table>
        </div>
      )}
    </SpotlightCard>
  );
}
