-- Configuración simple de key/value para el panel de admin interno
-- (p.ej. la URL del webhook de Make/Kommo que la usuaria edita desde /admin/integraciones).
-- Sin RLS pública: solo se lee/escribe vía service-role desde las API routes de admin.
create table if not exists public.admin_settings (
  key text primary key,
  value text,
  updated_at timestamptz not null default now()
);

alter table public.admin_settings enable row level security;

comment on table public.admin_settings is 'Config interna del panel de admin (no pública). Ej: key=crm_webhook_url';
