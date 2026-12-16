-- Office Buddy uses server-only database access. Direct browser table access is denied.
-- Apply with `supabase db push` after Drizzle has created the typed tables.
do $$
declare
  table_name text;
begin
  foreach table_name in array array[
    'users', 'sessions', 'rides', 'ride_requests', 'messages', 'reviews', 'notifications', 'reports'
  ]
  loop
    execute format('alter table public.%I enable row level security', table_name);
    execute format('revoke all on table public.%I from anon, authenticated', table_name);
  end loop;
end $$;

-- Deliberately no anon/authenticated SELECT policies: public listings and profiles
-- pass through Next.js serializers which omit password hashes, email and phone.
-- SUPABASE_SERVICE_ROLE_KEY is server-only and bypasses RLS. The Drizzle connection
-- likewise stays in route handlers/server components and performs per-entity checks.
revoke all on schema public from anon;
grant usage on schema public to authenticated;
