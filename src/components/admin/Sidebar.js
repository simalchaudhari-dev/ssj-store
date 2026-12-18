import Link from "next/link";
import { IconButton } from "../ui";
import { LuLayoutDashboard, LuPackage, LuTags, LuReceipt, LuUsers, LuFileText, LuStore, LuRotateCcw, LuLogOut, LuX } from "react-icons/lu";

export const ADMIN_TABS = [
  { key: "dash", label: "Dashboard", Icon: LuLayoutDashboard, group: "Overview" },
  { key: "orders", label: "Orders", Icon: LuReceipt, group: "Manage" },
  { key: "products", label: "Products", Icon: LuPackage, group: "Manage" },
  { key: "cats", label: "Categories", Icon: LuTags, group: "Manage" },
  { key: "customers", label: "Customers", Icon: LuUsers, group: "Manage" },
  { key: "policies", label: "Policies", Icon: LuFileText, group: "Content" },
];

const ITEM = "flex w-full cursor-pointer items-center gap-2.5 whitespace-nowrap px-4 py-2.5 text-left text-sm transition hover:bg-white/10";

/* Fixed column on md+; on phones it is a slide-in drawer opened from the topbar menu button. */
export default function Sidebar({ tab, onTab, badges = {}, open, onClose, onReset, onLogout }) {
  const groups = [...new Set(ADMIN_TABS.map((t) => t.group))];
  const pick = (fn) => () => { onClose(); fn(); };
  return (
    <>
      {open && <div className="fixed inset-0 z-40 bg-black/55 md:hidden print:hidden" onClick={onClose} aria-hidden="true" />}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-navy text-slate-300 transition-transform duration-200 md:sticky md:top-0 md:z-auto md:h-screen md:w-auto md:translate-x-0 print:hidden ${open ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="flex items-center gap-2.5 border-b border-white/10 px-4 py-4">
          <img src="/images/logo.jpg" alt="" className="h-9 w-auto rounded bg-white p-0.5" />
          <div className="leading-tight"><b className="block text-white">JSS Admin</b><small className="text-slate-400">Store management</small></div>
          <IconButton icon={LuX} label="Close menu" variant="onDark" className="ml-auto md:hidden" onClick={onClose} />
        </div>

        <nav className="flex-1 overflow-y-auto py-2">
          {groups.map((g) => (
            <div key={g}>
              <div className="px-4 pb-1 pt-3 text-[11px] font-bold uppercase tracking-wider text-slate-500">{g}</div>
              {ADMIN_TABS.filter((t) => t.group === g).map(({ key, label, Icon }) => (
                <button key={key} onClick={pick(() => onTab(key))} aria-current={tab === key ? "page" : undefined}
                  className={`${ITEM} border-l-[3px] ${tab === key ? "border-gold bg-brand/90 text-white" : "border-transparent"}`}>
                  <Icon className="text-lg" />{label}
                  {badges[key] > 0 && <span className="ml-auto rounded-full bg-gold px-2 text-xs font-bold text-neutral-900">{badges[key]}</span>}
                </button>
              ))}
            </div>
          ))}
        </nav>

        <div className="border-t border-white/10 py-2">
          <Link href="/" target="_blank" className={ITEM}><LuStore className="text-lg" />View store</Link>
          <button className={ITEM} onClick={pick(onReset)}><LuRotateCcw className="text-lg" />Reset demo data</button>
          <button className={ITEM} onClick={pick(onLogout)}><LuLogOut className="text-lg" />Logout</button>
        </div>
      </aside>
    </>
  );
}
