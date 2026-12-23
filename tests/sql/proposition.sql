-- Après supabase/propositions/2026-12-23-durcissement.sql
select essai.verifier((select array_agg(proname::text order by proname::text) from pg_proc where pronamespace = 'public'::regnamespace and has_function_privilege('anon', oid, 'execute'))
  = array['annonce_proposer','annonces_publiees','benevole_proposer','cd_evenement','demander_acces','nda_courant','recit_proposer','recits_depot_ouvert','recits_participation','recits_publies'], 'fonctions ouvertes sans compte : liste exacte');
select essai.verifier(not exists (select 1 from information_schema.role_table_grants where table_schema = 'public' and grantee in ('anon','authenticated')), 'aucun droit direct sur les tables');

select essai.compte(null, null); set role anon;
select essai.verifier(essai.erreur('select public.cd_journal_ajouter(''geneve'', ''x'', ''y'')') like 'permission denied%', 'journal fermé sans compte');
select essai.verifier(essai.erreur('select public.demander_acces(''{"email":"b@essai.test","nom":"Test","roles":["developpeur"]}'')') = 'role_invalide', 'espace développeur refusé au formulaire public');
select essai.verifier((public.demander_acces('{"email":"c@essai.test","nom":"Test","roles":["pro","developpeur"]}')->'roles') = '["pro"]', 'les autres espaces restent demandables');
select essai.verifier(essai.reussites($$select public.demander_acces(jsonb_build_object('email','d#@essai.test','nom','Test','role','pro'))$$, 100) < 61, 'demandes d''accès freinées');
select essai.verifier(essai.reussites($$select public.recit_proposer(jsonb_build_object('courriel','d#@essai.test','prenom','ab','titre','abc','texte',repeat('x',50),'role','donneur','commune','Genève','accord_publication',true))$$, 100) between 30 and 40, 'témoignages freinés');
select essai.verifier(essai.reussites($$insert into storage.objects(bucket_id, name) values ('recits', 'propositions/' || gen_random_uuid() || '.jpg')$$, 100) = 60, 'images freinées');
select essai.verifier(essai.erreur('select public.recits_publies()') = '' and essai.erreur('select public.cd_evenement(''{"type":"clic_agenda"}'')') = '', 'lecture publique et compteurs toujours ouverts');
reset role;

select essai.compte(1, 'admin@essai.test'); set role authenticated;
select essai.verifier((public.admin_approuver((select (x->>'id')::uuid from jsonb_array_elements(public.admin_lister_demandes()) x where x->>'email' = 'c@essai.test'))->'roles') = '["pro"]', 'approbation sans liste : espaces demandés');
select essai.verifier((public.admin_approuver((select (x->>'id')::uuid from jsonb_array_elements(public.admin_lister_demandes()) x where x->>'email' = 'c@essai.test'), '{developpeur}')->'roles') = '["developpeur"]', 'un administrateur peut toujours l''attribuer en le cochant');
reset role;

select essai.compte(2, 'pro@essai.test'); set role authenticated;
select public.cd_journaliser('berne', repeat('a', 250), repeat('é', 2000)); select public.cd_journaliser('berne', 'a|b', 'c');
select essai.verifier((public.cd_journal_verifier('berne')->>'ok')::boolean, 'chaîne vérifiable, textes longs compris');
set timezone = 'America/New_York'; set datestyle = 'SQL, DMY';
select essai.verifier((public.cd_journal_verifier('berne')->>'ok')::boolean and (public.cd_journal_verifier('geneve')->>'ok')::boolean, 'vérification indépendante du fuseau, anciennes entrées comprises');
reset timezone; reset datestyle;
select essai.verifier(public.cd_consentement_signer(jsonb_build_object('donneur_id', public.cd_etat('geneve')->'donneurs'->0->>'id', 'nom_signe', 'Test Essai')) ~ '^[0-9a-f]{64}$', 'consentement enregistré');
reset role;
select essai.verifier((select detail like '%code non vérifié par le serveur%' from public.cd_journal order by id desc limit 1), 'le journal dit ce qui a été vérifié');
select essai.verifier(essai.erreur('update public.cd_journal set action = ''x''') = 'journal_en_ecriture_seule' and essai.erreur('delete from public.cd_journal') = 'journal_en_ecriture_seule', 'journal en écriture seule');
alter table public.cd_journal disable trigger trg_cd_journal_fige;
update public.cd_journal set detail = 'modifié' where id = (select max(id) - 1 from public.cd_journal where region = 'berne');
alter table public.cd_journal enable trigger trg_cd_journal_fige;
select essai.compte(2, 'pro@essai.test'); set role authenticated;
select essai.verifier(not (public.cd_journal_verifier('berne')->>'ok')::boolean, 'une modification après coup se voit');
reset role;
select essai.verifier((select bool_and(public.bmb_nouveau_code() ~ '^BMB-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}$') from generate_series(1, 200)), 'codes d''invitation au bon format');
select essai.compte(null, null);
