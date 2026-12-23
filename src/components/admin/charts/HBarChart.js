"use client";
import { useId } from "react";
import { Bar, BarChart, Cell, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useChartColors } from "../theme";
import { useMediaQuery } from "@/lib/useMediaQuery";
import ChartTooltip from "./ChartTooltip";

const cut = (s, n) => (s.length > n ? s.slice(0, n - 1) + "…" : s);

/*
 * Horizontal bars: each bar is a gradient (its colour fading toward a lighter end), fully rounded, sitting on a soft track,
 * grown in on load, with direct value labels and a glass tooltip.
 * color: one colour for every bar; colorOf(row): colour per bar. `to` = the lighter end colour of the gradient.
 */
export default function HBarChart({ data, nameKey, valueKey, valueLabel, short, long, color, colorOf, to = "#f5b50a", labelWidth = 140 }) {
  const C = useChartColors();
  const uid = useId().replace(/:/g, "");
  const phone = useMediaQuery("(max-width: 639px)");
  const lw = phone ? Math.min(labelWidth, 108) : labelWidth;
  const fill = color || (C.surface === "#152029" ? "#2bb5c1" : "#0e7c86");
  const colourOf = (d) => (colorOf ? colorOf(d) : fill);
  const colours = [...new Set(data.map(colourOf))];
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} layout="vertical" margin={{ top: 4, right: phone ? 44 : 60, left: 0, bottom: 0 }} barCategoryGap={14}>
        <defs>
          {colours.map((c, i) => (
            <linearGradient key={c} id={`hbar-${uid}-${i}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor={c} stopOpacity={0.85} />
              <stop offset="100%" stopColor={colorOf ? c : to} stopOpacity={1} />
            </linearGradient>
          ))}
        </defs>
        <XAxis type="number" hide domain={[0, "dataMax"]} />
        <YAxis type="category" dataKey={nameKey} width={lw} tickLine={false} axisLine={false} tick={{ fill: C.ink2, fontSize: 12 }} tickFormatter={(v) => cut(String(v).replace(/\s*\(.*\)/, ""), Math.floor(lw / 6.6))} />
        <Tooltip cursor={{ fill: "rgba(128,128,128,0.1)", radius: 8 }} content={<ChartTooltip title={(p) => p.payload[nameKey]} rows={(p) => [{ name: valueLabel, value: (long || short)(p.payload[valueKey]), color: colourOf(p.payload) }]} />} />
        <Bar dataKey={valueKey} radius={[8, 8, 8, 8]} barSize={18} background={{ fill: C.grid, radius: 8, opacity: 0.55 }} animationDuration={1000} animationEasing="ease-out">
          {data.map((d, i) => <Cell key={i} fill={`url(#hbar-${uid}-${colours.indexOf(colourOf(d))})`} />)}
          <LabelList dataKey={valueKey} position="right" formatter={short} fill={C.ink} fontSize={12} fontWeight={700} />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
