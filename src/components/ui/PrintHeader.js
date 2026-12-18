"use client";
import { useShop } from "@/lib/ShopContext";

/* Letterhead shown only when printing / saving as PDF */
export default function PrintHeader({ title, number, date }) {
  const { shop } = useShop();
  return (
    <div className="mb-5 hidden items-center gap-4 border-b-2 border-navy pb-3 print:flex">
      <img src="/images/logo.jpg" alt="JSS" className="h-16 w-auto" />
      <div className="text-sm leading-snug">
        <b className="block text-lg text-heading">{shop.name}</b>
        {shop.address}<br />Phone: {shop.phones.join(" / ")}
      </div>
      <div className="ml-auto text-right text-sm">
        <b className="block text-lg uppercase text-heading">{title}</b>
        {number && <>No. {number}<br /></>}{date}
      </div>
    </div>
  );
}
