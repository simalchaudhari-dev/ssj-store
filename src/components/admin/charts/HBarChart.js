"use client";
import { Bar, BarChart, Cell, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useChartColors } from "../theme";
import { useMediaQuery } from "@/lib/useMediaQuery";
import ChartTooltip from "./ChartTooltip";

const cut = (s, n) => (s.length > n ? s.slice(0, n - 1) + "…" : s);

/* Horizontal bars: thin, 4px rounded data-end on the baseline side, direct value labels, hover tooltip. */
export default function HBarChart({ data, nameKey, valueKey, valueLabel, short, long, color, colorOf, labelWidth = 140 }) {
  const C = useChartColors();
  const phone = useMediaQuery("(max-width: 639px)");
  const lw = phone ? Math.min(labelWidth, 108) : labelWidth;
  const fill = color || C.s1;
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} layout="vertical" margin={{ top: 4, right: phone ? 44 : 60, left: 0, bottom: 0 }} barCategoryGap={12}>
        <XAxis type="number" hide domain={[0, "dataMax"]} />
        <YAxis type="category" dataKey={nameKey} width={lw} tickLine={false} axisLine={{ stroke: C.axis }} tick={{ fill: C.ink2, fontSize: 12 }} tickFormatter={(v) => cut(String(v).replace(/\s*\(.*\)/, ""), Math.floor(lw / 6.6))} />
        <Tooltip cursor={{ fill: "rgba(128,128,128,0.12)" }} content={<ChartTooltip title={(p) => p.payload[nameKey]} rows={(p) => [{ name: valueLabel, value: (long || short)(p.payload[valueKey]), color: colorOf ? colorOf(p.payload) : fill }]} />} />
        <Bar dataKey={valueKey} radius={[0, 4, 4, 0]} barSize={16} isAnimationActive={false}>
          {data.map((d, i) => <Cell key={i} fill={colorOf ? colorOf(d) : fill} />)}
          <LabelList dataKey={valueKey} position="right" formatter={short} fill={C.ink2} fontSize={12} />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
