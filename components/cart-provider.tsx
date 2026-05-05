"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { CartItem } from "@/lib/types";

type CartContextType = {
  items: CartItem[];
  addToCart: (productId: string, quantity?: number) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextType | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => {
    if (typeof window === "undefined") return [];
    const raw = window.localStorage.getItem("fieltro_cart");
    return raw ? JSON.parse(raw) : [];
  });

  useEffect(() => {
    localStorage.setItem("fieltro_cart", JSON.stringify(items));
  }, [items]);

  const value = useMemo<CartContextType>(
    () => ({
      items,
      addToCart(productId, quantity = 1) {
        setItems((prev) => {
          const exists = prev.find((item) => item.productId === productId);
          if (!exists) return [...prev, { productId, quantity }];
          return prev.map((item) =>
            item.productId === productId ? { ...item, quantity: item.quantity + quantity } : item,
          );
        });
      },
      updateQuantity(productId, quantity) {
        if (quantity <= 0) {
          setItems((prev) => prev.filter((item) => item.productId !== productId));
          return;
        }
        setItems((prev) => prev.map((item) => (item.productId === productId ? { ...item, quantity } : item)));
      },
      removeItem(productId) {
        setItems((prev) => prev.filter((item) => item.productId !== productId));
      },
      clearCart() {
        setItems([]);
      },
    }),
    [items],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart debe usarse dentro de CartProvider");
  return context;
}
