import { LuTrendingDown, LuTrendingUp } from "react-icons/lu";
import { Card } from "../ui";

/* KPI tile. delta: % change vs previous period (null = not comparable). Icon + sign + label, not colour alone. */
export default function StatCard({ icon: Icon, label, value, tone = "text-brand bg-brand/10", delta = null, deltaLabel, onClick, className = "" }) {
  return (
    <Card as={onClick ? "button" : "div"} padding="none" hover={!!onClick} onClick={onClick}
      className={`flex w-full flex-col items-start gap-2 p-3 text-left sm:flex-row sm:items-center sm:gap-3 sm:p-4 ${onClick ? "cursor-pointer hover:shadow-md" : ""} ${className}`}>
      <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl text-xl sm:h-12 sm:w-12 sm:text-2xl ${tone}`}><Icon /></span>
      <div className="min-w-0">
        <small className="block truncate text-mute">{label}</small>
        <b className="block text-xl leading-tight text-heading sm:text-2xl">{value}</b>
        {delta !== null && (
          <span className={`mt-0.5 inline-flex items-center gap-1 text-xs font-semibold ${delta >= 0 ? "text-success" : "text-danger"}`}>
            {delta >= 0 ? <LuTrendingUp /> : <LuTrendingDown />}{delta >= 0 ? "+" : ""}{delta}% {deltaLabel}
          </span>
        )}
      </div>
    </Card>
  );
}
