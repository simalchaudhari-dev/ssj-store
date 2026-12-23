"use client";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { LuCalendarClock, LuIndianRupee, LuMail, LuMapPin, LuPencil, LuPhone, LuReceipt, LuTrash2, LuUserX, LuWallet } from "react-icons/lu";
import { useShop } from "@/lib/ShopContext";
import { useConfirm } from "@/lib/ConfirmContext";
import { Badge, Button, Card, EmptyState, Loader } from "../ui";
import StatCard from "./StatCard";
import { formatDate } from "./constants";
import { DetailList, OrdersMini, Section, ViewHeader, summarise } from "./ViewKit";

/*
 * One customer: /admin/customers/<uuid> for a registered account, /admin/customers/guest-<mobile> for someone who only ordered as a guest.
 * Registered accounts are loaded from the server; a guest is built from the orders placed with that mobile number.
 */
export default function CustomerViewPage({ id }) {
  const router = useRouter();
  const confirm = useConfirm();
  const { orders: allOrders, toast } = useShop();
  const guestPhone = id.startsWith("guest-") ? id.slice(6) : null;
  const [state, setState] = useState({ status: "loading", customer: null, orders: [] });

  useEffect(() => {
    let alive = true;
    if (guestPhone) {
      const orders = allOrders.filter((o) => o.phone === guestPhone);
      const last = [...orders].sort((a, b) => +new Date(b.date) - +new Date(a.date))[0];
      setState(orders.length ? { status: "ok", orders, customer: { name: last.customer, phone: guestPhone, email: last.email || "", address: last.address, registered: false } } : { status: "missing", customer: null, orders: [] });
      return undefined;
    }
    fetch(`/api/admin/customers/${encodeURIComponent(id)}`, { credentials: "same-origin" })
      .then(async (r) => {
        const d = await r.json().catch(() => ({}));
        if (!alive) return;
        setState(r.ok ? { status: "ok", customer: { ...d.customer, registered: true }, orders: d.orders } : { status: "missing", customer: null, orders: [] });
      })
      .catch(() => alive && setState({ status: "missing", customer: null, orders: [] }));
    return () => { alive = false; };
  }, [id, guestPhone, allOrders]);

  const stats = useMemo(() => summarise(state.orders), [state.orders]);

  if (state.status === "loading") return <Loader block label="Loading customer…" />;
  if (state.status === "missing") return <EmptyState icon={LuUserX} title="Customer not found" text="The account may have been deleted." action={<Button variant="primary" href="/admin/customers">Back to customers</Button>} />;

  const c = state.customer;
  const address = [c.address, c.city, c.pincode].filter(Boolean).join(", ");
  const remove = async () => {
    if (!(await confirm.delete(`Delete ${c.name}?`, "Their account is removed and they are signed out. Their past orders stay in the order book. This cannot be undone."))) return;
    const r = await fetch(`/api/admin/customers/${encodeURIComponent(id)}`, { method: "DELETE", credentials: "same-origin" });
    if (r.ok) { toast("Customer deleted"); router.push("/admin/customers"); } else toast("Could not delete this customer");
  };

  return (
    <>
      <ViewHeader backHref="/admin/customers" backLabel="Back to customers" title={c.name}
        badge={<Badge tone={c.registered ? "success" : "neutral"}>{c.registered ? "Registered" : "Guest"}</Badge>}
        actions={c.registered && <>
          <Button variant="primary" icon={LuPencil} href={`/admin/customers/${id}/edit`}>Edit</Button>
          <Button variant="danger" icon={LuTrash2} onClick={remove}>Delete</Button>
        </>} />

      <div className="mb-4 grid grid-cols-2 gap-2.5 sm:gap-3 xl:grid-cols-4">
        <StatCard icon={LuReceipt} label="Orders" to={stats.count} tone="bg-indigo-100 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300" />
        <StatCard icon={LuIndianRupee} label="Total spent" to={stats.spent} money tone="bg-success-bg text-success" />
        <StatCard icon={LuWallet} label="Avg. order value" to={stats.average} money tone="bg-sky-100 text-sky-600 dark:bg-sky-500/20 dark:text-sky-300" />
        <StatCard icon={LuCalendarClock} label="Last order" value={stats.last ? formatDate(stats.last) : "None yet"} tone="bg-warn-bg text-amber-600" />
      </div>

      <div className="mb-4 grid items-start gap-4 lg:grid-cols-[320px_1fr]">
        <Card className="text-center">
          <span className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-gradient-to-br from-brand to-brand-dark text-3xl font-extrabold text-white ring-4 ring-gold/60">{c.name[0].toUpperCase()}</span>
          <h2 className="mt-3 text-lg font-bold text-heading">{c.name}</h2>
          {c.registered && c.createdAt && <p className="text-sm text-mute">Member since {formatDate(c.createdAt)}</p>}
          <div className="mt-4 space-y-2 text-left text-sm">
            <a href={`tel:${c.phone}`} className="flex items-center gap-2 text-brand hover:underline"><LuPhone className="shrink-0" />{c.phone}</a>
            {c.email && <a href={`mailto:${c.email}`} className="flex items-center gap-2 break-all text-brand hover:underline"><LuMail className="shrink-0" />{c.email}</a>}
            {address && <p className="flex items-start gap-2 text-ink-2"><LuMapPin className="mt-0.5 shrink-0" />{address}</p>}
          </div>
        </Card>
        <Section title="Account details" className="!mb-0">
          <DetailList rows={[
            ["Name", c.name], ["Mobile", c.phone], ["Email", c.email], ["Account", c.registered ? "Registered customer" : "Guest (ordered without an account)"],
            ["Address", c.address], ["Village / town", c.city], ["Pincode", c.pincode], ["Customer ID", c.registered ? c.id : null],
          ]} />
        </Section>
      </div>

      <Section title={`Orders (${stats.count})`}>
        <OrdersMini orders={state.orders} onOpen={(oid) => router.push(`/admin/orders/${oid}`)} />
      </Section>
    </>
  );
}
