import { LuStore, LuTruck } from "react-icons/lu";
import { fmt } from "@/lib/data";
import OptionCard from "../ui/OptionCard";
import { DELIVERY_FEE, FREE_DELIVERY_ABOVE } from "./constants";

export default function DeliveryMethod({ value, onChange, subtotal }) {
  const homeFee = subtotal >= FREE_DELIVERY_ABOVE ? "FREE" : fmt(DELIVERY_FEE);
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <OptionCard name="delivery" value="home" checked={value === "home"} onChange={() => onChange("home")} icon={LuTruck}
        title="Home / site delivery" desc={`Free above ${fmt(FREE_DELIVERY_ABOVE)} (Dahod district)`} right={homeFee} />
      <OptionCard name="delivery" value="pickup" checked={value === "pickup"} onChange={() => onChange("pickup")} icon={LuStore}
        title="Pickup from showroom" desc="Jhalod Road, Limkheda" right="FREE" />
    </div>
  );
}
