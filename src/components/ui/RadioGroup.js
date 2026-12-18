import Radio from "./Radio";

/** options: [{ value, label, hint?, disabled? }]. Controlled: value + onChange(value). */
export default function RadioGroup({ name, value, onChange, options, label, error, inline = false }) {
  return (
    <fieldset className="mb-3">
      {label && <legend className="mb-1.5 text-[13px] font-semibold text-ink">{label}</legend>}
      <div className={inline ? "flex flex-wrap gap-x-5 gap-y-2" : "space-y-2"}>
        {options.map((o) => (
          <Radio key={o.value} name={name} value={o.value} checked={value === o.value} disabled={o.disabled} onChange={() => onChange(o.value)} label={o.label} hint={o.hint} />
        ))}
      </div>
      {error && <p className="mt-1 text-xs text-danger">{error}</p>}
    </fieldset>
  );
}
