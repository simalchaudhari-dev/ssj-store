"use client";
import { useId } from "react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { fmt } from "@/lib/data";
import { rupees, useChartColors } from "../theme";
import ChartTooltip from "./ChartTooltip";

/* Revenue over time: teal gradient area under a softly glowing line, drawn in on load, dashed grid, haloed hover dot. */
export default function RevenueChart({ data }) {
  const C = useChartColors();
  const uid = useId().replace(/:/g, "");
  const line = C.surface === "#152029" ? "#2bb5c1" : "#0e7c86"; // brand teal, lifted a little on the dark surface
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 10, right: 14, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id={`rev-fill-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={line} stopOpacity={0.5} />
            <stop offset="70%" stopColor={line} stopOpacity={0.08} />
            <stop offset="100%" stopColor={line} stopOpacity={0} />
          </linearGradient>
          <linearGradient id={`rev-line-${uid}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={line} />
            <stop offset="100%" stopColor="#f5b50a" />
          </linearGradient>
          <filter id={`rev-glow-${uid}`} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        <CartesianGrid vertical={false} stroke={C.grid} strokeDasharray="4 6" />
        <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fill: C.ink2, fontSize: 12 }} interval="preserveStartEnd" minTickGap={28} />
        <YAxis tickLine={false} axisLine={false} width={52} tick={{ fill: C.ink2, fontSize: 12 }} tickFormatter={rupees} />
        <Tooltip
          cursor={{ stroke: line, strokeWidth: 1, strokeDasharray: "4 4" }}
          content={<ChartTooltip title={(p) => p.payload.day} rows={(p) => [
            { name: "revenue", value: fmt(p.payload.revenue), color: line },
            { name: p.payload.orders === 1 ? "order" : "orders", value: p.payload.orders, color: "#f5b50a" },
          ]} />}
        />
        <Area
          type="monotone" dataKey="revenue" stroke={`url(#rev-line-${uid})`} strokeWidth={3} fill={`url(#rev-fill-${uid})`} dot={false}
          style={{ filter: `url(#rev-glow-${uid})` }} animationDuration={1300} animationEasing="ease-out"
          activeDot={{ r: 6, fill: "#f5b50a", stroke: C.surface, strokeWidth: 3 }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
