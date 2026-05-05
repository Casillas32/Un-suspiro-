# Un Suspiro Navideño - E-commerce Fase 1

Tienda: fieltro festivo, bisutería, aceites esenciales y más, con secciones temáticas por categoría.

## Incluye

- Catálogo de productos por temporada
- Carrito de compras
- Registro e inicio de sesión con Supabase Auth
- Checkout por transferencia bancaria
- Pedidos en `pendiente_pago`
- Panel de administración para productos y pedidos
- Confirmación manual de pago con descuento transaccional de inventario
- Subida de imágenes local a `public/uploads` (sin costo de Firebase Storage)

## Configuración

1. Instala dependencias:

```bash
npm install
```

2. Copia variables de entorno:

```bash
cp .env.example .env.local
```

3. Configura en `.env.local`:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `ADMIN_EMAIL` (correo del administrador)

4. En Supabase SQL Editor, ejecuta:

`supabase/schema.sql`

   Si tu proyecto ya tenía la tabla `products` **sin** las categorías `bisuteria` y `aceites_esenciales`, ejecuta también:

`supabase/migrate-add-categories.sql`

5. Marca tu usuario como administrador en la base de datos (importante para RLS):

```sql
update public.profiles
set is_admin = true
where id = (
  select id from auth.users where email = 'TU_CORREO_AQUI'
);
```

Nota: `ADMIN_EMAIL` en `.env.local` ayuda a la app, pero **Supabase RLS** usa `profiles.is_admin`.

6. Ejecuta localmente:

```bash
npm run dev
```

## Flujo de inventario

- Al crear el pedido **no** se descuenta stock.
- Cuando el admin confirma transferencia en `/admin/pedidos`, se llama al RPC `confirm_order_payment`.
- Ese RPC valida stock y descuenta cantidades de forma transaccional.

## Deploy

- Recomendado: Vercel plan gratuito.
- Agrega las mismas variables de entorno en Vercel.
