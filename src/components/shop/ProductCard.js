import { LuShoppingCart } from "react-icons/lu";
import { Badge, Button, Card } from "../ui";
import Rating from "../ui/Rating";
import Price from "../ui/Price";
import StockTag from "../ui/StockTag";

export default function ProductCard({ product: p, onView, onAdd }) {
  const off = p.mrp > p.price ? Math.round((1 - p.price / p.mrp) * 100) : 0;
  return (
    <Card padding="none" className="group flex flex-col overflow-hidden transition hover:shadow-lg">
      <button onClick={() => onView(p)} className="relative aspect-square cursor-pointer overflow-hidden bg-photo p-3">
        {off > 0 && <Badge tone="solidDanger" className="absolute left-3 top-3 z-10">{off}% off</Badge>}
        <img loading="lazy" src={p.image} alt={p.name} className="h-full w-full object-contain mix-blend-multiply transition group-hover:scale-105" />
      </button>
      <div className="flex flex-1 flex-col gap-1.5 p-3 sm:p-4">
        <small className="font-bold uppercase tracking-wide text-brand">{p.brand}</small>
        <h3 onClick={() => onView(p)} className="min-h-[40px] cursor-pointer text-sm font-semibold text-heading hover:text-brand">{p.name}</h3>
        <Rating value={p.rating} />
        <Price product={p} />
        <StockTag stock={p.stock} />
        <Button variant="primary" icon={LuShoppingCart} full className="mt-auto" disabled={p.stock <= 0} onClick={() => onAdd(p.id)}>Add to cart</Button>
      </div>
    </Card>
  );
}
