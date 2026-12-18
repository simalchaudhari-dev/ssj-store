"use client";
import { useEffect, useState } from "react";
import { useShop } from "@/lib/ShopContext";
import { useConfirm } from "@/lib/ConfirmContext";
import LoginForm from "./LoginForm";
import Sidebar, { ADMIN_TABS } from "./Sidebar";
import Topbar from "./Topbar";
import DashboardTab from "./DashboardTab";
import ProductsTab from "./ProductsTab";
import CategoriesTab from "./CategoriesTab";
import OrdersTab from "./OrdersTab";
import CustomersTab from "./CustomersTab";
import PoliciesTab from "./PoliciesTab";

const TABS = { dash: DashboardTab, products: ProductsTab, cats: CategoriesTab, orders: OrdersTab, customers: CustomersTab, policies: PoliciesTab };
const SESSION_KEY = "jss_admin";

/* Admin shell: login gate + sidebar (drawer on phones) + topbar + active tab. go(tab, params) jumps to a tab with a preset filter. */
export default function AdminApp() {
  const { orders, resetAll, toast } = useShop();
  const confirm = useConfirm();
  const [authed, setAuthed] = useState(false);
  const [checked, setChecked] = useState(false);
  const [menu, setMenu] = useState(false);
  const [nav, setNav] = useState({ tab: "dash", params: {}, stamp: 0 });

  useEffect(() => { setAuthed(sessionStorage.getItem(SESSION_KEY) === "1"); setChecked(true); }, []);
  // lock page scroll behind the phone drawer
  useEffect(() => { document.body.style.overflow = menu ? "hidden" : ""; return () => { document.body.style.overflow = ""; }; }, [menu]);

  if (!checked) return null;
  if (!authed) return <LoginForm onSuccess={() => { sessionStorage.setItem(SESSION_KEY, "1"); setAuthed(true); }} />;

  const go = (tab, params = {}) => setNav((n) => ({ tab, params, stamp: n.stamp + 1 }));
  const newOrders = orders.filter((o) => o.status === "New").length;
  const Tab = TABS[nav.tab];

  return (
    <div className="grid min-h-screen bg-page md:grid-cols-[240px_1fr] print:block print:bg-white">
      <Sidebar
        tab={nav.tab}
        onTab={(t) => go(t)}
        badges={{ orders: newOrders }}
        open={menu}
        onClose={() => setMenu(false)}
        onReset={async () => {
          if (await confirm({ title: "Reset demo data?", message: "All products, categories and orders go back to the original demo data. Your changes will be lost.", confirmText: "Reset data", tone: "danger" })) { resetAll(); toast("Demo data restored"); }
        }}
        onLogout={() => { sessionStorage.removeItem(SESSION_KEY); setAuthed(false); }}
      />
      <div className="min-w-0">
        <Topbar title={ADMIN_TABS.find((t) => t.key === nav.tab).label} newOrders={newOrders} onBell={() => go("orders", { status: "New" })} onMenu={() => setMenu(true)} />
        <main className="mx-auto w-full max-w-[1500px] p-3 sm:p-5 print:max-w-none print:p-0"><Tab key={nav.stamp} params={nav.params} go={go} /></main>
      </div>
    </div>
  );
}
