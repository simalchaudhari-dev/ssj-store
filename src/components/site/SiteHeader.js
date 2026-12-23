"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LuMenu, LuPhoneCall, LuShoppingCart, LuX } from "react-icons/lu";
import { useAuth } from "@/lib/AuthContext";
import UserMenu from "../auth/UserMenu";
import { Button, Container, IconButton } from "../ui";
import ThemeToggle from "../ui/ThemeToggle";
import NavLink from "./NavLink";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Products" },
  { href: "/about", label: "About us" },
  { href: "/#contact", label: "Contact" },
];

export default function SiteHeader({ phone, cartCount, onCart }) {
  const pathname = usePathname();
  const { user, role, logoutAdmin } = useAuth();
  const [open, setOpen] = useState(false);
  const isActive = (href) => (href === "/" ? pathname === "/" : href === "/shop" ? pathname.startsWith("/shop") : href === "/about" ? pathname === "/about" : false);
  const tel = `tel:${phone.replace(/\s/g, "")}`;
  const close = () => setOpen(false);

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-surface shadow-sm print:hidden">
      <Container className="flex items-center gap-4 py-2.5">
        <Link href="/" className="flex items-center gap-2.5">
          <img src="/images/logo.jpg" alt="JSS" className="h-11 w-auto dark:rounded-md dark:bg-white dark:p-1" />
          <div className="hidden leading-tight sm:block">
            <b className="block text-[15px] text-heading">Joravarmal Surajmal &amp; Son&apos;s</b>
            <small className="text-[11px] text-mute">Building Material &amp; Agriculture</small>
          </div>
        </Link>

        <nav className="ml-6 hidden gap-1 md:flex">
          {LINKS.map((l) => <NavLink key={l.label} href={l.href} active={isActive(l.href)}>{l.label}</NavLink>)}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <span className="hidden lg:block"><Button href={tel} icon={LuPhoneCall}>{phone}</Button></span>
          <ThemeToggle />
          <IconButton icon={LuShoppingCart} label="Open cart" badge={cartCount} badgeClassName="bg-brand" onClick={onCart} />
          <UserMenu />
          <IconButton icon={open ? LuX : LuMenu} label="Menu" className="md:hidden" onClick={() => setOpen(!open)} />
        </div>
      </Container>

      {open && (
        <nav className="border-t border-line bg-surface px-4 py-2 md:hidden">
          {LINKS.map((l) => <NavLink key={l.label} mobile href={l.href} onClick={close}>{l.label}</NavLink>)}
          {role === "admin"
            ? <><NavLink mobile href="/admin" onClick={close}>Admin panel</NavLink><button onClick={() => { close(); logoutAdmin(); }} className="block w-full px-3 py-2.5 text-left font-semibold text-danger">Log out</button></>
            : user
            ? <NavLink mobile href="/account" onClick={close}>My account</NavLink>
            : <><NavLink mobile href="/login" onClick={close}>Log in</NavLink><NavLink mobile href="/register" onClick={close}>Register</NavLink></>}
          <Button href={tel} icon={LuPhoneCall} full className="mt-1">Call {phone}</Button>
        </nav>
      )}
    </header>
  );
}
