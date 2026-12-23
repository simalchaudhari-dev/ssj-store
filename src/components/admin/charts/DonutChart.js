"use client";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { useChartColors } from "../theme";
import ChartTooltip from "./ChartTooltip";
import CountUp from "../../reactbits/CountUp";

/*
 * Ring chart with the total in the middle and a legend (colour dot + label + count + share) beside it.
 * data: [{ name, value, color, Icon? }]. The legend is text as well as colour, so it never relies on colour alone.
 */
export default function DonutChart({ data, centerLabel = "Total" }) {
  const C = useChartColors();
  const total = data.reduce((s, d) => s + d.value, 0);
  const ring = total ? data.filter((d) => d.value > 0) : [{ name: "none", value: 1, color: C.grid }];
  return (
    <div className="flex h-full flex-col items-center gap-3 sm:flex-row sm:gap-5">
      <div className="relative h-44 w-44 shrink-0 sm:h-full sm:w-44">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            {total > 0 && <Tooltip content={<ChartTooltip title={(p) => p.payload.name} rows={(p) => [{ name: "orders", value: p.payload.value, color: p.payload.color }]} />} />}
            <Pie data={ring} dataKey="value" nameKey="name" innerRadius="68%" outerRadius="95%" paddingAngle={total ? 4 : 0} cornerRadius={8} stroke="none" startAngle={90} endAngle={-270} animationDuration={1100}>
              {ring.map((d) => <Cell key={d.name} fill={d.color} />)}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
          <div>
            <b className="block text-3xl leading-none text-heading"><CountUp to={total} duration={1} /></b>
            <small className="text-xs uppercase tracking-wide text-mute">{centerLabel}</small>
          </div>
        </div>
      </div>
      <ul className="w-full min-w-0 flex-1 space-y-1.5">
        {data.map((d) => (
          <li key={d.name} className="flex items-center gap-2.5 rounded-lg bg-surface-2 px-3 py-2 text-sm">
            <span className="h-3 w-3 shrink-0 rounded-full" style={{ background: d.color, boxShadow: `0 0 10px ${d.color}66` }} />
            {d.Icon && <d.Icon className="shrink-0 text-mute" />}
            <span className="flex-1 truncate text-ink">{d.name}</span>
            <b className="text-heading">{d.value}</b>
            <span className="w-10 text-right text-xs text-mute">{total ? Math.round((d.value / total) * 100) : 0}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
