import Link from "next/link";
import { LuClock, LuMail, LuMapPin, LuPhone } from "react-icons/lu";
import Container from "../ui/Container";

export default function SiteFooter({ shop }) {
  return (
    <footer className="bg-navy text-sm text-slate-300 print:hidden">
      <Container className="grid gap-8 py-10 sm:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-2">
          <img src="/images/logo.jpg" alt="JSS" className="mb-3 h-12 w-auto rounded bg-white p-1" />
          <b className="block text-base text-white">{shop.name}</b>
          <p className="mt-1 max-w-md">{shop.tagline}. Quality · Trust · Service for 50+ years.</p>
        </div>
        <div>
          <h4 className="mb-2 font-bold text-white">Quick links</h4>
          <ul className="space-y-1.5">
            <li><Link href="/" className="hover:text-white">Home</Link></li>
            <li><Link href="/shop" className="hover:text-white">Products</Link></li>
            <li><Link href="/about" className="hover:text-white">About us</Link></li>
            <li><Link href="/#contact" className="hover:text-white">Contact</Link></li>
            <li><Link href="/account" className="hover:text-white">My account</Link></li>
            <li><Link href="/terms" className="hover:text-white">Terms &amp; Conditions</Link></li>
            <li><Link href="/privacy" className="hover:text-white">Privacy Policy</Link></li>
            <li><Link href="/admin" className="hover:text-white">Admin panel</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-2 font-bold text-white">Visit / call us</h4>
          <p className="flex items-start gap-2"><LuMapPin className="mt-0.5 shrink-0" />{shop.address}</p>
          {shop.phones.map((p) => (
            <p key={p} className="mt-1.5 flex items-center gap-2"><LuPhone /><a href={`tel:${p.replace(/\s/g, "")}`} className="hover:text-white">{p}</a></p>
          ))}
          {shop.email && <p className="mt-1.5 flex items-center gap-2"><LuMail /><a href={`mailto:${shop.email}`} className="hover:text-white">{shop.email}</a></p>}
          {shop.hours && <p className="mt-1.5 flex items-start gap-2"><LuClock className="mt-0.5 shrink-0" />{shop.hours}</p>}
        </div>
      </Container>
      <div className="border-t border-white/10 py-3 text-center text-xs text-slate-400">
        © {new Date().getFullYear()} {shop.name}. Demo website – products and prices are samples. · <Link href="/terms" className="underline hover:text-white">Terms</Link> · <Link href="/privacy" className="underline hover:text-white">Privacy</Link>
      </div>
    </footer>
  );
}
