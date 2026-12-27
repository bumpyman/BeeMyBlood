-- ============================================================================
-- BeeMyBlood : durcissement de la base, appliqué dans Supabase le 27 décembre 2026.
-- À rejouer dans Supabase > SQL Editor si la base est reconstruite,
-- après tous les autres scripts. Rejouable. Une fonction nouvelle appelée par le site s'ajoute à la liste ci-dessous (tests/unite/droits-base.test.js).
-- Constats et preuves : docs/SECURITE.md. Essai local, avant et après : bash tests/sql/lancer.sh
--
-- Avant d'appliquer :
--   1. faire une sauvegarde de la base ;
--   2. vérifier qui a reçu l'espace « developpeur » (requête en fin de fichier) ;
--   3. après application, ouvrir le portail professionnel, l'administration et déposer un témoignage d'essai.
-- ============================================================================

-- ---------------------------------------------------------------------------
-- 1. Droits d'exécution
-- PostgreSQL ouvre toute nouvelle fonction à tout le monde (PUBLIC) et Supabase l'ouvre aussi à anon et authenticated.
-- cd_journal_ajouter et cd_semer_demo ne vérifient pas qui appelle : une personne sans compte peut aujourd'hui
-- écrire dans le journal d'audit. On ferme tout, puis on rouvre la liste voulue.
-- ---------------------------------------------------------------------------
revoke execute on all functions in schema public from public, anon, authenticated;

do $$
declare
  f text;
  publiques text[] := array['demander_acces','nda_courant','cd_evenement','recits_publies','recit_proposer','recits_participation','annonces_publiees','annonce_proposer','benevole_proposer'];
  comptes text[] := array['mon_etat','activer_invitation','signer_nda','journaliser_acces','est_admin','profil_lire','profil_enregistrer',
    'admin_lister_demandes','admin_approuver','admin_refuser','admin_tableau','admin_retirer_acces','admin_relecteurs','admin_relecteur_ajouter','admin_relecteur_retirer',
    'admin_recits_modifications','admin_audits','admin_audit_classer','admin_benevoles','admin_benevole_classer',
    'recits_peut_relire','recits_relecture_lister','recit_decider','recits_relecture_options','recit_modifier','annonces_relecture_lister','annonce_decider','audit_envoyer',
    'cd_est_pro','cd_etat','cd_donneur_enregistrer','cd_reservation_creer','cd_attente_placer','cd_reservation_statut','cd_consentement_signer','cd_rappels_regler','cd_parametres_regler','cd_journaliser','cd_flux','cd_exporter',
    'admin_confirmation_envoyee','recit_traductions_enregistrer'];
begin
  for f in select p.oid::regprocedure::text from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname = any(publiques) loop
    execute format('grant execute on function %s to anon, authenticated', f);
  end loop;
  for f in select p.oid::regprocedure::text from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname = any(comptes) loop
    execute format('grant execute on function %s to authenticated', f);
  end loop;
end $$;

-- Les fonctions créées plus tard restent fermées tant qu'un « grant » ne les ouvre pas.
alter default privileges revoke execute on functions from public;
alter default privileges in schema public revoke execute on functions from anon, authenticated;

-- ---------------------------------------------------------------------------
-- 2. Tables : aucun droit direct. RLS ferme déjà la lecture et l'écriture ; ceci ajoute une seconde barrière.
-- ---------------------------------------------------------------------------
revoke all on all tables in schema public from anon, authenticated;
alter default privileges in schema public revoke all on tables from anon, authenticated;

-- ---------------------------------------------------------------------------
-- 3. Espace « developpeur » (tous les droits) : seul un administrateur peut l'attribuer, en le cochant.
-- Aujourd'hui, le formulaire public accepte roles = ["developpeur"] et l'approbation sans liste l'accorde.
-- ---------------------------------------------------------------------------
create or replace function public.demander_acces(p jsonb) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare v_email text := lower(trim(coalesce(p->>'email',''))); v_roles text[];
begin
  if octet_length(p::text) > 6000 then raise exception 'trop_long'; end if;
  if v_email !~ '^[^@\s<>"'']+@[^@\s<>"'']+\.[^@\s<>"'']+$' or char_length(v_email) > 160 then raise exception 'courriel_invalide'; end if;
  if length(trim(coalesce(p->>'nom',''))) < 2 then raise exception 'nom_manquant'; end if;
  select array_remove(public.bmb_roles_valides(array(select jsonb_array_elements_text(coalesce(p->'roles', '[]'::jsonb)))), 'developpeur') into v_roles;
  if coalesce(array_length(v_roles,1),0) = 0 and coalesce(p->>'role','') in ('donneur','receveur','pro') then v_roles := array[p->>'role']; end if;
  if coalesce(array_length(v_roles,1),0) = 0 then raise exception 'role_invalide'; end if;
  if exists (select 1 from public.demandes_acces where lower(email) = v_email and statut in ('en_attente','approuvee')) then
    return jsonb_build_object('ok', true, 'deja', true);
  end if;
  insert into public.demandes_acces (nom, email, organisation, role, roles, motif)
  values (left(trim(p->>'nom'), 120), v_email, left(trim(coalesce(p->>'organisation','')), 160), v_roles[1], v_roles, left(coalesce(p->>'motif',''), 1000));
  return jsonb_build_object('ok', true, 'deja', false, 'roles', to_jsonb(v_roles));
