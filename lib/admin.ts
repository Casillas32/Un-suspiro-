import { redirect } from "next/navigation";
import { isAdminUser } from "@/lib/data";

export async function requireAdmin() {
  const admin = await isAdminUser();
  if (!admin) redirect("/");
}
