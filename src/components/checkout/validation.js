/* Input formatters + validation for the demo checkout. Card data lives only in component state. */
export const digits = (s, max) => s.replace(/\D/g, "").slice(0, max);
export const formatCard = (s) => digits(s, 16).replace(/(\d{4})(?=\d)/g, "$1 ");
export const formatExpiry = (s) => {
  const d = digits(s, 4);
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
};

function expiryOk(v) {
  const m = /^(\d{2})\/(\d{2})$/.exec(v);
  if (!m) return false;
  const month = +m[1], year = 2000 + +m[2], now = new Date();
  return month >= 1 && month <= 12 && (year > now.getFullYear() || (year === now.getFullYear() && month >= now.getMonth() + 1));
}

export function validate({ f, delivery, pay, upi, card, bank }) {
  const e = {};
  if (f.name.trim().length < 2) e.name = "Enter your full name";
  if (!/^[6-9]\d{9}$/.test(f.phone)) e.phone = "Enter a valid 10-digit mobile number";
  if (f.email && !/^\S+@\S+\.\S+$/.test(f.email)) e.email = "Enter a valid email or leave it empty";
  if (delivery === "home") {
    if (f.address.trim().length < 5) e.address = "Enter the delivery address";
    if (!f.city.trim()) e.city = "Enter village / town";
    if (!/^\d{6}$/.test(f.pincode)) e.pincode = "Enter a 6-digit pincode";
  }
  if (pay === "upi" && !/^[\w.\-]{2,}@[a-zA-Z]{2,}$/.test(upi.trim())) e.upi = "Enter a valid UPI ID, e.g. name@bank";
  if (pay === "card") {
    if (digits(card.number).length !== 16) e.cardNumber = "Enter the 16-digit card number";
    if (card.name.trim().length < 2) e.cardName = "Enter the name on the card";
    if (!expiryOk(card.expiry)) e.cardExpiry = "Enter a valid expiry (MM/YY)";
    if (!/^\d{3,4}$/.test(card.cvv)) e.cardCvv = "Enter the CVV";
  }
  if (pay === "netbanking" && !bank) e.bank = "Select your bank";
  return e;
}
