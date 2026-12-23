"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/AuthContext";
import { safeNext } from "@/lib/safeNext";
import Loader from "../ui/Loader";

/*
 * Wraps the login / register / forgot-password pages. Someone who is already logged in has no business here,
 * so they are sent to their own panel straight away:
 *   admin    -> /admin   (or the /admin page they were heading to)
 *   customer -> the page they were heading to (?next=), otherwise /account
 */
export default function GuestOnly({ children }) {
  const { ready, role } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!ready || !role) return;
    const next = safeNext(new URLSearchParams(window.location.search).get("next"));
    if (role === "admin") router.replace(next.startsWith("/admin") ? next : "/admin");
    else router.replace(next && !next.startsWith("/admin") ? next : "/account");
  }, [ready, role, router]);

  if (ready && role) return <Loader block label={role === "admin" ? "Opening the admin panel…" : "Taking you to your account…"} />;
  return children;
}
