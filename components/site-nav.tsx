import Link from "next/link";
import { SHOP_CATEGORIES } from "@/lib/categories";
import { LogoutButton } from "@/components/logout-button";

type Props = {
  isAdmin: boolean;
  userEmail: string | null;
};

export function SiteNav({ isAdmin, userEmail }: Props) {
  return (
    <header className="site-header border-b border-white/60 bg-white/85 shadow-sm backdrop-blur-md">
      <nav className="mx-auto flex w-full max-w-6xl flex-col gap-3 p-4 md:flex-row md:items-center md:justify-between">
        <Link href="/" className="group flex flex-col leading-tight">
          <span
            className="text-xl font-bold tracking-tight text-[#1e3a4c] md:text-2xl"
            style={{ fontFamily: "var(--font-display), Georgia, serif" }}
          >
            Un Suspiro Navideño
          </span>
          <span className="text-xs font-medium text-slate-500">Fieltro, bisutería y aromas para cada temporada</span>
        </Link>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm font-medium text-slate-700">
          <Link href="/" className="hover:text-[var(--brand-teal)]">
            Inicio
          </Link>
          <details className="relative">
            <summary className="cursor-pointer list-none hover:text-[var(--brand-teal)] [&::-webkit-details-marker]:hidden">
              Categorías ▾
            </summary>
            <div className="absolute left-0 top-full z-50 mt-2 min-w-[220px] rounded-xl border border-slate-200 bg-white py-2 shadow-lg">
              {SHOP_CATEGORIES.map((c) => (
                <Link
                  key={c.slug}
                  href={`/categoria/${c.slug}`}
                  className="block px-4 py-2 text-slate-700 hover:bg-slate-50 hover:text-[var(--brand-teal)]"
                >
                  {c.title}
                </Link>
              ))}
            </div>
          </details>
          <Link href="/productos" className="hover:text-[var(--brand-teal)]">
            Todo el catálogo
          </Link>
          <Link href="/carrito" className="hover:text-[var(--brand-teal)]">
            Carrito
          </Link>
          {isAdmin && (
            <Link href="/admin" className="rounded-full bg-slate-800 px-3 py-1 text-xs font-semibold text-white hover:bg-slate-700">
              Admin
            </Link>
          )}
          <AuthArea email={userEmail} />
        </div>
      </nav>
    </header>
  );
}

function AuthArea({ email }: { email: string | null }) {
  if (!email) {
    return (
      <span className="flex flex-wrap items-center gap-2">
        <Link href="/login" className="rounded-full bg-[var(--brand-teal)] px-4 py-2 text-white hover:opacity-95">
          Iniciar sesión
        </Link>
        <Link href="/registro" className="rounded-full border border-slate-300 px-4 py-2 hover:bg-slate-50">
          Registro
        </Link>
      </span>
    );
  }

  return (
    <span className="flex flex-wrap items-center gap-2">
      <span className="max-w-[160px] truncate rounded-full bg-[var(--brand-rose)] px-3 py-1 text-xs text-white" title={email}>
        {email}
      </span>
      <LogoutButton />
    </span>
  );
}
