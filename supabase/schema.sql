-- feelik treinos: banco do app próprio (Supabase).
-- Rode tudo de uma vez no SQL Editor do projeto. Pode rodar de novo sem quebrar.
-- Modelo: cada pessoa entra com e-mail e pertence a um grupo (família, casal, turma).
-- Quem está no mesmo grupo lê e escreve os documentos do grupo, como no app do claude.ai.

create extension if not exists pgcrypto;

create table if not exists public.grupos (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  convite text not null unique default lower(substr(encode(gen_random_bytes(6),'hex'),1,6)),
  criado timestamptz not null default now()
);

create table if not exists public.membros (
  user_id uuid primary key references auth.users(id) on delete cascade,
  grupo uuid not null references public.grupos(id) on delete cascade,
  entrou timestamptz not null default now()
);

create or replace function public.meu_grupo() returns uuid
language sql stable security definer set search_path = public as
$$ select grupo from public.membros where user_id = auth.uid() $$;

-- todos os dados do app: o caminho é o mesmo do claude.ai (sessoes/..., atividades/..., times/...)
create table if not exists public.docs (
  grupo uuid not null default public.meu_grupo() references public.grupos(id) on delete cascade,
  path text not null,
  col text not null,
  data jsonb not null,
  autor uuid default auth.uid(),
  atualizado timestamptz not null default now(),
  primary key (grupo, path)
);
create index if not exists docs_col on public.docs (grupo, col);

create table if not exists public.push_subs (
  endpoint text primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  grupo uuid not null default public.meu_grupo(),
  sub jsonb not null,
  perfil text,
  lembretes jsonb not null default '[]',
  tz text not null default 'America/Sao_Paulo',
  atualizado timestamptz not null default now()
);

alter table public.grupos enable row level security;
alter table public.membros enable row level security;
alter table public.docs enable row level security;
alter table public.push_subs enable row level security;

drop policy if exists grupos_ler on public.grupos;
create policy grupos_ler on public.grupos for select using (id = public.meu_grupo());
drop policy if exists membros_ler on public.membros;
create policy membros_ler on public.membros for select using (grupo = public.meu_grupo());
drop policy if exists docs_tudo on public.docs;
create policy docs_tudo on public.docs for all using (grupo = public.meu_grupo()) with check (grupo = public.meu_grupo());
drop policy if exists push_meus on public.push_subs;
create policy push_meus on public.push_subs for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- criar e entrar em grupo passam por funções, para ninguém se colocar no grupo dos outros sem o código
create or replace function public.criar_grupo(p_nome text) returns uuid
language plpgsql security definer set search_path = public as $$
declare g uuid;
begin
  if auth.uid() is null then raise exception 'entre primeiro'; end if;
  insert into grupos(nome) values (coalesce(nullif(trim(p_nome),''),'Meu grupo')) returning id into g;
  insert into membros(user_id, grupo) values (auth.uid(), g)
    on conflict (user_id) do update set grupo = excluded.grupo;
  return g;
end $$;

create or replace function public.entrar_grupo(p_convite text) returns uuid
language plpgsql security definer set search_path = public as $$
declare g uuid;
begin
  if auth.uid() is null then raise exception 'entre primeiro'; end if;
  select id into g from grupos where convite = lower(trim(p_convite));
  if g is null then raise exception 'código não encontrado'; end if;
  insert into membros(user_id, grupo) values (auth.uid(), g)
    on conflict (user_id) do update set grupo = excluded.grupo;
  return g;
end $$;

grant execute on function public.criar_grupo(text), public.entrar_grupo(text), public.meu_grupo() to authenticated;

-- tempo real: a tela atualiza quando alguém do grupo registra algo
do $$ begin
  alter publication supabase_realtime add table public.docs;
exception when duplicate_object then null; end $$;

-- fotos do feed: cada grupo grava só na própria pasta
insert into storage.buckets (id, name, public) values ('fotos','fotos', true) on conflict (id) do nothing;
drop policy if exists fotos_gravar on storage.objects;
create policy fotos_gravar on storage.objects for insert to authenticated
  with check (bucket_id = 'fotos' and (storage.foldername(name))[1] = public.meu_grupo()::text);

-- ---------- integrações ----------
-- Tokens do Strava: só as funções do servidor leem (RLS ligada e nenhuma política para o app).
create table if not exists public.integracoes (
  user_id uuid not null references auth.users(id) on delete cascade,
  provedor text not null,
  perfil text,
  conta text,
  access_token text,
  refresh_token text,
  expira timestamptz,
  criado timestamptz not null default now(),
  primary key (user_id, provedor)
);
alter table public.integracoes enable row level security;

-- estado temporário do login com o Strava (vale 15 min)
create table if not exists public.oauth_estados (
  estado text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  perfil text,
  voltar text not null,
  criado timestamptz not null default now()
);
alter table public.oauth_estados enable row level security;

-- código pessoal do Atalho do iPhone (Apple Saúde). Só o hash fica guardado.
create table if not exists public.tokens_saude (
  hash text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  grupo uuid not null references public.grupos(id) on delete cascade,
  perfil text not null,
  tz text not null default 'America/Sao_Paulo',
  criado timestamptz not null default now(),
  usado timestamptz
);
alter table public.tokens_saude enable row level security;

create or replace function public.gerar_token_saude(p_perfil text, p_tz text default 'America/Sao_Paulo') returns text
language plpgsql security definer set search_path = public, extensions as $$
declare t text; g uuid;
begin
  if auth.uid() is null then raise exception 'entre primeiro'; end if;
  g := public.meu_grupo();
  if g is null then raise exception 'entre num grupo primeiro'; end if;
  delete from tokens_saude where user_id = auth.uid() and perfil = p_perfil;
  t := 'fk_' || encode(gen_random_bytes(18), 'hex');
  insert into tokens_saude(hash, user_id, grupo, perfil, tz)
    values (encode(digest(t, 'sha256'), 'hex'), auth.uid(), g, p_perfil, coalesce(nullif(p_tz,''),'America/Sao_Paulo'));
  return t;
end $$;

create or replace function public.apagar_token_saude(p_perfil text) returns void
language sql security definer set search_path = public as
$$ delete from tokens_saude where user_id = auth.uid() and perfil = p_perfil $$;

create or replace function public.status_saude(p_perfil text) returns timestamptz
language sql stable security definer set search_path = public as
$$ select coalesce(usado, criado) from tokens_saude where user_id = auth.uid() and perfil = p_perfil limit 1 $$;

grant execute on function public.gerar_token_saude(text, text), public.apagar_token_saude(text), public.status_saude(text) to authenticated;
