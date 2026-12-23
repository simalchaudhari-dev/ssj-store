"use client";
import AuroraBackdrop from "../ui/AuroraBackdrop";
import AnimatedContent from "../reactbits/AnimatedContent";
import GradientText from "../reactbits/GradientText";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { LuBellRing, LuIndianRupee, LuPlus, LuReceipt, LuTriangleAlert, LuWallet } from "react-icons/lu";
import { useShop } from "@/lib/ShopContext";
import { fmt } from "@/lib/data";
import { anchorDate, byStatus, dailySeries, inRange, pctChange, salesByCategory, summarize, topProducts } from "@/lib/analytics";
import { Button, DataTable, LinkButton, StatusBadge, Tabs } from "../ui";
import PageTitle from "./PageTitle";
import StatCard from "./StatCard";
import ChartCard from "./charts/ChartCard";
import RevenueChart from "./charts/RevenueChart";
import HBarChart from "./charts/HBarChart";
import DonutChart from "./charts/DonutChart";
import { STATUS, compact, rupees } from "./theme";
import { formatDate } from "./constants";

const RANGES = [{ key: 7, label: "7 days" }, { key: 30, label: "30 days" }, { key: 0, label: "All time" }];

export default function DashboardTab({ go }) {
  const router = useRouter();
  const { shop, products, orders, categories, saveProduct, toast } = useShop();
  const lowAt = shop.lowStockAt ?? 10; // "low stock" limit from Admin > Settings
  const [days, setDays] = useState(30);

  const d = useMemo(() => {
    const anchor = anchorDate(orders);
    const cur = inRange(orders, days, anchor);
    const now = summarize(cur);
    const prev = days ? summarize(inRange(orders, days, anchor, 1)) : null;
    return {
      cur, now,
      revDelta: prev ? pctChange(now.revenue, prev.revenue) : null,
      ordDelta: prev ? pctChange(now.orders, prev.orders) : null,
      series: dailySeries(cur, days, anchor),
      status: byStatus(cur),
      cats: salesByCategory(cur, products, categories),
      top: topProducts(cur, 6),
    };
  }, [orders, products, categories, days]);

  const recent = [...orders].sort((a, b) => +new Date(b.date) - +new Date(a.date)).slice(0, 6);
  const low = products.filter((p) => p.stock < lowAt).sort((a, b) => a.stock - b.stock);
  const newCount = orders.filter((o) => o.status === "New").length;
  const vs = days ? `vs prev ${days}d` : "";
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  return (
    <>
      <PageTitle action={<Tabs variant="segment" label="Date range" items={RANGES} value={days} onChange={setDays} />}>Dashboard</PageTitle>

      <section className="relative isolate mb-4 overflow-hidden rounded-2xl bg-navy px-5 py-5 text-white sm:px-7 sm:py-6">
        <AuroraBackdrop opacity={0.55} height={0.9} />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm text-white/70">{new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</p>
            <h2 className="text-2xl font-extrabold">{greeting}, <GradientText colors={["#f5b50a", "#ffe58a", "#f5b50a"]} animationSpeed={6}>Admin</GradientText></h2>
            <p className="mt-1 flex items-center gap-2 text-sm text-white/85">
              <LuBellRing className="text-gold" />
              {newCount > 0 ? `${newCount} new ${newCount === 1 ? "order is" : "orders are"} waiting to be processed.` : "No new orders right now. You are all caught up."}
            </p>
          </div>
          {newCount > 0 && <Button variant="gold" onClick={() => go("orders", { status: "New" })}>Review orders</Button>}
        </div>
      </section>

      <AnimatedContent stagger={0.07} distance={30} duration={0.55} className="mb-5 grid grid-cols-2 gap-2.5 sm:gap-3 xl:grid-cols-5">
        <StatCard icon={LuIndianRupee} label="Revenue" to={d.now.revenue} money tone="bg-success-bg text-success" delta={d.revDelta} deltaLabel={vs} />
        <StatCard icon={LuReceipt} label="Orders" to={d.now.orders} tone="bg-indigo-100 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300" delta={d.ordDelta} deltaLabel={vs} />
        <StatCard icon={LuWallet} label="Avg. order value" to={d.now.aov} money tone="bg-sky-100 text-sky-600 dark:bg-sky-500/20 dark:text-sky-300" />
        <StatCard icon={LuBellRing} label="Pending orders" to={d.now.pending} tone="bg-warn-bg text-amber-600" onClick={() => go("orders", { status: "Processing" })} />
        <StatCard className="col-span-2 xl:col-span-1" icon={LuTriangleAlert} label="Low stock items" to={low.length} tone="bg-danger-bg text-danger" onClick={() => go("products", { stock: "low" })} />
      </AnimatedContent>

      <div className="mb-4 grid gap-4 lg:grid-cols-3">
        <ChartCard className="lg:col-span-2" title="Revenue" subtitle={days ? `Daily revenue, last ${days} days (cancelled orders excluded)` : "Daily revenue, all time (cancelled orders excluded)"}
          table={{ head: ["Day", "Orders", "Revenue"], rows: d.series.map((r) => [r.day, r.orders, fmt(r.revenue)]) }}>
          <RevenueChart data={d.series} />
        </ChartCard>
        <ChartCard title="Orders by status" subtitle="Number of orders"
          table={{ head: ["Status", "Orders"], rows: d.status.map((r) => [r.status, r.count]) }}>
          <DonutChart centerLabel="Orders" data={d.status.map((r) => ({ name: r.status, value: r.count, color: STATUS[r.status].color, Icon: STATUS[r.status].Icon }))} />
        </ChartCard>
      </div>

      <div className="mb-5 grid gap-4 lg:grid-cols-2">
        <ChartCard title="Sales by category" subtitle="Revenue"
          table={{ head: ["Category", "Revenue"], rows: d.cats.map((r) => [r.name, fmt(r.revenue)]) }}>
          <HBarChart data={d.cats} nameKey="name" valueKey="revenue" valueLabel="revenue" short={rupees} long={fmt} labelWidth={150} />
        </ChartCard>
        <ChartCard title="Top products" subtitle="By revenue"
          table={{ head: ["Product", "Units", "Revenue"], rows: d.top.map((r) => [r.name, compact(r.qty), fmt(r.revenue)]) }}>
          <HBarChart data={d.top} nameKey="name" valueKey="revenue" valueLabel="revenue" short={rupees} long={fmt} labelWidth={190} color="#f5b50a" to="#ff8a00" />
        </ChartCard>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.6fr_1fr]">
        <div>
          <div className="mb-2 flex items-center justify-between"><h3 className="font-bold text-heading">Recent orders</h3><LinkButton className="text-sm" onClick={() => go("orders")}>View all</LinkButton></div>
          <DataTable paginate={false} rows={recent} onRowClick={(o) => router.push(`/admin/orders/${o.id}`)} columns={[
            { key: "id", header: "Order", nowrap: true, render: (o) => <b className="text-heading">{o.id}</b> },
            { key: "date", header: "Date", nowrap: true, render: (o) => formatDate(o.date) },
            { key: "customer", header: "Customer" },
            { key: "total", header: "Total", align: "right", nowrap: true, render: (o) => <b>{fmt(o.total)}</b> },
            { key: "status", header: "Status", render: (o) => <StatusBadge status={o.status} /> },
          ]} />
        </div>
        <div>
          <h3 className="mb-2 font-bold text-heading">Low stock (under 10)</h3>
          <DataTable cardView={false} paginate={false} rows={low.slice(0, 6)} empty="All products are well stocked." columns={[
            { key: "name", header: "Product", className: "max-w-[200px] truncate" },
            { key: "stock", header: "Stock", align: "right", render: (p) => <b className={p.stock === 0 ? "text-danger" : "text-warn"}>{p.stock}</b> },
            { key: "add", header: "", align: "right", render: (p) => <Button size="sm" variant="outline" icon={LuPlus} onClick={() => { saveProduct({ id: p.id, stock: p.stock + 10 }); toast("Added 10 to stock"); }}>10</Button> },
          ]} />
        </div>
      </div>
    </>
  );
}
