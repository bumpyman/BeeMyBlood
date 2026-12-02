-- BeeMyBlood : annonces de campagnes communes (page /annonces/) et audits des communes (page /audits/)
-- À exécuter une fois dans Supabase, éditeur SQL. Le script peut être relancé sans dommage.
-- Il suppose les fonctions public.est_admin() et public.bmb_email_courant() (schema.sql)
-- ainsi que public.recits_peut_relire() (2026-11-27-recits.sql) : exécuter ces fichiers d'abord.
--
-- Annonces : chacun peut proposer une annonce depuis la page publique. Rien n'est publié sans relecture,
-- par un compte admin ou par une personne déjà désignée pour la relecture des récits (table recits_relecteurs).
-- Le courriel de la personne qui dépose reste privé. Un contact n'est publié que si elle le demande.
--
-- Audits : un·e bénévole remplit la grille dans son navigateur. L'envoi à l'équipe est facultatif,
-- demande une connexion par code reçu par courriel et n'est lisible que par les comptes admin.
-- Rien n'est publié automatiquement.

-- ===========================================================================
-- 1. Annonces
-- ===========================================================================
create table if not exists public.annonces (
  id uuid primary key default gen_random_uuid(),
  cree_le timestamptz not null default now(),
  statut text not null default 'en_attente' check (statut in ('en_attente','publie','refuse','retire')),
  type text not null check (type in ('campagne','lieu','benevoles','materiel','evenement','relais','autre')),
  titre text not null check (char_length(titre) between 3 and 90),
  texte text not null check (char_length(texte) between 20 and 800),
  organisation text not null check (char_length(organisation) between 2 and 120),
  canton text not null check (canton in ('GE','VD','VS','FR','NE','JU','BE','CH')),
  commune text check (commune is null or char_length(commune) <= 80),
  debut date not null,
  fin date not null,
  lien text check (lien is null or (char_length(lien) <= 300 and lien ~ '^https?://[^\s<>"]+$')),
  contact text check (contact is null or char_length(contact) <= 160),
  courriel text not null check (char_length(courriel) <= 160),
  decide_le timestamptz,
  decide_par text,
  note text,
  constraint annonces_periode check (fin >= debut and fin <= debut + 366)
);

alter table public.annonces enable row level security;
-- Aucune politique : la table n'est lue et écrite que par les fonctions ci-dessous.
revoke all on table public.annonces from anon, authenticated;

create index if not exists annonces_statut_idx on public.annonces (statut, fin);
create index if not exists annonces_courriel_idx on public.annonces (courriel, statut);
create index if not exists annonces_cree_idx on public.annonces (cree_le desc);

-- ---------------------------------------------------------------------------
-- Public : lire les annonces publiées et encore valables (sans le courriel)
-- ---------------------------------------------------------------------------
create or replace function public.annonces_publiees() returns jsonb
language sql stable security definer set search_path = public, extensions as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', id, 'type', type, 'titre', titre, 'texte', texte, 'organisation', organisation,
    'canton', canton, 'commune', commune, 'debut', debut, 'fin', fin, 'lien', lien,
    'contact', contact, 'date', decide_le
  ) order by debut, decide_le desc), '[]'::jsonb)
  from public.annonces
  where statut = 'publie' and fin >= current_date
$$;

-- ---------------------------------------------------------------------------
-- Public : proposer une annonce (en attente de relecture)
-- ---------------------------------------------------------------------------
create or replace function public.annonce_proposer(p jsonb) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare
  v_courriel text := lower(trim(coalesce(p->>'courriel','')));
  v_lien text := nullif(trim(coalesce(p->>'lien','')), '');
  v_contact text := nullif(trim(coalesce(p->>'contact','')), '');
  v_public boolean := coalesce((p->>'contact_public')::boolean, false);
  v_debut date;
  v_fin date;
