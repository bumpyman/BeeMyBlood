-- BeeMyBlood : témoignages, correction par l'équipe de relecture (page /recits/relecture/)
-- À exécuter une fois dans Supabase, éditeur SQL, APRÈS 2026-11-27-recits.sql et 2026-12-02-recits-participation.sql.
-- Le script peut être relancé sans dommage.
--
-- Une personne chargée de la relecture (compte admin ou adresse inscrite dans recits_relecteurs) peut corriger
-- un témoignage en attente ou publié : titre, texte, prénom ou pseudonyme, commune, lien avec le don, photo
-- (ajout, remplacement, retrait) et description de la photo, accord pour les images de partage.
-- Tout changement du titre, du texte, de la photo ou de l'accord de partage demande que la personne ait donné son accord :
-- la page le fait confirmer par une case, la fonction le vérifie.
-- Chaque correction est inscrite dans un journal (qui, quand, quels champs, ancienne et nouvelle valeur),
-- lisible par les comptes admin seulement.
--
-- Tant que ce script n'est pas exécuté, la page de relecture n'affiche pas le bouton « Modifier » :
-- elle détecte la fonction recits_relecture_options().

alter table public.recits add column if not exists accord_photo_partage boolean not null default false;

create table if not exists public.recits_modifications (
  id bigint generated always as identity primary key,
  recit_id uuid not null references public.recits(id) on delete cascade,
  modifie_le timestamptz not null default now(),
  modifie_par text not null,
  champs text[] not null,
  avant jsonb not null,
  apres jsonb not null,
  accord_personne boolean not null default false,
  note text check (note is null or char_length(note) <= 400)
);
alter table public.recits_modifications enable row level security;
-- Aucune politique : le journal n'est lu et écrit que par les fonctions ci-dessous.
revoke all on table public.recits_modifications from anon, authenticated;
create index if not exists recits_modifications_recit_idx on public.recits_modifications (recit_id, modifie_le desc);

-- ---------------------------------------------------------------------------
-- Signal lu par la page de relecture : la correction est possible
-- ---------------------------------------------------------------------------
create or replace function public.recits_relecture_options() returns jsonb
language sql stable security definer set search_path = public, extensions as $$
  select case when public.recits_peut_relire()
    then jsonb_build_object('modifier', true, 'accord_photo_partage', true, 'version', 1)
    else null end
$$;

-- ---------------------------------------------------------------------------
-- Relecture : corriger un témoignage
-- p : { titre, texte, prenom, commune, lat, lng, role, photo (chemin, ou null pour retirer), photo_alt,
--       accord_photo_partage, accord_personne, note }. Un champ absent de p ne change pas.
-- ---------------------------------------------------------------------------
create or replace function public.recit_modifier(p_id uuid, p jsonb) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare
  r public.recits%rowtype;
  n public.recits%rowtype;
  v_champs text[] := '{}';
  v_avant jsonb := '{}';
  v_apres jsonb := '{}';
  v_accord boolean := coalesce((p->>'accord_personne')::boolean, false);
  v_photo text;
  v_note text := nullif(left(trim(coalesce(p->>'note','')), 400), '');
