/* Recharts tooltip content: frosted-glass card. rows(payloadItem) → [{ name, value, color }]; the value leads, the label follows. */
export default function ChartTooltip({ active, payload, label, title, rows }) {
  if (!active || !payload?.length) return null;
  const p = payload[0];
  return (
    <div className="min-w-[140px] rounded-xl border border-line bg-surface/90 px-3.5 py-2.5 text-[13px] shadow-2xl ring-1 ring-black/5 backdrop-blur-md">
      <div className="mb-1.5 border-b border-line pb-1.5 text-xs font-bold uppercase tracking-wide text-mute">{title ? title(p) : label}</div>
      {rows(p).map((r) => (
        <div key={r.name} className="flex items-center gap-2 py-0.5">
          <span className="inline-block h-2.5 w-2.5 rounded-full shadow" style={{ background: r.color, boxShadow: `0 0 8px ${r.color}` }} />
          <b className="text-base text-heading">{r.value}</b><span className="text-mute">{r.name}</span>
        </div>
      ))}
    </div>
  );
}
