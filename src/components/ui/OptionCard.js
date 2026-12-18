import Radio from "./Radio";

/* Radio styled as a selectable card (checkout delivery / payment) */
export default function OptionCard({ icon: Icon, title, desc, right, checked, ...radioProps }) {
  return (
    <label className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3.5 transition ${checked ? "border-brand bg-brand/5 ring-1 ring-brand" : "border-line bg-surface hover:border-brand/50"}`}>
      <Radio checked={checked} {...radioProps} />
      {Icon && <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-brand/10 text-xl text-brand"><Icon /></span>}
      <span className="flex-1">
        <b className="block text-sm text-heading">{title}</b>
        {desc && <span className="text-[13px] text-mute">{desc}</span>}
      </span>
      {right && <span className="text-sm font-bold text-heading">{right}</span>}
    </label>
  );
}