begin
  if not public.recits_peut_relire() then raise exception 'non_autorise'; end if;
  if jsonb_typeof(p) is distinct from 'object' or octet_length(p::text) > 6000 then raise exception 'trop_long'; end if;
  select * into r from public.recits where id = p_id for update;
  if not found then raise exception 'introuvable'; end if;
  n := r;

  -- Mêmes contrôles de taille que le dépôt (recit_proposer)
  if p ? 'titre' then
    n.titre := left(trim(coalesce(p->>'titre','')), 80);
    if char_length(n.titre) < 3 then raise exception 'titre_manquant'; end if;
  end if;
  if p ? 'texte' then
    if char_length(trim(coalesce(p->>'texte',''))) > 1200 then raise exception 'texte_trop_long'; end if;
    n.texte := trim(coalesce(p->>'texte',''));
    if char_length(n.texte) < 40 then raise exception 'texte_trop_court'; end if;
  end if;
  if p ? 'prenom' then
    n.prenom := left(trim(coalesce(p->>'prenom','')), 40);
    if char_length(n.prenom) < 2 then raise exception 'prenom_manquant'; end if;
  end if;
  if p ? 'commune' then
    n.commune := left(trim(coalesce(p->>'commune','')), 80);
    if char_length(n.commune) < 1 then raise exception 'commune_manquante'; end if;
    begin
      n.lat := nullif(p->>'lat','')::double precision;
      n.lng := nullif(p->>'lng','')::double precision;
    exception when others then raise exception 'commune_manquante';
    end;
  end if;
  if p ? 'role' then
    if coalesce(p->>'role','') not in ('receveur','proche','donneur','empeche','soignant','benevole') then raise exception 'role_invalide'; end if;
    n.role := p->>'role';
  end if;
  if p ? 'photo' then
    v_photo := nullif(trim(coalesce(p->>'photo','')), '');
    if v_photo is not null and v_photo !~ '^(propositions|relecture)/[0-9a-f-]{36}\.jpg$' then raise exception 'photo_invalide'; end if;
    n.photo_chemin := v_photo;
    if v_photo is null then
      n.photo_alt := null; n.accord_photo := false; n.accord_photo_partage := false;
    elsif v_photo is distinct from r.photo_chemin then
      n.accord_photo := true;   -- l'accord de la personne est confirmé par accord_personne, contrôlé plus bas
    end if;
  end if;
  if p ? 'photo_alt' and n.photo_chemin is not null then
    n.photo_alt := left(trim(coalesce(p->>'photo_alt','')), 160);
  end if;
  if n.photo_chemin is not null and char_length(coalesce(n.photo_alt,'')) < 3 then raise exception 'description_photo_manquante'; end if;
  if p ? 'accord_photo_partage' then
    n.accord_photo_partage := n.photo_chemin is not null and coalesce((p->>'accord_photo_partage')::boolean, false);
  end if;

  -- Champs changés
  if n.titre is distinct from r.titre then v_champs := array_append(v_champs, 'titre'); v_avant := v_avant || jsonb_build_object('titre', r.titre); v_apres := v_apres || jsonb_build_object('titre', n.titre); end if;
  if n.texte is distinct from r.texte then v_champs := array_append(v_champs, 'texte'); v_avant := v_avant || jsonb_build_object('texte', r.texte); v_apres := v_apres || jsonb_build_object('texte', n.texte); end if;
  if n.prenom is distinct from r.prenom then v_champs := array_append(v_champs, 'prenom'); v_avant := v_avant || jsonb_build_object('prenom', r.prenom); v_apres := v_apres || jsonb_build_object('prenom', n.prenom); end if;
  if n.commune is distinct from r.commune then v_champs := array_append(v_champs, 'commune'); v_avant := v_avant || jsonb_build_object('commune', r.commune, 'lat', r.lat, 'lng', r.lng); v_apres := v_apres || jsonb_build_object('commune', n.commune, 'lat', n.lat, 'lng', n.lng); end if;
  if n.role is distinct from r.role then v_champs := array_append(v_champs, 'role'); v_avant := v_avant || jsonb_build_object('role', r.role); v_apres := v_apres || jsonb_build_object('role', n.role); end if;
  if n.photo_chemin is distinct from r.photo_chemin then v_champs := array_append(v_champs, 'photo'); v_avant := v_avant || jsonb_build_object('photo', r.photo_chemin); v_apres := v_apres || jsonb_build_object('photo', n.photo_chemin); end if;
  if n.photo_alt is distinct from r.photo_alt then v_champs := array_append(v_champs, 'photo_alt'); v_avant := v_avant || jsonb_build_object('photo_alt', r.photo_alt); v_apres := v_apres || jsonb_build_object('photo_alt', n.photo_alt); end if;
  if n.accord_photo_partage is distinct from r.accord_photo_partage then v_champs := array_append(v_champs, 'accord_photo_partage'); v_avant := v_avant || jsonb_build_object('accord_photo_partage', r.accord_photo_partage); v_apres := v_apres || jsonb_build_object('accord_photo_partage', n.accord_photo_partage); end if;

  if cardinality(v_champs) = 0 and v_note is null then return jsonb_build_object('ok', true, 'champs', '[]'::jsonb); end if;
  -- Le titre, le texte, la photo et l'accord de partage ne changent qu'avec l'accord de la personne
  if v_champs && array['titre','texte','photo','accord_photo_partage']::text[] and not v_accord then raise exception 'accord_personne_manquant'; end if;

  update public.recits set
    titre = n.titre, texte = n.texte, prenom = n.prenom, commune = n.commune, lat = n.lat, lng = n.lng, role = n.role,
    photo_chemin = n.photo_chemin, photo_alt = n.photo_alt, accord_photo = n.accord_photo, accord_photo_partage = n.accord_photo_partage,
    note = coalesce(v_note, r.note)
  where id = p_id;

  insert into public.recits_modifications (recit_id, modifie_par, champs, avant, apres, accord_personne, note)
  values (p_id, public.bmb_email_courant(), v_champs, v_avant, v_apres, v_accord, v_note);

  return jsonb_build_object('ok', true, 'champs', to_jsonb(v_champs), 'ancienne_photo',
    case when n.photo_chemin is distinct from r.photo_chemin then r.photo_chemin else null end);
end $$;

-- ---------------------------------------------------------------------------
-- Admin : journal des corrections (toutes, ou celles d'un témoignage)
-- ---------------------------------------------------------------------------
create or replace function public.admin_recits_modifications(p_recit uuid default null) returns jsonb
language sql stable security definer set search_path = public, extensions as $$
  select case when public.est_admin()
    then coalesce(jsonb_agg(jsonb_build_object(
      'id', m.id, 'recit_id', m.recit_id, 'titre', r.titre, 'modifie_le', m.modifie_le, 'modifie_par', m.modifie_par,
      'champs', m.champs, 'avant', m.avant, 'apres', m.apres, 'accord_personne', m.accord_personne, 'note', m.note
    ) order by m.modifie_le desc), '[]'::jsonb)
    else null end
  from public.recits_modifications m join public.recits r on r.id = m.recit_id
  where p_recit is null or m.recit_id = p_recit
$$;

revoke all on function public.recits_relecture_options() from public;
revoke all on function public.recit_modifier(uuid, jsonb) from public;
revoke all on function public.admin_recits_modifications(uuid) from public;
grant execute on function public.recits_relecture_options() to authenticated;
grant execute on function public.recit_modifier(uuid, jsonb) to authenticated;
grant execute on function public.admin_recits_modifications(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- Photos ajoutées ou remplacées par la relecture : dossier relecture/ de l'espace « recits »
-- Même réduction et même réencodage JPEG dans le navigateur que pour le dépôt (métadonnées retirées).
-- La suppression d'une ancienne photo reste couverte par la politique recits_suppression_admin.
-- ---------------------------------------------------------------------------
drop policy if exists "recits_relecture_photo" on storage.objects;
create policy "recits_relecture_photo" on storage.objects for insert to authenticated
  with check (bucket_id = 'recits' and name ~ '^relecture/[0-9a-f-]{36}\.jpg$' and public.recits_peut_relire());
