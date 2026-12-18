import { LuLock } from "react-icons/lu";
import OptionCard from "../ui/OptionCard";
import { Field, Input, Select } from "../ui/Field";
import Note from "../ui/Note";
import { BANKS, PAYMENT_METHODS } from "./constants";
import { digits, formatCard, formatExpiry } from "./validation";

function UpiPanel({ upi, setUpi, errors }) {
  return (
    <>
      <div className="mb-3 flex flex-wrap gap-2">
        {["Google Pay", "PhonePe", "Paytm", "BHIM"].map((a) => <span key={a} className="rounded-full border border-line bg-surface px-3 py-1 text-xs font-semibold text-ink-2">{a}</span>)}
      </div>
      <Field label="UPI ID" error={errors.upi}><Input value={upi} onChange={(e) => setUpi(e.target.value)} invalid={!!errors.upi} placeholder="yourname@upi" autoComplete="off" /></Field>
    </>
  );
}

function CardPanel({ card, setCard, errors }) {
  const set = (k, fn) => (e) => setCard({ ...card, [k]: fn(e.target.value) });
  return (
    <>
      <Field label="Card number" error={errors.cardNumber}><Input value={card.number} onChange={set("number", formatCard)} invalid={!!errors.cardNumber} inputMode="numeric" placeholder="1234 5678 9012 3456" autoComplete="off" /></Field>
      <Field label="Name on card" error={errors.cardName}><Input value={card.name} onChange={set("name", (v) => v)} invalid={!!errors.cardName} autoComplete="off" /></Field>
      <div className="grid grid-cols-2 gap-x-3">
        <Field label="Expiry (MM/YY)" error={errors.cardExpiry}><Input value={card.expiry} onChange={set("expiry", formatExpiry)} invalid={!!errors.cardExpiry} inputMode="numeric" placeholder="MM/YY" autoComplete="off" /></Field>
        <Field label="CVV" error={errors.cardCvv}><Input type="password" value={card.cvv} onChange={set("cvv", (v) => digits(v, 4))} invalid={!!errors.cardCvv} inputMode="numeric" placeholder="•••" autoComplete="off" /></Field>
      </div>
    </>
  );
}

function BankPanel({ bank, setBank, errors }) {
  return (
    <Field label="Choose your bank" error={errors.bank}>
      <Select value={bank} onChange={(e) => setBank(e.target.value)} invalid={!!errors.bank}>
        <option value="">Select bank</option>
        {BANKS.map((b) => <option key={b}>{b}</option>)}
      </Select>
    </Field>
  );
}

export default function PaymentMethod({ delivery, value, onChange, upi, setUpi, card, setCard, bank, setBank, errors }) {
  const methods = PAYMENT_METHODS.filter((m) => m.where.includes(delivery));
  return (
    <>
      <div className="grid gap-2.5">
        {methods.map((m) => <OptionCard key={m.id} name="pay" value={m.id} checked={value === m.id} onChange={() => onChange(m.id)} icon={m.Icon} title={m.label} desc={m.desc} />)}
      </div>

      <div className="mt-4">
        {value === "upi" && <UpiPanel upi={upi} setUpi={setUpi} errors={errors} />}
        {value === "card" && <CardPanel card={card} setCard={setCard} errors={errors} />}
        {value === "netbanking" && <BankPanel bank={bank} setBank={setBank} errors={errors} />}
        {value === "cod" && <Note>Please keep the exact amount ready. Our team will confirm your order on call.</Note>}
        {value === "showroom" && <Note>Pay by cash, UPI or card when you collect the material at the showroom.</Note>}
        {["upi", "card", "netbanking"].includes(value) && (
          <Note><LuLock className="mr-1 inline" />Demo checkout – no real payment is taken and card / UPI details are never saved. Use any test values, e.g. card 4111 1111 1111 1111.</Note>
        )}
      </div>
    </>
  );
}
