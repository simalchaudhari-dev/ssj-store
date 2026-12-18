import { LuShoppingCart, LuX } from "react-icons/lu";
import { fmt } from "@/lib/data";
import { Button, EmptyState, IconButton, QuantityStepper } from "../ui";

function CartLine({ line, onQty }) {
  const { p } = line;
  return (
    <div className="grid grid-cols-[64px_1fr_auto] items-center gap-2.5 border-b border-line py-2.5">
      <img src={p.image} alt="" className="h-16 w-16 rounded-lg border border-line bg-photo object-contain" />
      <div className="text-[13px]">
        <b className="block">{p.name}</b>
        {fmt(p.price)} / {p.unit}
        <div className="mt-1">
          <QuantityStepper size="sm" label="Quantity" value={line.qty} min={0} max={p.stock} onChange={(n) => onQty(line.id, n - line.qty)} />
        </div>
      </div>
      <b>{fmt(p.price * line.qty)}</b>
    </div>
  );
}

export default function CartDrawer({ open, onClose, lines, total, onQty, onCheckout }) {
  return (
    <>
      {open && <div className="fixed inset-0 z-50 bg-black/50" onClick={onClose} />}
      <aside className={`print:hidden fixed bottom-0 right-0 top-0 z-[60] flex w-full max-w-[420px] flex-col bg-surface transition-transform duration-200 ${open ? "translate-x-0" : "translate-x-[105%]"}`}>
        <div className="flex items-center justify-between border-b border-line px-4 py-3.5 font-bold">
          <span className="inline-flex items-center gap-2"><LuShoppingCart />Your cart</span>
          <IconButton icon={LuX} label="Close cart" variant="soft" round size="sm" onClick={onClose} />
        </div>
        <div className="flex-1 overflow-auto px-4 py-3">
          {lines.length
            ? lines.map((l) => <CartLine key={l.id} line={l} onQty={onQty} />)
            : <EmptyState icon={LuShoppingCart} title="Your cart is empty" text="Add some products to see them here." />}
        </div>
        {lines.length > 0 && (
          <div className="border-t border-line p-4">
            <div className="mb-2.5 flex justify-between text-lg font-extrabold"><span>Total</span><span>{fmt(total)}</span></div>
            <Button variant="accent" full onClick={onCheckout}>Proceed to order</Button>
          </div>
        )}
      </aside>
    </>
  );
}
