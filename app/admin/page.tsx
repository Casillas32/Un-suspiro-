import Link from "next/link";
import { requireAdmin } from "@/lib/admin";

export default async function AdminPage() {
  await requireAdmin();

  return (
    <section className="space-y-6 py-6">
      <h1 className="text-3xl font-black">Panel de administración</h1>
      <div className="grid gap-4 md:grid-cols-2">
        <Link href="/admin/productos" className="card p-6">
          <h2 className="text-xl font-bold">Gestionar productos</h2>
          <p className="mt-2 text-sm text-slate-600">Crear, editar y eliminar productos con stock e imagen.</p>
        </Link>
        <Link href="/admin/pedidos" className="card p-6">
          <h2 className="text-xl font-bold">Gestionar pedidos</h2>
          <p className="mt-2 text-sm text-slate-600">Confirmar transferencias para descontar inventario.</p>
        </Link>
      </div>
    </section>
  );
}
