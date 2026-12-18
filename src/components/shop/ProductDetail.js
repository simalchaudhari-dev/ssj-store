import { LuShoppingCart, LuZap } from "react-icons/lu";
import Button from "../ui/Button";
import Rating from "../ui/Rating";
import Price from "../ui/Price";
import StockTag from "../ui/StockTag";
import Note from "../ui/Note";

export default function ProductDetail({ product: p, categoryName, phone, onAdd, onBuy }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <img src={p.image} alt={p.name} className="aspect-square w-full rounded-xl border border-line bg-photo object-contain" />
      <div>
        <small className="text-mute">{categoryName} · {p.brand}</small>
        <h2 className="mb-2 mt-1 text-xl font-bold">{p.name}</h2>
        <Rating value={p.rating} />
        <div className="my-2.5"><Price product={p} /></div>
        <p className="mb-2.5 text-sm">{p.desc}</p>
        <StockTag stock={p.stock} />
        <Note>Demo price. Call {phone} for today&apos;s rate and bulk discount.</Note>
        <div className="mt-3 flex gap-2">
          <Button variant="accent" icon={LuShoppingCart} disabled={p.stock <= 0} onClick={onAdd}>Add to cart</Button>
          <Button variant="primary" icon={LuZap} disabled={p.stock <= 0} onClick={onBuy}>Buy now</Button>
        </div>
      </div>
    </div>
  );
}
