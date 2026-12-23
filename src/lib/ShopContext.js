"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { SHOP_DATA } from "./data";
import { useToast } from "./ToastContext";

/*
 * Shop data for the whole site. Products, categories, shop details and orders all come from the server API
 * (which stores them in the Supabase database). Only the shopping cart lives in the browser.
 *
 *   public visitors : products (visible ones), categories, shop details
 *   admin screens   : call enterAdmin() once after login -> also loads hidden products and every order
 */
const Ctx = createContext(null);
export const useShop = () => useContext(Ctx);

const CART_KEY = "jss_cart";
const CATALOG_KEY = "jss_catalog_v1"; // last public catalogue, shown at once while the fresh one loads
const readCatalogCache = () => { try { const c = JSON.parse(localStorage.getItem(CATALOG_KEY)); return c && Date.now() - c.t < 24 * 3600_000 ? c : null; } catch (e) { return null; } };
const loadCart = () => { try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch (e) { return []; } };

async function api(path, { method = "GET", body } = {}) {
  try {
    const res = await fetch(path, { method, credentials: "same-origin", headers: body ? { "Content-Type": "application/json" } : undefined, body: body ? JSON.stringify(body) : undefined });
    const data = await res.json().catch(() => ({}));
    if (res.ok) return { ok: true, status: res.status, data };
    const err = data?.error || {};
    return { ok: false, status: res.status, code: err.code, fields: err.fields, details: err.details, error: err.message || "Something went wrong. Please try again." };
  } catch (e) {
    return { ok: false, status: 0, error: "Could not reach the server. Check your connection and try again." };
  }
}

/** All pages of a list endpoint (100 per request is the API limit). */
async function fetchAll(path, maxPages = 30) {
  const items = [];
  for (let page = 1; page <= maxPages; page++) {
    const r = await api(`${path}${path.includes("?") ? "&" : "?"}limit=100&page=${page}`);
    if (!r.ok) return { ok: false, error: r.error, status: r.status };
    items.push(...r.data.items);
    if (page >= r.data.totalPages) break;
  }
  return { ok: true, items };
}

// Static details are only the first paint / fallback; the real ones come from /api/shop
const FALLBACK_SHOP = { ...SHOP_DATA.shop, delivery: { fee: 150, freeAbove: 5000 } };

