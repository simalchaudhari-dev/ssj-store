"use client";
import { createContext, useContext, useState } from "react";
import { useRouter } from "next/navigation";
import { useShop } from "@/lib/ShopContext";
import TopBar from "./TopBar";
import SiteHeader from "./SiteHeader";
import SiteFooter from "./SiteFooter";
import CartDrawer from "../shop/CartDrawer";

const SiteCtx = createContext(null);
/** Lets any public page open a product page or the cart. */
export const useSite = () => useContext(SiteCtx);

/* Wraps every public page: top bar, header, footer and the shared cart drawer. */
export default function SiteShell({ children }) {
  const router = useRouter();
  const { shop, cartLines, cartCount, cartTotal, changeQty } = useShop();
  const [cartOpen, setCartOpen] = useState(false);

  const goCheckout = () => { setCartOpen(false); router.push("/checkout"); };

  return (
    <SiteCtx.Provider value={{ viewProduct: (p) => router.push(`/shop/${p.uuid || p.id}`), openCart: () => setCartOpen(true) }}>
      <TopBar shop={shop} />
      <SiteHeader phone={shop.phones[0]} cartCount={cartCount} onCart={() => setCartOpen(true)} />
      <main>{children}</main>
      <SiteFooter shop={shop} />

      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} lines={cartLines} total={cartTotal} onQty={changeQty} onCheckout={goCheckout} />
    </SiteCtx.Provider>
  );
}
