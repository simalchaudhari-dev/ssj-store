"use client";
import { useState } from "react";
import { LuChartColumn, LuTable } from "react-icons/lu";
import { Card, Tabs } from "../../ui";

const VIEWS = [
  { key: "chart", icon: LuChartColumn, ariaLabel: "Chart view" },
  { key: "table", icon: LuTable, ariaLabel: "Table view" },
];

/* Card with title, a Chart/Table switch (the table is the accessible twin of every chart) and the body. */
export default function ChartCard({ title, subtitle, table, children, className = "" }) {
  const [view, setView] = useState("chart");
  return (
    <Card as="section" className={className}>
      <div className="mb-3 flex items-start justify-between gap-3">
        <div><h3 className="font-bold text-heading">{title}</h3>{subtitle && <p className="text-[13px] text-mute">{subtitle}</p>}</div>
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
    </Card>
  );
}
