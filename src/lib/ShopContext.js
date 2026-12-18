"use client";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { SHOP_DATA } from "./data";

const Ctx = createContext(null);
export const useShop = () => useContext(Ctx);

const KEY = "jss_next2_"; // bump to reload fresh demo data
const load = (k, fallback) => {
  try { const v = localStorage.getItem(KEY + k); if (v) return JSON.parse(v); } catch (e) {}
  return fallback;
};

export function ShopProvider({ children }) {
  const [products, setProducts] = useState(SHOP_DATA.products);
  const [categories, setCategories] = useState(SHOP_DATA.categories);
  const [orders, setOrders] = useState(SHOP_DATA.orders);
  const [cart, setCart] = useState([]); // [{id, qty}]
  const [ready, setReady] = useState(false);
  const [toastMsg, setToastMsg] = useState("");
  const timer = useRef();

  // Load saved data after mount (keeps server and first client render identical)
  useEffect(() => {
    setProducts(load("products", SHOP_DATA.products));
    setCategories(load("categories", SHOP_DATA.categories));
    setOrders(load("orders", SHOP_DATA.orders));
    setCart(load("cart", []));
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEY + "products", JSON.stringify(products));
      localStorage.setItem(KEY + "categories", JSON.stringify(categories));
      localStorage.setItem(KEY + "orders", JSON.stringify(orders));
      localStorage.setItem(KEY + "cart", JSON.stringify(cart));
    } catch (e) { /* storage full */ }
  }, [products, categories, orders, cart, ready]);

  const toast = useCallback((msg) => {
    setToastMsg(msg);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToastMsg(""), 1800);
  }, []);

  /* ---- cart ---- */
  const addToCart = (id, n = 1) => {
    const p = products.find((x) => x.id === id);
    if (!p || p.stock <= 0) return;
    setCart((c) => {
      const it = c.find((i) => i.id === id);
      return it ? c.map((i) => (i.id === id ? { ...i, qty: Math.min(i.qty + n, p.stock) } : i)) : [...c, { id, qty: Math.min(n, p.stock) }];
    });
    toast("Added to cart");
  };
  const changeQty = (id, d) => {
    const p = products.find((x) => x.id === id);
    setCart((c) => c.map((i) => (i.id === id ? { ...i, qty: Math.min(i.qty + d, p ? p.stock : i.qty + d) } : i)).filter((i) => i.qty > 0));
  };
  const cartLines = cart.map((i) => ({ ...i, p: products.find((x) => x.id === i.id) })).filter((l) => l.p);
  const cartCount = cartLines.reduce((s, l) => s + l.qty, 0);
  const cartTotal = cartLines.reduce((s, l) => s + l.p.price * l.qty, 0);

  /* info: { name, phone, email, address, city, pincode, notes, delivery, deliveryFee, payment, paymentStatus }
     Card / UPI details are never passed in or stored – only the method label and status. */
  const placeOrder = (info) => {
    const id = "JSS" + (Math.max(1000, ...orders.map((o) => parseInt(o.id.replace(/\D/g, ""), 10) || 0)) + 1);
    const deliveryFee = info.deliveryFee || 0;
    setOrders((o) => [...o, {
      id, userId: info.userId || "", date: new Date().toISOString(), customer: info.name, phone: info.phone, email: info.email || "",
      address: [info.address, info.city, info.pincode].filter(Boolean).join(", "), notes: info.notes || "",
      delivery: info.delivery, deliveryFee, payment: info.payment, paymentStatus: info.paymentStatus,
      items: cartLines.map((l) => ({ id: l.id, name: l.p.name, price: l.p.price, qty: l.qty })),
      subtotal: cartTotal, total: cartTotal + deliveryFee, status: "New",
    }]);
    setProducts((ps) => ps.map((p) => { const l = cartLines.find((x) => x.id === p.id); return l ? { ...p, stock: Math.max(0, p.stock - l.qty) } : p; }));
    setCart([]);
    return id;
  };

  /* ---- admin ---- */
  const saveProduct = (rec) => setProducts((ps) => rec.id
    ? ps.map((p) => (p.id === rec.id ? { ...p, ...rec } : p))
    : [...ps, { rating: 4.5, ...rec, id: Math.max(0, ...ps.map((p) => p.id)) + 1 }]);
  const deleteProduct = (id) => { setProducts((ps) => ps.filter((p) => p.id !== id)); setCart((c) => c.filter((i) => i.id !== id)); };
  const saveCategory = (rec) => setCategories((cs) => rec.id
    ? cs.map((c) => (c.id === rec.id ? { ...c, ...rec } : c))
    : [...cs, { ...rec, id: rec.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-" + (Date.now() % 1000) }]);
  const deleteCategory = (id) => setCategories((cs) => cs.filter((c) => c.id !== id));
  // Cancelling a real (non-seed) order puts its stock back; un-cancelling takes it out again.
  const setOrderStatus = (id, status) => {
    const o = orders.find((x) => x.id === id);
    if (!o || o.status === status) return;
    const toggled = (o.status === "Cancelled") !== (status === "Cancelled");
    if (toggled && !o.seed) {
      const sign = status === "Cancelled" ? 1 : -1;
      setProducts((ps) => ps.map((p) => { const it = o.items.find((i) => i.id === p.id); return it ? { ...p, stock: Math.max(0, p.stock + sign * it.qty) } : p; }));
    }
    setOrders((os) => os.map((x) => (x.id === id ? { ...x, status } : x)));
  };
  const setOrderPayment = (id, paymentStatus) => setOrders((os) => os.map((o) => (o.id === id ? { ...o, paymentStatus } : o)));
  const deleteOrder = (id) => setOrders((os) => os.filter((o) => o.id !== id));
  const updateProducts = (ids, patch) => setProducts((ps) => ps.map((p) => (ids.includes(p.id) ? { ...p, ...patch } : p)));
  const deleteProducts = (ids) => { setProducts((ps) => ps.filter((p) => !ids.includes(p.id))); setCart((c) => c.filter((i) => !ids.includes(i.id))); };
  const resetAll = () => { setProducts(SHOP_DATA.products); setCategories(SHOP_DATA.categories); setOrders(SHOP_DATA.orders); setCart([]); };

  return (
    <Ctx.Provider value={{ shop: SHOP_DATA.shop, products, categories, orders, cartLines, cartCount, cartTotal, addToCart, changeQty, placeOrder, saveProduct, deleteProduct, saveCategory, deleteCategory, setOrderStatus, setOrderPayment, deleteOrder, updateProducts, deleteProducts, resetAll, toast, ready }}>
      {children}
      <div className={`fixed bottom-6 left-1/2 z-[99] -translate-x-1/2 rounded-full bg-navy px-5 py-2.5 text-sm text-white transition-all duration-200 ${toastMsg ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-20 opacity-0"}`}>{toastMsg}</div>
    </Ctx.Provider>
  );
}
