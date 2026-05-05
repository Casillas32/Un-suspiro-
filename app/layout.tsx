import type { Metadata } from "next";
import { Geist, Geist_Mono, Playfair_Display } from "next/font/google";
import "./globals.css";
import { createClient } from "@/lib/supabase/server";
import { CartProvider } from "@/components/cart-provider";
import { SiteNav } from "@/components/site-nav";
import { isAdminUser } from "@/lib/data";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const playfair = Playfair_Display({
  variable: "--font-display",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Un Suspiro Navideño",
    template: "%s · Un Suspiro Navideño",
  },
  description: "Fieltro festivo, bisutería artesanal y aceites esenciales para cada temporada.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const year = new Date().getFullYear();

  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  const userEmail = data.user?.email ?? null;
  const isAdmin = await isAdminUser();

  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable} ${playfair.variable} h-full antialiased`}
    >
      <body className="site-body min-h-full flex flex-col">
        <SiteNav isAdmin={isAdmin} userEmail={userEmail} />
        <CartProvider>
          <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">{children}</main>
        </CartProvider>
        <footer className="site-footer mt-auto border-t border-slate-200/80 bg-white/90 px-4 py-6 text-center text-sm text-slate-600">
          <p className="font-medium text-slate-800">Un Suspiro Navideño</p>
          <p className="mt-1">© {year} · Hecho a mano con cariño para celebrar cada momento.</p>
        </footer>
      </body>
    </html>
  );
}
