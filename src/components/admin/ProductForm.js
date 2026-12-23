"use client";
import { useState } from "react";
import { useShop } from "@/lib/ShopContext";
import { Button, Card, Checkbox, Input, Select, Textarea } from "../ui";
import ImagePicker from "../ui/ImagePicker";
import { PRODUCT_IMAGE_OPTIONS } from "./constants";

const BLANK = { name: "", brand: "", price: "", mrp: "", unit: "piece", stock: 0, image: PRODUCT_IMAGE_OPTIONS[0].value, desc: "", active: true };

/* The add / edit product form, laid out for a full page: details on the left, picture and visibility on the right. Mount fresh per product (key). */
export default function ProductForm({ product, onDone, onCancel }) {
  const { categories, saveProduct, toast } = useShop();
  const d = { ...BLANK, cat: categories[0]?.id, ...product };
  const [image, setImage] = useState(d.image); // single source of truth for preview, dropdown and the saved value

  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    setBusy(true);
    const r = await saveProduct({
      id: product.id, name: f.get("name").trim(), cat: f.get("cat"), brand: f.get("brand").trim(),
      price: +f.get("price"), mrp: +f.get("mrp") || +f.get("price"), unit: f.get("unit").trim() || "piece",
      stock: +f.get("stock"), image, desc: f.get("desc").trim(), active: f.get("active") === "on",
    });
    setBusy(false);
    if (!r.ok) return; // the error is already shown as a message
    toast("Product saved");
    onDone();
  };

  return (
    <form onSubmit={submit} className="grid items-start gap-4 lg:grid-cols-[1fr_380px]">
      <Card>
        <h2 className="mb-3 text-base font-bold text-heading">Product details</h2>
        <Input label="Name" name="name" required defaultValue={d.name} />
        <div className="grid grid-cols-1 gap-x-3 sm:grid-cols-2">
          <Select label="Category" name="cat" defaultValue={d.cat}>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select>
          <Input label="Brand" name="brand" defaultValue={d.brand} />
          <Input label="Selling price (₹)" name="price" type="number" min="0" required defaultValue={d.price} />
          <Input label="MRP (₹)" name="mrp" type="number" min="0" defaultValue={d.mrp} />
          <Input label="Unit (bag, kg, piece…)" name="unit" defaultValue={d.unit} />
          <Input label="Stock" name="stock" type="number" min="0" required defaultValue={d.stock} />
        </div>
        <Textarea label="Description" name="desc" rows={5} defaultValue={d.desc} />
      </Card>

      <div className="space-y-4">
        <Card>
          <h2 className="mb-3 text-base font-bold text-heading">Picture</h2>
          <ImagePicker label="" value={image} onChange={setImage} options={PRODUCT_IMAGE_OPTIONS} onError={toast} uploadUrl="/api/admin/uploads" />
        </Card>
        <Card>
          <Checkbox label="Visible in store" name="active" defaultChecked={d.active !== false} />
          <p className="mt-1 text-xs text-mute">Hidden products stay in the admin list but customers cannot see or buy them.</p>
          <div className="mt-4 flex gap-2">
            <Button variant="primary" full loading={busy}>Save product</Button>
            <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
          </div>
        </Card>
      </div>
    </form>
  );
}
