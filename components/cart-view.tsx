"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useCart } from "@/components/cart-provider";
import { CURRENCY_FORMATTER } from "@/lib/utils";

type ProductRow = {
  id: string;
  name: string;
  price: number;
  stock: number;
};

export function CartView() {
  const { items, updateQuantity, removeItem } = useCart();
  const [products, setProducts] = useState<ProductRow[]>([]);

  useEffect(() => {
    fetch("/api/products")
      .then((r) => r.json())
      .then((data) => setProducts(data));
  }, []);

  const merged = useMemo(() => {
    return items
      .map((item) => {
        const product = products.find((p) => p.id === item.productId);
        if (!product) return null;
        return { ...item, product };
      })
      .filter(Boolean) as Array<{ productId: string; quantity: number; product: ProductRow }>;
  }, [items, products]);

  const total = merged.reduce((acc, row) => acc + row.product.price * row.quantity, 0);

  if (merged.length === 0) {
    return (
      <div className="card p-8 text-center">
        <p>Tu carrito está vacío.</p>
        <Link href="/productos" className="btn-primary mt-4 inline-block">
          Ir al catálogo
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {merged.map((row) => (
        <div key={row.productId} className="card flex items-center justify-between p-4">
          <div>
            <p className="font-bold">{row.product.name}</p>
            <p className="text-sm text-slate-600">{CURRENCY_FORMATTER.format(row.product.price)}</p>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="number"
              min={1}
              max={row.product.stock}
              value={row.quantity}
              onChange={(e) => updateQuantity(row.productId, Number(e.target.value))}
              className="w-20 rounded-md border p-2"
            />
            <button type="button" onClick={() => removeItem(row.productId)} className="rounded-full border px-3 py-2">
              Quitar
            </button>
          </div>
        </div>
      ))}

      <div className="card flex items-center justify-between p-4">
        <p className="text-xl font-black">Total: {CURRENCY_FORMATTER.format(total)}</p>
        <Link href="/checkout" className="btn-accent">
          Continuar al pago
        </Link>
      </div>
    </div>
  );
}
