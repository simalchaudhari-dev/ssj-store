import ShopView from "@/components/shop/ShopView";

export const metadata = { title: "Products – JSS Joravarmal Surajmal & Son's" };

export default async function ShopPage({ searchParams }) {
  const { cat = "", q = "" } = await searchParams;
  // key resets the filters when the URL (?cat= / ?q=) changes
  return <ShopView key={`${cat}|${q}`} initialCat={String(cat)} initialQ={String(q)} />;
}
