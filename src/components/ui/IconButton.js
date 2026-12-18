import { forwardRef } from "react";
import Link from "next/link";

const VARIANTS = {
  outline: "border border-line bg-surface text-heading hover:bg-surface-2",
  soft: "bg-surface-3 text-ink hover:bg-line",
  ghost: "text-ink hover:bg-surface-3",
  onDark: "text-slate-300 hover:bg-white/10",
  danger: "bg-red-700 text-white hover:brightness-95",
};
const SIZES = { sm: "h-8 w-8 text-base", md: "h-10 w-10 text-xl" };

/**
 * Square (or round) icon-only button. label is required: it is the accessible name.
 * icon: react-icons component (or pass children).  badge: number shown as a small count bubble.
 * variant: outline | soft | ghost | onDark | danger     size: sm | md     round: circle instead of rounded square
 * href: renders a link instead of a button.
 */
const IconButton = forwardRef(function IconButton(
  { icon: Icon, label, badge = 0, badgeClassName = "bg-red-600", variant = "outline", size = "md", round = false, href, className = "", children, ...props }, ref,
) {
  const cls = `relative grid shrink-0 cursor-pointer place-items-center transition disabled:cursor-not-allowed disabled:opacity-40 ${round ? "rounded-full" : "rounded-lg"} ${VARIANTS[variant]} ${SIZES[size]} ${className}`;
  const inner = (
    <>
      {Icon ? <Icon /> : children}
      {badge > 0 && <span className={`absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full px-1 text-[11px] font-bold text-white ${badgeClassName}`}>{badge}</span>}
    </>
  );
  if (href) return <Link ref={ref} href={href} aria-label={label} className={cls} {...props}>{inner}</Link>;
  return <button ref={ref} type="button" aria-label={label} className={cls} {...props}>{inner}</button>;
});

export default IconButton;
