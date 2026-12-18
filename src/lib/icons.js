import { LuBrickWall, LuHouse, LuWrench, LuFlaskConical, LuDroplets, LuCog, LuWheat, LuZap, LuPackage } from "react-icons/lu";

// Category icon keys (stored in data) -> react-icons components
export const CATEGORY_ICONS = {
  brick: { label: "Cement / Steel", Icon: LuBrickWall },
  roof: { label: "Roofing", Icon: LuHouse },
  pipe: { label: "Pipes", Icon: LuWrench },
  chemical: { label: "Chemicals", Icon: LuFlaskConical },
  tank: { label: "Tanks", Icon: LuDroplets },
  pump: { label: "Pumps", Icon: LuCog },
  farm: { label: "Farm", Icon: LuWheat },
  generator: { label: "Generators", Icon: LuZap },
  box: { label: "Other", Icon: LuPackage },
};

export function CategoryIcon({ name, className }) {
  const { Icon } = CATEGORY_ICONS[name] || CATEGORY_ICONS.box; // unknown/old values fall back to box
  return <Icon className={className} />;
}
