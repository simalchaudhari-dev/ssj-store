import OrderConfirmation from "@/components/checkout/OrderConfirmation";

export const metadata = { title: "Order confirmed – JSS" };

export default async function OrderConfirmationPage({ searchParams }) {
  const { id = "" } = await searchParams;
  return <OrderConfirmation orderId={String(id)} />;
}
