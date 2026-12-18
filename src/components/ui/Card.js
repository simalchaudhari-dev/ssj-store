const PAD = { none: "", sm: "p-4", md: "p-5", lg: "p-6", xl: "p-5 sm:p-8" };
const TONE = { surface: "bg-surface", muted: "bg-surface-2", none: "" };

/**
 * Bordered panel used everywhere (account, checkout, policies, stat tiles ...).
 * as: element or component ("section", "article", Link ...)   padding: none | sm | md | lg | xl
 * tone: surface | muted | none     radius: "2xl" | "xl"     hover: lift + brand border on hover
 */
export default function Card({ as: Tag = "div", padding = "md", tone = "surface", radius = "2xl", hover = false, className = "", children, ...props }) {
  return (
    <Tag className={`${radius === "xl" ? "rounded-xl" : "rounded-2xl"} border border-line ${TONE[tone]} ${PAD[padding]} ${hover ? "transition hover:border-brand hover:shadow-lg" : ""} ${className}`} {...props}>
      {children}
    </Tag>
  );
}
