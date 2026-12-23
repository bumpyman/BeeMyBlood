-- État en service : défauts constatés. Ces assertions décrivent un défaut ; elles échoueront quand il sera corrigé
-- dans les scripts de supabase/, et ce fichier sera alors à supprimer.
select essai.compte(null, null); set role anon;
select essai.verifier(essai.erreur('select public.cd_journal_ajouter(''geneve'', ''Consentement signé'', ''faux'')') = '', 'CONSTAT : une personne sans compte écrit dans le journal d''audit');
select essai.verifier(essai.erreur('select public.cd_semer_demo(''jura'')') = '', 'CONSTAT : une personne sans compte sème la démonstration');
select essai.verifier((public.demander_acces('{"email":"a@essai.test","nom":"Test","roles":["developpeur"]}')->'roles') = '["developpeur"]', 'CONSTAT : le formulaire public accepte l''espace développeur');
select essai.verifier(essai.reussites($$insert into storage.objects(bucket_id, name) values ('recits', 'propositions/' || gen_random_uuid() || '.jpg')$$, 200) = 200, 'CONSTAT : dépôt d''images sans limite');
reset role;
select essai.compte(1, 'admin@essai.test'); set role authenticated;
select essai.verifier((public.admin_approuver((public.admin_lister_demandes()->0->>'id')::uuid)->'roles') = '["developpeur"]', 'CONSTAT : une approbation sans liste accorde tous les droits');
reset role;
select essai.compte(2, 'pro@essai.test'); set role authenticated;
select public.cd_journaliser('berne', repeat('a', 250), 'd'); reset role;
select essai.verifier((select hash <> public.bmb_hash(prev_hash||'|'||quand::text||'|'||acteur||'|'||action||'|'||detail) from public.cd_journal where region = 'berne' order by id desc limit 1), 'CONSTAT : une entrée longue du journal ne se vérifie pas');
select essai.compte(null, null);
