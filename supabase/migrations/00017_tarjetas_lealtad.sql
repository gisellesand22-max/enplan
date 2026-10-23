-- ============================================================================
-- enplan. — Tarjetas de lealtad (sellos)
--
-- Nueva mecánica de promoción, aparte del modelo de "activar → código":
-- el cliente pide sellar su visita, el NEGOCIO confirma desde su panel
-- (sin códigos, sin QR — reconoce a la persona que tiene enfrente, igual
-- que una tarjetita de papel). Al llegar al número de sellos requeridos,
-- se desbloquea el premio y el conteo se reinicia para la siguiente vuelta.
-- ============================================================================

-- 'tarjeta_sellos' como nuevo tipo de promoción
alter table promociones drop constraint promociones_tipo_check;
alter table promociones add constraint promociones_tipo_check
  check (tipo in ('porcentaje', '2x1', 'beneficio_fijo', 'clase', 'servicio', 'tarjeta_sellos'));

alter table promociones
  add column sellos_requeridos integer check (sellos_requeridos is null or sellos_requeridos > 0);

-- Progreso actual de cada cliente en cada tarjeta de lealtad
create table tarjetas_sellos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) not null,
  promo_id uuid references promociones(id) not null,
  negocio_id uuid references negocios(id) not null,
  sellos integer not null default 0,
  ciclos_completados integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, promo_id)
);

create index idx_tarjetas_sellos_negocio on tarjetas_sellos(negocio_id);
create index idx_tarjetas_sellos_user on tarjetas_sellos(user_id);

-- Solicitudes de sello pendientes de que el negocio las confirme
create table sellos_pendientes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) not null,
  promo_id uuid references promociones(id) not null,
  negocio_id uuid references negocios(id) not null,
  estado text not null default 'pendiente' check (estado in ('pendiente', 'confirmada', 'cancelada')),
  created_at timestamptz not null default now(),
  confirmed_at timestamptz
);

create index idx_sellos_pendientes_negocio on sellos_pendientes(negocio_id, estado);

alter table tarjetas_sellos enable row level security;
alter table sellos_pendientes enable row level security;

-- tarjetas_sellos: el cliente ve su propio progreso; el negocio ve el de todos sus clientes
create policy "tarjetas_sellos_select_own_consumer"
  on tarjetas_sellos for select to authenticated
  using (auth.uid() = user_id);

create policy "tarjetas_sellos_select_own_negocio"
  on tarjetas_sellos for select to authenticated
  using (negocio_id in (select id from negocios where user_id = auth.uid()));

-- sellos_pendientes: el cliente ve/crea las suyas; el negocio ve/confirma las de su negocio
create policy "sellos_pendientes_select_own_consumer"
  on sellos_pendientes for select to authenticated
  using (auth.uid() = user_id);

create policy "sellos_pendientes_insert_own_consumer"
  on sellos_pendientes for insert to authenticated
  with check (auth.uid() = user_id);

create policy "sellos_pendientes_select_own_negocio"
  on sellos_pendientes for select to authenticated
  using (negocio_id in (select id from negocios where user_id = auth.uid()));

