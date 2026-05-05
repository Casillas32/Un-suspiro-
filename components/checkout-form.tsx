"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/components/cart-provider";
import { CURRENCY_FORMATTER } from "@/lib/utils";

type ProductRow = {
  id: string;
  name: string;
  price: number;
};

export function CheckoutForm() {
  const router = useRouter();
  const { items, clearCart } = useCart();
  const [products, setProducts] = useState<ProductRow[]>([]);
  const [transferReference, setTransferReference] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch("/api/products")
      .then((r) => r.json())
      .then((data) => setProducts(data));
  }, []);

  const lines = useMemo(
    () =>
      items
        .map((item) => {
          const product = products.find((p) => p.id === item.productId);
          if (!product) return null;
          return { ...item, product };
        })
        .filter(Boolean) as Array<{ productId: string; quantity: number; product: ProductRow }>,
    [items, products],
  );

  const total = lines.reduce((acc, line) => acc + line.product.price * line.quantity, 0);

  async function createOrder() {
    const response = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        transferReference,
        items: lines.map((line) => ({ productId: line.productId, quantity: line.quantity })),
      }),
    });
    const data = await response.json();
    if (!response.ok) {
      setMessage(data.error ?? "No se pudo crear el pedido.");
      return;
    }
    clearCart();
    setMessage(`Pedido ${data.orderId} creado. Queda pendiente hasta que confirmemos tu transferencia.`);
    router.refresh();
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
      <div className="card space-y-4 p-6">
        <h1 className="text-2xl font-black">Checkout por transferencia</h1>
        <p className="text-sm text-slate-700">
          Realiza la transferencia y coloca la referencia de pago. Tu pedido se confirma manualmente por el administrador.
        </p>
        <ul className="space-y-2">
          {lines.map((line) => (
            <li key={line.productId} className="flex justify-between text-sm">
              <span>
                {line.product.name} x {line.quantity}
              </span>
              <span>{CURRENCY_FORMATTER.format(line.product.price * line.quantity)}</span>
            </li>
          ))}
        </ul>
        <input
          className="w-full rounded-md border p-3"
          placeholder="Referencia de transferencia"
          value={transferReference}
          onChange={(e) => setTransferReference(e.target.value)}
        />
        <button
          type="button"
          onClick={createOrder}
          disabled={!transferReference || lines.length === 0}
          className="btn-accent disabled:opacity-60"
        >
          Confirmar pedido
        </button>
        {message && <p className="text-sm">{message}</p>}
      </div>
      <aside className="card h-fit p-6">
        <h2 className="text-lg font-bold">Total</h2>
        <p className="mt-2 text-3xl font-black">{CURRENCY_FORMATTER.format(total)}</p>
      </aside>
    </div>
  );
}
