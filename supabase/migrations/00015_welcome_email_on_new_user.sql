-- Fires an async, fire-and-forget welcome email on every new public.users
-- row (covers Google OAuth and email/password signups alike, same as the
-- CRM webhook in 00014). Reuses the already-defined
-- supabase_functions.http_request() trigger function — only the trigger
-- itself is new, pointed at a different endpoint/secret.

drop trigger if exists welcome_email_on_new_user on public.users;
create trigger welcome_email_on_new_user
  after insert on public.users
  for each row
  execute function supabase_functions.http_request(
    'https://negocios.enplan.app/api/auth/welcome-email?secret=30bb94d2683a934666ae85135d017ca11b8e9b0d8372864e',
    'POST',
    '{"Content-Type":"application/json"}',
    '{}',
    '5000'
  );
