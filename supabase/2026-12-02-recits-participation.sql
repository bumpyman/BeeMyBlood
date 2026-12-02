-- BeeMyBlood : récits, participation (2 décembre 2026)
-- À exécuter une fois dans Supabase, éditeur SQL, APRÈS 2026-11-27-recits.sql. Le script peut être relancé sans dommage.
--
-- Ajoute un consentement distinct : la personne accepte, ou non, que sa photo figure aussi sur les images
-- de partage du récit (format carré et vertical, pour les réseaux sociaux et les messageries).
-- Sans cet accord, l'image de partage ne montre que le titre, une phrase du récit, le prénom et l'adresse de la page.
--
-- Tant que ce script n'est pas exécuté, la page /recits/ fonctionne : elle n'affiche pas la case
-- correspondante et ne met jamais la photo d'une personne sur une image de partage.
-- La relecture avant publication ne change pas.

alter table public.recits add column if not exists accord_photo_partage boolean not null default false;

-- Proposer un récit : mêmes contrôles qu'avant, plus l'accord de partage de la photo
create or replace function public.recit_proposer(p jsonb) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare
  v_courriel text := lower(trim(coalesce(p->>'courriel','')));
  v_photo text := nullif(trim(coalesce(p->>'photo','')), '');
  v_accord_photo boolean := coalesce((p->>'accord_photo')::boolean, false);
begin
  if v_courriel !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'courriel_invalide'; end if;
  if length(trim(coalesce(p->>'prenom',''))) < 2 then raise exception 'prenom_manquant'; end if;
  if length(trim(coalesce(p->>'titre',''))) < 3 then raise exception 'titre_manquant'; end if;
  if length(trim(coalesce(p->>'texte',''))) < 40 then raise exception 'texte_trop_court'; end if;
  if coalesce(p->>'role','') not in ('receveur','proche','donneur','empeche','soignant','benevole') then raise exception 'role_invalide'; end if;
  if coalesce((p->>'accord_publication')::boolean, false) is not true then raise exception 'accord_manquant'; end if;
  if v_photo is not null and v_photo !~ '^propositions/[0-9a-f-]{36}\.jpg$' then raise exception 'photo_invalide'; end if;
  if v_photo is not null and v_accord_photo is not true then raise exception 'accord_photo_manquant'; end if;
  if (select count(*) from public.recits where courriel = v_courriel and statut = 'en_attente') >= 3 then
    raise exception 'trop_de_propositions';
  end if;
  insert into public.recits (prenom, role, commune, lat, lng, titre, texte, photo_chemin, photo_alt, courriel, accord_publication, accord_photo, accord_photo_partage)
  values (
    left(trim(p->>'prenom'), 40), p->>'role', left(trim(coalesce(p->>'commune','')), 80),
    nullif(p->>'lat','')::double precision, nullif(p->>'lng','')::double precision,
    left(trim(p->>'titre'), 80), left(trim(p->>'texte'), 1200),
    v_photo, left(trim(coalesce(p->>'photo_alt','')), 160), v_courriel,
    true, v_accord_photo,
    v_photo is not null and v_accord_photo and coalesce((p->>'accord_photo_partage')::boolean, false)
  );
  return jsonb_build_object('ok', true);
end $$;

-- Récits publiés : on ajoute photo_partage (vrai seulement si la personne l'a accepté)
create or replace function public.recits_publies() returns jsonb
language sql stable security definer set search_path = public, extensions as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', id, 'prenom', prenom, 'role', role, 'commune', commune, 'lat', lat, 'lng', lng,
    'titre', titre, 'texte', texte, 'photo', photo_chemin, 'photo_alt', photo_alt, 'date', decide_le,
    'photo_partage', (photo_chemin is not null and accord_photo_partage)
  ) order by decide_le desc), '[]'::jsonb)
  from public.recits where statut = 'publie'
$$;

-- Signal lu par la page pour savoir que ce script a été exécuté
create or replace function public.recits_participation() returns jsonb
language sql stable security definer set search_path = public, extensions as $$
  select jsonb_build_object('version', 1)
$$;

revoke all on function public.recit_proposer(jsonb) from public;
revoke all on function public.recits_publies() from public;
revoke all on function public.recits_participation() from public;
grant execute on function public.recit_proposer(jsonb) to anon, authenticated;
grant execute on function public.recits_publies() to anon, authenticated;
grant execute on function public.recits_participation() to anon, authenticated;
