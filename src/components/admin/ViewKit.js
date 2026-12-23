"use client";
import Link from "next/link";
import { LuArrowLeft } from "react-icons/lu";
import { Card, DataTable, StatusBadge } from "../ui";
import { fmt } from "@/lib/data";
import { formatDate } from "./constants";

/* Pieces shared by the admin "view" pages (product, customer, category): back link + title row, a labelled detail grid, and an orders table. */

export function ViewHeader({ backHref, backLabel, title, badge, actions }) {
  return (
    <div className="mb-4 flex flex-wrap items-center gap-3 print:hidden">
      <Link href={backHref} className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline"><LuArrowLeft />{backLabel}</Link>
      <h1 className="text-xl font-extrabold text-heading">{title}</h1>
      {badge}
      {actions && <div className="ml-auto flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

/** rows: [[label, value], ...] – empty values are skipped */
export function DetailList({ rows, className = "" }) {
  return (
    <dl className={`grid gap-x-8 sm:grid-cols-2 ${className}`}>
      {rows.filter(([, v]) => v !== undefined && v !== null && v !== "").map(([k, v]) => (
        <div key={k} className="flex justify-between gap-4 border-b border-line py-2.5 text-sm"><dt className="text-mute">{k}</dt><dd className="min-w-0 break-words text-right font-semibold text-heading">{v}</dd></div>
      ))}
    </dl>
  );
}

export function Section({ title, children, className = "" }) {
  return (
    <Card className={`mb-4 ${className}`}>
      <h2 className="mb-3 text-base font-bold text-heading">{title}</h2>
      {children}
    </Card>
  );
}

/** A small table of orders; clicking a row opens the order page. */
export function OrdersMini({ orders, onOpen, empty = "No orders yet." }) {
  return (
    <DataTable paginate={orders.length > 8} pageSize={8} rows={orders} rowKey="id" onRowClick={(o) => onOpen(o.id)} empty={empty} initialSort={{ key: "date", dir: "desc" }} columns={[
      { key: "id", header: "Order", nowrap: true, render: (o) => <b className="text-heading">{o.id}</b> },
      { key: "date", header: "Date", nowrap: true, sortable: true, sortValue: (o) => +new Date(o.date), render: (o) => formatDate(o.date) },
      { key: "customer", header: "Customer" },
      { key: "total", header: "Total", align: "right", nowrap: true, sortable: true, sortValue: (o) => o.total, render: (o) => <b>{fmt(o.total)}</b> },
      { key: "status", header: "Status", render: (o) => <StatusBadge status={o.status} /> },
    ]} />
  );
}

/** Orders that are not cancelled and what they add up to */
export const summarise = (orders) => {
  const live = orders.filter((o) => o.status !== "Cancelled");
  const spent = live.reduce((s, o) => s + o.total, 0);
  return { count: orders.length, spent, average: live.length ? Math.round(spent / live.length) : 0, last: orders.length ? orders.map((o) => o.date).sort().at(-1) : null };
};
