"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LuUserX } from "react-icons/lu";
import { useShop } from "@/lib/ShopContext";
import { Button, Card, EmptyState, Input, Loader } from "../ui";
import { ViewHeader } from "./ViewKit";

/* Full page form for editing a registered customer: /admin/customers/<uuid>/edit */
export default function CustomerEditPage({ id }) {
  const router = useRouter();
  const { toast } = useShop();
  const [f, setF] = useState(null); // null = loading, false = not found
  const [name, setName] = useState("");
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const view = `/admin/customers/${id}`;

  useEffect(() => {
    let alive = true;
    fetch(`/api/admin/customers/${encodeURIComponent(id)}`, { credentials: "same-origin" })
      .then(async (r) => {
        const d = await r.json().catch(() => ({}));
        if (!alive) return;
        if (!r.ok) return setF(false);
        const c = d.customer;
        setName(c.name);
        setF({ name: c.name, email: c.email, phone: c.phone, address: c.address || "", city: c.city || "", pincode: c.pincode || "" });
      })
      .catch(() => alive && setF(false));
    return () => { alive = false; };
  }, [id]);

  if (f === null) return <Loader block label="Loading customer…" />;
  if (f === false) return <EmptyState icon={LuUserX} title="Customer not found" text="Only registered accounts can be edited." action={<Button variant="primary" href="/admin/customers">Back to customers</Button>} />;

  const set = (k) => (e) => { setF({ ...f, [k]: e.target.value }); setErrors({ ...errors, [k]: undefined }); };
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    const r = await fetch(`/api/admin/customers/${encodeURIComponent(id)}`, { method: "PATCH", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify(f) });
    const d = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok) return setErrors(d?.error?.fields || { name: d?.error?.message || "Could not save." });
    toast("Customer updated");
    router.push(view);
  };

  return (
    <>
      <ViewHeader backHref={view} backLabel="Back to customer" title={`Edit: ${name}`} />
      <form onSubmit={submit} noValidate>
        <Card className="max-w-3xl">
          <div className="grid grid-cols-1 gap-x-3 sm:grid-cols-2">
            <Input label="Name" value={f.name} onChange={set("name")} error={errors.name} required />
            <Input label="Mobile number" value={f.phone} onChange={set("phone")} error={errors.phone} inputMode="numeric" required />
          </div>
          <Input label="Email" type="email" value={f.email} onChange={set("email")} error={errors.email} required />
          <Input label="Address" value={f.address} onChange={set("address")} error={errors.address} />
          <div className="grid grid-cols-1 gap-x-3 sm:grid-cols-2">
            <Input label="Village / town" value={f.city} onChange={set("city")} error={errors.city} />
            <Input label="Pincode" value={f.pincode} onChange={set("pincode")} error={errors.pincode} inputMode="numeric" />
          </div>
          <div className="mt-3 flex gap-2">
            <Button variant="primary" loading={busy}>Save changes</Button>
            <Button type="button" variant="outline" onClick={() => router.push(view)}>Cancel</Button>
          </div>
        </Card>
      </form>
    </>
  );
}
