"use client";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { fmt } from "@/lib/data";
import { rupees, useChartColors } from "../theme";
import ChartTooltip from "./ChartTooltip";

export default function RevenueChart({ data }) {
  const C = useChartColors();
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke={C.grid} />
        <XAxis dataKey="day" tickLine={false} axisLine={{ stroke: C.axis }} tick={{ fill: C.ink2, fontSize: 12 }} interval="preserveStartEnd" minTickGap={28} />
        <YAxis tickLine={false} axisLine={false} width={52} tick={{ fill: C.ink2, fontSize: 12 }} tickFormatter={rupees} />
        <Tooltip
          cursor={{ stroke: C.axis }}
          content={<ChartTooltip title={(p) => p.payload.day} rows={(p) => [
            { name: "revenue", value: fmt(p.payload.revenue), color: C.s1 },
            { name: p.payload.orders === 1 ? "order" : "orders", value: p.payload.orders, color: C.axis },
          ]} />}
        />
        <Area type="monotone" dataKey="revenue" stroke={C.s1} strokeWidth={2} fill={C.s1} fillOpacity={0.14} dot={false} activeDot={{ r: 5, fill: C.s1, stroke: C.surface, strokeWidth: 2 }} />
      </AreaChart>
    </ResponsiveContainer>
  );
}
