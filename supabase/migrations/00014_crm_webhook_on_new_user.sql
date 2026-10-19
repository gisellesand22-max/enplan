-- Enables Supabase's native "Database Webhooks" mechanism (normally set up
-- via Dashboard -> Database -> Webhooks) via SQL instead, so it's tracked
-- like everything else. Fires an async, fire-and-forget HTTP POST to our
-- own admin relay endpoint on every new public.users row (covers signups
-- from Google OAuth and email/password alike, since handle_new_user already
-- inserts here regardless of method). The relay endpoint then forwards the
-- payload to whatever CRM webhook URL is configured in /admin/integraciones.

create extension if not exists pg_net with schema extensions;

create schema if not exists supabase_functions;

create or replace function supabase_functions.http_request()
returns trigger
language plpgsql
as $function$
declare
  request_id bigint;
  payload jsonb;
  url text := TG_ARGV[0]::text;
  method text := TG_ARGV[1]::text;
  headers jsonb default '{}'::jsonb;
  params jsonb default '{}'::jsonb;
  timeout_ms integer default 1000;
begin
  if url is null or url = 'null' then
    raise exception 'url argument is missing';
  end if;

  if method is null or method = 'null' then
    raise exception 'method argument is missing';
  end if;

  if TG_ARGV[2] is null or TG_ARGV[2] = 'null' then
    headers := '{"Content-Type":"application/json"}'::jsonb;
  else
    headers := TG_ARGV[2]::jsonb;
  end if;

  if TG_ARGV[3] is null or TG_ARGV[3] = 'null' then
    params := '{}'::jsonb;
  else
    params := TG_ARGV[3]::jsonb;
  end if;

  if TG_ARGV[4] is null or TG_ARGV[4] = 'null' then
    timeout_ms := 1000;
  else
    timeout_ms := TG_ARGV[4]::integer;
  end if;

  case
    when method = 'GET' then
      select http_get into request_id from net.http_get(url, params, headers, timeout_ms);
    when method = 'POST' then
      payload := jsonb_build_object(
        'old_record', OLD,
        'record', NEW,
        'type', TG_OP,
        'table', TG_TABLE_NAME,
        'schema', TG_TABLE_SCHEMA
      );

      select http_post into request_id from net.http_post(url, payload, params, headers, timeout_ms);
    else
      raise exception 'method argument % is invalid', method;
  end case;

  return NEW;
end
$function$;

drop trigger if exists crm_webhook_on_new_user on public.users;
create trigger crm_webhook_on_new_user
  after insert on public.users
  for each row
  execute function supabase_functions.http_request(
    'https://negocios.enplan.app/api/admin/webhook-relay?secret=218ad2ab7a36248f259feb0939373251bb0ab43fd2ffc045',
    'POST',
    '{"Content-Type":"application/json"}',
    '{}',
    '5000'
  );
