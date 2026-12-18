import FormField from "./FormField";
import { controlClass } from "./controlClass";

export default function Textarea({ label, error, hint, invalid, size = "md", className = "", ...props }) {
  const area = <textarea className={`${controlClass({ invalid: invalid || !!error, size })} ${className}`} {...props} />;
  return label || error || hint ? <FormField label={label} error={error} hint={hint} required={props.required}>{area}</FormField> : area;
}
