import { Field, Input, Textarea } from "../ui/Field";
import { digits } from "./validation";

export default function DeliveryDetails({ f, setF, errors, needAddress }) {
  const set = (k, fn = (v) => v) => (e) => setF({ ...f, [k]: fn(e.target.value) });
  return (
    <>
      <div className="grid gap-x-3 sm:grid-cols-2">
        <Field label="Full name *" error={errors.name}><Input value={f.name} onChange={set("name")} invalid={!!errors.name} autoComplete="name" /></Field>
        <Field label="Mobile number *" error={errors.phone}><Input value={f.phone} onChange={set("phone", (v) => digits(v, 10))} invalid={!!errors.phone} inputMode="numeric" placeholder="10-digit number" autoComplete="tel" /></Field>
      </div>
      <Field label="Email (optional)" error={errors.email}><Input type="email" value={f.email} onChange={set("email")} invalid={!!errors.email} autoComplete="email" /></Field>
      {needAddress && (
        <>
          <Field label="Delivery address *" error={errors.address}><Textarea rows={2} value={f.address} onChange={set("address")} invalid={!!errors.address} placeholder="House / shop no., street, landmark" /></Field>
          <div className="grid gap-x-3 sm:grid-cols-2">
            <Field label="Village / Town *" error={errors.city}><Input value={f.city} onChange={set("city")} invalid={!!errors.city} /></Field>
            <Field label="Pincode *" error={errors.pincode}><Input value={f.pincode} onChange={set("pincode", (v) => digits(v, 6))} invalid={!!errors.pincode} inputMode="numeric" placeholder="6 digits" /></Field>
          </div>
        </>
      )}
      <Field label="Order notes (optional)"><Textarea rows={2} value={f.notes} onChange={set("notes")} placeholder="Delivery timing, site details, etc." /></Field>
    </>
  );
}
