/** Custom-styled radio (real <input type="radio">). Use bare inside cards, or pass label / hint. */
export default function Radio({ label, hint, className = "", ...props }) {
  const dot = (
    <span className="relative inline-grid h-[18px] w-[18px] shrink-0 place-items-center">
      <input type="radio" className="peer absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed" {...props} />
      <span className="pointer-events-none absolute inset-0 rounded-full border border-slate-400 bg-surface transition peer-checked:border-brand peer-focus-visible:ring-2 peer-focus-visible:ring-brand/40 peer-disabled:opacity-50" />
      <span className="pointer-events-none relative h-2 w-2 scale-0 rounded-full bg-brand transition peer-checked:scale-100" />
    </span>
  );
  if (!label) return dot;
  return (
    <label className={`inline-flex cursor-pointer items-start gap-2 text-sm text-ink ${className}`}>
      {dot}
      <span className="leading-tight"><span className="font-semibold">{label}</span>{hint && <span className="block text-xs text-mute">{hint}</span>}</span>
    </label>
  );
}
