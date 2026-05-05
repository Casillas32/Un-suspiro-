"use client";

import { useState } from "react";
import type { Product } from "@/lib/types";

const defaultForm = {
  name: "",
  description: "",
  season: "navidad",
  price: 0,
  stock: 0,
  image_url: "",
  active: true,
};

type ProductRow = Product;

export function AdminProductsManager({ products }: { products: ProductRow[] }) {
  const [form, setForm] = useState(defaultForm);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function onUpload(file: File) {
    const data = new FormData();
    data.append("image", file);
    const res = await fetch("/api/admin/upload", { method: "POST", body: data });
    const json = await res.json();
    if (res.ok) {
      setForm((prev) => ({ ...prev, image_url: json.url }));
    } else {
      setMessage(json.error || "Error al subir imagen");
    }
  }

  async function saveProduct() {
    setLoading(true);
    setMessage("");
    const res = await fetch("/api/admin/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setMessage(data.error || "No se pudo guardar");
      return;
    }
    setForm(defaultForm);
    setMessage("Producto creado. Recarga para ver cambios.");
  }

  async function removeProduct(id: string) {
    const res = await fetch(`/api/admin/products?id=${id}`, { method: "DELETE" });
    const data = await res.json();
    setMessage(res.ok ? "Producto eliminado. Recarga para actualizar." : data.error);
  }

  return (
    <div className="space-y-6">
      <div className="card space-y-3 p-5">
        <h2 className="text-xl font-black">Nuevo producto</h2>
        <input className="w-full rounded-md border p-2" placeholder="Nombre" value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} />
        <textarea
          className="w-full rounded-md border p-2"
          placeholder="Descripción"
          value={form.description}
          onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
        />
        <div className="grid gap-4 md:grid-cols-3">
          <div className="flex flex-col gap-1">
            <label htmlFor="product-season" className="text-sm font-semibold text-slate-700">
              Categoría
            </label>
            <select
              id="product-season"
              className="rounded-md border p-2"
              value={form.season}
              onChange={(e) => setForm((p) => ({ ...p, season: e.target.value }))}
            >
              <option value="navidad">Navidad</option>
              <option value="halloween">Halloween</option>
              <option value="bisuteria">Bisutería</option>
              <option value="aceites_esenciales">Aceites esenciales</option>
              <option value="dia_de_muertos">Día de Muertos</option>
              <option value="san_valentin">San Valentín</option>
              <option value="otros">Otros</option>
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="product-price" className="text-sm font-semibold text-slate-700">
              Precio de venta
            </label>
            <input
              id="product-price"
              className="rounded-md border p-2"
              type="number"
              min={0}
              step={0.01}
              placeholder="Ej. 150.00"
              value={form.price === 0 ? "" : form.price}
              onChange={(e) => setForm((p) => ({ ...p, price: e.target.value === "" ? 0 : Number(e.target.value) }))}
            />
            <span className="text-xs text-slate-500">En pesos mexicanos (MXN), por una unidad.</span>
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="product-stock" className="text-sm font-semibold text-slate-700">
              Piezas en inventario
            </label>
            <input
              id="product-stock"
              className="rounded-md border p-2"
              type="number"
              min={0}
              step={1}
              placeholder="Ej. 10"
              value={form.stock === 0 ? "" : form.stock}
              onChange={(e) => setForm((p) => ({ ...p, stock: e.target.value === "" ? 0 : Number.parseInt(e.target.value, 10) || 0 }))}
            />
            <span className="text-xs text-slate-500">Cuántas unidades tienes disponibles a la venta (número entero).</span>
          </div>
        </div>
        <input
          className="w-full rounded-md border p-2"
          placeholder="URL de imagen (opcional)"
          value={form.image_url}
          onChange={(e) => setForm((p) => ({ ...p, image_url: e.target.value }))}
        />
        <input type="file" accept="image/*" onChange={(e) => e.target.files?.[0] && onUpload(e.target.files[0])} />
        <button type="button" className="btn-primary" onClick={saveProduct} disabled={loading}>
          {loading ? "Guardando..." : "Guardar producto"}
        </button>
        {message && <p className="text-sm">{message}</p>}
      </div>

      <div className="card p-5">
        <h2 className="mb-3 text-xl font-black">Productos actuales</h2>
        <div className="space-y-2">
          {products.map((product) => (
            <div key={product.id} className="flex items-center justify-between rounded-lg border p-3">
              <div>
                <p className="font-bold">{product.name}</p>
                <p className="text-sm text-slate-600">Stock: {product.stock}</p>
              </div>
              <button type="button" className="rounded-full border px-3 py-2" onClick={() => removeProduct(product.id)}>
                Eliminar
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