begin
  if octet_length(p::text) > 6000 then raise exception 'trop_long'; end if;
  if v_courriel !~ '^[^@\s<>"'']+@[^@\s<>"'']+\.[^@\s<>"'']+$' or char_length(v_courriel) > 160 then raise exception 'courriel_invalide'; end if;
  if coalesce(p->>'type','') not in ('campagne','lieu','benevoles','materiel','evenement','relais','autre') then raise exception 'type_invalide'; end if;
  if char_length(trim(coalesce(p->>'titre',''))) < 3 then raise exception 'titre_manquant'; end if;
  if char_length(trim(coalesce(p->>'texte',''))) < 20 then raise exception 'texte_trop_court'; end if;
  if char_length(trim(coalesce(p->>'organisation',''))) < 2 then raise exception 'organisation_manquante'; end if;
  if coalesce(p->>'canton','') not in ('GE','VD','VS','FR','NE','JU','BE','CH') then raise exception 'canton_invalide'; end if;
  if coalesce((p->>'accord')::boolean, false) is not true then raise exception 'accord_manquant'; end if;
  begin
    v_debut := (p->>'debut')::date;
    v_fin := (p->>'fin')::date;
  exception when others then raise exception 'periode_invalide';
  end;
  if v_debut is null or v_fin is null or v_fin < v_debut or v_fin < current_date
     or v_fin > v_debut + 366 or v_debut > current_date + 366 then
    raise exception 'periode_invalide';
  end if;
  if v_lien is not null and (char_length(v_lien) > 300 or v_lien !~ '^https?://[^\s<>"]+$') then raise exception 'lien_invalide'; end if;
  if v_public and v_contact is null then raise exception 'contact_manquant'; end if;
  -- Freins contre l'envoi en masse : trois annonces en attente au plus par adresse,
  -- dix par adresse sur trente jours, et quarante dépôts au plus par heure pour tout le site.
  if (select count(*) from public.annonces where courriel = v_courriel and statut = 'en_attente') >= 3 then
    raise exception 'trop_de_propositions';
  end if;
  if (select count(*) from public.annonces where courriel = v_courriel and cree_le > now() - interval '30 days') >= 10 then
    raise exception 'trop_de_propositions';
  end if;
  if (select count(*) from public.annonces where cree_le > now() - interval '1 hour') >= 40 then
    raise exception 'depot_sature';
  end if;
  insert into public.annonces (type, titre, texte, organisation, canton, commune, debut, fin, lien, contact, courriel)
  values (
    p->>'type', left(trim(p->>'titre'), 90), left(trim(p->>'texte'), 800), left(trim(p->>'organisation'), 120),
    p->>'canton', nullif(left(trim(coalesce(p->>'commune','')), 80), ''), v_debut, v_fin, v_lien,
    case when v_public then left(v_contact, 160) else null end,
    v_courriel
  );
  return jsonb_build_object('ok', true);
end $$;

-- ---------------------------------------------------------------------------
-- Relecture : comptes admin et personnes déjà désignées pour les récits
-- (public.recits_peut_relire(), table public.recits_relecteurs)
-- ---------------------------------------------------------------------------
create or replace function public.annonces_relecture_lister() returns jsonb
language sql stable security definer set search_path = public, extensions as $$
  select case when public.recits_peut_relire()
    then coalesce(jsonb_agg(to_jsonb(a) order by a.cree_le desc), '[]'::jsonb)
    else null end
  from public.annonces a
$$;

create or replace function public.annonce_decider(p_id uuid, p_statut text, p_note text default null) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
begin
  if not public.recits_peut_relire() then raise exception 'non_autorise'; end if;
  if p_statut not in ('publie','refuse','retire','en_attente') then raise exception 'statut_invalide'; end if;
  update public.annonces
     set statut = p_statut, decide_le = now(), decide_par = public.bmb_email_courant(), note = left(coalesce(p_note,''), 400)
   where id = p_id;
  return jsonb_build_object('ok', true);
end $$;

revoke all on function public.annonces_publiees() from public;
revoke all on function public.annonce_proposer(jsonb) from public;
revoke all on function public.annonces_relecture_lister() from public;
revoke all on function public.annonce_decider(uuid, text, text) from public;
grant execute on function public.annonces_publiees() to anon, authenticated;
grant execute on function public.annonce_proposer(jsonb) to anon, authenticated;
grant execute on function public.annonces_relecture_lister() to authenticated;
grant execute on function public.annonce_decider(uuid, text, text) to authenticated;

