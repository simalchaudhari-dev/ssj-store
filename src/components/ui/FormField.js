/* Label + control + hint / error text. Wrap ONE control (for radio groups use <RadioGroup label=…>). */
export default function FormField({ label, error, hint, required, className = "", children }) {
  return (
    <label className={`mb-3 block text-[13px] font-semibold text-ink ${className}`}>
      {label}{required && <span className="text-danger"> *</span>}
      <span className="mt-1 block">{children}</span>
      {error ? <span className="mt-1 block text-xs font-normal text-danger">{error}</span>
        : hint ? <span className="mt-1 block text-xs font-normal text-mute">{hint}</span> : null}
    </label>
  );
}
