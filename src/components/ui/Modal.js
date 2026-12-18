"use client";
import { LuX } from "react-icons/lu";
import IconButton from "./IconButton";

export default function Modal({ open, onClose, children, wide }) {
  if (!open) return null;
  return (
    <>
      <div className="fixed inset-0 z-50 bg-black/50 print:hidden" onClick={onClose} />
      <div className={`fixed left-1/2 top-1/2 z-[60] max-h-[92vh] w-[94%] -translate-x-1/2 -translate-y-1/2 overflow-auto rounded-2xl bg-surface p-4 sm:p-6 print:static print:max-h-none print:w-full print:max-w-none print:translate-x-0 print:translate-y-0 print:overflow-visible print:p-0 ${wide ? "max-w-3xl" : "max-w-xl"}`}>
        <IconButton icon={LuX} label="Close" variant="soft" round size="sm" className="float-right print:hidden" onClick={onClose} />
        {children}
      </div>
    </>
  );
}
