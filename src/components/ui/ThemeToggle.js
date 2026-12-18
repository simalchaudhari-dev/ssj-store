"use client";
import { LuMoon, LuSun } from "react-icons/lu";
import { useTheme } from "@/lib/ThemeContext";
import IconButton from "./IconButton";

/* Light / dark switch. Icons swap with CSS (dark: variant), so server and client markup always match. */
export default function ThemeToggle({ className = "" }) {
  const { toggle } = useTheme();
  return (
    <IconButton label="Toggle dark mode" title="Light / dark mode" onClick={toggle} className={className}>
      <LuMoon className="dark:hidden" />
      <LuSun className="hidden dark:block" />
    </IconButton>
  );
}
