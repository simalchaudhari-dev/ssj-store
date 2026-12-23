"use client";
import { useEffect, useState } from "react";
import { LuCircleCheck, LuPrinter } from "react-icons/lu";
import { fmt } from "@/lib/data";
import { Button, Card, Container, EmptyState, Loader } from "../ui";
import Table from "../ui/Table";
import PrintHeader from "../ui/PrintHeader";
import { formatDate } from "../admin/constants";

const Row = ({ label, children }) => (
  <div className="flex justify-between gap-4 border-b border-line py-2 text-sm last:border-0"><span className="text-mute">{label}</span><span className="text-right font-semibold">{children}</span></div>
);

export default function OrderConfirmation({ orderId }) {
  const [o, setO] = useState(null);
  const [state, setState] = useState("loading"); // loading | ok | missing

  useEffect(() => {
    let alive = true;
    if (!orderId) { setState("missing"); return; }
    let token = "";
    try { token = sessionStorage.getItem(`jss_order_${orderId}`) || ""; } catch (e) { /* private mode */ }
    fetch(`/api/orders/${encodeURIComponent(orderId)}${token ? `?token=${encodeURIComponent(token)}` : ""}`, { credentials: "same-origin" })
      .then(async (r) => { const d = await r.json().catch(() => ({})); if (!alive) return; if (r.ok) { setO(d.order); setState("ok"); } else setState("missing"); })
      .catch(() => alive && setState("missing"));
    return () => { alive = false; };
  }, [orderId]);

  if (state === "loading") return <Container><Loader block label="Loading…" className="min-h-[40vh]" /></Container>;
  if (state !== "ok") {
    return (
      <Container className="py-12">
        <EmptyState title="Order not found" text={`We could not find order ${orderId || ""}. If you ordered as a guest, open this page in the same browser you used to order, or log in.`} action={<Button variant="primary" href="/shop">Back to products</Button>} />
      </Container>
    );
  }

  const subtotal = o.subtotal ?? o.total;
  return (
    <Container className="max-w-3xl py-10 print:max-w-none print:p-0">
      <PrintHeader title="Order confirmation" number={o.id} date={formatDate(o.date)} />
      <div className="mb-6 flex flex-col items-center text-center print:mb-4 print:items-start print:text-left">
        <LuCircleCheck className="text-7xl text-success print:hidden" />
        <h1 className="mt-2 text-3xl font-extrabold text-heading print:mt-0 print:text-xl">Thank you, your order is placed!</h1>
        <p className="mt-1 text-mute">Order number <b className="text-heading">{o.id}</b>. We will call you on <b className="text-heading">{o.phone}</b> to confirm.</p>
      </div>

      <Card className="mb-5">
        <h2 className="mb-2 font-bold text-heading">Order details</h2>
        <Row label="Delivery">{o.delivery === "pickup" ? "Pickup from showroom" : "Home / site delivery"}</Row>
        {o.delivery !== "pickup" && <Row label="Address">{o.address}</Row>}
        <Row label="Payment">{o.payment || "—"}{o.paymentStatus ? ` · ${o.paymentStatus}` : ""}</Row>
        {o.notes && <Row label="Notes">{o.notes}</Row>}
      </Card>

      <Table head={["Item", "Rate", "Qty", "Amount"]}>
        {o.items.map((i, k) => <tr key={k}><td>{i.name}</td><td>{fmt(i.price)}</td><td>{i.qty}</td><td>{fmt(i.price * i.qty)}</td></tr>)}
        <tr><td colSpan={3} className="text-right text-mute">Subtotal</td><td>{fmt(subtotal)}</td></tr>
        <tr><td colSpan={3} className="text-right text-mute">Delivery</td><td>{o.deliveryFee ? fmt(o.deliveryFee) : "FREE"}</td></tr>
        <tr><td colSpan={3} className="text-right font-bold">Total</td><td className="font-extrabold">{fmt(o.total)}</td></tr>
      </Table>

      <div className="flex flex-wrap justify-center gap-3 print:hidden">
        <Button variant="primary" href="/shop">Continue shopping</Button>
        <Button variant="outline" href="/">Back to home</Button>
        <Button variant="outline" icon={LuPrinter} onClick={() => window.print()}>Print</Button>
      </div>
    </Container>
  );
}
