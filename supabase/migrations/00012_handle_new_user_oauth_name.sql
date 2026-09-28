-- Google OAuth populates raw_user_meta_data.full_name / name / avatar_url
-- instead of our own "nombre" field. Prefer those before falling back to
-- the email prefix so Google sign-ins get a real display name.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.users (id, email, nombre, apellido, fecha_nacimiento, role)
  values (
    new.id,
    new.email,
    coalesce(
      new.raw_user_meta_data->>'nombre',
      new.raw_user_meta_data->>'full_name',
      new.raw_user_meta_data->>'name',
      new.raw_user_meta_data->>'negocio',
      split_part(new.email, '@', 1)
    ),
    new.raw_user_meta_data->>'apellido',
    nullif(new.raw_user_meta_data->>'fecha_nacimiento', '')::date,
    coalesce(new.raw_user_meta_data->>'role', 'consumidor')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;
