import { LuEye, LuEyeOff } from "react-icons/lu";
import { STATUS } from "../admin/theme";
import Badge from "./Badge";

const TONES = { New: "info", Processing: "warn", Delivered: "success", Cancelled: "danger", Visible: "success", Hidden: "neutral" };
const ICONS = { ...Object.fromEntries(Object.entries(STATUS).map(([k, v]) => [k, v.Icon])), Visible: LuEye, Hidden: LuEyeOff };

/* Icon + label, so state is never conveyed by colour alone */
export default function StatusBadge({ status }) {
  return <Badge tone={TONES[status] || "neutral"} icon={ICONS[status]}>{status}</Badge>;
}
