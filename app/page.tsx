import Link from "next/link";
import { ProductImage } from "@/components/product-image";
import { SHOP_CATEGORIES } from "@/lib/categories";
import { getProducts } from "@/lib/data";
import { CURRENCY_FORMATTER, seasonLabel } from "@/lib/utils";

const categoryPreviewClass: Record<string, string> = {
  navidad: "from-emerald-900 via-red-900 to-amber-700",
  halloween: "from-zinc-900 via-purple-900 to-orange-700",
  bisuteria: "from-fuchsia-100 via-pink-200 to-violet-200",
  aceites_esenciales: "from-lime-100 via-green-200 to-emerald-200",
};

export default async function Home() {
  const products = await getProducts();
  const featured = products.slice(0, 6);

  return (
    <div className="space-y-12 py-4">
      <section className="relative overflow-hidden rounded-3xl border border-white/60 bg-white/70 px-6 py-12 shadow-lg backdrop-blur md:px-10 md:py-14">
        <div
          className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-pink-200/40 blur-3xl"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute -bottom-16 -left-16 h-56 w-56 rounded-full bg-teal-200/50 blur-3xl"
          aria-hidden
        />
        <p className="text-sm font-semibold uppercase tracking-[0.25em] text-teal-700">Bienvenida</p>
        <h1
          className="mt-3 max-w-3xl text-4xl font-bold leading-tight text-slate-900 md:text-5xl"
          style={{ fontFamily: "var(--font-display), Georgia, serif" }}
        >
          Un Suspiro Navideño
        </h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-slate-600">
          Piezas de fieltro y decoración festiva, bisutería hecha a mano y aceites esenciales. Cada categoría tiene su propio
          espacio, como un rincón especial en la tienda.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/categoria/navidad" className="btn-primary">
            Ver Navidad
          </Link>
          <Link href="/productos" className="rounded-full border-2 border-teal-600/30 px-5 py-2.5 font-semibold text-teal-800 hover:bg-teal-50">
            Catálogo completo
          </Link>
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-bold text-slate-900" style={{ fontFamily: "var(--font-display), Georgia, serif" }}>
          Nuestras categorías
        </h2>
        <p className="mt-1 text-slate-600">Elige un mundo: cada sección tiene colores y ambiente propios.</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SHOP_CATEGORIES.map((c) => (
            <Link
              key={c.slug}
              href={`/categoria/${c.slug}`}
              className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-md transition hover:-translate-y-1 hover:shadow-xl"
            >
              <div
                className={`mb-4 h-24 rounded-xl bg-gradient-to-br ${categoryPreviewClass[c.slug] ?? "from-slate-200 to-slate-400"} opacity-90 transition group-hover:opacity-100`}
              />
              <h3 className="text-lg font-bold text-slate-900">{c.title}</h3>
              <p className="mt-2 line-clamp-2 text-sm text-slate-600">{c.tagline}</p>
              <span className="mt-4 inline-flex items-center text-sm font-semibold text-teal-700">
                Entrar →
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-slate-900" style={{ fontFamily: "var(--font-display), Georgia, serif" }}>
            Destacados
          </h2>
          <Link href="/productos" className="text-sm font-semibold text-teal-700 hover:underline">
            Ver todos
          </Link>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {featured.map((product) => (
            <Link
              href={`/producto/${product.id}`}
              key={product.id}
              className="card group p-4 transition hover:-translate-y-1 hover:shadow-lg"
            >
              <ProductImage src={product.image_url} alt={product.name} className="mb-3" />
              <span className="rounded-full bg-teal-100 px-3 py-1 text-xs font-bold text-teal-800">
                {seasonLabel(product.season)}
              </span>
              <h3 className="mt-3 text-lg font-bold text-slate-900">{product.name}</h3>
              <p className="mt-2 line-clamp-2 text-sm text-slate-600">{product.description}</p>
              <div className="mt-4 flex items-center justify-between">
                <span className="font-bold text-slate-900">{CURRENCY_FORMATTER.format(product.price)}</span>
                <span className="text-sm text-slate-600">{product.stock > 0 ? `${product.stock} disponibles` : "Agotado"}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
