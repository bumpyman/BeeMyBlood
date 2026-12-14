-- BeeMyBlood : traduction des témoignages (14 décembre 2026)
-- À exécuter une fois dans Supabase, éditeur SQL, APRÈS 2026-12-02-recits-participation.sql. Le script peut être relancé sans dommage.
--
-- Chaque témoignage garde son texte original. La colonne « traductions » ajoute, pour les autres langues du site
-- (fr, en, de, it, rm), le titre, le texte et la description de la photo. La colonne « langue » dit dans quelle
-- langue la personne a écrit (celle du site au moment du dépôt, français par défaut).
-- Les traductions sont préparées par le serveur du site (api/traduire-recit.php) quand une personne chargée de la
-- relecture publie un témoignage, ou quand elle clique « Préparer les traductions ». Elle peut les relire ensuite.
--
-- Tant que ce script n'est pas exécuté, la page /recits/ fonctionne : elle affiche les témoignages dans leur langue d'origine.

alter table public.recits add column if not exists langue text not null default 'fr';
alter table public.recits add column if not exists traductions jsonb not null default '{}'::jsonb;
alter table public.recits add column if not exists traduit_le timestamptz;
do $$ begin
  alter table public.recits add constraint recits_langue_valide check (langue in ('fr','en','de','it','rm'));
exception when duplicate_object then null; end $$;

-- Proposer un récit : mêmes contrôles qu'avant, plus la langue dans laquelle la personne écrit
create or replace function public.recit_proposer(p jsonb) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare
  v_courriel text := lower(trim(coalesce(p->>'courriel','')));
  v_photo text := nullif(trim(coalesce(p->>'photo','')), '');
  v_accord_photo boolean := coalesce((p->>'accord_photo')::boolean, false);
  v_langue text := case when p->>'langue' in ('fr','en','de','it','rm') then p->>'langue' else 'fr' end;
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
  insert into public.recits (prenom, role, commune, lat, lng, titre, texte, photo_chemin, photo_alt, courriel, accord_publication, accord_photo, accord_photo_partage, langue)
  values (
    left(trim(p->>'prenom'), 40), p->>'role', left(trim(coalesce(p->>'commune','')), 80),
    nullif(p->>'lat','')::double precision, nullif(p->>'lng','')::double precision,
    left(trim(p->>'titre'), 80), left(trim(p->>'texte'), 1200),
    v_photo, left(trim(coalesce(p->>'photo_alt','')), 160), v_courriel,
    true, v_accord_photo,
    v_photo is not null and v_accord_photo and coalesce((p->>'accord_photo_partage')::boolean, false),
    v_langue
  );
  return jsonb_build_object('ok', true);
end $$;

-- Récits publiés : on ajoute la langue d'origine et les traductions
create or replace function public.recits_publies() returns jsonb
language sql stable security definer set search_path = public, extensions as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', id, 'prenom', prenom, 'role', role, 'commune', commune, 'lat', lat, 'lng', lng,
    'titre', titre, 'texte', texte, 'photo', photo_chemin, 'photo_alt', photo_alt, 'date', decide_le,
    'photo_partage', (photo_chemin is not null and accord_photo_partage),
    'langue', langue, 'traductions', traductions
  ) order by decide_le desc), '[]'::jsonb)
  from public.recits where statut = 'publie'
$$;

-- Enregistrer les traductions d'un récit (personnes chargées de la relecture et administration)
-- p : { "en": { "titre": "...", "texte": "...", "photo_alt": "..." }, "de": {...}, ... }
create or replace function public.recit_traductions_enregistrer(p_id uuid, p jsonb) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare
  v_out jsonb := '{}'::jsonb;
  l text;
  x jsonb;
