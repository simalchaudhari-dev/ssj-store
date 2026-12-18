export default function StockTag({ stock }) {
  if (stock <= 0) return <span className="text-xs font-semibold text-danger">Out of stock</span>;
  if (stock < 10) return <span className="text-xs font-semibold text-warn">Only {stock} left</span>;
  return <span className="text-xs font-semibold text-success">In stock</span>;
}
