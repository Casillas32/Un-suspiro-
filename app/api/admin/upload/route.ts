import { NextResponse } from "next/server";
import { writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { isAdminUser } from "@/lib/data";

export async function POST(request: Request) {
  if (!(await isAdminUser())) return NextResponse.json({ error: "No autorizado" }, { status: 403 });

  const formData = await request.formData();
  const file = formData.get("image");
  if (!(file instanceof File)) return NextResponse.json({ error: "No se recibió imagen" }, { status: 400 });

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  const uploadDir = path.join(process.cwd(), "public", "uploads");
  await mkdir(uploadDir, { recursive: true });

  const safeName = `${Date.now()}-${file.name.replaceAll(" ", "-")}`;
  const absolutePath = path.join(uploadDir, safeName);
  await writeFile(absolutePath, buffer);

  return NextResponse.json({ ok: true, url: `/uploads/${safeName}` });
}
