-- ============================================================
-- AuthKit — Schema SQL para Supabase
-- Ejecuta esto en el SQL Editor de tu proyecto Supabase
-- ============================================================

-- Tabla de usuarios
create table if not exists public.users (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  email       text not null unique,
  password_hash text not null,
  created_at  timestamptz default now(),
  updated_at  timestamptz default now()
);

-- Tabla de refresh tokens (para invalidación individual)
create table if not exists public.refresh_tokens (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.users(id) on delete cascade,
  token_hash  text not null,
  created_at  timestamptz default now()
);

-- Índices para performance
create index if not exists idx_users_email on public.users(email);
create index if not exists idx_refresh_tokens_user_id on public.refresh_tokens(user_id);

-- Deshabilitar RLS (manejamos seguridad desde el backend con service role key)
alter table public.users disable row level security;
alter table public.refresh_tokens disable row level security;

-- Función para actualizar updated_at automáticamente
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger users_updated_at
  before update on public.users
  for each row execute function public.handle_updated_at();
