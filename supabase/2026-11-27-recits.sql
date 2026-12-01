-- BeeMyBlood : récits cartographiés (page /recits/)
-- À exécuter une fois dans Supabase, éditeur SQL. Le script peut être relancé sans dommage.
--
-- Principe : chacun peut proposer un récit depuis la page publique. Rien n'est publié
-- sans relecture, par un compte admin (page /admin/, onglet « Récits ») ou par une personne
-- désignée, par exemple d'une association de patients (page /recits/relecture/).
-- Le courriel de la personne reste privé : il sert à lui répondre et à traiter un retrait.

create table if not exists public.recits (
  id uuid primary key default gen_random_uuid(),
  cree_le timestamptz not null default now(),
  statut text not null default 'en_attente' check (statut in ('en_attente','publie','refuse','retire')),
  prenom text not null,
  role text not null check (role in ('receveur','proche','donneur','empeche','soignant','benevole')),
  commune text not null,
  lat double precision,
  lng double precision,
  titre text not null,
  texte text not null,
  photo_chemin text,
  photo_alt text,
  courriel text not null,
  accord_publication boolean not null default false,
  accord_photo boolean not null default false,
  decide_le timestamptz,
  decide_par text,
  note text
);

alter table public.recits enable row level security;

-- Liens proposés dans le formulaire (le script peut être relancé pour mettre la liste à jour)
alter table public.recits drop constraint if exists recits_role_check;
alter table public.recits add constraint recits_role_check
  check (role in ('receveur','proche','donneur','empeche','soignant','benevole'));
-- Aucune politique : la table n'est lue et écrite que par les fonctions ci-dessous.

create index if not exists recits_statut_idx on public.recits (statut, cree_le desc);

-- ---------------------------------------------------------------------------
-- Public : lire les récits publiés (sans le courriel)
-- ---------------------------------------------------------------------------
create or replace function public.recits_publies() returns jsonb
language sql stable security definer set search_path = public, extensions as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', id, 'prenom', prenom, 'role', role, 'commune', commune, 'lat', lat, 'lng', lng,
    'titre', titre, 'texte', texte, 'photo', photo_chemin, 'photo_alt', photo_alt, 'date', decide_le
  ) order by decide_le desc), '[]'::jsonb)
  from public.recits where statut = 'publie'
$$;

-- ---------------------------------------------------------------------------
-- Public : proposer un récit (en attente de relecture)
-- ---------------------------------------------------------------------------
create or replace function public.recit_proposer(p jsonb) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare
  v_courriel text := lower(trim(coalesce(p->>'courriel','')));
  v_photo text := nullif(trim(coalesce(p->>'photo','')), '');
begin
  if v_courriel !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'courriel_invalide'; end if;
  if length(trim(coalesce(p->>'prenom',''))) < 2 then raise exception 'prenom_manquant'; end if;
  if length(trim(coalesce(p->>'titre',''))) < 3 then raise exception 'titre_manquant'; end if;
  if length(trim(coalesce(p->>'texte',''))) < 40 then raise exception 'texte_trop_court'; end if;
  if coalesce(p->>'role','') not in ('receveur','proche','donneur','empeche','soignant','benevole') then raise exception 'role_invalide'; end if;
  if coalesce((p->>'accord_publication')::boolean, false) is not true then raise exception 'accord_manquant'; end if;
  if v_photo is not null and v_photo !~ '^propositions/[0-9a-f-]{36}\.jpg$' then raise exception 'photo_invalide'; end if;
  if v_photo is not null and coalesce((p->>'accord_photo')::boolean, false) is not true then raise exception 'accord_photo_manquant'; end if;
  -- Frein simple : trois propositions en attente au plus par adresse
  if (select count(*) from public.recits where courriel = v_courriel and statut = 'en_attente') >= 3 then
    raise exception 'trop_de_propositions';
  end if;
  insert into public.recits (prenom, role, commune, lat, lng, titre, texte, photo_chemin, photo_alt, courriel, accord_publication, accord_photo)
  values (
    left(trim(p->>'prenom'), 40), p->>'role', left(trim(coalesce(p->>'commune','')), 80),
    nullif(p->>'lat','')::double precision, nullif(p->>'lng','')::double precision,
    left(trim(p->>'titre'), 80), left(trim(p->>'texte'), 1200),
    v_photo, left(trim(coalesce(p->>'photo_alt','')), 160), v_courriel,
    true, coalesce((p->>'accord_photo')::boolean, false)
  );
  return jsonb_build_object('ok', true);
end $$;

