"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useToast } from "./ToastContext";

/*
 * Login through the server API. Two kinds of people, one role at a time:
 *   role "customer": user object, store account pages (/api/auth/*)
 *   role "admin":    admin object, admin panel (/api/admin/auth/*)
 *   role null:       not logged in
 * The session is an httpOnly cookie set by the server, so nothing secret is kept in the browser.
 * Every method resolves to { ok: true, ... } or { ok: false, field?, error }.
 */
export const DEMO_LOGIN = { email: "demo@jss.com", password: "demo1234" };

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

async function call(path, { method = "GET", body } = {}) {
  try {
    const res = await fetch(path, {
      method,
      credentials: "same-origin",
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) return { ok: true, status: res.status, data };
    const err = data?.error || {};
    const field = err.fields ? Object.keys(err.fields)[0] : undefined;
    return { ok: false, status: res.status, field, error: (field && err.fields[field]) || err.message || "Something went wrong. Please try again." };
  } catch (e) {
    return { ok: false, status: 0, error: "Could not reach the server. Check your connection and try again." };
  }
}

// API field names -> the form field names the screens use
const FIELD = { currentPassword: "current", newPassword: "next" };
const fail = (r) => ({ ok: false, field: FIELD[r.field] || r.field, error: r.error });

/*
 * The real login is an httpOnly cookie the browser JavaScript cannot see. A small readable "jss_auth" flag marks
 * "this browser has logged in", so a visitor who never logged in does not ask the server "who am I?" on every page load.
 */
const FLAG = "jss_auth";
const hasFlag = () => typeof document !== "undefined" && document.cookie.split("; ").some((c) => c.startsWith(`${FLAG}=`));
const setFlag = (remember) => { document.cookie = `${FLAG}=1; path=/; SameSite=Lax${remember ? "; max-age=2592000" : ""}`; };
const clearFlag = () => { document.cookie = `${FLAG}=; path=/; max-age=0`; };
const ADMIN_FLAG = "jss_admin_auth"; // same idea for the admin session (8 hours)
const hasAdminFlag = () => typeof document !== "undefined" && document.cookie.split("; ").some((c) => c.startsWith(`${ADMIN_FLAG}=`));
const setAdminFlag = () => { document.cookie = `${ADMIN_FLAG}=1; path=/; SameSite=Lax; max-age=28800`; };
const clearAdminFlag = () => { document.cookie = `${ADMIN_FLAG}=; path=/; max-age=0`; };

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [admin, setAdmin] = useState(null);
  const [ready, setReady] = useState(false);
  const toast = useToast();
  // server trouble, rate limits and lost connections are worth a notification; ordinary form mistakes stay next to the field
  const alertIfServer = useCallback((r) => { if (!r.ok && (r.status === 0 || r.status >= 500)) toast.error(r.error, { title: "Server problem" }); else if (!r.ok && r.status === 429) toast.warning(r.error, { title: "Slow down" }); }, [toast]);

  useEffect(() => {
    let alive = true;
    if (hasAdminFlag()) {
      call("/api/admin/auth/me").then((r) => {
        if (!alive) return;
        if (!r.ok && r.status === 401) clearAdminFlag();
        setAdmin(r.ok ? r.data.admin : null);
        setReady(true);
      });
    } else if (hasFlag()) {
      call("/api/auth/me").then((r) => {
        if (!alive) return;
        if (!r.ok && r.status === 401) clearFlag(); // the session ended (expired, or the password was reset)
        setUser(r.ok ? r.data.user : null);
        setReady(true);
      });
    } else {
      setReady(true); // never logged in here: nothing to ask the server
    }
    return () => { alive = false; };
  }, []);

  const register = useCallback(async ({ name, email, phone, password }) => {
    const r = await call("/api/auth/register", { method: "POST", body: { name, email, phone, password } });
    if (!r.ok) { alertIfServer(r); return fail(r); }
    setUser(r.data.user); setAdmin(null);
    setFlag(true); clearAdminFlag();
    toast.success(`Welcome, ${r.data.user.name.split(" ")[0]}! Your account is ready.`, { title: "Account created" });
    return { ok: true };
  }, [alertIfServer, toast]);

  const login = useCallback(async ({ identifier, password, remember }) => {
    const r = await call("/api/auth/login", { method: "POST", body: { identifier: identifier.trim(), password, remember: !!remember } });
    if (!r.ok) { alertIfServer(r); return { ok: false, error: r.error }; }
    setUser(r.data.user); setAdmin(null);
    setFlag(!!remember); clearAdminFlag();
    toast.success(`Welcome back, ${r.data.user.name.split(" ")[0]}.`, { title: "Logged in" });
    return { ok: true };
  }, [alertIfServer, toast]);

  const logout = useCallback(async () => {
    setUser(null);
    clearFlag();
    await call("/api/auth/logout", { method: "POST" });
    toast.success("You have been logged out.", { title: "Logged out" });
  }, [toast]);

  /* Admin login (username + password). The server also ends any customer session in this browser. */
  const loginAdmin = useCallback(async ({ username, password }) => {
    const r = await call("/api/admin/auth/login", { method: "POST", body: { username: username.trim(), password } });
    if (!r.ok) { alertIfServer(r); return { ok: false, status: r.status, error: r.status === 401 ? "Incorrect username or password." : r.error }; }
    setAdmin(r.data.admin); setUser(null);
    setAdminFlag(); clearFlag();
    toast.success("Welcome to the admin panel.", { title: "Logged in" });
    return { ok: true };
  }, [alertIfServer, toast]);

  /* The admin panel found a valid admin cookie this context did not know about (for example after an older login). */
  const adoptAdmin = useCallback((a) => { setAdmin(a); setUser(null); setAdminFlag(); clearFlag(); }, []);

  const logoutAdmin = useCallback(async () => {
    setAdmin(null);
    clearAdminFlag();
    await call("/api/admin/auth/logout", { method: "POST" });
    toast.success("You have been logged out.", { title: "Logged out" });
  }, [toast]);

  const updateProfile = useCallback(async (patch) => {
    const r = await call("/api/auth/me", { method: "PATCH", body: patch });
    if (!r.ok) { alertIfServer(r); return fail(r); }
    setUser(r.data.user);
    return { ok: true };
  }, [alertIfServer]);

  const changePassword = useCallback(async ({ current, next }) => {
    const r = await call("/api/auth/change-password", { method: "POST", body: { currentPassword: current, newPassword: next } });
    if (!r.ok) { alertIfServer(r); return fail(r); }
    return { ok: true };
  }, [alertIfServer]);

  const changeAdminPassword = useCallback(async ({ current, next }) => {
    const r = await call("/api/admin/auth/change-password", { method: "POST", body: { currentPassword: current, newPassword: next } });
    if (!r.ok) { alertIfServer(r); return fail(r); }
    return { ok: true };
  }, [alertIfServer]);

  /* Forgot password: the server emails a 6-digit code. `code` is only returned when no SMTP is set up and demo mode is on. */
  const requestReset = useCallback(async (email) => {
    const r = await call("/api/auth/forgot-password", { method: "POST", body: { email: email.trim() } });
    if (!r.ok) { alertIfServer(r); return { ok: false, error: r.error }; }
    toast.info("If an account exists for that email, a 6-digit code has been sent.", { title: "Check your email" });
    return { ok: true, code: r.data.demoCode || "" };
  }, [alertIfServer, toast]);

  /* Step 2: check the emailed code. On success the server returns a one-time token for the "new password" step. */
  const verifyCode = useCallback(async ({ email, code }) => {
    const r = await call("/api/auth/verify-code", { method: "POST", body: { email: email.trim(), code: code.trim() } });
    if (!r.ok) { alertIfServer(r); return { ok: false, error: r.error }; }
    toast.success("Your email is verified. Choose a new password.", { title: "Code accepted" });
    return { ok: true, token: r.data.resetToken };
  }, [alertIfServer, toast]);

  const resetPassword = useCallback(async ({ email, token, password }) => {
    const r = await call("/api/auth/reset-password", { method: "POST", body: { email: email.trim(), resetToken: token, password } });
    if (!r.ok) { alertIfServer(r); return { ok: false, field: r.field, error: r.error, expired: r.status === 422 && r.field !== "password" }; }
    toast.success("Your password was changed. You can log in now.", { title: "Password updated" });
    return { ok: true };
  }, [alertIfServer, toast]);

  // one stable object: components only re-render when the login state really changes
  const role = admin ? "admin" : user ? "customer" : null;
  const value = useMemo(() => ({ user, admin, role, ready, register, login, logout, loginAdmin, logoutAdmin, adoptAdmin, updateProfile, changePassword, changeAdminPassword, requestReset, verifyCode, resetPassword }), [user, admin, role, ready, register, login, logout, loginAdmin, logoutAdmin, adoptAdmin, updateProfile, changePassword, changeAdminPassword, requestReset, verifyCode, resetPassword]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
