"use client";
import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LuArrowLeft, LuPackageSearch } from "react-icons/lu";
import { useShop } from "@/lib/ShopContext";
import { Button, EmptyState, Loader } from "../ui";
import ProductForm from "./ProductForm";

/* Full page for adding (/admin/products/new) or editing (/admin/products/<uuid>/edit) one product. */
export default function ProductEditPage({ mode, id }) {
  const router = useRouter();
  const { products, ready } = useShop();
  const back = () => router.push("/admin/products");
  const afterSave = () => router.push(mode === "edit" && product?.uuid ? `/admin/products/${product.uuid}` : "/admin/products");
  const product = mode === "edit" ? products.find((p) => p.uuid === id || String(p.id) === String(id)) : {};
  // an old numeric link (/admin/products/17) is turned into the permanent uuid link
  useEffect(() => { if (mode === "edit" && product?.uuid && product.uuid !== id) router.replace(`/admin/products/${product.uuid}/edit`); }, [mode, product?.uuid, id, router]);

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Link href="/admin/products" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline"><LuArrowLeft />Back to products</Link>
        <h1 className="text-xl font-extrabold text-heading">{mode === "new" ? "Add product" : product ? `Edit: ${product.name}` : "Edit product"}</h1>
      </div>
      {!ready ? <Loader block label="Loading product…" />
        : !product ? <EmptyState icon={LuPackageSearch} title="Product not found" text="It may have been deleted." action={<Button variant="primary" onClick={back}>Back to products</Button>} />
        : <ProductForm key={mode === "new" ? "new" : id} product={product} onDone={afterSave} onCancel={mode === "edit" && product?.uuid ? () => router.push(`/admin/products/${product.uuid}`) : back} />}
    </>
  );
}