begin
  if not public.recits_peut_relire() then raise exception 'non_autorise'; end if;
  if jsonb_typeof(p) is distinct from 'object' then raise exception 'traductions_invalides'; end if;
  foreach l in array array['fr','en','de','it','rm'] loop
    x := p->l;
    if x is null then continue; end if;
    if length(trim(coalesce(x->>'titre',''))) < 3 or length(trim(coalesce(x->>'texte',''))) < 40 then raise exception 'traduction_incomplete'; end if;
    v_out := v_out || jsonb_build_object(l, jsonb_build_object(
      'titre', left(trim(x->>'titre'), 120),
      'texte', left(trim(x->>'texte'), 2000),
      'photo_alt', left(trim(coalesce(x->>'photo_alt','')), 240)));
  end loop;
  update public.recits set traductions = v_out, traduit_le = now() where id = p_id;
  if not found then raise exception 'recit_introuvable'; end if;
  return jsonb_build_object('ok', true, 'langues', (select jsonb_agg(k) from jsonb_object_keys(v_out) k));
end $$;

grant execute on function public.recit_proposer(jsonb) to anon, authenticated;
grant execute on function public.recits_publies() to anon, authenticated;
grant execute on function public.recit_traductions_enregistrer(uuid, jsonb) to authenticated;

-- Traductions des deux témoignages publiés au 14 décembre 2026 (préparées et relues par BeeMyBlood ; romanche à faire relire)
update public.recits set traduit_le = now(), traductions = jsonb_build_object(
  'en', jsonb_build_object('titre', $t$Committed to blood donation, even without being able to give$t$, 'photo_alt', '', 'texte', $t$As part of my Bachelor's thesis in Business Information Systems at HEG Geneva, I chose to focus on blood donation, and more specifically on how to encourage young people to donate and to come back regularly.

Over the course of my research, I became aware of how important it is to have sufficient blood reserves and of the need to renew the generations of donors.

One finding struck me in particular: a study carried out in Geneva among 1,219 people who had given blood for the first time shows that almost one person in two did not make a new attempt to donate at the centre during the follow-up period.

So it is not enough simply to encourage people to donate a first time. We also need to think about how to inform them, support them and maintain their commitment over the long term.

Through my work, I am studying how digital tools could help make this process simpler, more accessible and more attractive, while respecting the voluntary nature of donation and everyone's privacy.

Above all, this project has helped me understand that a relatively simple gesture for a$t$),
  'de', jsonb_build_object('titre', $t$Sich für die Blutspende einsetzen, auch ohne selbst spenden zu können$t$, 'photo_alt', '', 'texte', $t$Im Rahmen meiner Bachelorarbeit in Wirtschaftsinformatik an der HEG Genf habe ich mich entschieden, mich mit der Blutspende zu befassen, und insbesondere damit, wie man junge Menschen ermutigen kann, Blut zu spenden und regelmässig wiederzukommen.

Im Laufe meiner Recherchen ist mir bewusst geworden, wie wichtig ausreichende Blutreserven sind und dass die Generationen der Spenderinnen und Spender erneuert werden müssen.

Ein Befund hat mich besonders beeindruckt: Eine in Genf durchgeführte Studie mit 1219 Personen, die zum ersten Mal Blut gespendet hatten, zeigt, dass fast jede zweite Person während des Beobachtungszeitraums keinen neuen Spendeversuch im Zentrum unternommen hat.

Es reicht also nicht, Menschen nur zu einer ersten Spende zu ermutigen. Man muss auch überlegen, wie man sie informiert, begleitet und ihr Engagement langfristig aufrechterhält.

In meiner Arbeit untersuche ich, wie digitale Werkzeuge dazu beitragen könnten, diesen Schritt einfacher, zugänglicher und attraktiver zu machen, unter Wahrung der Freiwilligkeit der Spende und der Vertraulichkeit jeder Person.

Dieses Projekt hat mir vor allem gezeigt, dass eine relativ einfache Geste für eine$t$),
  'it', jsonb_build_object('titre', $t$Impegnarsi per la donazione di sangue, anche senza poter donare$t$, 'photo_alt', '', 'texte', $t$Nell'ambito del mio lavoro di Bachelor in Informatica di gestione alla HEG di Ginevra, ho scelto di occuparmi della donazione di sangue, e più in particolare di come incoraggiare i giovani a donare e a tornare regolarmente.

Nel corso delle mie ricerche, ho preso coscienza dell'importanza di disporre di riserve di sangue sufficienti e della necessità di rinnovare le generazioni di donatori.

Un dato mi ha colpito in particolare: uno studio condotto a Ginevra su 1219 persone che avevano donato il sangue per la prima volta mostra che quasi una persona su due non ha fatto un nuovo tentativo di donazione al centro durante il periodo di osservazione.

Non basta quindi incoraggiare le persone a donare una prima volta. Bisogna anche riflettere su come informarle, accompagnarle e mantenere il loro impegno nel lungo periodo.

Con il mio lavoro, studio come gli strumenti digitali potrebbero contribuire a rendere questo passo più semplice, più accessibile e più attraente, nel rispetto del carattere volontario della donazione e della riservatezza di ciascuno.

Questo progetto mi ha soprattutto permesso di capire che un gesto relativamente semplice per una$t$),
  'rm', jsonb_build_object('titre', $t$S'engaschar per la donaziun da sang, er senza pudair donar$t$, 'photo_alt', '', 'texte', $t$En il rom da mia lavur da bachelor en informatica economica a la HEG da Genevra hai jau decidì da m'occupar da la donaziun da sang, e spezialmain da la dumonda co encuraschar ils giuvens da donar e da turnar regularmain.

Durant mias perscrutaziuns sun jau vegnì conscient da l'impurtanza da disponer da reservas da sang suffizientas e da la necessitad da renovar las generaziuns da donaturas e donaturs.

In resultat m'ha impressiunà spezialmain: in studi fatg a Genevra cun 1219 persunas che avevan donà sang per l'emprima giada mussa che bunamain mintga segunda persuna n'ha betg fatg ina nova emprova da donar al center durant il temp d'observaziun.

I na basta pia betg mo d'encuraschar las persunas da donar l'emprima giada. Igl è er necessari da reflectar co infurmar ellas, co accumpagnar ellas e co mantegnair lur engaschament a lunga vista.

Cun mia lavur examinesch jau co ils instruments digitals pudessan gidar a far quest pass pli simpel, pli accessibel e pli attractiv, cun respectar il caracter voluntar da la donaziun e la confidenzialitad da mintgin.

Quest project m'ha surtut gidà a chapir ch'in gest relativamain simpel per ina$t$)
) where id = '6cb4ac26-061f-4248-ba57-5dadce440ee1';

