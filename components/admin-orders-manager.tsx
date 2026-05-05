"use client";

import { useState } from "react";

type OrderRow = {
  id: string;
  status: "pendiente_pago" | "pagado" | "cancelado";
  total: number;
  transfer_reference: string | null;
};

export function AdminOrdersManager({ orders }: { orders: OrderRow[] }) {
  const [message, setMessage] = useState("");

  async function confirmPayment(orderId: string) {
    const res = await fetch("/api/admin/confirm-payment", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId }),
    });
    const data = await res.json();
    setMessage(res.ok ? "Pago confirmado y stock actualizado. Recarga para ver cambios." : data.error);
  }

  return (
    <div className="space-y-4">
      {orders.map((order) => (
        <article key={order.id} className="card p-4">
          <p className="text-sm text-slate-600">Pedido: {order.id}</p>
          <p className="font-bold">Estado: {order.status}</p>
          <p className="text-sm">Total: ${order.total}</p>
          <p className="text-sm">Referencia: {order.transfer_reference || "N/A"}</p>
          {order.status === "pendiente_pago" && (
            <button type="button" onClick={() => confirmPayment(order.id)} className="btn-accent mt-3">
              Confirmar transferencia
            </button>
          )}
        </article>
      ))}
      {message && <p className="text-sm">{message}</p>}
    </div>
  );
}
