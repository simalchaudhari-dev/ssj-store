"use client";
import { useEffect, useRef } from "react";
import { LuCircleHelp, LuTrash2, LuTriangleAlert } from "react-icons/lu";
import Button from "./Button";

const TONES = {
  danger: { Icon: LuTrash2, badge: "bg-danger-bg text-danger", button: "danger" },
  warning: { Icon: LuTriangleAlert, badge: "bg-warn-bg text-warn", button: "primary" },
  primary: { Icon: LuCircleHelp, badge: "bg-brand/10 text-brand", button: "primary" },
};

/**
 * Confirmation / notice dialog (replaces the browser's confirm() and alert()).
 * Normally used through useConfirm() from "@/lib/ConfirmContext".
 * cancelText={null} → single-button notice.  tone: danger | warning | primary.
 */
export default function ConfirmDialog({ open, title, message, confirmText = "Confirm", cancelText = "Cancel", tone = "primary", onConfirm, onCancel }) {
  const cancelRef = useRef(null);
  const confirmRef = useRef(null);
  const t = TONES[tone] || TONES.primary;

  useEffect(() => {
    if (!open) return;
    const back = document.activeElement;
    // destructive actions start on "Cancel" so a stray Enter can't delete anything
    (tone === "danger" && cancelRef.current ? cancelRef.current : confirmRef.current)?.focus();
    const onKey = (e) => { if (e.key === "Escape") onCancel(); };
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("keydown", onKey); back?.focus?.(); };
  }, [open, tone, onCancel]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[100] grid place-items-center p-4 print:hidden" role="presentation">
      <div className="dialog-fade absolute inset-0 bg-black/55" onClick={onCancel} />
      <div role="alertdialog" aria-modal="true" aria-labelledby="dlg-title" aria-describedby="dlg-msg" className="dialog-pop relative w-full max-w-sm rounded-2xl border border-line bg-surface p-6 shadow-2xl">
        <div className="flex gap-4">
          <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-full text-xl ${t.badge}`}><t.Icon /></span>
          <div className="min-w-0">
            <h2 id="dlg-title" className="text-lg font-bold text-heading">{title}</h2>
            {message && <p id="dlg-msg" className="mt-1 text-sm text-ink-2">{message}</p>}
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-2">
          {cancelText !== null && <Button ref={cancelRef} variant="outline" onClick={onCancel}>{cancelText}</Button>}
          <Button ref={confirmRef} variant={t.button} onClick={onConfirm}>{confirmText}</Button>
        </div>
      </div>
    </div>
  );
}
