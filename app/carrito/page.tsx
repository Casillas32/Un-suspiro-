import { CartView } from "@/components/cart-view";

export default function CarritoPage() {
  return (
    <section className="space-y-6 py-6">
      <h1 className="text-3xl font-black">Tu carrito</h1>
      <CartView />
    </section>
  );
}
