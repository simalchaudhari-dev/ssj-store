import { forwardRef } from "react";
import Link from "next/link";
import { LuLoaderCircle } from "react-icons/lu";

const VARIANTS = {
  gold: "bg-gold text-neutral-900",
  accent: "bg-accent text-neutral-900",
  primary: "bg-brand text-white",
  dark: "bg-navy text-white hover:bg-brand-dark",
  outline: "border border-line bg-surface text-ink hover:bg-surface-2",
  outlineLight: "border border-white/50 text-white hover:bg-white/10", // on dark / coloured backgrounds
  ghost: "text-ink hover:bg-surface-3",
  danger: "bg-red-700 text-white",
};
const SIZES = { sm: "px-2.5 py-1 text-[13px]", md: "px-4 py-2 text-sm", lg: "px-5 py-3 text-base" };

/**
 * variant: gold | accent | primary | dark | outline | outlineLight | ghost | danger     size: sm | md | lg
 * icon: react-icons component.  loading: shows a spinner and disables the button.
 * href: renders a link instead (Next <Link> for "/paths", a plain <a> for tel:, mailto:, https:).
 * For an icon-only button use <IconButton>.
 */
const Button = forwardRef(function Button({ variant = "gold", size = "md", icon: Icon, loading, full, href, className = "", children, disabled, ...props }, ref) {
  const cls = `inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg font-semibold transition hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-50 ${VARIANTS[variant]} ${SIZES[size]} ${full ? "w-full" : ""} ${className}`;
  const inner = (
    <>
      {loading ? <LuLoaderCircle className="shrink-0 animate-spin" /> : Icon && <Icon className="shrink-0" />}
      {children}
    </>
  );
  if (href) {
    const Tag = href.startsWith("/") ? Link : "a";
    return <Tag ref={ref} href={href} className={cls} {...props}>{inner}</Tag>;
  }
  return <button ref={ref} className={cls} disabled={disabled || loading} {...props}>{inner}</button>;
});

export default Button;
