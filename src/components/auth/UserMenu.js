"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { LuChevronDown, LuLayoutDashboard, LuLogOut, LuReceipt, LuShieldCheck, LuUser, LuUserRound } from "react-icons/lu";
import { useAuth } from "@/lib/AuthContext";
import { Button, IconButton } from "../ui";

const ITEM = "flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-ink hover:bg-surface-3";

/* Header account control: Login / Register when signed out, an avatar dropdown when signed in. */
export default function UserMenu() {
  const { user, admin, role, ready, logout, logoutAdmin } = useAuth();
  const [open, setOpen] = useState(false);
  const box = useRef(null);

  useEffect(() => {
    if (!open) return;
    const down = (e) => { if (!box.current?.contains(e.target)) setOpen(false); };
    const key = (e) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", down);
    window.addEventListener("keydown", key);
    return () => { document.removeEventListener("pointerdown", down); window.removeEventListener("keydown", key); };
  }, [open]);

  if (!ready) return <span className="h-10 w-10" aria-hidden="true" />;

  if (role === "admin") {
    return (
      <div className="flex items-center gap-2">
        <Button href="/admin" variant="primary" icon={LuLayoutDashboard} className="h-10"><span className="hidden sm:inline">Admin panel</span></Button>
        <IconButton icon={LuLogOut} label={`Log out (${admin.username})`} onClick={logoutAdmin} />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex items-center gap-2">
        <span className="hidden sm:block"><Button href="/login" variant="outline" className="h-10 !text-heading">Log in</Button></span>
        <span className="hidden lg:block"><Button href="/register" variant="primary" className="h-10">Register</Button></span>
        <IconButton href="/login" icon={LuUserRound} label="Log in" className="sm:hidden" />
      </div>
    );
  }

  return (
    <div ref={box} className="relative">
      <button onClick={() => setOpen(!open)} aria-haspopup="menu" aria-expanded={open} aria-label="Account menu"
        className="flex h-10 cursor-pointer items-center gap-1.5 rounded-lg border border-line pl-1.5 pr-2 text-heading hover:bg-surface-2">
        <span className="grid h-7 w-7 place-items-center rounded-full bg-brand text-sm font-bold text-white">{user.name[0].toUpperCase()}</span>
        <span className="hidden max-w-[110px] truncate text-sm font-semibold md:block">{user.name.split(" ")[0]}</span>
        <LuChevronDown className={`text-mute transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div role="menu" className="dialog-pop absolute right-0 top-full z-40 mt-2 w-60 rounded-xl border border-line bg-surface p-1.5 shadow-xl">
          <div className="border-b border-line px-3 pb-2 pt-1.5"><b className="block truncate text-heading">{user.name}</b><span className="block truncate text-xs text-mute">{user.email}</span></div>
          <div className="pt-1.5">
            <Link href="/account" role="menuitem" onClick={() => setOpen(false)} className={ITEM}><LuUser />My account</Link>
            <Link href="/account?tab=orders" role="menuitem" onClick={() => setOpen(false)} className={ITEM}><LuReceipt />My orders</Link>
            <button role="menuitem" onClick={() => { setOpen(false); logout(); }} className={`${ITEM} text-danger`}><LuLogOut />Log out</button>
          </div>
        </div>
      )}
    </div>
  );
}
