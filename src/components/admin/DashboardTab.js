"use client";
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
import { STATUS, compact, rupees } from "./theme";
import { formatDate } from "./constants";

const RANGES = [{ key: 7, label: "7 days" }, { key: 30, label: "30 days" }, { key: 0, label: "All time" }];

export default function DashboardTab({ go }) {
  const { products, orders, categories, saveProduct, toast } = useShop();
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
  const low = products.filter((p) => p.stock < 10).sort((a, b) => a.stock - b.stock);
  const newCount = orders.filter((o) => o.status === "New").length;
  const vs = days ? `vs prev ${days}d` : "";

  return (
    <>
      <PageTitle action={<Tabs variant="segment" label="Date range" items={RANGES} value={days} onChange={setDays} />}>Dashboard</PageTitle>

      {newCount > 0 && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-info/30 bg-info-bg px-4 py-3 text-sm text-info">
          <span className="flex items-center gap-2 font-semibold"><LuBellRing className="text-lg" />{newCount} new {newCount === 1 ? "order is" : "orders are"} waiting to be processed.</span>
          <Button variant="primary" size="sm" onClick={() => go("orders", { status: "New" })}>Review orders</Button>
        </div>
      )}

      <div className="mb-5 grid grid-cols-2 gap-2.5 sm:gap-3 xl:grid-cols-5">
        <StatCard icon={LuIndianRupee} label="Revenue" value={fmt(d.now.revenue)} tone="bg-success-bg text-success" delta={d.revDelta} deltaLabel={vs} />
        <StatCard icon={LuReceipt} label="Orders" value={d.now.orders} tone="bg-indigo-100 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300" delta={d.ordDelta} deltaLabel={vs} />
        <StatCard icon={LuWallet} label="Avg. order value" value={fmt(d.now.aov)} tone="bg-sky-100 text-sky-600 dark:bg-sky-500/20 dark:text-sky-300" />
        <StatCard icon={LuBellRing} label="Pending orders" value={d.now.pending} tone="bg-warn-bg text-amber-600" onClick={() => go("orders", { status: "Processing" })} />
        <StatCard className="col-span-2 xl:col-span-1" icon={LuTriangleAlert} label="Low stock items" value={low.length} tone="bg-danger-bg text-danger" onClick={() => go("products", { stock: "low" })} />
      </div>

      <div className="mb-4 grid gap-4 lg:grid-cols-3">
        <ChartCard className="lg:col-span-2" title="Revenue" subtitle={days ? `Daily revenue, last ${days} days (cancelled orders excluded)` : "Daily revenue, all time (cancelled orders excluded)"}
          table={{ head: ["Day", "Orders", "Revenue"], rows: d.series.map((r) => [r.day, r.orders, fmt(r.revenue)]) }}>
          <RevenueChart data={d.series} />
        </ChartCard>
        <ChartCard title="Orders by status" subtitle="Number of orders"
          table={{ head: ["Status", "Orders"], rows: d.status.map((r) => [r.status, r.count]) }}>
          <HBarChart data={d.status} nameKey="status" valueKey="count" valueLabel="orders" short={(v) => v} long={(v) => v} colorOf={(r) => STATUS[r.status].color} labelWidth={96} />
        </ChartCard>
      </div>

      <div className="mb-5 grid gap-4 lg:grid-cols-2">
        <ChartCard title="Sales by category" subtitle="Revenue"
          table={{ head: ["Category", "Revenue"], rows: d.cats.map((r) => [r.name, fmt(r.revenue)]) }}>
          <HBarChart data={d.cats} nameKey="name" valueKey="revenue" valueLabel="revenue" short={rupees} long={fmt} labelWidth={150} />
        </ChartCard>
        <ChartCard title="Top products" subtitle="By revenue"
          table={{ head: ["Product", "Units", "Revenue"], rows: d.top.map((r) => [r.name, compact(r.qty), fmt(r.revenue)]) }}>
          <HBarChart data={d.top} nameKey="name" valueKey="revenue" valueLabel="revenue" short={rupees} long={fmt} labelWidth={190} />
        </ChartCard>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.6fr_1fr]">
        <div>
          <div className="mb-2 flex items-center justify-between"><h3 className="font-bold text-heading">Recent orders</h3><LinkButton className="text-sm" onClick={() => go("orders")}>View all</LinkButton></div>
          <DataTable paginate={false} rows={recent} onRowClick={(o) => go("orders", { open: o.id })} columns={[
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
