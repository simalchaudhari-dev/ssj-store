"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useShop } from "@/lib/ShopContext";
import { useAuth } from "@/lib/AuthContext";
import { useToast } from "@/lib/ToastContext";
import { ADMIN_PATHS } from "./constants";
import Loader from "../ui/Loader";
import Sidebar, { ADMIN_TABS } from "./Sidebar";
import Topbar from "./Topbar";
import DashboardTab from "./DashboardTab";
import ProductsTab from "./ProductsTab";
import CategoriesTab from "./CategoriesTab";
import OrdersTab from "./OrdersTab";
import CustomersTab from "./CustomersTab";
import PoliciesTab from "./PoliciesTab";
import SettingsTab from "./SettingsTab";
import ProductEditPage from "./ProductEditPage";
import OrderDetailPage from "./OrderDetailPage";
import ProductViewPage from "./ProductViewPage";
import CustomerViewPage from "./CustomerViewPage";
import CustomerEditPage from "./CustomerEditPage";
import CategoryViewPage from "./CategoryViewPage";

const TABS = { dash: DashboardTab, products: ProductsTab, cats: CategoriesTab, orders: OrdersTab, customers: CustomersTab, policies: PoliciesTab, settings: SettingsTab };

const subTitle = (s) => ({
  order: "Order details",
  product: s.mode === "new" ? "Add product" : s.mode === "edit" ? "Edit product" : "Product details",
  customer: s.mode === "edit" ? "Edit customer" : "Customer details",
  category: "Category details",
})[s.type];

/* The record page for the current URL */
function SubPage({ sub }) {
  if (sub.type === "order") return <OrderDetailPage id={sub.id} />;
  if (sub.type === "customer") return sub.mode === "edit" ? <CustomerEditPage id={sub.id} /> : <CustomerViewPage id={sub.id} />;
  if (sub.type === "category") return <CategoryViewPage id={sub.id} />;
  return sub.mode === "view" ? <ProductViewPage id={sub.id} /> : <ProductEditPage mode={sub.mode} id={sub.id} />;
}

/*
 * Admin shell. Each section has its own URL (/admin, /admin/orders, /admin/products ...), so refresh, back and shared links work.
 * Visitors without an admin session (cookie from /api/admin/auth/login) are sent to the shared /login page.
 * go(tab, params) jumps to a section with a preset filter.
 */
export default function AdminApp({ tab = "dash", sub = null }) {
  const { orders, ready, ordersReady, enterAdmin } = useShop();
  const { role, ready: authReady, adoptAdmin, logoutAdmin } = useAuth();
  const toast = useToast();
  const router = useRouter();
  const [authed, setAuthed] = useState(false);
  const [menu, setMenu] = useState(false);
  const [nav, setNav] = useState({ params: {}, stamp: 0 });

  // Access by role: admin -> in. customer -> back to their account. nobody -> login.
  useEffect(() => {
    if (!authReady) return undefined;
    let alive = true;
    if (role === "admin") { setAuthed(true); return undefined; }
    if (role === "customer") {
      toast.warning("The admin panel is only for admin accounts. You are logged in as a customer.", { title: "No access" });
      router.replace("/account");
      return undefined;
    }
    // no admin flag in this browser: a valid admin cookie may still exist (older login), so ask the server once
    fetch("/api/admin/auth/me", { credentials: "same-origin" })
      .then(async (r) => {
        if (!alive) return;
        if (r.ok) { adoptAdmin((await r.json()).admin); setAuthed(true); }
        else router.replace(`/login?next=${encodeURIComponent(window.location.pathname)}`);
      })
      .catch(() => alive && router.replace("/login?next=/admin"));
    return () => { alive = false; };
  }, [authReady, role, router, adoptAdmin, toast]);
  // once logged in, load hidden products and every order from the database
  useEffect(() => { if (authed) enterAdmin(); }, [authed, enterAdmin]);
  // lock page scroll behind the phone drawer
  useEffect(() => { document.body.style.overflow = menu ? "hidden" : ""; return () => { document.body.style.overflow = ""; }; }, [menu]);

  if (!authed || !ready || !ordersReady) return <Loader fullPage label={authed ? "Loading store data…" : "Checking your login…"} />;

  const go = (to, params = {}) => { setNav((n) => ({ params, stamp: n.stamp + 1 })); router.push(ADMIN_PATHS[to]); };
  const logout = async () => {
    await logoutAdmin();
    router.replace("/login");
  };
  const newOrders = orders.filter((o) => o.status === "New").length;
  const Tab = TABS[tab];

  return (
    <div className="grid min-h-screen bg-page md:grid-cols-[240px_1fr] print:block print:bg-white">
      <Sidebar
        tab={tab}
        onTab={(t) => go(t)}
        badges={{ orders: newOrders }}
        open={menu}
        onClose={() => setMenu(false)}
        onLogout={logout}
      />
      <div className="min-w-0">
        <Topbar title={sub ? subTitle(sub) : ADMIN_TABS.find((t) => t.key === tab).label} newOrders={newOrders} onBell={() => go("orders", { status: "New" })} onMenu={() => setMenu(true)} />
        <main className="mx-auto w-full max-w-[1500px] p-3 sm:p-5 print:max-w-none print:p-0"><div key={`${tab}-${nav.stamp}-${sub ? `${sub.type}-${sub.mode || ""}-${sub.id || ""}` : ""}`} className="page-in">
          {sub ? <SubPage sub={sub} /> : <Tab params={nav.params} go={go} />}
        </div></main>
      </div>
    </div>
  );
}
