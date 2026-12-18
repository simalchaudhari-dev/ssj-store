import { LuMapPin, LuPhone } from "react-icons/lu";
import Container from "../ui/Container";

export default function TopBar({ shop }) {
  return (
    <div className="hidden bg-navy py-1.5 text-[13px] text-white sm:block print:hidden">
      <Container className="flex flex-wrap justify-between gap-2">
        <span className="inline-flex items-center gap-1.5"><LuMapPin />{shop.address}</span>
        <span className="inline-flex items-center gap-1.5"><LuPhone />{shop.phones.join("  |  ")}</span>
      </Container>
    </div>
  );
}
