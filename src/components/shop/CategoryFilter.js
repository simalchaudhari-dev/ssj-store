import { LuLayoutGrid } from "react-icons/lu";
import { CategoryIcon } from "@/lib/icons";
import Tabs from "../ui/Tabs";

/* Vertical list on desktop, horizontally scrollable chips on phones (Tabs "list" variant) */
export default function CategoryFilter({ categories, counts, total, active, onSelect }) {
  const items = [
    { key: "", label: "All products", count: total, icon: LuLayoutGrid },
    ...categories.map((c) => ({ key: c.id, label: c.name, count: counts[c.id] || 0, iconNode: <CategoryIcon name={c.icon} /> })),
  ];
  return <Tabs variant="list" label="Product categories" items={items} value={active} onChange={onSelect} />;
}
