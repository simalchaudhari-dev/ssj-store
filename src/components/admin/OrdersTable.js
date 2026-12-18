"use client";
import { LuEye, LuTrash2 } from "react-icons/lu";
import { useShop } from "@/lib/ShopContext";
import { useConfirm } from "@/lib/ConfirmContext";
import { fmt } from "@/lib/data";
import { Badge, Button, DataTable, Select } from "../ui";
import { ORDER_STATUSES, formatDate } from "./constants";
import { STATUS } from "./theme";

const STATUS_OPTIONS = ORDER_STATUSES.map((s) => ({ value: s, label: s, color: STATUS[s].color }));

export const isPaid = (o) => String(o.paymentStatus || "").startsWith("Paid");

export function PaymentTag({ order: o }) {
  return (
    <span className="inline-flex flex-wrap items-center gap-1.5 text-[13px]">
      {o.payment || "—"}
      <Badge tone={isPaid(o) ? "success" : "warn"}>{isPaid(o) ? "Paid" : "Unpaid"}</Badge>
    </span>
  );
}

export default function OrdersTable({ orders, onView }) {
  const { setOrderStatus, deleteOrder, toast } = useShop();
  const confirm = useConfirm();

  const columns = [
    { key: "id", header: "Order", sortable: true, nowrap: true, sortValue: (o) => parseInt(o.id.replace(/\D/g, ""), 10), render: (o) => <b className="text-heading">{o.id}</b> },
    { key: "date", header: "Date", sortable: true, nowrap: true, sortValue: (o) => +new Date(o.date), render: (o) => formatDate(o.date) },
    { key: "customer", header: "Customer", sortable: true, sortValue: (o) => o.customer, render: (o) => <><div className="font-semibold">{o.customer}</div><div className="text-xs text-mute">{o.phone}</div></> },
    { key: "items", header: "Items", full: true, className: "max-w-[230px]", render: (o) => <><div className="truncate">{o.items[0]?.name}</div>{o.items.length > 1 && <div className="text-xs text-mute">+{o.items.length - 1} more</div>}</> },
    { key: "total", header: "Total", align: "right", sortable: true, nowrap: true, sortValue: (o) => o.total, render: (o) => <b>{fmt(o.total)}</b> },
    { key: "payment", header: "Payment", render: (o) => <PaymentTag order={o} /> },
    {
      key: "status", header: "Status", full: true, sortable: true, sortValue: (o) => o.status,
      render: (o) => (
        <Select size="sm" aria-label="Order status" className="!w-36" value={o.status} options={STATUS_OPTIONS} onChange={(e) => { setOrderStatus(o.id, e.target.value); toast(`${o.id} → ${e.target.value}`); }} />
      ),
    },
    {
      key: "actions", header: "", align: "right", nowrap: true,
      render: (o) => (
        <div className="flex justify-end gap-1.5">
          <Button variant="outline" size="sm" icon={LuEye} onClick={() => onView(o.id)}>View</Button>
          <Button variant="danger" size="sm" icon={LuTrash2} aria-label={`Delete order ${o.id}`} onClick={async () => { if (await confirm.delete(`Delete order ${o.id}?`, `Order ${o.id} for ${o.customer} will be removed permanently. This cannot be undone.`)) { deleteOrder(o.id); toast("Order deleted"); } }} />
        </div>
      ),
    },
  ];

  return <DataTable columns={columns} rows={orders} initialSort={{ key: "date", dir: "desc" }} empty="No orders match your filters." />;
}
