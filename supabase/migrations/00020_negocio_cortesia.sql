-- Marks negocios created through the "amigo" courtesy-signup link, so the
-- consumer app can give them priority placement regardless of which plan
-- they picked (Básico/Pro/Premium) — a deliberate, temporary boost while
-- the directory is still being seeded.
alter table public.negocios add column if not exists cortesia boolean not null default false;
