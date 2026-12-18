"use client";
import { useState } from "react";
import { useShop } from "@/lib/ShopContext";
import { Button, Checkbox, Input, Select, Textarea } from "../ui";
import ImagePicker from "../ui/ImagePicker";
import { PRODUCT_IMAGE_OPTIONS } from "./constants";

const BLANK = { name: "", brand: "", price: "", mrp: "", unit: "piece", stock: 0, image: PRODUCT_IMAGE_OPTIONS[0].value, desc: "", active: true };

/* Rendered inside <Modal>; mount fresh per product (key) so defaults reset. */
export default function ProductForm({ product, onDone }) {
  const { categories, saveProduct, toast } = useShop();
  const isNew = !product.id;
  const d = { ...BLANK, cat: categories[0]?.id, ...product };
  const [image, setImage] = useState(d.image); // single source of truth for preview, dropdown and the saved value

  const submit = (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    saveProduct({
      id: product.id, name: f.get("name").trim(), cat: f.get("cat"), brand: f.get("brand").trim(),
      price: +f.get("price"), mrp: +f.get("mrp") || +f.get("price"), unit: f.get("unit").trim() || "piece",
      stock: +f.get("stock"), image, desc: f.get("desc").trim(), active: f.get("active") === "on",
    });
    toast("Product saved");
    onDone();
  };

  return (
    <form onSubmit={submit}>
      <h2 className="mb-2.5 text-xl font-bold">{isNew ? "Add" : "Edit"} product</h2>
      <Input label="Name" name="name" required defaultValue={d.name} />
      <div className="grid grid-cols-1 gap-x-2.5 sm:grid-cols-2">
        <Select label="Category" name="cat" defaultValue={d.cat}>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select>
        <Input label="Brand" name="brand" defaultValue={d.brand} />
        <Input label="Selling price (₹)" name="price" type="number" min="0" required defaultValue={d.price} />
        <Input label="MRP (₹)" name="mrp" type="number" min="0" defaultValue={d.mrp} />
        <Input label="Unit (bag, kg, piece…)" name="unit" defaultValue={d.unit} />
        <Input label="Stock" name="stock" type="number" min="0" required defaultValue={d.stock} />
      </div>
      <ImagePicker value={image} onChange={setImage} options={PRODUCT_IMAGE_OPTIONS} onError={toast} />
      <Textarea label="Description" name="desc" rows={3} defaultValue={d.desc} />
      <Checkbox label="Visible in store" name="active" defaultChecked={d.active !== false} className="mb-3" />
      <Button variant="primary" full>Save product</Button>
    </form>
  );
}
