import { createClient } from "@/lib/supabase/server";
import { toNumber } from "@/lib/utils";

export async function getProducts() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("active", true)
    .order("created_at", { ascending: false });

  if (error) return [];
  return (data ?? []).map((row) => ({ ...row, price: toNumber(row.price) }));
}

export async function getProductById(id: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.from("products").select("*").eq("id", id).maybeSingle();
  if (error || !data) return null;
  return { ...data, price: toNumber(data.price) };
}

export async function getProductsBySeason(season: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("active", true)
    .eq("season", season)
    .order("created_at", { ascending: false });

  if (error) return [];
  return (data ?? []).map((row) => ({ ...row, price: toNumber(row.price) }));
}

export async function getSessionUser() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  return data.user;
}

export async function isAdminUser() {
  const user = await getSessionUser();
  if (!user) return false;
  const supabase = await createClient();
  const { data } = await supabase.from("profiles").select("is_admin").eq("id", user.id).maybeSingle();
  const emailMatches = process.env.ADMIN_EMAIL && user.email === process.env.ADMIN_EMAIL;
  return Boolean(data?.is_admin || emailMatches);
}
