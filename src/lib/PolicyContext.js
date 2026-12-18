"use client";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { DEFAULT_POLICIES } from "./policies";

const KEY = "jss_policies";
const Ctx = createContext(null);
export const usePolicies = () => useContext(Ctx);

/** Policy pages (terms, privacy). Defaults render first; edits made in Admin > Policies are kept in the browser. */
export function PolicyProvider({ children }) {
  const [policies, setPolicies] = useState(DEFAULT_POLICIES);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY));
      if (saved) setPolicies({ ...DEFAULT_POLICIES, ...saved });
    } catch (e) { /* ignore a corrupt value */ }
    setReady(true);
  }, []);

  const persist = (next) => { setPolicies(next); try { localStorage.setItem(KEY, JSON.stringify(next)); } catch (e) {} };

  const savePolicy = useCallback((key, policy) => persist({ ...policies, [key]: policy }), [policies]);
  const resetPolicy = useCallback((key) => persist({ ...policies, [key]: DEFAULT_POLICIES[key] }), [policies]);

  return <Ctx.Provider value={{ policies, ready, savePolicy, resetPolicy }}>{children}</Ctx.Provider>;
}
