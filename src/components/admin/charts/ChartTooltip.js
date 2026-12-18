/* Recharts tooltip content. rows(payloadItem) → [{ name, value, color }] ; value leads, label follows, line key not box. */
export default function ChartTooltip({ active, payload, label, title, rows }) {
  if (!active || !payload?.length) return null;
  const p = payload[0];
  return (
    <div className="rounded-lg border border-line bg-surface px-3 py-2 text-[13px] shadow-lg">
      <div className="mb-1 font-semibold text-heading">{title ? title(p) : label}</div>
      {rows(p).map((r) => (
        <div key={r.name} className="flex items-center gap-2">
          <span className="inline-block h-0.5 w-3.5 rounded" style={{ background: r.color }} />
          <b className="text-heading">{r.value}</b><span className="text-mute">{r.name}</span>
        </div>
      ))}
    </div>
  );
}
