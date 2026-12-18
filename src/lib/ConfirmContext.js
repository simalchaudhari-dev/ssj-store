"use client";
import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import ConfirmDialog from "@/components/ui/ConfirmDialog";

const Ctx = createContext(null);

/**
 * const confirm = useConfirm();
 * if (await confirm({ title, message, confirmText, cancelText, tone })) { ... }
 * confirm.delete(title, message)   -> red "Delete" dialog
 * confirm.notice(title, message)   -> single "OK" button (replaces alert)
 */
export const useConfirm = () => useContext(Ctx);

export function ConfirmProvider({ children }) {
  const [opts, setOpts] = useState(null);
  const resolver = useRef(null);

  const ask = useCallback((o) => new Promise((resolve) => {
    resolver.current?.(false); // a dialog is already open: treat it as cancelled
    resolver.current = resolve;
    setOpts(o);
  }), []);

  const close = useCallback((answer) => {
    resolver.current?.(answer);
    resolver.current = null;
    setOpts(null);
  }, []);

  const onConfirm = useCallback(() => close(true), [close]);
  const onCancel = useCallback(() => close(false), [close]);

  const confirm = useMemo(() => {
    const fn = (o) => ask(o);
    fn.delete = (title, message) => ask({ title, message, confirmText: "Delete", tone: "danger" });
    fn.notice = (title, message) => ask({ title, message, confirmText: "OK", cancelText: null, tone: "warning" });
    return fn;
  }, [ask]);

  return (
    <Ctx.Provider value={confirm}>
      {children}
      <ConfirmDialog open={!!opts} {...opts} onConfirm={onConfirm} onCancel={onCancel} />
    </Ctx.Provider>
  );
}