export function ShopProvider({ children }) {
  const [shop, setShop] = useState(FALLBACK_SHOP);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [cart, setCart] = useState([]); // [{id, qty}]
  const [ready, setReady] = useState(false); // products + categories loaded
  const [ordersReady, setOrdersReady] = useState(false);
  const [loadError, setLoadError] = useState("");
  const toast = useToast(); // shared notifications (see ToastContext)
  const adminMode = useRef(false);
  const shopLoaded = useRef(false);


  /* ---- loading from the server ---- */
  const fixImages = (items) => items.map((x) => (x.image && !/^(\/|https?:|data:|blob:)/.test(x.image) ? { ...x, image: "/" + x.image } : x)); // "images/x.jpg" must be absolute

  /** Products only (after an order, a cancel...: only stock changed, so there is no need to fetch categories and shop again). */
  const loadProducts = useCallback(async () => {
    const admin = adminMode.current;
    const p = await fetchAll(admin ? "/api/admin/products" : "/api/products");
    if (admin !== adminMode.current) return null; // (null = superseded, not an error) admin mode was switched on while this (public) request was running: its answer is out of date
    if (p.ok) setProducts(fixImages(p.items));
    return p.ok;
  }, []);

  const loadCategories = useCallback(async () => {
    const c = await api("/api/categories");
    if (c.ok) setCategories(c.data.items);
    return c.ok;
  }, []);

  /** Everything the store needs. The shop details are fetched once per page load, whatever happens afterwards. */
  const loadCatalog = useCallback(async () => {
    const [p, c, s] = await Promise.all([loadProducts(), loadCategories(), shopLoaded.current ? Promise.resolve(null) : api("/api/shop")]);
    if (s?.ok) { shopLoaded.current = true; setShop({ ...SHOP_DATA.shop, ...s.data, currency: SHOP_DATA.shop.currency }); }
    const failed = p === false || c === false; // p === null: the public request was superseded by the admin one, which loads on its own
    setLoadError(failed ? "Could not load the catalogue. Please refresh the page." : "");
    if (failed) toast.error("Could not load the catalogue. Please refresh the page.", { title: "Connection problem" });
    setReady(true);
    return p && c;
  }, [loadProducts, loadCategories, toast]);

  const loadOrders = useCallback(async () => {
    const o = await fetchAll("/api/admin/orders");
    if (o.ok) setOrders(o.items);
    setOrdersReady(true);
    return o.ok;
  }, []);

  useEffect(() => {
    // old versions kept products / orders / policies in the browser: they now live in the database, so drop the stale copies
    try { Object.keys(localStorage).filter((k) => k.startsWith("jss_next2_") || k === "jss_policies" || k === "jss_users" || k === "jss_session").forEach((k) => localStorage.removeItem(k)); } catch (e) { /* ignore */ }
    setCart(loadCart());
    const cached = readCatalogCache();
    if (cached) { setProducts(fixImages(cached.products)); setCategories(cached.categories); setShop((cur) => ({ ...cur, ...cached.shop })); setReady(true); }
    loadCatalog();
  }, [loadCatalog]);

  // keep a copy of the public catalogue for the next visit (never the admin list: it contains hidden products)
  useEffect(() => {
    if (!ready || adminMode.current || !products.length) return;
    try { localStorage.setItem(CATALOG_KEY, JSON.stringify({ t: Date.now(), products, categories, shop })); } catch (e) { /* storage full */ }
  }, [ready, products, categories, shop]);

  useEffect(() => { try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (e) { /* storage full */ } }, [cart]);

  /** Admin screens call this once the admin is logged in: loads hidden products and all orders. */
  const enterAdmin = useCallback(async () => {
    adminMode.current = true;
    await Promise.all([loadCatalog(), loadOrders()]);
  }, [loadCatalog, loadOrders]);

  /* ---- cart (browser only) ---- */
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

  /*
   * Places the order on the server (prices, stock and the delivery fee are re-checked there).
   * info: { name, phone, email, notes, delivery, address, city, pincode, paymentId }
   * Card / UPI details are never passed in or stored. Returns { ok: true, order, accessToken? } or { ok: false, error, fields?, details? }.
   */
  const placeOrder = async (info) => {
    const r = await api("/api/orders", {
      method: "POST",
      body: {
        items: cartLines.map((l) => ({ productId: l.id, qty: l.qty })),
        customer: { name: info.name, phone: info.phone, email: info.email || "" },
        delivery: info.delivery,
        ...(info.delivery === "home" ? { address: { address: info.address, city: info.city, pincode: info.pincode } } : {}),
        notes: info.notes || "",
        payment: info.paymentId,
      },
    });
    if (!r.ok) {
      if (r.status === 409) loadProducts(); // stock changed: show the latest numbers
      return r;
    }
    const { order, accessToken } = r.data;
    if (accessToken) { try { sessionStorage.setItem(`jss_order_${order.id}`, accessToken); } catch (e) { /* private mode */ } }
    setCart([]);
    loadProducts(); // stock went down
    return { ok: true, order, accessToken };
  };

  /* ---- admin: catalogue ---- */
  const fail = (r) => { toast.error(r.error); return { ok: false, error: r.error, fields: r.fields }; };

  /** rec without id = new product. Quick edits (stock, visibility) pass { id, stock } / { id, active }. */
  const saveProduct = async (rec) => {
    const { id, uuid, ...fields } = rec;
    if (!id) {
      const r = await api("/api/admin/products", { method: "POST", body: fields });
      if (!r.ok) return fail(r);
      setProducts((ps) => [...ps, ...fixImages([r.data.product])]); // add it here instead of fetching the whole list again
      return { ok: true, product: r.data.product };
    }
    const before = products.find((p) => p.id === id);
    setProducts((ps) => ps.map((p) => (p.id === id ? { ...p, ...fields } : p))); // show the change straight away
    const r = await api(`/api/admin/products/${id}`, { method: "PATCH", body: fields });
    if (!r.ok) { if (before) setProducts((ps) => ps.map((p) => (p.id === id ? before : p))); return fail(r); } // put the old values back, even when offline
    setProducts((ps) => ps.map((p) => (p.id === id ? r.data.product : p)));
    return { ok: true, product: r.data.product };
  };

  const deleteProduct = async (id) => {
    const r = await api(`/api/admin/products/${id}`, { method: "DELETE" });
    if (!r.ok) return fail(r);
    setProducts((ps) => ps.filter((p) => p.id !== id));
    setCart((c) => c.filter((i) => i.id !== id));
    return { ok: true };
  };

  const bulk = async (ids, action) => {
    const r = await api("/api/admin/products/bulk", { method: "POST", body: { ids, action } });
    if (!r.ok) return fail(r);
    if (action === "delete") { setProducts((ps) => ps.filter((p) => !ids.includes(p.id))); setCart((c) => c.filter((i) => !ids.includes(i.id))); }
    else setProducts((ps) => ps.map((p) => (ids.includes(p.id) ? { ...p, active: action === "show" } : p)));
    return { ok: true };
  };
  const deleteProducts = (ids) => bulk(ids, "delete");
  const updateProducts = (ids, patch) => bulk(ids, patch.active ? "show" : "hide");

  const saveCategory = async (rec) => {
    const { id, ...fields } = rec;
    const r = id ? await api(`/api/admin/categories/${id}`, { method: "PATCH", body: fields }) : await api("/api/admin/categories", { method: "POST", body: fields });
    if (!r.ok) return fail(r);
    await loadCategories();
    return { ok: true };
  };
  /** Admin > Settings. patch = any of name, tagline, address, phones, email, hours, acceptOrders, lowStockAt, deliveryFee, freeDeliveryAbove. */
  const saveSettings = async (patch) => {
    const r = await api("/api/admin/settings", { method: "PATCH", body: patch });
    if (!r.ok) return fail(r);
    const x = r.data.settings;
    setShop((cur) => ({ ...cur, name: x.name, tagline: x.tagline, address: x.address, phones: x.phones, email: x.email, hours: x.hours, acceptOrders: x.acceptOrders, lowStockAt: x.lowStockAt, delivery: { fee: x.deliveryFee, freeAbove: x.freeDeliveryAbove } }));
    return { ok: true };
  };
  const deleteCategory = async (id) => {
    const r = await api(`/api/admin/categories/${id}`, { method: "DELETE" });
    if (!r.ok) return fail(r);
    setCategories((cs) => cs.filter((c) => c.id !== id));
    return { ok: true };
  };

  /* ---- admin: orders (the server puts stock back when an order is cancelled) ---- */
  const patchOrder = async (id, patch) => {
    const before = orders.find((o) => o.id === id);
    setOrders((os) => os.map((o) => (o.id === id ? { ...o, ...patch } : o)));
    const r = await api(`/api/admin/orders/${id}`, { method: "PATCH", body: patch });
    if (!r.ok) { if (before) setOrders((os) => os.map((o) => (o.id === id ? before : o))); return fail(r); }
    setOrders((os) => os.map((o) => (o.id === id ? r.data.order : o)));
    if (patch.status) loadProducts(); // stock may have changed
    return { ok: true };
  };
  const setOrderStatus = (id, status) => patchOrder(id, { status });
  const setOrderPayment = (id, paymentStatus) => patchOrder(id, { paymentStatus });
  const deleteOrder = async (id) => {
    const r = await api(`/api/admin/orders/${id}`, { method: "DELETE" });
    if (!r.ok) return fail(r);
    setOrders((os) => os.filter((o) => o.id !== id));
    return { ok: true };
  };

  // one stable object: only components that use changed data re-render when something else changes
  const value = useMemo(() => ({ shop, products, categories, orders, ready, ordersReady, loadError, reload: loadCatalog, reloadOrders: loadOrders, enterAdmin, cartLines, cartCount, cartTotal, addToCart, changeQty, placeOrder, saveProduct, deleteProduct, saveCategory, saveSettings, deleteCategory, setOrderStatus, setOrderPayment, deleteOrder, updateProducts, deleteProducts, toast }), [shop, products, categories, orders, cart, ready, ordersReady, loadError, toast, loadCatalog, loadOrders]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <Ctx.Provider value={value}>
      {children}
    </Ctx.Provider>
  );
}
