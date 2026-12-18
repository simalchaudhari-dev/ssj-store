import { LuCircleDot, LuClock, LuCircleCheck, LuCircleX } from "react-icons/lu";
import { useTheme } from "@/lib/ThemeContext";

/* Chart colours: validated categorical slots, stepped separately for the light and dark surface. */
export const CHART_LIGHT = { s1: "#257de0", s2: "#f47230", grid: "#e7e7e7", axis: "#c2c2c2", ink: "#191919", ink2: "#666666", surface: "#ffffff" };
export const CHART_DARK = { s1: "#338ced", s2: "#e76624", grid: "#2b3c4c", axis: "#40566b", ink: "#eaf0f6", ink2: "#a9b8c6", surface: "#152029" };
export const C = CHART_LIGHT; // static default (light)

/** Chart colours for the current theme. */
export function useChartColors() {
  return useTheme().theme === "dark" ? CHART_DARK : CHART_LIGHT;
}

/* Order status: colour + icon + label (never colour alone). These steps clear 3:1 on both surfaces. */
export const STATUS = {
  New: { color: "#257de0", Icon: LuCircleDot },
  Processing: { color: "#fbb315", Icon: LuClock },
  Delivered: { color: "#0aac23", Icon: LuCircleCheck },
  Cancelled: { color: "#dc3c3d", Icon: LuCircleX },
};

export const compact = (n) => new Intl.NumberFormat("en-IN", { notation: "compact", maximumFractionDigits: 1 }).format(n);
export const rupees = (n) => "₹" + compact(n);
