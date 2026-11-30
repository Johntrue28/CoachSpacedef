-- Test shim: the few things a Supabase project provides, so the migrations can run and be tested
-- on a plain PostgreSQL (locally and in CI). Never applied to a Supabase project.
do $$
begin
  if not exists (select 1 from pg_roles where rolname = 'anon') then create role anon nologin; end if;
  if not exists (select 1 from pg_roles where rolname = 'authenticated') then create role authenticated nologin; end if;
  if not exists (select 1 from pg_roles where rolname = 'service_role') then create role service_role nologin bypassrls; end if;
end
$$;

create schema auth;
create table auth.users (id uuid primary key default gen_random_uuid(), email text unique);
create function auth.uid() returns uuid language sql stable as $$
  select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid;
$$;
grant usage on schema auth to anon, authenticated, service_role;
grant execute on function auth.uid() to anon, authenticated, service_role;

create schema storage;
create table storage.buckets (
  id text primary key, name text not null, public boolean default false,
  file_size_limit bigint, allowed_mime_types text[]
);
create table storage.objects (
  id uuid primary key default gen_random_uuid(), bucket_id text references storage.buckets (id),
  name text, owner uuid
);
alter table storage.objects enable row level security;
create function storage.foldername(name text) returns text[] language sql immutable as $$
  select (string_to_array(name, '/'))[1 : array_length(string_to_array(name, '/'), 1) - 1];
$$;
grant usage on schema storage to authenticated, service_role;
grant all on storage.objects to authenticated, service_role;

-- What a new Supabase project (checked 30 Nov 2026) gives on objects that the postgres role creates in the
-- public schema: signed-in users and visitors get only TRUNCATE, REFERENCES and TRIGGER on tables, no
-- reads or writes, and functions are executable by PUBLIC. Migrations must grant what the app needs.
grant usage on schema public to anon, authenticated, service_role;
alter default privileges in schema public grant truncate, references, trigger on tables to anon, authenticated, service_role;
alter default privileges in schema public grant select, insert, update, delete on tables to service_role;
