import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { isAdminUser } from "@/lib/data";

const schema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().min(2),
  description: z.string().min(4),
  season: z.enum([
    "navidad",
    "halloween",
    "bisuteria",
    "aceites_esenciales",
    "dia_de_muertos",
    "san_valentin",
    "otros",
  ]),
  price: z.coerce.number().nonnegative(),
  stock: z.coerce.number().int().nonnegative(),
  image_url: z.string().optional().nullable(),
  active: z.boolean().default(true),
});

export async function POST(request: Request) {
  if (!(await isAdminUser())) return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  const payload = schema.safeParse(await request.json());
  if (!payload.success) return NextResponse.json({ error: "Datos inválidos" }, { status: 400 });
  const supabase = await createClient();
  const { error } = await supabase.from("products").insert(payload.data);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}

export async function PUT(request: Request) {
  if (!(await isAdminUser())) return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  const payload = schema.extend({ id: z.string().uuid() }).safeParse(await request.json());
  if (!payload.success) return NextResponse.json({ error: "Datos inválidos" }, { status: 400 });
  const supabase = await createClient();
  const { id, ...updateData } = payload.data;
  const { error } = await supabase.from("products").update(updateData).eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  if (!(await isAdminUser())) return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Falta id" }, { status: 400 });
  const supabase = await createClient();
  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
