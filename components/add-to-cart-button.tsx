"use client";

import { useCart } from "@/components/cart-provider";

export function AddToCartButton({ productId, disabled }: { productId: string; disabled?: boolean }) {
  const { addToCart } = useCart();

  return (
    <button
      type="button"
      onClick={() => addToCart(productId, 1)}
      disabled={disabled}
      className="btn-primary disabled:cursor-not-allowed disabled:opacity-50"
    >
      {disabled ? "Agotado" : "Agregar al carrito"}
    </button>
  );
}
