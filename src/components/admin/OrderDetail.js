"use client";
import { LuBadgeCheck, LuPhone, LuPrinter, LuTrash2 } from "react-icons/lu";
import { useShop } from "@/lib/ShopContext";
import { useConfirm } from "@/lib/ConfirmContext";
import { fmt } from "@/lib/data";
import { Button, Card, Tabs } from "../ui";
import Table from "../ui/Table";
import PrintHeader from "../ui/PrintHeader";
import StatusBadge from "../ui/StatusBadge";
import { ORDER_STATUSES, formatDate } from "./constants";
import { PaymentTag, isPaid } from "./OrdersTable";

/* Full order view with the actions an admin needs: change status, mark paid, print, delete. */
export default function OrderDetail({ orderId, onClose }) {
  const { orders, setOrderStatus, setOrderPayment, deleteOrder, toast } = useShop();
  const confirm = useConfirm();
  const o = orders.find((x) => x.id === orderId);
  if (!o) return <p className="p-6 text-mute">Order not found.</p>;
  const subtotal = o.subtotal ?? o.total;

  return (
    <>
      <PrintHeader title="Order" number={o.id} date={formatDate(o.date)} />

      <div className="mb-3 flex flex-wrap items-center gap-3 print:hidden">
        <h2 className="text-xl font-bold">Order {o.id}</h2><StatusBadge status={o.status} />
        <span className="text-mute">{formatDate(o.date)}</span>
      </div>

      <div className="mb-4 print:hidden">
        <div className="mb-1 text-xs font-bold uppercase text-mute">Update status</div>
        <Tabs variant="segment" label="Order status" className="flex-wrap" items={ORDER_STATUSES.map((s) => ({ key: s, label: s }))} value={o.status}
          onChange={(s) => { setOrderStatus(o.id, s); toast(`Order marked ${s}`); }} />
      </div>

      <div className="grid gap-4 text-sm sm:grid-cols-2">
        <Card radius="xl" padding="sm" tone="none">
          <b className="mb-1 block text-heading">Customer</b>
          {o.customer}<br />
          <a href={`tel:${o.phone}`} className="inline-flex items-center gap-1 text-brand hover:underline"><LuPhone />{o.phone}</a>
          {o.email && <><br />{o.email}</>}
          <p className="mt-1">{o.address}</p>
          {o.notes && <p className="mt-1 text-mute">Note: {o.notes}</p>}
        </Card>
        <Card radius="xl" padding="sm" tone="none">
          <b className="mb-1 block text-heading">Delivery &amp; payment</b>
          {o.delivery === "pickup" ? "Pickup from showroom" : "Home / site delivery"}
          <div className="mt-1"><PaymentTag order={o} /></div>
          {o.paymentStatus && <div className="text-mute">{o.paymentStatus}</div>}
          {!isPaid(o) && (
            <Button variant="primary" size="sm" icon={LuBadgeCheck} className="mt-2 print:hidden" onClick={() => { setOrderPayment(o.id, "Paid"); toast("Marked as paid"); }}>Mark as paid</Button>
          )}
        </Card>
      </div>

      <Table head={["Item", "Rate", "Qty", "Amount"]} className="mt-4">
        {o.items.map((i, k) => <tr key={k}><td>{i.name}{i.uuid && <small className="block font-mono text-[11px] text-mute" title="Product ID">{i.uuid}</small>}</td><td>{fmt(i.price)}</td><td>{i.qty}</td><td>{fmt(i.price * i.qty)}</td></tr>)}
        <tr><td colSpan={3} className="text-right text-mute">Subtotal</td><td>{fmt(subtotal)}</td></tr>
        <tr><td colSpan={3} className="text-right text-mute">Delivery</td><td>{o.deliveryFee ? fmt(o.deliveryFee) : "FREE"}</td></tr>
        <tr><td colSpan={3} className="text-right"><b>Total</b></td><td><b>{fmt(o.total)}</b></td></tr>
      </Table>

      <div className="flex flex-wrap justify-between gap-2 print:hidden">
        <Button variant="outline" icon={LuPrinter} onClick={() => window.print()}>Print</Button>
        <Button variant="danger" icon={LuTrash2} onClick={async () => { if (await confirm.delete(`Delete order ${o.id}?`, `Order ${o.id} for ${o.customer} will be removed permanently. This cannot be undone.`)) { const r = await deleteOrder(o.id); if (r.ok) { toast("Order deleted"); onClose(); } } }}>Delete order</Button>
      </div>
    </>
  );
}
