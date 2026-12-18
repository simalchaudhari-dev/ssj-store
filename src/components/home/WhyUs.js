import { LuShieldCheck, LuTruck, LuIndianRupee, LuLandmark } from "react-icons/lu";
import Container from "../ui/Container";
import SectionHeading from "../ui/SectionHeading";

const ITEMS = [
  { Icon: LuShieldCheck, title: "Quality assured", text: "Genuine products from UltraTech, Kamdhenu, Astral, Sintex, Honda, Kirloskar and more." },
  { Icon: LuTruck, title: "Delivery in Dahod", text: "Doorstep delivery for bulk building material orders." },
  { Icon: LuIndianRupee, title: "Fair prices", text: "Competitive rates on the full range, all under one roof." },
  { Icon: LuLandmark, title: "Subsidy guidance", text: "Help with government subsidy on farm equipment." },
];

export default function WhyUs() {
  return (
    <section className="bg-navy py-14">
      <Container>
        <SectionHeading light center eyebrow="Why JSS" title="Why customers stay with us for decades" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {ITEMS.map(({ Icon, title, text }) => (
            <div key={title} className="rounded-2xl bg-white/5 p-6 text-center text-slate-300 ring-1 ring-white/10">
              <span className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-full bg-gold text-2xl text-neutral-900"><Icon /></span>
              <b className="mb-1 block text-lg text-white">{title}</b>{text}
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
