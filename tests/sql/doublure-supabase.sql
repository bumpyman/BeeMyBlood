-- Doublure locale de l'environnement Supabase : rôles, schémas auth et storage, droits par défaut du projet.
create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
create schema auth; create schema extensions; create schema storage; create schema net;
grant usage on schema public, extensions, auth, storage to anon, authenticated, service_role;
create extension pgcrypto schema extensions;
create table auth.users(id uuid primary key default gen_random_uuid(), email text);
create function auth.jwt() returns jsonb language sql stable as $$ select coalesce(nullif(current_setting('request.jwt.claims',true),''),'{}')::jsonb $$;
create function auth.uid() returns uuid language sql stable as $$ select nullif(auth.jwt()->>'sub','')::uuid $$;
create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);
create table storage.objects(id uuid default gen_random_uuid(),bucket_id text,name text,created_at timestamptz default now()); alter table storage.objects enable row level security; grant all on storage.objects to anon,authenticated;
-- droits par défaut accordés par Supabase dans le schéma public
alter default privileges in schema public grant all on tables to anon,authenticated,service_role;
alter default privileges in schema public grant all on functions to anon,authenticated,service_role;
alter default privileges in schema public grant all on sequences to anon,authenticated,service_role;
