import { LuClock, LuMail, LuMapPin, LuPhoneCall, LuExternalLink } from "react-icons/lu";
import { Button, Card, Container } from "../ui";
import SectionHeading from "../ui/SectionHeading";
import AnimatedContent from "../reactbits/AnimatedContent";

export default function ContactSection({ shop }) {
  const mapUrl = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent("Limkheda, Dahod, Gujarat");
  return (
    <section id="contact" className="scroll-mt-20 py-14">
      <Container>
        <SectionHeading eyebrow="Contact" title="Visit our showroom" text="Come see the material in person, or call us for today's rates." />
        <AnimatedContent stagger={0.12} distance={40} duration={0.7} className="grid gap-5 md:grid-cols-2">
          <Card padding="lg">
            <h3 className="mb-3 flex items-center gap-2 text-lg font-bold text-heading"><LuMapPin className="text-brand" />Address</h3>
            <p className="font-semibold">{shop.name}</p>
            <p className="text-mute">{shop.address}</p>
            <Button href={mapUrl} target="_blank" rel="noreferrer" variant="outline" icon={LuExternalLink} className="mt-3">Open in Google Maps</Button>
          </Card>
          <Card padding="lg">
            <h3 className="mb-3 flex items-center gap-2 text-lg font-bold text-heading"><LuPhoneCall className="text-brand" />Call us</h3>
            <div className="flex flex-wrap gap-3">
              {shop.phones.map((p) => <Button key={p} href={`tel:${p.replace(/\s/g, "")}`} icon={LuPhoneCall} size="lg">{p}</Button>)}
            </div>
            {shop.email && <p className="mt-3 flex items-center gap-2 text-sm"><LuMail className="text-brand" /><a href={`mailto:${shop.email}`} className="hover:underline">{shop.email}</a></p>}
            {shop.hours && <p className="mt-1.5 flex items-center gap-2 text-sm text-mute"><LuClock className="text-brand" />{shop.hours}</p>}
            <p className="mt-3 text-sm text-mute">Prefer to order online? <Button href="/shop" variant="ghost" size="sm" className="!px-1 !text-brand">Browse our products</Button></p>
          </Card>
        </AnimatedContent>
      </Container>
    </section>
  );
}
