import { notFound } from "next/navigation";
import { AddToCartButton } from "@/components/add-to-cart-button";
import { ProductImage } from "@/components/product-image";
import { themeClassForSeason } from "@/lib/categories";
import { getProductById } from "@/lib/data";
import { CURRENCY_FORMATTER, seasonLabel } from "@/lib/utils";

export default async function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = await getProductById(id);
  if (!product) notFound();

  const theme = themeClassForSeason(product.season);

  return (
    <div className={`product-theme ${theme} mx-auto my-6 max-w-3xl`}>
      <article className="card p-6 md:p-8">
        <ProductImage src={product.image_url} alt={product.name} aspectClassName="aspect-video" className="mb-4" />
        <span className="rounded-full bg-teal-100 px-3 py-1 text-xs font-bold text-teal-800">{seasonLabel(product.season)}</span>
        <h1 className="mt-4 text-3xl font-black text-slate-900" style={{ fontFamily: "var(--font-display), Georgia, serif" }}>
          {product.name}
        </h1>
        <p className="mt-3 whitespace-pre-wrap text-slate-700">{product.description}</p>
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <p className="text-2xl font-black text-slate-900">{CURRENCY_FORMATTER.format(product.price)}</p>
          <p className="text-sm text-slate-600">{product.stock > 0 ? `${product.stock} piezas disponibles` : "Agotado"}</p>
        </div>
        <div className="mt-6">
          <AddToCartButton productId={product.id} disabled={product.stock <= 0} />
        </div>
      </article>
    </div>
  );
}
