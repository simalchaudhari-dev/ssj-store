import { LuLayoutGrid, LuList } from "react-icons/lu";

const OPTIONS = [
  { key: "grid", label: "Grid view (columns)", Icon: LuLayoutGrid },
  { key: "list", label: "List view (rows)", Icon: LuList },
];

/** Two-button switch: products as a grid of columns, or as a list of rows. value: "grid" | "list". */
export default function ViewToggle({ value, onChange, className = "" }) {
  return (
    <div role="group" aria-label="Product layout" className={`inline-flex overflow-hidden rounded-lg border border-line bg-surface ${className}`}>
      {OPTIONS.map(({ key, label, Icon }) => (
        <button key={key} type="button" title={label} aria-label={label} aria-pressed={value === key} onClick={() => onChange(key)}
          className={`grid h-[38px] w-10 cursor-pointer place-items-center text-lg transition ${value === key ? "bg-brand text-white" : "text-ink-2 hover:bg-surface-3 hover:text-heading"}`}>
          <Icon />
        </button>
      ))}
    </div>
  );
}
