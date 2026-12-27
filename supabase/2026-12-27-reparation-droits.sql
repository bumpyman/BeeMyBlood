-- BeeMyBlood : réparation, à lancer dans Supabase > SQL Editor (27 décembre 2026).
-- Le durcissement a refermé deux fonctions ajoutées en décembre, que le site emploie :
--   1. la trace de l'envoi du courriel de confirmation, dans l'administration ;
--   2. l'enregistrement des traductions d'un témoignage.
-- Ce script rouvre ces deux fonctions, pour les personnes connectées seulement. Il se rejoue sans risque.
grant execute on function public.admin_confirmation_envoyee(uuid, text) to authenticated;
grant execute on function public.recit_traductions_enregistrer(uuid, jsonb) to authenticated;

-- Contrôle : les quatre valeurs doivent être true, true, false, false.
select has_function_privilege('authenticated', 'public.admin_confirmation_envoyee(uuid, text)', 'execute') as confirmation_connecte,
       has_function_privilege('authenticated', 'public.recit_traductions_enregistrer(uuid, jsonb)', 'execute') as traduction_connecte,
       has_function_privilege('anon', 'public.admin_confirmation_envoyee(uuid, text)', 'execute') as confirmation_sans_compte,
       has_function_privilege('anon', 'public.recit_traductions_enregistrer(uuid, jsonb)', 'execute') as traduction_sans_compte;
