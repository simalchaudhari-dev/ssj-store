const TONES = { brand: "text-brand", inverse: "text-white/80 hover:text-white", danger: "text-danger" };

/** A button that looks like a text link (inline actions such as "View all", "Clear"). */
export default function LinkButton({ tone = "brand", className = "", children, ...props }) {
  return (
    <button type="button" className={`cursor-pointer font-semibold hover:underline ${TONES[tone]} ${className}`} {...props}>
      {children}
    </button>
  );
}