end $$;

create or replace function public.admin_approuver(p_id uuid, p_roles text[] default null, p_jours int default 30) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare v_code text := public.bmb_nouveau_code(); d public.demandes_acces; v_roles text[];
begin
  if not public.est_admin() then raise exception 'non_admin'; end if;
  select * into d from public.demandes_acces where id = p_id;
  if d.id is null then raise exception 'demande_introuvable'; end if;
  -- sans liste explicite, l'espace développeur n'est jamais accordé
  v_roles := public.bmb_roles_valides(coalesce(p_roles, array_remove(d.roles, 'developpeur')));
  if coalesce(array_length(v_roles,1),0) = 0 then raise exception 'role_invalide'; end if;
  update public.demandes_acces
     set statut = 'approuvee', roles_approuves = v_roles, role = v_roles[1],
         code_hash = public.bmb_hash(v_code), code_expire_le = now() + make_interval(days => greatest(1, p_jours)),
         traitee_le = now(), traitee_par = public.bmb_email_courant()
   where id = p_id returning * into d;
  update public.acces set roles = v_roles, role = v_roles[1] where lower(email) = lower(d.email) and role <> 'admin';
  return jsonb_build_object('email', d.email, 'nom', d.nom, 'roles', to_jsonb(v_roles), 'expire_le', d.code_expire_le);
end $$;

-- Codes d'invitation tirés avec le générateur cryptographique (random() est prévisible). 32 signes : 5 bits par octet.
create or replace function public.bmb_nouveau_code() returns text
language plpgsql volatile set search_path = public, extensions as $$
declare a text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; b bytea := extensions.gen_random_bytes(8); s text := ''; i int;
begin
  for i in 0..7 loop
    s := s || substr(a, 1 + (get_byte(b, i) & 31), 1);
    if i = 3 then s := s || '-'; end if;
  end loop;
  return 'BMB-' || s;
end $$;

-- ---------------------------------------------------------------------------
-- 4. Journal d'audit chaîné
-- Constats : l'empreinte est calculée sur le texte entier mais le texte est coupé avant l'écriture (une entrée longue
-- ne se vérifie plus) ; elle dépend du fuseau de la session ; deux écritures simultanées peuvent partir de la même
-- entrée ; aucune fonction ne vérifie la chaîne ; rien n'empêche une modification.
-- « format » distingue les anciennes entrées (1) des nouvelles (2) : l'historique n'est pas réécrit.
-- ---------------------------------------------------------------------------
alter table public.cd_journal add column if not exists format smallint not null default 1;

create or replace function public.cd_journal_empreinte(j public.cd_journal) returns text
language sql stable set search_path = public, extensions set timezone = 'UTC' set datestyle = 'ISO, MDY' as $$
  select case when j.format = 1
    then public.bmb_hash(j.prev_hash || '|' || j.quand::text || '|' || j.acteur || '|' || j.action || '|' || coalesce(j.detail, ''))
    -- jsonb_build_array sépare les champs sans ambiguïté, même si un texte contient « | »
    else public.bmb_hash(jsonb_build_array(j.prev_hash, j.region, extract(epoch from j.quand)::text, j.acteur, j.action, coalesce(j.detail, ''))::text) end
$$;

