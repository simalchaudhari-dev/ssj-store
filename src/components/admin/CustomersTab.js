"use client";
import { useMemo, useState } from "react";
import { LuDownload, LuPhone } from "react-icons/lu";
import { useShop } from "@/lib/ShopContext";
import { fmt } from "@/lib/data";
import { customersFrom } from "@/lib/analytics";
import { Button, DataTable, SearchInput } from "../ui";
import PageTitle from "./PageTitle";
import { formatDate } from "./constants";
import { downloadCsv } from "./utils";

/* Customers are derived from orders (grouped by phone number). */
export default function CustomersTab({ go }) {
  const { orders } = useShop();
  const [q, setQ] = useState("");
  const all = useMemo(() => customersFrom(orders), [orders]);
  const list = all.filter((c) => `${c.name} ${c.phone}`.toLowerCase().includes(q.trim().toLowerCase()));

  const columns = [
    { key: "name", header: "Customer", sortable: true, sortValue: (c) => c.name, render: (c) => (
      <span className="inline-flex items-center gap-2.5"><span className="grid h-8 w-8 place-items-center rounded-full bg-brand/10 text-sm font-bold text-brand">{c.name[0]}</span><b className="text-heading">{c.name}</b></span>
    ) },
    { key: "phone", header: "Phone", nowrap: true, render: (c) => <a href={`tel:${c.phone}`} className="inline-flex items-center gap-1 text-brand hover:underline"><LuPhone />{c.phone}</a> },
    { key: "orders", header: "Orders", align: "right", sortable: true, sortValue: (c) => c.orders },
    { key: "spent", header: "Total spent", align: "right", sortable: true, nowrap: true, sortValue: (c) => c.spent, render: (c) => <b>{fmt(c.spent)}</b> },
    { key: "last", header: "Last order", sortable: true, nowrap: true, sortValue: (c) => +new Date(c.last), render: (c) => formatDate(c.last) },
    { key: "actions", header: "", align: "right", nowrap: true, render: (c) => <Button variant="outline" size="sm" onClick={() => go("orders", { q: c.phone })}>View orders</Button> },
  ];

  return (
    <>
      <PageTitle action={
        <Button variant="outline" icon={LuDownload} onClick={() => downloadCsv("customers.csv", [["Name", "Phone", "Email", "Orders", "Total spent", "Last order"], ...list.map((c) => [c.name, c.phone, c.email, c.orders, c.spent, formatDate(c.last)])])}>Export CSV</Button>
      }>Customers</PageTitle>
      <div className="mb-3 flex items-center gap-3">
        <SearchInput value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name or phone…" className="w-full sm:w-72" />
        <span className="text-sm text-mute">{list.length} customers</span>
      </div>
      <DataTable columns={columns} rows={list} rowKey="phone" initialSort={{ key: "spent", dir: "desc" }} empty="No customers yet." />
    </>
  );
}
