/** Centered "nothing here" block: icon, title, optional text and an action (usually a <Button>). compact = smaller, for tables. */
export default function EmptyState({ icon: Icon, title, text, action, compact = false, className = "" }) {
  return (
    <div className={`flex flex-col items-center px-4 text-center ${compact ? "py-8" : "py-12"} ${className}`}>
      {Icon && <Icon className={`mb-3 text-slate-300 ${compact ? "text-3xl" : "text-5xl"}`} />}
      {compact ? <p className="font-semibold text-ink-2">{title}</p> : <h2 className="text-lg font-bold text-heading">{title}</h2>}
      {text && <p className="mt-1 text-mute">{text}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
