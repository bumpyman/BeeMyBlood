-- ============================================================================
-- BeeMyBlood — courriels de validation
-- À coller tel quel dans Supabase > SQL Editor, APRÈS 2026-09-09-notification-demandes.sql. Rejouable.
-- Aucune valeur à remplacer : le secret déjà saisi pour les demandes d'accès est repris automatiquement.
--
-- 1. Un courriel part vers l'équipe à chaque témoignage, annonce d'entraide et audit déposé
--    (même mécanisme que pour les demandes d'accès : pg_net appelle https://beemyblood.ch/api/notif.php).
--    Si l'appel échoue, le dépôt est quand même enregistré.
-- 2. La date d'envoi du courriel de confirmation est notée sur chaque demande d'accès approuvée.
-- ============================================================================

create extension if not exists pg_net with schema extensions;

-- ---------- Réglages privés (lus seulement par les fonctions ci-dessous) ----------
create table if not exists public.bmb_reglages (
  cle text primary key,
  valeur text not null
);
alter table public.bmb_reglages enable row level security;
-- Aucune politique : personne ne lit cette table depuis le site.
revoke all on table public.bmb_reglages from anon, authenticated;

-- Reprend le secret partagé avec api/notif.php là où il a déjà été saisi (fonction bmb_notifier_demande)
do $bloc$
declare v text;
begin
  select substring(p.prosrc from $motif$'X-BMB-Secret',\s*'([^']+)'$motif$) into v
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
   where n.nspname = 'public' and p.proname = 'bmb_notifier_demande'
   limit 1;
  if v is not null and v <> '__SECRET__' then
    insert into public.bmb_reglages (cle, valeur) values ('notif_secret', v)
    on conflict (cle) do update set valeur = excluded.valeur;
  end if;
  if not exists (select 1 from public.bmb_reglages where cle = 'notif_secret') then
    raise notice 'Secret introuvable : collez d''abord 2026-09-09-notification-demandes.sql avec la valeur de notif_secret, puis relancez ce script.';
  end if;
end
$bloc$;

-- ---------- Appel commun vers api/notif.php ----------
create or replace function public.bmb_notifier(p_corps jsonb) returns void
language plpgsql security definer set search_path = public, extensions as $$
declare v_secret text;
begin
  select valeur into v_secret from public.bmb_reglages where cle = 'notif_secret';
  if v_secret is null then return; end if;
  perform net.http_post(
    url     => 'https://beemyblood.ch/api/notif.php',
    headers => jsonb_build_object('Content-Type', 'application/json', 'X-BMB-Secret', v_secret),
    body    => p_corps,
    timeout_milliseconds => 8000
  );
exception when others then
  -- Un courriel qui ne part pas ne doit jamais empêcher un dépôt
  null;
end $$;
revoke all on function public.bmb_notifier(jsonb) from public, anon, authenticated;

-- ---------- Témoignages ----------
create or replace function public.bmb_notifier_recit() returns trigger
language plpgsql security definer set search_path = public, extensions as $$
begin
  perform public.bmb_notifier(jsonb_build_object(
    'type', 'recit', 'id', new.id, 'cree_le', new.cree_le,
    'prenom', new.prenom, 'role', new.role, 'commune', new.commune, 'courriel', new.courriel,
    'titre', new.titre, 'texte', new.texte,
    'photo_chemin', new.photo_chemin, 'photo_alt', new.photo_alt,
    'accord_publication', new.accord_publication, 'accord_photo', new.accord_photo,
    'accord_photo_partage', (to_jsonb(new) -> 'accord_photo_partage'),
    'en_attente', (select count(*) from public.recits where statut = 'en_attente')));
  return new;
end $$;

drop trigger if exists trg_bmb_notifier_recit on public.recits;
create trigger trg_bmb_notifier_recit
  after insert on public.recits
  for each row execute function public.bmb_notifier_recit();

-- ---------- Annonces d'entraide ----------
create or replace function public.bmb_notifier_annonce() returns trigger
language plpgsql security definer set search_path = public, extensions as $$
begin
  perform public.bmb_notifier(jsonb_build_object(
    'type', 'annonce', 'id', new.id, 'cree_le', new.cree_le,
    'genre', new.type, 'titre', new.titre, 'texte', new.texte, 'organisation', new.organisation,
    'canton', new.canton, 'commune', new.commune, 'debut', new.debut, 'fin', new.fin,
    'lien', new.lien, 'contact', new.contact, 'courriel', new.courriel,
    'en_attente', (select count(*) from public.annonces where statut = 'en_attente')));
  return new;
end $$;

drop trigger if exists trg_bmb_notifier_annonce on public.annonces;
create trigger trg_bmb_notifier_annonce
  after insert on public.annonces
  for each row execute function public.bmb_notifier_annonce();

-- ---------- Audits de commune ----------
create or replace function public.bmb_notifier_audit() returns trigger
language plpgsql security definer set search_path = public, extensions as $$
begin
  perform public.bmb_notifier(jsonb_build_object(
    'type', 'audit', 'id', new.id, 'cree_le', new.recu_le,
    'commune', new.commune, 'canton', new.canton, 'date_rencontre', new.date_rencontre,
    'version_grille', new.version_grille, 'courriel', new.courriel));
  return new;
end $$;

drop trigger if exists trg_bmb_notifier_audit on public.audits;
create trigger trg_bmb_notifier_audit
  after insert on public.audits
  for each row execute function public.bmb_notifier_audit();

revoke all on function public.bmb_notifier_recit(), public.bmb_notifier_annonce(), public.bmb_notifier_audit() from public, anon, authenticated;

-- ---------- Trace du courriel de confirmation d'une demande d'accès ----------
alter table public.demandes_acces add column if not exists confirmation_envoyee_le timestamptz;
alter table public.demandes_acces add column if not exists confirmation_voie text;

-- p_voie : 'site' (envoyé par api/confirmation.php depuis l'adresse du site) ou 'personnel' (brouillon ouvert dans le logiciel de courriel)
create or replace function public.admin_confirmation_envoyee(p_id uuid, p_voie text default 'site') returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
begin
  if not public.est_admin() then raise exception 'non_admin'; end if;
  update public.demandes_acces
     set confirmation_envoyee_le = now(),
         confirmation_voie = case when p_voie in ('site', 'personnel') then p_voie else 'site' end
   where id = p_id;
  return jsonb_build_object('ok', found);
end $$;

revoke all on function public.admin_confirmation_envoyee(uuid, text) from public, anon;
grant execute on function public.admin_confirmation_envoyee(uuid, text) to authenticated;

-- Vérification après un dépôt d'essai : les appels et leurs réponses restent visibles quelques heures
-- select id, created, status_code, content from net._http_response order by id desc limit 5;