-- ===========================================================================
-- 2. Audits des communes
-- ===========================================================================
create table if not exists public.audits (
  id uuid primary key default gen_random_uuid(),
  recu_le timestamptz not null default now(),
  courriel text not null,
  statut text not null default 'recu' check (statut in ('recu','lu','archive')),
  commune text not null check (char_length(commune) between 1 and 80),
  canton text check (canton is null or canton in ('GE','VD','VS','FR','NE','JU','BE','CH')),
  date_rencontre date,
  version_grille text not null check (char_length(version_grille) <= 10),
  contenu jsonb not null check (octet_length(contenu::text) <= 80000),
  note text
);

alter table public.audits enable row level security;
-- Aucune politique : la table n'est lue et écrite que par les fonctions ci-dessous.
revoke all on table public.audits from anon, authenticated;

create index if not exists audits_courriel_idx on public.audits (courriel, recu_le desc);
create index if not exists audits_recu_idx on public.audits (recu_le desc);

-- ---------------------------------------------------------------------------
-- Bénévole connecté·e : envoyer un audit à l'équipe
-- Le courriel est celui de la session (code reçu par courriel), jamais une valeur envoyée par la page.
-- ---------------------------------------------------------------------------
create or replace function public.audit_envoyer(p jsonb) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare
  v_courriel text := public.bmb_email_courant();
  v_commune text := trim(coalesce(p->'rencontre'->>'commune',''));
  v_canton text := nullif(coalesce(p->'rencontre'->>'canton',''), '');
  v_date date;
begin
  if v_courriel = '' or auth.uid() is null then raise exception 'non_connecte'; end if;
  if jsonb_typeof(p) <> 'object' or octet_length(p::text) > 80000 then raise exception 'trop_long'; end if;
  if coalesce(p->>'grille','') !~ '^[0-9]+\.[0-9]+$' then raise exception 'grille_invalide'; end if;
  if jsonb_typeof(p->'reponses') is distinct from 'object' then raise exception 'grille_invalide'; end if;
  if char_length(v_commune) < 1 or char_length(v_commune) > 80 then raise exception 'commune_manquante'; end if;
  if v_canton is not null and v_canton not in ('GE','VD','VS','FR','NE','JU','BE','CH') then v_canton := null; end if;
  begin v_date := nullif(p->'rencontre'->>'date','')::date; exception when others then v_date := null; end;
  -- Freins contre l'envoi en masse : cinq envois par adresse et par jour, trente sur trente jours.
  if (select count(*) from public.audits where courriel = v_courriel and recu_le > now() - interval '1 day') >= 5 then
    raise exception 'trop_envois';
  end if;
  if (select count(*) from public.audits where courriel = v_courriel and recu_le > now() - interval '30 days') >= 30 then
    raise exception 'trop_envois';
  end if;
  insert into public.audits (courriel, commune, canton, date_rencontre, version_grille, contenu)
  values (v_courriel, left(v_commune, 80), v_canton, v_date, p->>'grille', p);
  return jsonb_build_object('ok', true);
end $$;

-- ---------------------------------------------------------------------------
-- Admin : consulter et classer les audits reçus
-- ---------------------------------------------------------------------------
create or replace function public.admin_audits() returns jsonb
language sql stable security definer set search_path = public, extensions as $$
  select case when public.est_admin()
    then coalesce(jsonb_agg(to_jsonb(a) order by a.recu_le desc), '[]'::jsonb)
    else null end
  from public.audits a
$$;

create or replace function public.admin_audit_classer(p_id uuid, p_statut text, p_note text default null) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
begin
  if not public.est_admin() then raise exception 'non_admin'; end if;
  if p_statut not in ('recu','lu','archive') then raise exception 'statut_invalide'; end if;
  update public.audits set statut = p_statut, note = left(coalesce(p_note, note, ''), 400) where id = p_id;
  return jsonb_build_object('ok', true);
end $$;

revoke all on function public.audit_envoyer(jsonb) from public;
revoke all on function public.admin_audits() from public;
revoke all on function public.admin_audit_classer(uuid, text, text) from public;
grant execute on function public.audit_envoyer(jsonb) to authenticated;
grant execute on function public.admin_audits() to authenticated;
grant execute on function public.admin_audit_classer(uuid, text, text) to authenticated;
