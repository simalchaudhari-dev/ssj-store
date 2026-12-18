"use client";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { SHOP_DATA } from "./data";

/*
 * DEMO authentication: accounts live in this browser's localStorage only.
 * Passwords are salted + hashed (never stored in plain text), but this is NOT real security –
 * a production site needs a server, a database and a proper auth service.
 */
const USERS_KEY = "jss_users";
const SESSION_KEY = "jss_session";
const MAX_TRIES = 5;
const LOCK_MS = 30_000;

export const DEMO_LOGIN = { email: "demo@jss.com", password: "demo1234" };

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

const rand = (bytes = 8) => Array.from(crypto.getRandomValues(new Uint8Array(bytes)), (b) => b.toString(16).padStart(2, "0")).join("");

// cyrb53 fallback for plain-http origins (e.g. testing on a phone via LAN IP), where crypto.subtle is unavailable
function weakHash(str) {
  let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
  for (let i = 0; i < str.length; i++) { const c = str.charCodeAt(i); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16);
}
async function hashPassword(password, salt) {
  const text = `${salt}:${password}`;
  if (globalThis.crypto?.subtle) {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
  }
  return weakHash(text);
}

const readUsers = () => { try { return JSON.parse(localStorage.getItem(USERS_KEY)) || []; } catch (e) { return []; } };
const writeUsers = (u) => localStorage.setItem(USERS_KEY, JSON.stringify(u));
const publicUser = (u) => (u ? { id: u.id, name: u.name, email: u.email, phone: u.phone, address: u.address || "", city: u.city || "", pincode: u.pincode || "", createdAt: u.createdAt } : null);

async function makeUser({ name, email, phone, password, ...extra }) {
  const salt = rand(8);
  return { id: "u" + Date.now().toString(36) + rand(3), name: name.trim(), email: email.trim().toLowerCase(), phone, salt, hash: await hashPassword(password, salt), createdAt: new Date().toISOString(), ...extra };
}

export function AuthProvider({ children }) {
  const [users, setUsers] = useState([]);
  const [sessionId, setSessionId] = useState(null);
  const [ready, setReady] = useState(false);
  const tries = useRef({}); // identifier -> { n, until }
  const resets = useRef({}); // email -> { code, until }

  useEffect(() => {
    (async () => {
      let list = readUsers();
      if (!list.some((u) => u.email === DEMO_LOGIN.email)) {
        // demo customer = the first customer in the demo order history, so "My orders" is not empty
        const first = SHOP_DATA.orders[0];
        list = [await makeUser({ name: first.customer, email: DEMO_LOGIN.email, phone: first.phone, password: DEMO_LOGIN.password, address: "Jhalod Road", city: "Limkheda", pincode: "389160" }), ...list];
        writeUsers(list);
      }
      setUsers(list);
      setSessionId(localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(SESSION_KEY));
      setReady(true);
    })();
  }, []);

  const save = (list) => { writeUsers(list); setUsers(list); };
  const user = publicUser(users.find((u) => u.id === sessionId));

  const startSession = (id, remember) => {
    localStorage.removeItem(SESSION_KEY); sessionStorage.removeItem(SESSION_KEY);
    (remember ? localStorage : sessionStorage).setItem(SESSION_KEY, id);
    setSessionId(id);
  };

  const register = useCallback(async ({ name, email, phone, password }) => {
    const list = readUsers();
    if (list.some((u) => u.email === email.trim().toLowerCase())) return { ok: false, field: "email", error: "An account with this email already exists." };
    if (list.some((u) => u.phone === phone)) return { ok: false, field: "phone", error: "An account with this mobile number already exists." };
    const u = await makeUser({ name, email, phone, password });
    save([...list, u]);
    startSession(u.id, true);
    return { ok: true };
  }, []);

  const login = useCallback(async ({ identifier, password, remember }) => {
    const key = identifier.trim().toLowerCase();
    const t = tries.current[key] || { n: 0, until: 0 };
    if (t.until > Date.now()) return { ok: false, error: `Too many attempts. Try again in ${Math.ceil((t.until - Date.now()) / 1000)} seconds.` };
    const u = readUsers().find((x) => x.email === key || x.phone === key);
    const good = u && (await hashPassword(password, u.salt)) === u.hash;
    if (!good) {
      t.n += 1;
      if (t.n >= MAX_TRIES) { t.n = 0; t.until = Date.now() + LOCK_MS; }
      tries.current[key] = t;
      return { ok: false, error: "Incorrect email / mobile number or password." };
    }
    delete tries.current[key];
    startSession(u.id, remember);
    return { ok: true };
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(SESSION_KEY); sessionStorage.removeItem(SESSION_KEY);
    setSessionId(null);
  }, []);

  const updateProfile = useCallback(async (patch) => {
    const list = readUsers();
    const me = list.find((u) => u.id === sessionId);
    if (!me) return { ok: false, error: "You are signed out." };
    const email = patch.email.trim().toLowerCase();
    if (list.some((u) => u.id !== me.id && u.email === email)) return { ok: false, field: "email", error: "This email is used by another account." };
    if (list.some((u) => u.id !== me.id && u.phone === patch.phone)) return { ok: false, field: "phone", error: "This mobile number is used by another account." };
    save(list.map((u) => (u.id === me.id ? { ...u, name: patch.name.trim(), email, phone: patch.phone, address: patch.address.trim(), city: patch.city.trim(), pincode: patch.pincode } : u)));
    return { ok: true };
  }, [sessionId]);

  const changePassword = useCallback(async ({ current, next }) => {
    const list = readUsers();
    const me = list.find((u) => u.id === sessionId);
    if (!me || (await hashPassword(current, me.salt)) !== me.hash) return { ok: false, field: "current", error: "Current password is incorrect." };
    const salt = rand(8);
    const hash = await hashPassword(next, salt);
    save(readUsers().map((u) => (u.id === me.id ? { ...u, salt, hash } : u)));
    return { ok: true };
  }, [sessionId]);

  /* Forgot password (demo): there is no email service, so the 6-digit code is returned to the page and shown on screen. */
  const requestReset = useCallback(async (email) => {
    const key = email.trim().toLowerCase();
    const exists = readUsers().some((u) => u.email === key);
    if (!exists) return { ok: true, exists: false };
    const code = String(100000 + Math.floor(Math.random() * 900000));
    resets.current[key] = { code, until: Date.now() + 10 * 60_000 };
    return { ok: true, exists: true, code };
  }, []);

  const resetPassword = useCallback(async ({ email, code, password }) => {
    const key = email.trim().toLowerCase();
    const r = resets.current[key];
    if (!r || r.until < Date.now() || r.code !== code.trim()) return { ok: false, field: "code", error: "That code is wrong or has expired." };
    const list = readUsers();
    const me = list.find((u) => u.email === key);
    if (!me) return { ok: false, error: "Account not found." };
    const salt = rand(8);
    const hash = await hashPassword(password, salt);
    save(list.map((u) => (u.id === me.id ? { ...u, salt, hash } : u)));
    delete resets.current[key];
    return { ok: true };
  }, []);

  return <Ctx.Provider value={{ user, ready, register, login, logout, updateProfile, changePassword, requestReset, resetPassword }}>{children}</Ctx.Provider>;
}
