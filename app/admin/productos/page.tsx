import { AdminProductsManager } from "@/components/admin-products-manager";
import { requireAdmin } from "@/lib/admin";
import { createClient } from "@/lib/supabase/server";
import { toNumber } from "@/lib/utils";

export default async function AdminProductosPage() {
  await requireAdmin();
  const supabase = await createClient();
  const { data } = await supabase.from("products").select("*").order("created_at", { ascending: false });
  const products = (data ?? []).map((p) => ({ ...p, price: toNumber(p.price) }));

  return (
    <section className="py-6">
      <h1 className="mb-4 text-3xl font-black">Administrar productos</h1>
      <AdminProductsManager products={products} />
    </section>
  );
}
