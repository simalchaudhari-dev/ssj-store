"use client";
import { LuReceipt, LuRotateCcw, LuShoppingBag } from "react-icons/lu";
import { useAuth } from "@/lib/AuthContext";
import { useShop } from "@/lib/ShopContext";
import { fmt } from "@/lib/data";
import { Button, Card, EmptyState, StatusBadge } from "../ui";
import { useSite } from "../site/SiteShell";

const when = (s) => new Date(s).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });

/** orders that belong to the logged-in user (placed while logged in, or with the same mobile number) */
export const ordersOf = (orders, user) =>
  orders.filter((o) => o.userId === user.id || o.phone === user.phone).sort((a, b) => +new Date(b.date) - +new Date(a.date));

export default function MyOrders() {
  const { user } = useAuth();
  const { orders, addToCart, toast } = useShop();
  const { openCart } = useSite();
  const mine = ordersOf(orders, user);

  const reorder = (o) => {
    o.items.forEach((i) => addToCart(i.id, i.qty));
    toast("Items added to your cart");
    openCart();
  };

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
