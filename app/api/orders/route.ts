import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { toNumber } from "@/lib/utils";

const payloadSchema = z.object({
  transferReference: z.string().min(3),
  items: z.array(z.object({ productId: z.string().uuid(), quantity: z.number().int().positive() })).min(1),
});

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return NextResponse.json({ error: "No autenticado" }, { status: 401 });

  const body = await request.json();
  const parsed = payloadSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Payload inválido" }, { status: 400 });

  const ids = parsed.data.items.map((item) => item.productId);
  const { data: products, error: productsError } = await supabase.from("products").select("*").in("id", ids);
  if (productsError || !products) return NextResponse.json({ error: "No se pudieron validar productos" }, { status: 400 });

  let total = 0;
  for (const line of parsed.data.items) {
    const product = products.find((p) => p.id === line.productId && p.active);
    if (!product) return NextResponse.json({ error: "Producto inválido" }, { status: 400 });
    if (product.stock < line.quantity) {
      return NextResponse.json({ error: `Sin stock suficiente para ${product.name}` }, { status: 409 });
    }
    total += toNumber(product.price) * line.quantity;
  }

  const { data: order, error: orderError } = await supabase
    .from("orders")
    .insert({
      user_id: user.id,
      total,
      transfer_reference: parsed.data.transferReference,
      status: "pendiente_pago",
    })
    .select()
    .single();

  if (orderError || !order) return NextResponse.json({ error: "No se pudo crear el pedido" }, { status: 500 });

  const orderItems = parsed.data.items.map((line) => {
    const product = products.find((p) => p.id === line.productId)!;
    return {
      order_id: order.id,
      product_id: line.productId,
      quantity: line.quantity,
      unit_price: toNumber(product.price),
    };
  });

  const { error: itemsError } = await supabase.from("order_items").insert(orderItems);
  if (itemsError) return NextResponse.json({ error: "No se pudieron crear partidas" }, { status: 500 });

  return NextResponse.json({ ok: true, orderId: order.id });
}
