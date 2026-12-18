import Link from "next/link";
import { Card } from "../ui";
import { LuShieldCheck } from "react-icons/lu";
import { fmt } from "@/lib/data";
import Button from "../ui/Button";

export default function OrderSummary({ lines, subtotal, deliveryFee, onPlace, disabled, payLabel }) {
  const total = subtotal + deliveryFee;
  return (
    <Card as="aside" className="lg:sticky lg:top-24">
      <h2 className="mb-3 text-lg font-bold text-heading">Order summary</h2>
      <div className="max-h-72 divide-y divide-line overflow-auto">
        {lines.map((l) => (
          <div key={l.id} className="flex items-center gap-3 py-2.5">
            <img src={l.p.image} alt="" className="h-14 w-14 shrink-0 rounded-lg border border-line bg-photo object-contain" />
            <div className="min-w-0 flex-1 text-[13px]"><b className="block truncate text-heading">{l.p.name}</b><span className="text-mute">{fmt(l.p.price)} × {l.qty}</span></div>
            <b className="text-sm">{fmt(l.p.price * l.qty)}</b>
          </div>
        ))}
      </div>
      <dl className="mt-3 space-y-1.5 border-t border-line pt-3 text-sm">
        <div className="flex justify-between"><dt className="text-mute">Subtotal</dt><dd>{fmt(subtotal)}</dd></div>
        <div className="flex justify-between"><dt className="text-mute">Delivery</dt><dd>{deliveryFee ? fmt(deliveryFee) : <span className="font-bold text-success">FREE</span>}</dd></div>
        <div className="flex justify-between border-t border-line pt-2 text-lg font-extrabold"><dt>Total</dt><dd>{fmt(total)}</dd></div>
        <p className="text-xs text-mute">Prices are inclusive of taxes.</p>
      </dl>
      <Button variant="accent" full className="mt-4 !py-3 text-base" onClick={onPlace} disabled={disabled}>{payLabel}</Button>
      <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-mute"><LuShieldCheck />Demo order – no real payment</p>
      <p className="mt-2 text-center text-xs text-mute">By placing your order you agree to our <Link href="/terms" target="_blank" className="font-semibold text-brand underline">Terms &amp; Conditions</Link> and <Link href="/privacy" target="_blank" className="font-semibold text-brand underline">Privacy Policy</Link>.</p>
    </Card>
  );
}
