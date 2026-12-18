"use client";
import { useState } from "react";
import { LuDownload } from "react-icons/lu";
import { useShop } from "@/lib/ShopContext";
import { Button, Modal, SearchInput, Select, Tabs } from "../ui";
import PageTitle from "./PageTitle";
import OrdersTable, { isPaid } from "./OrdersTable";
import OrderDetail from "./OrderDetail";
import { ORDER_STATUSES, formatDate } from "./constants";
import { downloadCsv } from "./utils";

export default function OrdersTab({ params = {} }) {
  const { orders } = useShop();
  const [status, setStatus] = useState(params.status || "");
  const [pay, setPay] = useState("");
  const [q, setQ] = useState(params.q || "");
  const [openId, setOpenId] = useState(params.open || null);

  const list = orders.filter((o) =>
    (!status || o.status === status) &&
    (!pay || (pay === "paid") === isPaid(o)) &&
    `${o.id} ${o.customer} ${o.phone}`.toLowerCase().includes(q.trim().toLowerCase()));

  const exportCsv = () => downloadCsv("orders.csv", [
    ["Order", "Date", "Customer", "Phone", "Address", "Items", "Subtotal", "Delivery fee", "Total", "Payment", "Payment status", "Status"],
    ...list.map((o) => [o.id, formatDate(o.date), o.customer, o.phone, o.address, o.items.map((i) => `${i.name} x${i.qty}`).join("; "), o.subtotal ?? o.total, o.deliveryFee || 0, o.total, o.payment, o.paymentStatus, o.status]),
  ]);

  const statusTabs = [
    { key: "", label: "All", count: orders.length },
    ...ORDER_STATUSES.map((s) => ({ key: s, label: s, count: orders.filter((o) => o.status === s).length })),
  ];

  return (
    <>
      <div className="print:hidden">
        <PageTitle action={<Button variant="outline" icon={LuDownload} onClick={exportCsv}>Export CSV</Button>}>Orders</PageTitle>
        <Tabs label="Filter orders by status" items={statusTabs} value={status} onChange={setStatus} className="mb-3" />
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <SearchInput value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search order, name or phone…" className="w-full sm:w-72" />
          <Select size="sm" className="!w-40" value={pay} onChange={(e) => setPay(e.target.value)} aria-label="Payment filter">
            <option value="">All payments</option><option value="paid">Paid</option><option value="unpaid">Unpaid</option>
          </Select>
          <span className="text-sm text-mute">{list.length} {list.length === 1 ? "order" : "orders"}</span>
        </div>
        <OrdersTable orders={list} onView={setOpenId} />
      </div>
      <Modal open={!!openId} onClose={() => setOpenId(null)} wide>{openId && <OrderDetail orderId={openId} onClose={() => setOpenId(null)} />}</Modal>
    </>
  );
}