create or replace function public.cd_journal_ajouter(p_region text, p_action text, p_detail text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare e public.cd_journal;
begin
  perform pg_advisory_xact_lock(hashtext('cd_journal'), hashtext(p_region)); -- une écriture à la fois par région
  select hash into e.prev_hash from public.cd_journal where region = p_region order by id desc limit 1;
  e.prev_hash := coalesce(e.prev_hash, repeat('0', 64));
  e.region := p_region; e.quand := clock_timestamp(); e.acteur := public.cd_acteur();
  e.action := left(p_action, 200); e.detail := left(coalesce(p_detail, ''), 1000); e.format := 2;
  e.hash := public.cd_journal_empreinte(e);
  insert into public.cd_journal (region, quand, acteur, action, detail, prev_hash, hash, format)
  values (e.region, e.quand, e.acteur, e.action, e.detail, e.prev_hash, e.hash, e.format) returning id into e.id;
  return jsonb_build_object('id', e.id, 'hash', e.hash);
end $$;

-- Vérifie la chaîne d'une région : nombre d'entrées et première entrée qui ne correspond pas.
create or replace function public.cd_journal_verifier(p_region text) returns jsonb
language plpgsql stable security definer set search_path = public, extensions as $$
declare j public.cd_journal; v_prev text := repeat('0', 64); n int := 0;
begin
  if not public.cd_est_pro() then raise exception 'non_pro'; end if;
  for j in select * from public.cd_journal where region = p_region order by id loop
    n := n + 1;
    if j.prev_hash <> v_prev or j.hash <> public.cd_journal_empreinte(j) then
      return jsonb_build_object('ok', false, 'entrees', n, 'premiere_erreur', j.id, 'format', j.format);
    end if;
    v_prev := j.hash;
  end loop;
  return jsonb_build_object('ok', true, 'entrees', n, 'derniere', v_prev);
end $$;
grant execute on function public.cd_journal_verifier(text) to authenticated;

-- Écriture seule : ni modification ni suppression, même par une fonction du projet. (Le propriétaire de la base peut
-- toujours retirer ce déclencheur : conserver l'empreinte de clôture hors de la base reste nécessaire.)
create or replace function public.cd_journal_fige() returns trigger language plpgsql set search_path = public as $$
begin raise exception 'journal_en_ecriture_seule'; end $$;
drop trigger if exists trg_cd_journal_fige on public.cd_journal;
create trigger trg_cd_journal_fige before update or delete or truncate on public.cd_journal for each statement execute function public.cd_journal_fige();

-- Consentement : le code saisi à l'écran est un code de démonstration, comparé dans le navigateur. Le serveur ne
-- vérifie rien : le journal ne doit pas écrire « code à usage unique vérifié ».
create or replace function public.cd_consentement_signer(p jsonb) returns text
language plpgsql security definer set search_path = public, extensions as $$
declare v_d uuid := (p->>'donneur_id')::uuid; v_r uuid := nullif(p->>'reservation_id','')::uuid; v_version text := coalesce(p->>'version','v2026-02'); v_nom text := trim(coalesce(p->>'nom_signe','')); v_region text; v_emp text;
begin
  if not public.cd_est_pro() then raise exception 'non_pro'; end if;
  if length(v_nom) < 3 then raise exception 'nom_manquant'; end if;
  select region into v_region from public.cd_donneurs where id = v_d;
  if v_region is null then raise exception 'donneur_inconnu'; end if;
  v_emp := public.bmb_hash(v_d::text || '|' || v_version || '|' || v_nom || '|' || now()::text);
  insert into public.cd_consentements (region, donneur_id, reservation_id, version, nom_signe, par, empreinte) values (v_region, v_d, v_r, v_version, left(v_nom, 120), public.cd_acteur(), v_emp);
  update public.cd_donneurs set consent_version = v_version, consent_le = now(), maj_le = now() where id = v_d;
  if v_r is not null then update public.cd_reservations set statut = 'questionnaire', maj_le = now() where id = v_r and statut = 'arrive'; end if;
  perform public.cd_journal_ajouter(v_region, 'Consentement signé', left(v_nom, 120) || ' — ' || v_version || ', signature recueillie à l’écran par ' || public.cd_acteur() || ' (démonstration, code non vérifié par le serveur), empreinte ' || left(v_emp, 16));
  return v_emp;
end $$;

-- ---------------------------------------------------------------------------
-- 5. Dépôts publics : freins pour tout le site, comme pour les annonces et les bénévoles
-- Aujourd'hui, une personne qui change d'adresse à chaque envoi dépose sans limite des témoignages, des demandes d'accès
-- (chacune envoie un courriel à l'équipe) et des images dans un espace de stockage public.
-- ---------------------------------------------------------------------------
create or replace function public.bmb_frein_depots() returns trigger
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  execute format('select count(*) from public.%I where cree_le > now() - interval ''1 hour''', tg_table_name) into n;
  if n >= tg_argv[0]::int then raise exception 'depot_sature'; end if;
  return new;
end $$;
drop trigger if exists trg_frein_recits on public.recits;
create trigger trg_frein_recits before insert on public.recits for each row execute function public.bmb_frein_depots('40');
drop trigger if exists trg_frein_demandes on public.demandes_acces;
create trigger trg_frein_demandes before insert on public.demandes_acces for each row execute function public.bmb_frein_depots('60');

create or replace function public.recits_depot_ouvert() returns boolean
language sql stable security definer set search_path = public as $$
  select count(*) < 60 from storage.objects where bucket_id = 'recits' and name like 'propositions/%' and created_at > now() - interval '1 hour'
$$;
grant execute on function public.recits_depot_ouvert() to anon, authenticated;
drop policy if exists "recits_depot" on storage.objects;
create policy "recits_depot" on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'recits' and name ~ '^propositions/[0-9a-f-]{36}\.jpg$' and public.recits_depot_ouvert());

-- Les fonctions internes créées ci-dessus restent fermées, quels que soient les droits par défaut du projet.
revoke execute on function public.cd_journal_empreinte(public.cd_journal), public.cd_journal_ajouter(text, text, text), public.cd_journal_fige(),
  public.bmb_frein_depots(), public.bmb_nouveau_code() from public, anon, authenticated;
revoke execute on function public.cd_journal_verifier(text) from public, anon;
revoke execute on function public.recits_depot_ouvert() from public;

-- À vérifier à la main (lecture seule) :
--   select email, roles, active_le from public.acces where 'developpeur' = any(roles) or role = 'admin';
--   select email, statut, roles, roles_approuves from public.demandes_acces where 'developpeur' = any(roles);
--   select id, quand, action from public.cd_journal where acteur = 'système' order by id;
