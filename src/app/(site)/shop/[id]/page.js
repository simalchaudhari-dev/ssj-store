import ProductPage from "@/components/shop/ProductPage";

export const metadata = { title: "Product – JSS Joravarmal Surajmal & Son's" };

export default async function ProductRoute({ params }) {
  const { id } = await params;
  return <ProductPage key={id} id={id} />;
}
