import { LuArrowRight } from "react-icons/lu";
import { Button, Container } from "../ui";
import ShinyText from "../reactbits/ShinyText";

export default function CtaBand() {
  return (
    <section className="bg-gold">
      <Container className="flex flex-wrap items-center justify-between gap-4 py-8">
        <div>
          <h2 className="text-2xl font-extrabold text-neutral-900"><ShinyText text="Ready to start building?" color="#171717" shineColor="#ffffff" speed={3} /></h2>
          <p lang="gu" className="font-semibold text-neutral-800">આજે જ અમારા શોરૂમની મુલાકાત લો!</p>
        </div>
        <Button href="/shop" variant="dark" size="lg">Shop now <LuArrowRight /></Button>
      </Container>
    </section>
  );
}
