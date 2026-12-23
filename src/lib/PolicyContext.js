"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { DEFAULT_POLICIES } from "./policies";

const Ctx = createContext(null);
export const usePolicies = () => useContext(Ctx);
/** Call once in a screen that shows policy text: starts the (one-time) load. */
export function usePolicyLoader() { const { ensureLoaded } = useContext(Ctx); useEffect(() => { ensureLoaded(); }, [ensureLoaded]); }

const KEYS = Object.keys(DEFAULT_POLICIES);

async function api(path, { method = "GET", body } = {}) {
  try {
    const res = await fetch(path, { method, credentials: "same-origin", headers: body ? { "Content-Type": "application/json" } : undefined, body: body ? JSON.stringify(body) : undefined });
    const data = await res.json().catch(() => ({}));
    return res.ok ? { ok: true, data } : { ok: false, error: data?.error?.message || "Something went wrong. Please try again." };
  } catch (e) {
    return { ok: false, error: "Could not reach the server. Check your connection and try again." };
  }
}

const strip = ({ key, ...rest }) => rest; // the page object without its key

/**
 * Policy pages (terms, privacy). The text is stored in the database: the sample text shows first,
 * then the saved version replaces it. Admin > Policies saves through the admin API.
 * Nothing is fetched until a screen that shows policies calls usePolicyLoader() (visitors who never open them cost no requests).
 */
export function PolicyProvider({ children }) {
  const [policies, setPolicies] = useState(DEFAULT_POLICIES);
  const [ready, setReady] = useState(false);

  const started = useRef(false);
  const ensureLoaded = useCallback(() => {
    if (started.current) return;
    started.current = true;
    Promise.all(KEYS.map((k) => api(`/api/policies/${k}`))).then((results) => {
      setPolicies((cur) => {
        const next = { ...cur };
        results.forEach((r, i) => { if (r.ok) next[KEYS[i]] = strip(r.data.policy); });
        return next;
      });
      setReady(true);
    });
  }, []);

  const savePolicy = useCallback(async (key, policy) => {
    const { title, showNotice, sections } = policy;
    const r = await api(`/api/admin/policies/${key}`, { method: "PUT", body: { title, showNotice, sections } });
    if (!r.ok) return r;
    setPolicies((cur) => ({ ...cur, [key]: strip(r.data.policy) }));
    return { ok: true, policy: strip(r.data.policy) };
  }, []);

  const resetPolicy = useCallback(async (key) => {
    const r = await api(`/api/admin/policies/${key}`, { method: "DELETE" });
    if (!r.ok) return r;
    setPolicies((cur) => ({ ...cur, [key]: strip(r.data.policy) }));
    return { ok: true, policy: strip(r.data.policy) };
  }, []);

  const value = useMemo(() => ({ policies, ready, savePolicy, resetPolicy, ensureLoaded }), [policies, ready, savePolicy, resetPolicy, ensureLoaded]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
