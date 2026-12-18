import Link from "next/link";

/** Header navigation link. mobile: full-width row in the phone menu; otherwise a pill that highlights when active. */
export default function NavLink({ href, active = false, mobile = false, onClick, children }) {
  const cls = mobile
    ? "block rounded-lg px-3 py-2.5 font-semibold text-ink hover:bg-brand/10"
    : `rounded-lg px-3 py-2 text-sm font-semibold transition hover:bg-brand/10 hover:text-brand dark:hover:text-white ${active ? "bg-brand/10 text-brand dark:bg-brand/30 dark:text-white" : "text-ink"}`;
  return <Link href={href} onClick={onClick} className={cls}>{children}</Link>;
}
