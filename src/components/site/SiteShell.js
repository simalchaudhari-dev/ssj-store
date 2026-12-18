"use client";
import { createContext, useContext, useState } from "react";
import { useRouter } from "next/navigation";
import { useShop } from "@/lib/ShopContext";
import Modal from "../ui/Modal";
import TopBar from "./TopBar";
import SiteHeader from "./SiteHeader";
import SiteFooter from "./SiteFooter";
import ProductDetail from "../shop/ProductDetail";
import CartDrawer from "../shop/CartDrawer";

const SiteCtx = createContext(null);
/** Lets any public page open the product popup or the cart. */
export const useSite = () => useContext(SiteCtx);

/* Wraps every public page: top bar, header, footer and the shared cart drawer / product popup. */
export default function SiteShell({ children }) {
  const router = useRouter();
  const { shop, categories, cartLines, cartCount, cartTotal, addToCart, changeQty } = useShop();
  const [viewing, setViewing] = useState(null);
  const [cartOpen, setCartOpen] = useState(false);

  const catName = (id) => categories.find((c) => c.id === id)?.name || "";
  const goCheckout = () => { setCartOpen(false); router.push("/checkout"); };

  return (
    <SiteCtx.Provider value={{ viewProduct: setViewing, openCart: () => setCartOpen(true) }}>
      <TopBar shop={shop} />
      <SiteHeader phone={shop.phones[0]} cartCount={cartCount} onCart={() => setCartOpen(true)} />
      <main>{children}</main>
      <SiteFooter shop={shop} />

      <Modal open={!!viewing} onClose={() => setViewing(null)} wide>
        {viewing && (
          <ProductDetail
            product={viewing}
            categoryName={catName(viewing.cat)}
            phone={shop.phones[0]}
            onAdd={() => { addToCart(viewing.id); setViewing(null); }}
            onBuy={() => { addToCart(viewing.id); setViewing(null); goCheckout(); }}
          />
        )}
      </Modal>

      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} lines={cartLines} total={cartTotal} onQty={changeQty} onCheckout={goCheckout} />
    </SiteCtx.Provider>
  );
}
