"use client";
import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { LuCircleAlert, LuCircleCheck, LuInfo, LuTriangleAlert, LuX } from "react-icons/lu";

/*
 * Toast notifications (the small messages that slide in at the top right).
 *   const toast = useToast();
 *   toast("Product saved");                  // type is guessed from the words
 *   toast.success("Order placed");           // green
 *   toast.error("Could not save", { title: "Server problem" });
 *   toast.warning("Only 3 left");  toast.info("Code sent");
 * Each one closes itself after a few seconds (errors stay a little longer), pauses while the pointer is on it, and has a close button.
 */
const Ctx = createContext(null);
export const useToast = () => useContext(Ctx);

const STYLES = {
  success: { Icon: LuCircleCheck, ring: "ring-success/30", icon: "text-success", bar: "bg-success", title: "Done" },
  error: { Icon: LuCircleAlert, ring: "ring-danger/35", icon: "text-danger", bar: "bg-danger", title: "Something went wrong" },
  warning: { Icon: LuTriangleAlert, ring: "ring-warn/35", icon: "text-warn", bar: "bg-warn", title: "Please check" },
  info: { Icon: LuInfo, ring: "ring-info/30", icon: "text-info", bar: "bg-info", title: "Note" },
};
const DURATION = { success: 3500, info: 4000, warning: 5000, error: 6000 };
const MAX_VISIBLE = 4;

/* The old code calls toast("Product saved") with a plain sentence: work out the type from the words. */
export function guessType(msg) {
  const m = String(msg).toLowerCase();
  if (/(could not|couldn't|can't|cannot|failed|error|wrong|invalid|not found|too many|refused|unable|unavailable|not enough|no account)/.test(m)) return "error";
  if (/(needs|required|add a|enter |select |choose |only .* left)/.test(m)) return "warning";
  if (/(saved|added|deleted|updated|copied|created|restored|marked|duplicated|visible|hidden|placed|changed|welcome|logged|sent|removed)/.test(m)) return "success";
  return "info";
}

function ToastItem({ t, onClose }) {
  const s = STYLES[t.type];
  const [paused, setPaused] = useState(false);
  const timer = useRef(null);
  const left = useRef(t.duration);
  const started = useRef(0);

  // run the countdown; pausing keeps the time that is left
  const arm = useCallback(() => {
    started.current = Date.now();
    timer.current = setTimeout(onClose, left.current);
  }, [onClose]);
  const refCb = useCallback((node) => { if (node && !timer.current) arm(); }, [arm]);
  const pause = () => { clearTimeout(timer.current); timer.current = null; left.current -= Date.now() - started.current; setPaused(true); };
  const resume = () => { setPaused(false); arm(); };

  return (
    <motion.li
      ref={refCb} layout initial={{ opacity: 0, x: 60, scale: 0.96 }} animate={{ opacity: 1, x: 0, scale: 1 }} exit={{ opacity: 0, x: 60, scale: 0.96, transition: { duration: 0.18 } }}
      transition={{ type: "spring", stiffness: 420, damping: 32 }}
      role={t.type === "error" ? "alert" : "status"} onPointerEnter={pause} onPointerLeave={resume}
      className={`pointer-events-auto relative w-full overflow-hidden rounded-xl border border-line bg-surface/95 shadow-2xl ring-1 backdrop-blur-md ${s.ring}`}
    >
      <div className="flex items-start gap-3 p-3.5 pr-9">
        <s.Icon className={`mt-0.5 shrink-0 text-xl ${s.icon}`} />
        <div className="min-w-0 text-sm">
          <b className="block text-heading">{t.title || s.title}</b>
          <span className="break-words text-ink-2">{t.message}</span>
        </div>
      </div>
      <button type="button" aria-label="Dismiss" onClick={onClose} className="absolute right-2 top-2 grid h-6 w-6 cursor-pointer place-items-center rounded-md text-mute hover:bg-surface-3 hover:text-heading"><LuX /></button>
      <span className={`absolute bottom-0 left-0 h-0.5 origin-left ${s.bar}`} style={{ width: "100%", animation: `toast-bar ${t.duration}ms linear forwards`, animationPlayState: paused ? "paused" : "running" }} />
    </motion.li>
  );
}

export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);
  const seq = useRef(0);

  const dismiss = useCallback((id) => setItems((list) => list.filter((t) => t.id !== id)), []);

  const push = useCallback((type, message, opts = {}) => {
    if (!message) return;
    const text = String(message);
    setItems((list) => {
      // the same message twice in a row only restarts the first one's timer
      if (list.some((t) => t.type === type && t.message === text)) return list.map((t) => (t.type === type && t.message === text ? { ...t, id: ++seq.current } : t));
      const next = [...list, { id: ++seq.current, type, message: text, title: opts.title, duration: opts.duration || DURATION[type] }];
      return next.slice(-MAX_VISIBLE);
    });
  }, []);

  const api = useMemo(() => {
    const toast = (message, opts) => push(typeof opts === "string" ? opts : guessType(message), message, typeof opts === "object" ? opts : {});
    toast.success = (m, o) => push("success", m, o);
    toast.error = (m, o) => push("error", m, o);
    toast.warning = (m, o) => push("warning", m, o);
    toast.info = (m, o) => push("info", m, o);
    toast.dismiss = dismiss;
    return toast;
  }, [push, dismiss]);

  return (
    <Ctx.Provider value={api}>
      {children}
      <ol aria-label="Notifications" className="pointer-events-none fixed inset-x-3 top-3 z-[200] flex flex-col gap-2 sm:inset-x-auto sm:right-4 sm:top-4 sm:w-[360px] print:hidden">
        <AnimatePresence initial={false}>
          {items.map((t) => <ToastItem key={t.id} t={t} onClose={() => dismiss(t.id)} />)}
        </AnimatePresence>
      </ol>
    </Ctx.Provider>
  );
}
