"use client";
import { useSyncExternalStore } from "react";

/** true while the media query matches (false on the server / first paint). e.g. useMediaQuery("(max-width: 639px)") */
export function useMediaQuery(query) {
  return useSyncExternalStore(
    (notify) => { const m = window.matchMedia(query); m.addEventListener("change", notify); return () => m.removeEventListener("change", notify); },
    () => window.matchMedia(query).matches,
    () => false,
  );
}
