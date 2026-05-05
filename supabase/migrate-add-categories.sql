-- Ejecutar en Supabase SQL Editor si tu tabla products ya existía
-- antes de agregar bisutería y aceites esenciales.

alter table public.products drop constraint if exists products_season_check;

alter table public.products add constraint products_season_check
  check (season in (
    'navidad',
    'halloween',
    'bisuteria',
    'aceites_esenciales',
    'dia_de_muertos',
    'san_valentin',
    'otros'
  ));
