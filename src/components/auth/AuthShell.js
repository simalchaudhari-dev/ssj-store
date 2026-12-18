import Link from "next/link";
import { LuPackageCheck, LuReceipt, LuRotateCcw, LuShieldCheck } from "react-icons/lu";
import { Card, Container } from "../ui";

const PERKS = [
  { Icon: LuReceipt, text: "Track all your orders in one place" },
  { Icon: LuPackageCheck, text: "Faster checkout with your saved details" },
  { Icon: LuRotateCcw, text: "Re-order material in one tap" },
];

/* Two-column card for login / register / forgot password: brand panel + form. */
export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <Container className="py-8 sm:py-12">
      <Card padding="none" className="mx-auto grid max-w-4xl overflow-hidden shadow-lg md:grid-cols-[1fr_1.1fr]">
        <aside className="hidden flex-col justify-between bg-gradient-to-br from-brand-dark via-brand to-[#14949f] p-8 text-white md:flex">
          <div>
            <Link href="/" className="inline-block rounded-lg bg-white p-1.5"><img src="/images/logo.jpg" alt="JSS" className="h-12 w-auto" /></Link>
            <h2 className="mt-6 text-2xl font-extrabold leading-tight">Joravarmal Surajmal &amp; Son&apos;s</h2>
            <p className="mt-1 text-white/85">Building material and agriculture equipment, trusted in Dahod for 50+ years.</p>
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
    </Container>
  );
}
