-- get_sellos_pendientes: igual que get_visitas_negocio, el negocio nunca
-- consulta la tabla users directamente — esta función le entrega el nombre
-- de pila ya recortado para la lista de "Visitas por confirmar".
create or replace function get_sellos_pendientes(p_negocio_id uuid)
returns table (
  pendiente_id uuid,
  user_nombre text,
  promo_titulo text,
  creado_en timestamptz
)
language plpgsql
security definer
set search_path = public
as $$
begin
  if not exists (select 1 from negocios n where n.id = p_negocio_id and n.user_id = auth.uid()) then
    raise exception 'No autorizado para este negocio';
  end if;

  return query
  select sp.id, split_part(u.nombre, ' ', 1), p.titulo, sp.created_at
  from sellos_pendientes sp
  join users u on u.id = sp.user_id
  join promociones p on p.id = sp.promo_id
  where sp.negocio_id = p_negocio_id and sp.estado = 'pendiente'
  order by sp.created_at asc;
end;
$$;

revoke all on function get_sellos_pendientes(uuid) from public;
grant execute on function get_sellos_pendientes(uuid) to authenticated;
