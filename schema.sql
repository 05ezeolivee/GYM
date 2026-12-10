-- Ejecutar en Supabase: SQL Editor > New query > Run
create table public.user_data (
  user_id uuid primary key references auth.users(id) on delete cascade,
  routine jsonb,
  draft jsonb
);
create table public.sessions (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  performed_at timestamptz not null,
  day_name text,
  data jsonb not null
);
create index on public.sessions (user_id, performed_at desc);

alter table public.user_data enable row level security;
alter table public.sessions  enable row level security;
create policy "own rows" on public.user_data for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own rows" on public.sessions  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

alter publication supabase_realtime add table public.user_data, public.sessions;

-- Permisos de la Data API (RLS sigue limitando cada fila a su dueño)
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.user_data, public.sessions to authenticated;
