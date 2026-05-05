import { AdminOrdersManager } from "@/components/admin-orders-manager";
import { requireAdmin } from "@/lib/admin";
import { createClient } from "@/lib/supabase/server";
import { toNumber } from "@/lib/utils";

export default async function AdminPedidosPage() {
  await requireAdmin();
  const supabase = await createClient();
  const { data } = await supabase.from("orders").select("*").order("created_at", { ascending: false });
  const orders = (data ?? []).map((order) => ({ ...order, total: toNumber(order.total) }));

  return (
    <section className="py-6">
      <h1 className="mb-4 text-3xl font-black">Administrar pedidos</h1>
      <AdminOrdersManager orders={orders} />
    </section>
  );
}
