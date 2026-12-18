import { LuBell, LuMenu } from "react-icons/lu";
import { IconButton } from "../ui";
import ThemeToggle from "../ui/ThemeToggle";

export default function Topbar({ title, newOrders, onBell, onMenu }) {
  const today = new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-2 border-b border-line bg-surface/90 px-3 py-2.5 backdrop-blur sm:px-5 sm:py-3 print:hidden">
      <div className="flex min-w-0 items-center gap-2">
        <IconButton icon={LuMenu} label="Open menu" className="md:hidden" onClick={onMenu} />
        <div className="min-w-0">
          <b className="block truncate text-lg leading-tight text-heading">{title}</b>
          <small className="hidden text-mute sm:block">{today}</small>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <ThemeToggle />
        <IconButton icon={LuBell} label={`${newOrders} new orders`} badge={newOrders} onClick={onBell} />
        <span className="flex h-10 items-center gap-2 rounded-lg border border-line px-2 text-sm font-semibold text-heading sm:px-2.5">
          <span className="grid h-7 w-7 place-items-center rounded-full bg-brand text-xs text-white">A</span><span className="hidden sm:inline">Admin</span>
        </span>
      </div>
    </header>
  );
}
