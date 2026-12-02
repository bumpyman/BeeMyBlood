-- BeeMyBlood : candidatures de bénévoles (formulaire « Devenir bénévole » de la page /projet/, ancre #benevole)
-- À exécuter une fois dans Supabase, éditeur SQL. Le script peut être relancé sans dommage.
-- Il suppose les fonctions public.est_admin() et public.bmb_email_courant() (schema.sql).
--
-- Chacun peut proposer son aide sans compte. Le courriel n'est jamais lisible publiquement :
-- la table n'a aucune politique, seuls les comptes admin la lisent, par la fonction admin_benevoles().
-- Les rôles choisis sont enregistrés sous forme de codes stables (liste ci-dessous), jamais de libellés traduits.
-- Tant que ce script n'est pas exécuté, le formulaire prépare un courriel prérempli à contact@beemyblood.ch.
--
-- Codes des rôles (même liste dans projet/index.html, admin/index.html et api/notif.php) :
--   temoignages_relire, temoignages_accompagner          Témoignages
--   terrain_stand, terrain_affiche                        Sur le terrain
--   communes_rencontre                                    Communes
--   organisations_liste, annonces_relire, mise_en_relation   Organisations du don du sang
--   pratiques_relire, etude_signaler                      Bonnes pratiques
--   langue_de, langue_it, langue_rm, langue_en, langue_autre   Traduire ou relire le site (autre langue précisée en texte libre)
--   essais_site                                           Essais et accessibilité
--   tech_dev, tech_donnees                                Technique
--   image                                                 Image
--   com_reseaux, com_presse                               Faire connaître
--   soutien_fonds                                         Soutenir le projet
--   expertise_transfusion, expertise_soins, expertise_droit, expertise_donnees, expertise_autre   Expertise (autre domaine précisé en texte libre)
--   autre                                                 Autre (précision en texte libre)

create table if not exists public.benevoles (
  id uuid primary key default gen_random_uuid(),
  cree_le timestamptz not null default now(),
  statut text not null default 'nouveau' check (statut in ('nouveau','contacte','archive')),
  nom text not null check (char_length(nom) between 2 and 120),
  courriel text not null check (char_length(courriel) <= 160),
  region text not null check (region in ('GE','VD','VS','FR','NE','JU','BE','AILLEURS')),
  roles text[] not null check (cardinality(roles) between 1 and 30),
  autre text check (autre is null or char_length(autre) <= 200),
  temps text check (temps is null or temps in ('parfois','mensuel','regulier')),
  disponibilite text check (disponibilite is null or char_length(disponibilite) <= 200),
  message text check (message is null or char_length(message) <= 1500),
  langue text not null default 'fr' check (langue in ('fr','en','de','it','rm')),
  consentement boolean not null check (consentement),
  contacte_le timestamptz,
  contacte_par text,
  note text check (note is null or char_length(note) <= 600)
);

alter table public.benevoles enable row level security;
-- Aucune politique : la table n'est lue et écrite que par les fonctions ci-dessous.
revoke all on table public.benevoles from anon, authenticated;

create index if not exists benevoles_courriel_idx on public.benevoles (courriel, cree_le desc);
create index if not exists benevoles_cree_idx on public.benevoles (cree_le desc);

-- Liste des codes admis (une seule source dans la base)
create or replace function public.benevoles_roles_admis() returns text[]
language sql immutable set search_path = public as $$
  select array[
    'temoignages_relire','temoignages_accompagner','terrain_stand','terrain_affiche','communes_rencontre',
    'organisations_liste','annonces_relire','mise_en_relation','pratiques_relire','etude_signaler',
    'langue_de','langue_it','langue_rm','langue_en','langue_autre','essais_site','tech_dev','tech_donnees','image',
    'com_reseaux','com_presse','soutien_fonds','expertise_transfusion','expertise_soins','expertise_droit',
    'expertise_donnees','expertise_autre','autre'
  ]::text[]
$$;

-- ---------------------------------------------------------------------------
-- Public : proposer son aide
-- ---------------------------------------------------------------------------
create or replace function public.benevole_proposer(p jsonb) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare
  v_courriel text := lower(trim(coalesce(p->>'courriel','')));
  v_nom text := trim(coalesce(p->>'nom',''));
  v_roles text[];
  v_temps text := nullif(coalesce(p->>'temps',''), '');
  v_langue text := coalesce(nullif(p->>'langue',''), 'fr');
begin
  if jsonb_typeof(p) is distinct from 'object' or octet_length(p::text) > 6000 then raise exception 'trop_long'; end if;
  if char_length(v_nom) < 2 or char_length(v_nom) > 120 then raise exception 'nom_manquant'; end if;
  if v_courriel !~ '^[^@\s<>"'']+@[^@\s<>"'']+\.[^@\s<>"'']+$' or char_length(v_courriel) > 160 then raise exception 'courriel_invalide'; end if;
  if coalesce(p->>'region','') not in ('GE','VD','VS','FR','NE','JU','BE','AILLEURS') then raise exception 'region_manquante'; end if;
  if jsonb_typeof(p->'roles') is distinct from 'array' then raise exception 'role_manquant'; end if;
  select coalesce(array_agg(distinct x), '{}') into v_roles from jsonb_array_elements_text(p->'roles') as x;
  if cardinality(v_roles) < 1 then raise exception 'role_manquant'; end if;
  if not (v_roles <@ public.benevoles_roles_admis()) then raise exception 'role_invalide'; end if;
  if v_temps is not null and v_temps not in ('parfois','mensuel','regulier') then raise exception 'temps_invalide'; end if;
  if v_langue not in ('fr','en','de','it','rm') then v_langue := 'fr'; end if;
  if char_length(coalesce(p->>'autre','')) > 200 or char_length(coalesce(p->>'disponibilite','')) > 200
     or char_length(coalesce(p->>'message','')) > 1500 then raise exception 'trop_long'; end if;
  if coalesce((p->>'consentement')::boolean, false) is not true then raise exception 'accord_manquant'; end if;
  -- Freins contre l'envoi en masse : deux propositions par adresse sur trente jours,
  -- et trente au plus par heure pour tout le site.
  if (select count(*) from public.benevoles where courriel = v_courriel and cree_le > now() - interval '30 days') >= 2 then
    raise exception 'deja_recu';
  end if;
  if (select count(*) from public.benevoles where cree_le > now() - interval '1 hour') >= 30 then
    raise exception 'depot_sature';
  end if;
  insert into public.benevoles (nom, courriel, region, roles, autre, temps, disponibilite, message, langue, consentement)
  values (
    v_nom, v_courriel, p->>'region', v_roles,
    nullif(trim(coalesce(p->>'autre','')), ''), v_temps,
    nullif(trim(coalesce(p->>'disponibilite','')), ''), nullif(trim(coalesce(p->>'message','')), ''),
    v_langue, true
  );
  return jsonb_build_object('ok', true);
end $$;

-- ---------------------------------------------------------------------------
-- Admin : lire les candidatures, noter un contact, ajouter une note
-- ---------------------------------------------------------------------------
create or replace function public.admin_benevoles() returns jsonb
language sql stable security definer set search_path = public, extensions as $$
  select case when public.est_admin()
    then coalesce(jsonb_agg(to_jsonb(b) order by b.cree_le desc), '[]'::jsonb)
    else null end
  from public.benevoles b
$$;

create or replace function public.admin_benevole_classer(p_id uuid, p_statut text, p_note text default null) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
begin
  if not public.est_admin() then raise exception 'non_admin'; end if;
  if p_statut not in ('nouveau','contacte','archive') then raise exception 'statut_invalide'; end if;
  update public.benevoles
     set statut = p_statut,
         contacte_le = case when p_statut = 'contacte' and contacte_le is null then now() else contacte_le end,
         contacte_par = case when p_statut = 'contacte' and contacte_par is null then public.bmb_email_courant() else contacte_par end,
         note = case when p_note is null then note else nullif(left(trim(p_note), 600), '') end
   where id = p_id;
  return jsonb_build_object('ok', true);
end $$;

revoke all on function public.benevoles_roles_admis() from public;
revoke all on function public.benevole_proposer(jsonb) from public;
revoke all on function public.admin_benevoles() from public;
revoke all on function public.admin_benevole_classer(uuid, text, text) from public;
grant execute on function public.benevole_proposer(jsonb) to anon, authenticated;
grant execute on function public.admin_benevoles() to authenticated;
grant execute on function public.admin_benevole_classer(uuid, text, text) to authenticated;