-- ---------------------------------------------------------------------------
-- Relecture : comptes admin et personnes désignées (par exemple d'une association de patients)
-- Une relectrice ou un relecteur se connecte sur /recits/relecture/ avec son courriel.
-- Elle ou il lit les propositions et décide de leur publication, sans autre droit sur le site.
-- ---------------------------------------------------------------------------
create table if not exists public.recits_relecteurs (
  email text primary key,
  nom text,
  ajoute_le timestamptz not null default now(),
  ajoute_par text
);
alter table public.recits_relecteurs enable row level security;

create or replace function public.recits_peut_relire() returns boolean
language sql stable security definer set search_path = public, extensions as $$
  select public.est_admin()
      or exists (select 1 from public.recits_relecteurs where lower(email) = public.bmb_email_courant())
$$;

create or replace function public.recits_relecture_lister() returns jsonb
language sql stable security definer set search_path = public, extensions as $$
  select case when public.recits_peut_relire()
    then coalesce(jsonb_agg(to_jsonb(r) order by r.cree_le desc), '[]'::jsonb)
    else null end
  from public.recits r
$$;

create or replace function public.recit_decider(p_id uuid, p_statut text, p_note text default null) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
begin
  if not public.recits_peut_relire() then raise exception 'non_autorise'; end if;
  if p_statut not in ('publie','refuse','retire','en_attente') then raise exception 'statut_invalide'; end if;
  update public.recits
     set statut = p_statut, decide_le = now(), decide_par = public.bmb_email_courant(), note = left(coalesce(p_note,''), 400)
   where id = p_id;
  return jsonb_build_object('ok', true);
end $$;

-- Admin : désigner ou retirer une personne chargée de la relecture
create or replace function public.admin_relecteurs() returns jsonb
language sql stable security definer set search_path = public, extensions as $$
  select case when public.est_admin()
    then coalesce(jsonb_agg(to_jsonb(x) order by x.ajoute_le), '[]'::jsonb)
    else null end
  from public.recits_relecteurs x
$$;

create or replace function public.admin_relecteur_ajouter(p_email text, p_nom text default null) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare v_email text := lower(trim(coalesce(p_email,'')));
begin
  if not public.est_admin() then raise exception 'non_admin'; end if;
  if v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'courriel_invalide'; end if;
  insert into public.recits_relecteurs (email, nom, ajoute_par)
  values (v_email, left(trim(coalesce(p_nom,'')), 120), public.bmb_email_courant())
  on conflict (email) do update set nom = excluded.nom;
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.admin_relecteur_retirer(p_email text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
begin
  if not public.est_admin() then raise exception 'non_admin'; end if;
  delete from public.recits_relecteurs where lower(email) = lower(trim(coalesce(p_email,'')));
  return jsonb_build_object('ok', true);
end $$;

revoke all on function public.recits_publies() from public;
revoke all on function public.recit_proposer(jsonb) from public;
revoke all on function public.recits_peut_relire() from public;
revoke all on function public.recits_relecture_lister() from public;
revoke all on function public.recit_decider(uuid, text, text) from public;
revoke all on function public.admin_relecteurs() from public;
revoke all on function public.admin_relecteur_ajouter(text, text) from public;
revoke all on function public.admin_relecteur_retirer(text) from public;
grant execute on function public.recits_publies() to anon, authenticated;
grant execute on function public.recit_proposer(jsonb) to anon, authenticated;
grant execute on function public.recits_peut_relire() to authenticated;
grant execute on function public.recits_relecture_lister() to authenticated;
grant execute on function public.recit_decider(uuid, text, text) to authenticated;
grant execute on function public.admin_relecteurs() to authenticated;
grant execute on function public.admin_relecteur_ajouter(text, text) to authenticated;
grant execute on function public.admin_relecteur_retirer(text) to authenticated;

-- ---------------------------------------------------------------------------
-- Photos : espace de stockage « recits »
-- Les images sont réduites et réencodées dans le navigateur avant l'envoi (JPEG, 2 Mo au plus),
-- ce qui retire les métadonnées de l'appareil, dont la position GPS.
-- L'adresse d'une photo est un identifiant aléatoire : elle n'apparaît sur le site qu'après publication.
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('recits', 'recits', true, 2097152, array['image/jpeg'])
on conflict (id) do update set public = true, file_size_limit = 2097152, allowed_mime_types = array['image/jpeg'];

drop policy if exists "recits_depot" on storage.objects;
create policy "recits_depot" on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'recits' and name ~ '^propositions/[0-9a-f-]{36}\.jpg$');

drop policy if exists "recits_suppression_admin" on storage.objects;
create policy "recits_suppression_admin" on storage.objects for delete to authenticated
  using (bucket_id = 'recits' and public.recits_peut_relire());
