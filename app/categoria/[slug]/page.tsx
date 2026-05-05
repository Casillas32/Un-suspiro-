import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToCartButton } from "@/components/add-to-cart-button";
import { ProductImage } from "@/components/product-image";
import { getCategoryBySlug, isCategorySlug } from "@/lib/categories";
import { getProductsBySeason } from "@/lib/data";
import { CURRENCY_FORMATTER, seasonLabel } from "@/lib/utils";

export default async function CategoriaPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!isCategorySlug(slug)) notFound();

  const category = getCategoryBySlug(slug)!;
  const products = await getProductsBySeason(category.season);

  return (
    <div className={`category-shell ${category.themeClass} rounded-3xl px-4 py-8 md:px-8 md:py-10`}>
      <div className="category-shell-inner mx-auto max-w-6xl">
        <nav className="mb-6 text-sm opacity-90">
          <Link href="/" className="hover:underline">
            Inicio
          </Link>
          <span className="mx-2">/</span>
          <span>{category.title}</span>
        </nav>

        <header className="category-hero mb-10 max-w-2xl">
          <p className="category-eyebrow text-xs font-bold uppercase tracking-[0.2em]">{seasonLabel(category.season)}</p>
          <h1 className="category-title mt-2 font-serif text-4xl font-bold tracking-tight md:text-5xl">{category.title}</h1>
          <p className="category-tagline mt-3 text-lg leading-relaxed opacity-95">{category.tagline}</p>
        </header>

        {products.length === 0 ? (
          <p className="rounded-2xl border border-white/20 bg-white/10 px-6 py-8 text-center backdrop-blur-sm">
            Pronto tendremos productos en esta sección. Vuelve a visitarnos.
          </p>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <article key={product.id} className="category-card flex flex-col overflow-hidden rounded-2xl border shadow-lg transition hover:-translate-y-0.5">
                <Link href={`/producto/${product.id}`} className="block">
                  <ProductImage src={product.image_url} alt={product.name} className="!rounded-none" aspectClassName="aspect-[4/3]" />
                </Link>
                <div className="flex flex-1 flex-col p-4">
                  <h2 className="text-lg font-bold">{product.name}</h2>
                  <p className="mt-1 line-clamp-2 flex-1 text-sm opacity-80">{product.description}</p>
                  <div className="mt-4 flex items-center justify-between gap-2">
                    <span className="font-bold">{CURRENCY_FORMATTER.format(product.price)}</span>
                    <span className="text-xs opacity-80">
                      {product.stock > 0 ? `${product.stock} disp.` : "Agotado"}
                    </span>
                  </div>
                  <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                    <Link
                      href={`/producto/${product.id}`}
                      className="category-btn-secondary flex-1 rounded-full border px-3 py-2 text-center text-sm font-semibold"
                    >
                      Ver
                    </Link>
                    <div className="flex-1 [&_button]:w-full [&_button]:text-sm">
                      <AddToCartButton productId={product.id} disabled={product.stock <= 0} />
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