update public.recits set traduit_le = now(), traductions = jsonb_build_object(
  'en', jsonb_build_object('titre', $t$Saved at the last minute thanks to donors, I was able to finish my studies$t$, 'photo_alt', $t$Photo with the nursing team just after the exchange transfusion and just before my final thesis exam$t$, 'texte', $t$All summer there was a shortage and it was impossible to get a transfusion. I was really not well: pain, fatigue, hard to stay focused because of my chronic anaemia, and I had to sit my final diploma exam at the beginning of September.

It was very stressful, I had to give everything, but at the last minute enough donors were able to come and share a piece of their life with me, so I could go to the transfusion centre in the morning and receive a few units, unfortunately not as many as needed, but better than nothing.

It gave me a boost, I was able to sit my exam, I got my diploma, and it spared me a long hospital stay and an academic and professional failure.

Thank you so much, it literally changed the course of my life, but also that of my loved ones and my family, and it simply allowed me to live. I wish donors realised how extremely useful they are!$t$),
  'de', jsonb_build_object('titre', $t$In letzter Minute gerettet dank der Spenderinnen und Spender: Ich konnte mein Studium abschliessen$t$, 'photo_alt', $t$Foto mit dem Pflegeteam direkt nach der Austauschtransfusion und kurz vor meiner Abschlussprüfung$t$, 'texte', $t$Den ganzen Sommer über herrschte Mangel, und eine Transfusion war unmöglich. Mir ging es wirklich nicht gut: Schmerzen, Müdigkeit, wegen meiner chronischen Anämie konnte ich mich kaum konzentrieren, und Anfang September musste ich meine Diplom-Abschlussprüfung ablegen.

Es war sehr belastend, ich musste alles geben, aber in letzter Minute konnten genug Spenderinnen und Spender kommen und ein Stück ihres Lebens mit mir teilen. So konnte ich am Morgen ins Blutspendezentrum gehen und ein paar Beutel erhalten, leider nicht so viele wie nötig, aber besser als nichts.

Das hat mir neuen Schwung gegeben, ich konnte meine Prüfung ablegen, habe mein Diplom bekommen, und es hat mir einen langen Spitalaufenthalt und ein schulisches und berufliches Scheitern erspart.

Tausend Dank, das hat buchstäblich den Lauf meines Lebens verändert, aber auch den meiner Angehörigen und meiner Familie, und es hat mir ganz einfach ermöglicht zu leben. Ich wünschte, die Spenderinnen und Spender würden merken, wie unglaublich wichtig sie sind!$t$),
  'it', jsonb_build_object('titre', $t$Salvato all'ultimo momento grazie ai donatori e alle donatrici, ho potuto finire gli studi$t$, 'photo_alt', $t$Foto con l'équipe infermieristica subito dopo lo scambio trasfusionale e poco prima dell'esame finale di tesi$t$, 'texte', $t$Per tutta l'estate c'è stata carenza ed era impossibile ricevere una trasfusione. Non stavo davvero bene: dolori, stanchezza, difficoltà a restare concentrato a causa della mia anemia cronica, e all'inizio di settembre dovevo sostenere l'esame finale di diploma.

È stato molto stressante, ho dovuto dare tutto, ma all'ultimo momento abbastanza donatori e donatrici sono potuti venire a condividere con me un pezzo della loro vita. Così la mattina sono potuto andare al centro trasfusionale e ricevere qualche sacca, purtroppo non quante ne servivano, ma meglio di niente.

Mi ha ridato la carica, ho potuto sostenere l'esame, ho ottenuto il diploma e mi ha evitato un lungo ricovero e un fallimento scolastico e professionale.

Grazie infinite, ha letteralmente cambiato il corso della mia vita, ma anche quella dei miei cari e della mia famiglia, e mi ha permesso semplicemente di vivere. Vorrei che i donatori e le donatrici si rendessero conto di quanto siano estremamente utili!$t$),
  'rm', jsonb_build_object('titre', $t$Salvà en l'ultim mument grazia a las donaturas e als donaturs, hai jau pudì terminar mes studis$t$, 'photo_alt', $t$Foto cun il team da tgira directamain suenter la transfusiun da barat e curt avant mes examen final da la lavur da diplom$t$, 'texte', $t$Tut la stad hai i dà ina mancanza da sang ed i era impussibel d'obtegnair ina transfusiun. Jau na steva betg bain: dolurs, stanchentscha, i m'era grev da restar concentrà pervia da mia anemia cronica, ed al cumenzament da settember stueva jau far mes examen final da diplom.

Quai era fitg stressant, jau hai stuì dar tut, ma en l'ultim mument han avunda donaturas e donaturs pudì vegnir a parter cun mai in toc da lur vita. Uschia hai jau pudì ir la damaun al center da transfusiun e retschaiver insaquants satgs, deplorablamain betg uschè blers sco necessari, ma meglier che nagut.

Quai m'ha dà nova forza, jau hai pudì far mes examen, hai survegnì mes diplom e quai m'ha spargnà in lung sogiurn a l'ospital ed in insuccess scolastic e professiunal.

Grazia fitg, quai ha midà literalmain il curs da mia vita, ma er quel da mes cars e da mia famiglia, e quai m'ha simplamain permess da viver. Jau giavischass che las donaturas ed ils donaturs s'accorschessan quant extremamain nizzaivels ch'els èn!$t$)
) where id = '260e5849-82d0-436a-9592-a815c86b6d40';
