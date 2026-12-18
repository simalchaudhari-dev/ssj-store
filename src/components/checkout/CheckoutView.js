"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LuArrowLeft, LuLoaderCircle, LuShoppingCart } from "react-icons/lu";
import { useShop } from "@/lib/ShopContext";
import { useAuth } from "@/lib/AuthContext";
import { fmt } from "@/lib/data";
import { Button, Container, EmptyState } from "../ui";
import StepCard from "../ui/StepCard";
import DeliveryDetails from "./DeliveryDetails";
import DeliveryMethod from "./DeliveryMethod";
import PaymentMethod from "./PaymentMethod";
import OrderSummary from "./OrderSummary";
import { PAYMENT_METHODS, deliveryFeeFor } from "./constants";
import { validate } from "./validation";

const EMPTY = { name: "", phone: "", email: "", address: "", city: "", pincode: "", notes: "" };

export default function CheckoutView() {
  const router = useRouter();
  const { ready, cartLines, cartTotal, placeOrder } = useShop();
  const { user, ready: authReady } = useAuth();
  const [f, setF] = useState(EMPTY);
  const [delivery, setDelivery] = useState("home");
  const [pay, setPay] = useState("upi");
  const [upi, setUpi] = useState("");
  const [card, setCard] = useState({ number: "", name: "", expiry: "", cvv: "" }); // kept in memory only, never stored
  const [bank, setBank] = useState("");
  const [errors, setErrors] = useState({});
  const [processing, setProcessing] = useState(false);
  const placed = useRef(false);
  const prefilled = useRef(false);

  // logged-in customers get their saved details filled in once
  useEffect(() => {
    if (!user || prefilled.current) return;
    prefilled.current = true;
    setF((cur) => ({ ...cur, name: cur.name || user.name, phone: cur.phone || user.phone, email: cur.email || user.email, address: cur.address || user.address, city: cur.city || user.city, pincode: cur.pincode || user.pincode }));
  }, [user]);

  const deliveryFee = deliveryFeeFor(delivery, cartTotal);
  const method = PAYMENT_METHODS.find((m) => m.id === pay);

  const changeDelivery = (d) => {
    setDelivery(d);
    if (!method.where.includes(d)) setPay(d === "home" ? "cod" : "showroom");
    setErrors({});
  };

  const submit = async () => {
    const errs = validate({ f, delivery, pay, upi, card, bank });
    setErrors(errs);
    if (Object.keys(errs).length) {
      requestAnimationFrame(() => document.querySelector(".border-red-500")?.scrollIntoView({ behavior: "smooth", block: "center" }));
      return;
    }
    setProcessing(true);
    if (method.online) await new Promise((r) => setTimeout(r, 1800)); // demo "payment gateway" delay
    placed.current = true;
    const id = placeOrder({
      userId: user?.id,
      name: f.name.trim(), phone: f.phone, email: f.email.trim(), notes: f.notes.trim(), delivery, deliveryFee,
      address: delivery === "home" ? f.address.trim() : "Pickup from showroom", city: delivery === "home" ? f.city.trim() : "", pincode: delivery === "home" ? f.pincode : "",
      payment: method.label, paymentStatus: method.online ? "Paid (demo)" : pay === "cod" ? "Pay on delivery" : "Pay at showroom",
    });
    router.push(`/order-confirmation?id=${id}`);
  };

  if (!ready) return <Container className="py-20 text-center text-mute">Loading…</Container>;
  if (!cartLines.length && !placed.current) {
    return (
      <Container className="py-12">
        <EmptyState icon={LuShoppingCart} title="Your cart is empty" text="Add some products to place an order." action={<Button variant="primary" href="/shop">Browse products</Button>} />
      </Container>
    );
  }

  return (
    <Container className="py-8">
      <Link href="/shop" className="mb-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline"><LuArrowLeft />Continue shopping</Link>
      <h1 className="mb-2 text-2xl font-extrabold text-heading sm:text-3xl">Checkout</h1>
      {authReady && !user && (
        <p className="mb-5 text-sm text-ink-2">Have an account? <Link href="/login?next=/checkout" className="font-bold text-brand hover:underline">Log in</Link> for faster checkout, or continue as a guest.</p>
      )}
      {user && <p className="mb-5 text-sm text-ink-2">Ordering as <b className="text-heading">{user.name}</b>.</p>}
      {!authReady && <div className="mb-5" />}

      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[minmax(0,1fr)_390px]">
        <div>
          <StepCard step={1} title="Delivery method"><DeliveryMethod value={delivery} onChange={changeDelivery} subtotal={cartTotal} /></StepCard>
          <StepCard step={2} title="Your details"><DeliveryDetails f={f} setF={setF} errors={errors} needAddress={delivery === "home"} /></StepCard>
          <StepCard step={3} title="Payment method">
            <PaymentMethod delivery={delivery} value={pay} onChange={(p) => { setPay(p); setErrors({}); }} upi={upi} setUpi={setUpi} card={card} setCard={setCard} bank={bank} setBank={setBank} errors={errors} />
          </StepCard>
        </div>
        <OrderSummary lines={cartLines} subtotal={cartTotal} deliveryFee={deliveryFee} onPlace={submit} disabled={processing} payLabel={method.online ? `Pay ${fmt(cartTotal + deliveryFee)}` : "Place order"} />
      </div>

      {processing && (
        <div className="fixed inset-0 z-[80] grid place-items-center bg-surface/85 backdrop-blur-sm">
          <div className="flex flex-col items-center gap-3 text-heading">
            <LuLoaderCircle className="animate-spin text-5xl text-brand" />
            <b className="text-lg">{method.online ? "Processing payment…" : "Placing your order…"}</b>
            <span className="text-sm text-mute">Please do not refresh or close this page.</span>
          </div>
        </div>
      )}
    </Container>
  );
}
