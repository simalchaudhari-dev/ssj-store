"use client";
import { useEffect, useState } from "react";
import { LuReceipt, LuRotateCcw, LuShoppingBag } from "react-icons/lu";
import { useShop } from "@/lib/ShopContext";
import { fmt } from "@/lib/data";
import { Button, Card, EmptyState, Loader, StatusBadge } from "../ui";
import { useSite } from "../site/SiteShell";

const when = (s) => new Date(s).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });

/** The logged-in customer's own orders, newest first, from the server. */
export function useMyOrders(userId) {
  const [state, setState] = useState({ orders: [], loading: true, error: "" });
  useEffect(() => {
    let alive = true;
    if (!userId) return undefined; // not logged in
    (async () => {
      try {
        const all = [];
        for (let page = 1; page <= 10; page++) {
          const r = await fetch(`/api/orders?limit=100&page=${page}`, { credentials: "same-origin" });
          if (!r.ok) throw new Error(String(r.status));
          const d = await r.json();
          all.push(...d.items);
          if (page >= d.totalPages) break;
        }
        if (alive) setState({ orders: all, loading: false, error: "" });
      } catch (e) { if (alive) setState({ orders: [], loading: false, error: "Could not load your orders. Please try again." }); }
    })();
    return () => { alive = false; };
  }, [userId]);
  return state;
}

export default function MyOrders({ orders: mine, loading, error }) {
  const { addToCart, toast } = useShop();
  const { openCart } = useSite();

  const reorder = (o) => {
    o.items.forEach((i) => addToCart(i.id, i.qty));
    toast("Items added to your cart");
    openCart();
  };

  if (loading) return <Loader block label="Loading your orders…" />;
  if (error) return <p role="alert" className="rounded-lg bg-danger-bg px-4 py-3 text-sm text-danger">{error}</p>;
  if (!mine.length) {
    return (
      <EmptyState icon={LuShoppingBag} title="No orders yet" text="When you place an order it will show up here."
        action={<Button variant="primary" href="/shop">Browse products</Button>} />
    );
  }

  return (
    <div className="space-y-3">
      {mine.map((o) => (
        <Card as="article" key={o.id} radius="xl" padding="sm">
          <header className="flex flex-wrap items-center justify-between gap-2">
            <div><b className="text-heading">{o.id}</b><span className="ml-2 text-sm text-mute">{when(o.date)}</span></div>
            <StatusBadge status={o.status} />
          </header>
          <ul className="my-3 space-y-0.5 text-sm text-ink">
            {o.items.slice(0, 3).map((i, k) => <li key={k} className="flex justify-between gap-3"><span className="truncate">{i.name}</span><span className="shrink-0 text-mute">× {i.qty}</span></li>)}
            {o.items.length > 3 && <li className="text-mute">+{o.items.length - 3} more</li>}
          </ul>
          <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
            <div className="text-sm"><span className="text-mute">Total </span><b className="text-heading">{fmt(o.total)}</b>{o.paymentStatus && <span className="ml-2 text-xs text-mute">· {o.paymentStatus}</span>}</div>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" icon={LuReceipt} href={`/order-confirmation?id=${o.id}`}>Details</Button>
              <Button size="sm" variant="primary" icon={LuRotateCcw} onClick={() => reorder(o)}>Order again</Button>
            </div>
          </footer>
        </Card>
      ))}
    </div>
  );
}
