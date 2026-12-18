import FormField from "./FormField";
import { controlClass } from "./controlClass";

/**
 * Text input. Use bare, or pass label / error / hint to get a full form field.
 * icon: react-icons component shown inside the left edge. size: "sm" | "md".
 */
export default function Input({ label, error, hint, icon: Icon, invalid, size = "md", className = "", ...props }) {
  const bad = invalid || !!error;
  const field = Icon ? (
    <span className="relative block">
      <Icon className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-mute" />
      <input className={`${controlClass({ invalid: bad, size })} pl-8 ${className}`} {...props} />
    </span>
  ) : (
    <input className={`${controlClass({ invalid: bad, size })} ${className}`} {...props} />
  );
  return label || error || hint ? <FormField label={label} error={error} hint={hint} required={props.required}>{field}</FormField> : field;
}
