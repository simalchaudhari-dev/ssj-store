import { LuSmartphone, LuCreditCard, LuLandmark, LuBanknote, LuStore } from "react-icons/lu";

export const DELIVERY_FEE = 150;
export const FREE_DELIVERY_ABOVE = 5000;
export const deliveryFeeFor = (delivery, subtotal) => (delivery === "home" && subtotal < FREE_DELIVERY_ABOVE ? DELIVERY_FEE : 0);

export const BANKS = ["State Bank of India", "Bank of Baroda", "HDFC Bank", "ICICI Bank", "Axis Bank", "Punjab National Bank", "Kotak Mahindra Bank", "Union Bank of India"];

// online = needs the (demo) payment step; where = which delivery methods can use it
export const PAYMENT_METHODS = [
  { id: "upi", label: "UPI", desc: "Google Pay, PhonePe, Paytm or any UPI app", Icon: LuSmartphone, online: true, where: ["home", "pickup"] },
  { id: "card", label: "Credit / Debit card", desc: "Visa, Mastercard, RuPay", Icon: LuCreditCard, online: true, where: ["home", "pickup"] },
  { id: "netbanking", label: "Net banking", desc: "Pay from your bank account", Icon: LuLandmark, online: true, where: ["home", "pickup"] },
  { id: "cod", label: "Cash on delivery", desc: "Pay in cash when the material arrives", Icon: LuBanknote, online: false, where: ["home"] },
  { id: "showroom", label: "Pay at showroom", desc: "Pay when you collect from our showroom", Icon: LuStore, online: false, where: ["pickup"] },
];
