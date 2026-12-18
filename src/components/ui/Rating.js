import { LuStar } from "react-icons/lu";

export default function Rating({ value }) {
  const full = Math.round(value);
  return (
    <span className="inline-flex items-center gap-0.5 text-[13px]">
      {[1, 2, 3, 4, 5].map((i) => (
        <LuStar key={i} className={i <= full ? "fill-amber-400 text-amber-400" : "text-slate-300"} />
      ))}
      <span className="ml-1 text-mute">{value}</span>
    </span>
  );
}
