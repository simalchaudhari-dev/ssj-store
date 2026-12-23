import { LuStore, LuTruck } from "react-icons/lu";
import { fmt } from "@/lib/data";
import OptionCard from "../ui/OptionCard";
import { useShop } from "@/lib/ShopContext";

export default function DeliveryMethod({ value, onChange, subtotal }) {
  const { shop } = useShop();
  const { fee, freeAbove } = shop.delivery;
  const homeFee = subtotal >= freeAbove ? "FREE" : fmt(fee);
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <OptionCard name="delivery" value="home" checked={value === "home"} onChange={() => onChange("home")} icon={LuTruck}
        title="Home / site delivery" desc={`Free above ${fmt(freeAbove)} (Dahod district)`} right={homeFee} />
      <OptionCard name="delivery" value="pickup" checked={value === "pickup"} onChange={() => onChange("pickup")} icon={LuStore}
        title="Pickup from showroom" desc="Jhalod Road, Limkheda" right="FREE" />
    </div>
  );
}
