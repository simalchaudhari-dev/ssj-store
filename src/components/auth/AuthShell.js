"use client";
import Link from "next/link";
import { LuArrowLeft, LuPackageCheck, LuReceipt, LuRotateCcw, LuShieldCheck } from "react-icons/lu";
import { useShop } from "@/lib/ShopContext";
import { Card } from "../ui";

const PERKS = [
  { Icon: LuReceipt, text: "Track all your orders in one place" },
  { Icon: LuPackageCheck, text: "Faster checkout with your saved details" },
  { Icon: LuRotateCcw, text: "Re-order material in one tap" },
];

/* Two-column card for login / register / forgot password: brand panel + form.
   Brand name, tagline, address and phones come from the shop data, nothing is hard-coded. */
export default function AuthShell({ title, subtitle, children, footer }) {
  const { shop } = useShop();
  const displayName = shop.name.replace(/^M\/s\.\s*/, "");
  return (
    <div className="w-full max-w-4xl">
      <Link href="/" className="mb-3 inline-flex items-center gap-1.5 text-sm font-semibold text-ink-2 hover:text-brand"><LuArrowLeft />Back to store</Link>
      <Card padding="none" className="grid w-full overflow-hidden shadow-lg md:grid-cols-[1fr_1.1fr]">
        <aside className="hidden flex-col justify-between bg-gradient-to-br from-brand-dark via-brand to-[#14949f] p-8 text-white md:flex">
          <div>
            <Link href="/" className="inline-block rounded-lg bg-white p-1.5"><img src="/images/logo.jpg" alt={shop.short} className="h-12 w-auto" /></Link>
            <h2 className="mt-6 text-2xl font-extrabold leading-tight">{displayName}</h2>
            <p className="mt-1 text-white/85">{shop.tagline}</p>
            <p className="mt-1 text-sm text-white/75">{shop.address} · {shop.phones.join(" | ")}</p>
            <ul className="mt-7 space-y-3.5">
              {PERKS.map(({ Icon, text }) => (
                <li key={text} className="flex items-center gap-3 text-sm"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/15 text-lg"><Icon /></span>{text}</li>
              ))}
            </ul>
          </div>
          <p className="mt-8 flex items-center gap-2 text-xs text-white/75"><LuShieldCheck />Demo site – accounts are stored only in this browser.</p>
        </aside>

        <div className="p-6 sm:p-9">
          <h1 className="text-2xl font-extrabold text-heading">{title}</h1>
          {subtitle && <p className="mb-5 mt-1 text-sm text-mute">{subtitle}</p>}
          {children}
          {footer && <p className="mt-6 text-center text-sm text-ink-2">{footer}</p>}
        </div>
      </Card>
    </div>
  );
}
