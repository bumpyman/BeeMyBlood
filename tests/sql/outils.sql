-- Assertions communes. Chaque échec arrête le script (ON_ERROR_STOP).
create schema essai;
grant usage on schema essai to anon, authenticated;
create function essai.verifier(p_ok boolean, p_nom text) returns void language plpgsql as $$
begin if p_ok is not true then raise exception 'ÉCHEC : %', p_nom; end if; raise notice 'ok : %', p_nom; end $$;
-- exécute une requête et rend le message d'erreur ('' si elle réussit)
create function essai.erreur(p_sql text) returns text language plpgsql as $$
begin execute p_sql; return ''; exception when others then return sqlerrm; end $$;
-- nombre de lignes visibles d'une table, -1 si la lecture est refusée
create function essai.lignes(p_table text) returns int language plpgsql as $$
declare n int; begin execute 'select count(*) from ' || p_table into n; return n; exception when insufficient_privilege then return -1; end $$;
-- nombre de succès de p_n exécutions
create function essai.reussites(p_sql text, p_n int) returns int language plpgsql as $$
declare k int := 0; begin for i in 1..p_n loop begin execute replace(p_sql, '#', i::text); k := k + 1; exception when others then null; end; end loop; return k; end $$;
create function essai.compte(p_uid int, p_email text) returns void language sql as $$
  select set_config('request.jwt.claims', case when p_uid is null then '' else json_build_object('sub', '00000000-0000-0000-0000-00000000000' || p_uid, 'email', p_email)::text end, false) $$;
grant execute on all functions in schema essai to anon, authenticated;
insert into auth.users(id, email) values ('00000000-0000-0000-0000-000000000001','admin@essai.test'),('00000000-0000-0000-0000-000000000002','pro@essai.test'),('00000000-0000-0000-0000-000000000003','donneur@essai.test');
insert into public.admins(email) values ('admin@essai.test');
insert into public.acces(user_id, email, nom, role, roles) values ('00000000-0000-0000-0000-000000000002','pro@essai.test','Pro','pro','{pro}'),('00000000-0000-0000-0000-000000000003','donneur@essai.test','Donneur','donneur','{donneur}');
insert into public.recits(prenom, role, commune, titre, texte, courriel) values ('Test','donneur','Genève','Titre','Texte','prive@essai.test');
