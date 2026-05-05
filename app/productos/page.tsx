import Link from "next/link";
import { AddToCartButton } from "@/components/add-to-cart-button";
import { ProductImage } from "@/components/product-image";
import { SHOP_CATEGORIES } from "@/lib/categories";
import { getProducts } from "@/lib/data";
import { CURRENCY_FORMATTER, seasonLabel } from "@/lib/utils";

export default async function ProductosPage() {
  const products = await getProducts();

  return (
    <section className="space-y-8 py-6">
      <div>
        <h1 className="text-3xl font-black text-slate-900" style={{ fontFamily: "var(--font-display), Georgia, serif" }}>
          Todo el catálogo
        </h1>
        <p className="mt-2 text-slate-600">Explora por categoría o mira todos los productos juntos.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {SHOP_CATEGORIES.map((c) => (
            <Link
              key={c.slug}
              href={`/categoria/${c.slug}`}
              className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-800 shadow-sm hover:border-teal-400 hover:text-teal-800"
            >
              {c.title}
            </Link>
          ))}
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {products.map((product) => (
          <article key={product.id} className="card p-4">
            <ProductImage src={product.image_url} alt={product.name} className="mb-3" />
            <span className="rounded-full bg-[var(--color-accent)]/15 px-3 py-1 text-xs font-bold text-[var(--color-accent)]">
              {seasonLabel(product.season)}
            </span>
            <h2 className="mt-3 text-lg font-bold">{product.name}</h2>
            <p className="mt-1 line-clamp-2 text-sm text-slate-600">{product.description}</p>
            <div className="mt-4 space-y-2">
              <p className="font-bold">{CURRENCY_FORMATTER.format(product.price)}</p>
              <p className="text-sm">
                {product.stock > 0 ? (
                  product.stock <= 3 ? (
                    <span className="text-amber-600">Últimas piezas: {product.stock}</span>
                  ) : (
                    <span>{product.stock} disponibles</span>
                  )
                ) : (
                  <span className="text-rose-600">Agotado</span>
                )}
              </p>
            </div>
            <div className="mt-4 flex gap-2">
              <Link href={`/producto/${product.id}`} className="rounded-full border px-4 py-2 text-sm font-semibold">
                Ver detalle
              </Link>
              <AddToCartButton productId={product.id} disabled={product.stock <= 0} />
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
