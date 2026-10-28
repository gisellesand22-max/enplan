-- ============================================================================
-- Guardados (saved businesses) + share_events (share button taps)
--
-- Both were previously client-only (guardados lived in localStorage, shares
-- weren't recorded anywhere), so there was no way to measure them platform-
-- wide. This persists them for logged-in users so the admin dashboard can
-- aggregate real counts.
-- ============================================================================

create table public.guardados (
  user_id     uuid not null references auth.users(id) on delete cascade,
  negocio_id  uuid not null references public.negocios(id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (user_id, negocio_id)
);

alter table public.guardados enable row level security;

create policy "guardados_select_own"
  on public.guardados
  for select
  to authenticated
  using (auth.uid() = user_id);

create policy "guardados_insert_own"
  on public.guardados
  for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "guardados_delete_own"
  on public.guardados
  for delete
  to authenticated
  using (auth.uid() = user_id);


create table public.share_events (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references auth.users(id) on delete set null,
  negocio_id  uuid references public.negocios(id) on delete set null,
  tipo        text not null check (tipo in ('promo', 'referido')),
  created_at  timestamptz not null default now()
);

alter table public.share_events enable row level security;

-- Write-only from the client; the admin dashboard reads this via the
-- service-role key, so no select policy is needed.
create policy "share_events_insert_own"
  on public.share_events
  for insert
  to authenticated
  with check (auth.uid() = user_id);
