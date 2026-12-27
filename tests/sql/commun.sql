-- Règles qui doivent tenir avec les scripts en service comme avec la proposition.
select essai.verifier(not exists (select 1 from pg_class where relnamespace = 'public'::regnamespace and relkind = 'r' and not relrowsecurity), 'RLS active sur toutes les tables');
select essai.verifier(not exists (select 1 from pg_policies where schemaname = 'public'), 'aucune politique n''ouvre une table du schéma public');
select essai.verifier(not exists (select 1 from pg_proc where pronamespace = 'public'::regnamespace and prosecdef and not coalesce(array_to_string(proconfig, ',') like '%search_path=%', false)), 'search_path fixé sur chaque fonction security definer');

select essai.compte(null, null); set role anon;
select essai.verifier(essai.lignes('public.recits') <= 0 and essai.lignes('public.admins') <= 0 and essai.lignes('public.acces') <= 0, 'anonyme : tables illisibles (témoignages, administrateurs, accès)');
select essai.verifier(essai.erreur('select public.cd_etat(''geneve'')') <> '', 'anonyme : dossiers des donneurs refusés');
select essai.verifier(essai.erreur('select public.cd_donneur_enregistrer(''{"region":"geneve","nom":"a","prenom":"b"}'')') <> '', 'anonyme : écriture d''un dossier refusée');
reset role;

select essai.compte(3, 'donneur@essai.test'); set role authenticated;
select essai.verifier(essai.erreur('select public.cd_etat(''geneve'')') = 'non_pro', 'compte donneur : portail professionnel refusé');
select essai.verifier(public.cd_exporter('geneve', '2000-01-01', '2100-01-01') is null, 'compte donneur : export refusé');
select essai.verifier(public.admin_tableau() is null and public.admin_lister_demandes() is null and public.admin_benevoles() is null and public.recits_relecture_lister() is null, 'compte donneur : listes d''administration vides');
select essai.verifier(essai.erreur('select public.admin_approuver(gen_random_uuid())') = 'non_admin', 'compte donneur : approbation refusée');
select essai.verifier(essai.erreur('select public.admin_relecteur_ajouter(''donneur@essai.test'')') = 'non_admin', 'compte donneur : ne se désigne pas relecteur');
select public.profil_enregistrer('donneur', '{"groupe":"O−"}');
reset role;
select essai.compte(2, 'pro@essai.test'); set role authenticated;
select essai.verifier(public.profil_lire('donneur') is null, 'profil de santé : illisible par un autre compte, même professionnel');
select essai.verifier((public.cd_etat('geneve')->>'region') = 'geneve', 'compte professionnel : portail ouvert');
reset role;
select essai.compte(3, 'donneur@essai.test'); set role authenticated;
select essai.verifier(public.profil_lire('donneur')->>'groupe' = 'O−', 'profil de santé : lisible par sa propriétaire');
reset role; select essai.compte(null, null);
