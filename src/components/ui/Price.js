import { fmt } from "@/lib/data";

export default function Price({ product: p }) {
  return (
    <div className="text-lg font-extrabold sm:text-xl">
      {fmt(p.price)}
      {p.mrp > p.price && <s className="ml-1.5 text-[13px] font-normal text-mute">{fmt(p.mrp)}</s>}
      <small className="ml-1 text-xs font-normal text-mute">/ {p.unit}</small>
    </div>
  );
}