-- ----------------------------------------------------------------------------
-- solicitar_sello: el cliente pide sellar su visita. No genera ningún código;
-- solo registra la solicitud para que el negocio la confirme desde su panel.
-- ----------------------------------------------------------------------------
create or replace function solicitar_sello(p_promo_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_promo record;
  v_existing uuid;
begin
  if v_user_id is null then
    return jsonb_build_object('success', false, 'error', 'Necesitas iniciar sesión');
  end if;

  select p.*, n.activo as negocio_activo into v_promo
  from promociones p join negocios n on n.id = p.negocio_id
  where p.id = p_promo_id;

  if not found or v_promo.tipo <> 'tarjeta_sellos' or not v_promo.activa or not v_promo.negocio_activo then
    return jsonb_build_object('success', false, 'error', 'Esta tarjeta de lealtad no está disponible');
  end if;

  select id into v_existing from sellos_pendientes
  where user_id = v_user_id and promo_id = p_promo_id and estado = 'pendiente';

  if found then
    return jsonb_build_object('success', true, 'pendiente_id', v_existing, 'ya_existia', true);
  end if;

  insert into sellos_pendientes (user_id, promo_id, negocio_id)
  values (v_user_id, p_promo_id, v_promo.negocio_id)
  returning id into v_existing;

  return jsonb_build_object('success', true, 'pendiente_id', v_existing, 'ya_existia', false);
end;
$$;

-- ----------------------------------------------------------------------------
-- confirmar_sello: SOLO el dueño del negocio puede llamarla. Marca la
-- solicitud como confirmada, suma el sello, y si llega al requerido,
-- desbloquea el premio y reinicia el conteo.
-- ----------------------------------------------------------------------------
create or replace function confirmar_sello(p_pendiente_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_pendiente record;
  v_promo record;
  v_tarjeta record;
  v_user_nombre text;
  v_completo boolean := false;
begin
  select sp.* into v_pendiente from sellos_pendientes sp where sp.id = p_pendiente_id and sp.estado = 'pendiente';
  if not found then
    return jsonb_build_object('success', false, 'error', 'Solicitud no encontrada o ya procesada');
  end if;

  if not exists (select 1 from negocios where id = v_pendiente.negocio_id and user_id = auth.uid()) then
    return jsonb_build_object('success', false, 'error', 'No autorizado para este negocio');
  end if;

  select * into v_promo from promociones where id = v_pendiente.promo_id;

  update sellos_pendientes set estado = 'confirmada', confirmed_at = now() where id = p_pendiente_id;

  insert into tarjetas_sellos (user_id, promo_id, negocio_id, sellos)
  values (v_pendiente.user_id, v_pendiente.promo_id, v_pendiente.negocio_id, 1)
  on conflict (user_id, promo_id) do update set sellos = tarjetas_sellos.sellos + 1, updated_at = now()
  returning * into v_tarjeta;

  if v_tarjeta.sellos >= v_promo.sellos_requeridos then
    update tarjetas_sellos
    set sellos = 0, ciclos_completados = ciclos_completados + 1, updated_at = now()
    where id = v_tarjeta.id
    returning * into v_tarjeta;
    v_completo := true;
  end if;

  select split_part(nombre, ' ', 1) into v_user_nombre from users where id = v_pendiente.user_id;

  return jsonb_build_object(
    'success', true,
    'user_nombre', v_user_nombre,
    'sellos', v_tarjeta.sellos,
    'sellos_requeridos', v_promo.sellos_requeridos,
    'tarjeta_completada', v_completo
  );
end;
$$;

-- ----------------------------------------------------------------------------
-- get_tarjetas_negocio: lista de clientes con progreso, para el panel del negocio.
-- ----------------------------------------------------------------------------
create or replace function get_tarjetas_negocio(p_negocio_id uuid)
returns table (
  user_nombre text,
  promo_titulo text,
  sellos integer,
  sellos_requeridos integer,
  ciclos_completados integer,
  updated_at timestamptz
)
language plpgsql
security definer
set search_path = public
as $$
begin
  if not exists (select 1 from negocios where id = p_negocio_id and user_id = auth.uid()) then
    raise exception 'No autorizado para este negocio';
  end if;

  return query
  select split_part(u.nombre, ' ', 1), p.titulo, t.sellos, p.sellos_requeridos, t.ciclos_completados, t.updated_at
  from tarjetas_sellos t
  join users u on u.id = t.user_id
  join promociones p on p.id = t.promo_id
  where t.negocio_id = p_negocio_id
  order by t.sellos desc, t.updated_at desc;
end;
$$;

revoke all on function solicitar_sello(uuid) from public;
revoke all on function confirmar_sello(uuid) from public;
revoke all on function get_tarjetas_negocio(uuid) from public;
grant execute on function solicitar_sello(uuid) to authenticated;
grant execute on function confirmar_sello(uuid) to authenticated;
grant execute on function get_tarjetas_negocio(uuid) to authenticated;
