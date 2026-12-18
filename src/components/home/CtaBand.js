import { LuArrowRight } from "react-icons/lu";
import { Button, Container } from "../ui";

export default function CtaBand() {
  return (
    <section className="bg-gold">
      <Container className="flex flex-wrap items-center justify-between gap-4 py-8">
        <div>
          <h2 className="text-2xl font-extrabold text-neutral-900">Ready to start building?</h2>
          <p lang="gu" className="font-semibold text-neutral-800">આજે જ અમારા શોરૂમની મુલાકાત લો!</p>
        </div>
        <Button href="/shop" variant="dark" size="lg">Shop now <LuArrowRight /></Button>
      </Container>
    </section>
  );
}
