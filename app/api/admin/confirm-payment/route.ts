import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { isAdminUser } from "@/lib/data";

const schema = z.object({ orderId: z.string().uuid() });

export async function POST(request: Request) {
  if (!(await isAdminUser())) return NextResponse.json({ error: "No autorizado" }, { status: 403 });

  const body = await request.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Datos inválidos" }, { status: 400 });

  const supabase = await createClient();
  const { error } = await supabase.rpc("confirm_order_payment", { order_uuid: parsed.data.orderId });
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  return NextResponse.json({ ok: true });
}
