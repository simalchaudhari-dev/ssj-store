"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LuArrowLeft, LuReceipt } from "react-icons/lu";
import { useShop } from "@/lib/ShopContext";
import { Button, Card, EmptyState, Loader } from "../ui";
import OrderDetail from "./OrderDetail";

/* Full page for one order: /admin/orders/<id>. Status, payment, print and delete live here. */
export default function OrderDetailPage({ id }) {
  const router = useRouter();
  const { orders, ready } = useShop();
  const back = () => router.push("/admin/orders");
  const exists = orders.some((o) => o.id === id);

  return (
    <>
      <div className="mb-4 print:hidden">
        <Link href="/admin/orders" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline"><LuArrowLeft />Back to orders</Link>
      </div>
      {!ready ? <Loader block label="Loading order…" />
        : !exists ? <EmptyState icon={LuReceipt} title="Order not found" text="It may have been deleted, or the number is wrong." action={<Button variant="primary" onClick={back}>Back to orders</Button>} />
        : <Card className="mx-auto max-w-4xl print:border-0 print:p-0 print:shadow-none"><OrderDetail orderId={id} onClose={back} /></Card>}
    </>
  );
}
