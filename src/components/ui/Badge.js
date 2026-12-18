const TONES = {
  neutral: "bg-surface-3 text-ink-2",
  brand: "bg-brand/10 text-brand",
  success: "bg-success-bg text-success",
  warn: "bg-warn-bg text-warn",
  danger: "bg-danger-bg text-danger",
  info: "bg-info-bg text-info",
  solidDanger: "bg-red-600 text-white",
};

/** Small pill label. tone: neutral | brand | success | warn | danger | info | solidDanger. icon: react-icons component. */
export default function Badge({ tone = "neutral", icon: Icon, className = "", children }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${TONES[tone]} ${className}`}>
      {Icon && <Icon />}{children}
    </span>
  );
}
