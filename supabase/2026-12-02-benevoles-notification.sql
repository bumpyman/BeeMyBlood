-- ============================================================================
-- BeeMyBlood — courriel à l'équipe à chaque nouvelle candidature de bénévole
-- Facultatif. À coller dans Supabase > SQL Editor APRÈS 2026-12-02-benevoles.sql. Rejouable.
-- Même mécanisme que 2026-09-09-notification-demandes.sql : chaque insertion dans benevoles
-- appelle https://beemyblood.ch/api/notif.php (pg_net, appel asynchrone), qui envoie le courriel
-- à 'admin_email' de config.php. Remplacez __SECRET__ par la valeur de 'notif_secret' dans config.php
-- (la même que pour les demandes d'accès). Si l'appel échoue, la candidature est quand même enregistrée.
-- ============================================================================

create extension if not exists pg_net with schema extensions;

create or replace function public.bmb_notifier_benevole() returns trigger
language plpgsql security definer set search_path = public, extensions as $$
begin
  perform net.http_post(
    url     => 'https://beemyblood.ch/api/notif.php',
    headers => jsonb_build_object('Content-Type', 'application/json', 'X-BMB-Secret', '__SECRET__'),
    body    => jsonb_build_object(
      'type', 'benevole', 'id', new.id, 'nom', new.nom, 'email', new.courriel,
      'region', new.region, 'roles', to_jsonb(new.roles), 'autre', new.autre,
      'temps', new.temps, 'disponibilite', new.disponibilite, 'message', new.message,
      'langue', new.langue, 'cree_le', new.cree_le),
    timeout_milliseconds => 8000
  );
  return new;
end $$;

drop trigger if exists trg_bmb_notifier_benevole on public.benevoles;
create trigger trg_bmb_notifier_benevole
  after insert on public.benevoles
  for each row execute function public.bmb_notifier_benevole();

-- Vérification après un test : les appels et leurs réponses sont visibles pendant quelques heures
-- select id, created, status_code, content from net._http_response order by id desc limit 5;
