/* BeeBot : discussion, réponses locales de secours. */
// Les consignes de BeeBot et les critères du don sont côté serveur : donor/api.php inclut le condensé
// des Prescriptions de Transfusion CRS Suisse (api/condense-prescriptions.json). Les réponses locales
// ci-dessous ne servent que si le serveur ne répond pas ; elles suivent le même condensé.

const KB=[
  {demo:true,keys:['groupe','mon groupe','b+','b positif','quel groupe','phénotype','phenotype','duffy','rare'],r:`Tu es <span class="hl">B positif (B+)</span> avec un phénotype étendu rare ! 🧬<br><br>Le plus remarquable : ton profil <strong style="color:var(--gold)">Duffy négatif Fy(a−b−)</strong> est présent chez &lt;1% des donneurs en Suisse. Il est essentiel pour les personnes vivant avec une drépanocytose qui reçoivent des transfusions régulières et développent des anticorps.<br><br>Ton phénotype complet :<br><span style="font-family:monospace;font-size:14px">Rh: D+ C− c+ E− e+ · Kell: K− k+<br>Duffy: Fy(a−b−) ★ · Kidd: Jk(a+b−)<br>MNS: M+N−S−s+ · Lewis: Le(a−b−)</span><br><br>En Suisse romande, ~30 donneurs ont un profil compatible. <strong>Tu es l'un d'eux.</strong> 👑`},
  {keys:['peur','aiguille','aiguilles','anxi','stress','angoiss'],r:`C'est très courant, t'inquiète pas ! 💛 Dis-le à l'infirmier·ère dès ton arrivée : il·elle a l'habitude d'accompagner les personnes qui ont peur des aiguilles. La piqûre ne dure qu'un instant et le prélèvement environ 10 minutes. BeeMyBlood™ teste aussi un <span class="hl">casque de réalité virtuelle</span> pour se détendre pendant le don ; c'est un projet en cours. 🥽`},
  {keys:['éligible','eligible','puis-je','je peux donner','conditions','critère'],r:`Les conditions de base : avoir entre 18 et 65 ans (un premier don à 60 ans ou plus demande l'accord d'un médecin), peser 50 kg au moins et se sentir en bonne santé. Il y a ensuite des délais temporaires (voyage, médicaments, tatouage...). Fais le <a href="#" onclick="go('eligibilite');return false" style="color:var(--gold)">test d'éligibilité</a>, puis le centre décide le jour du don. CTS des HUG : +41 22 372 39 01. ✅`},
  {keys:['où donner','collecte','centre','trouver','adresse','cts','lieu'],r:`📍 Le Centre de transfusion sanguine des HUG est au <strong>rue Gabrielle-Perret-Gentil 6, 1205 Genève</strong>.<br>Horaires : lundi, mardi, mercredi et vendredi 7h30-15h · jeudi 11h-19h · 1er et 3e samedis du mois 8h30-12h.<br><br>Il y a aussi des <span class="hl">collectes mobiles</span> : voir la <a href="#" onclick="go('collectes');return false" style="color:var(--gold)">carte</a>. 🗺️`},
  {keys:['mal','douleur','douloureux','piqu','fait mal','souffr'],r:`La piqûre ne dure qu'un instant. Le prélèvement lui-même dure environ <strong>10 minutes</strong>. Ensuite, un temps de repos et une collation te sont proposés. Si tu as mal ou que tu te sens mal, dis-le tout de suite à l'équipe. ☕`},
  {keys:['combien de temps','durée','duree','long','minute','temps total'],r:`Aux HUG, le parcours complet dure <span class="hl">environ 1 heure</span> :<br>📋 Accueil et questionnaire : ~5 min<br>🪪 Inscription avec pièce d'identité : ~5 min<br>📺 Vidéo d'information : ~8 min<br>🩸 Contrôle de l'hémoglobine : ~5 min<br>👩‍⚕️ Entretien : ~10 min<br>💉 Prélèvement : ~10 min<br>☕ Repos et collation : ~15 min ⏱️`},
  {keys:['rare','donneur rare','phénotype','phenotype','étendu'],r:`Un donneur ou une donneuse rare a un <span class="hl">phénotype étendu</span> peu courant. Au-delà des groupes ABO et Rhésus, il existe d'autres systèmes de groupes sanguins (Kell, Duffy, Kidd...). Ces donneurs sont précieux pour les personnes transfusées régulièrement (drépanocytose, thalassémie), qui peuvent développer des anticorps. Pour savoir si ton profil est recherché, demande au centre de transfusion. 🧬`},
  {keys:['rdv','rendez-vous','réserver','reserver','prendre','onedoc','appointment'],r:`Tu peux prendre RDV de plusieurs façons :<br>📅 <a href="https://www.onedoc.ch/fr/hopital/geneve/e1jf/don-du-sang-hug" onclick="bmbReserver(this.href,&quot;onedoc&quot;,&quot;geneve&quot;)" target="_blank" aria-describedby="ext-link-notice" style="color:var(--gold)"><strong>OneDoc</strong></a> — en ligne<br>🏥 <a href="https://www.hug.ch/don-du-sang/donner-mon-sang" target="_blank" aria-describedby="ext-link-notice" style="color:var(--gold)"><strong>Site du CTS des HUG</strong></a><br>📞 Tél : +41 22 372 39 01<br>📧 accueil.donneurs@hug.ch 📅`},
  {keys:['tatouage','tattoo','piercing','microblading','maquillage permanent'],r:`Après un tatouage, un piercing, un microblading ou un maquillage permanent, il faut attendre <span class="hl">4 mois</span> avant de donner. Même délai après une gastroscopie ou une coloscopie, ou un contact avec le sang d'une autre personne. Règle générale des Prescriptions (annexe 7.5, version 3) : le centre confirme ton cas. 🕐`},
  {keys:['voyage','étranger','etranger','vacances','pays','travelcheck'],r:`Le questionnaire demande tes séjours hors de Suisse des <span class="hl">6 derniers mois</span>. Le délai dépend du pays et de la saison : par exemple 6 mois sans test après une zone de paludisme, 4 mois avec un test négatif. La liste officielle est le Travelcheck de Transfusion CRS Suisse : <a href="https://www.blutspende.ch/fr" target="_blank" aria-describedby="ext-link-notice" style="color:var(--gold)">blutspende.ch/fr</a>. Le centre confirme ton cas. ✈️`},
  {keys:['médicament','medicament','traitement','pilule','roaccutan','antibiotique','PrEP','PEP','wellbutrin','ibuprofen','ibuprofène','paracetamol','paracétamol','dafalgan','aspirin','aspirine','xanax','lexomil','temesta','valium','sertraline','prozac','effexor','citalopram','lithium','topamax','avodart','neotigason','cortisone','prednisone','voltaren','doliprane','codéine','codeine','tramadol','morphine','methadone','ritaline','concerta','lyrica','gabapentine','omeprazole','pantoprazole','antidépresseur','antidepresseur','anxiolytique','somnifère','somnifere','anticoagulant','sintrom','xarelto','eliquis','insuline','metformine','lévothyrox','levothyrox','ventoline','symbicort','finasteride','minoxidil','isotrétinoïne','accutane','diane'],r:`En général, un médicament n'empêche pas le don : c'est la maladie traitée qui compte. Quelques repères (annexe 7.1, version 4) :<br>• Contraception : <span class="hl">acceptée</span><br>• Antibiotiques : 2 semaines après la dernière dose, une fois guéri·e<br>• Aspirine, ibuprofène : don possible, mais pas de don de plaquettes dans les 5 jours<br>• Lithium : 1 semaine<br>• Roaccutan, finastéride, Topamax, Depakine, Tegretol : 1 mois<br>• Sintrom, Marcoumar : 3 mois · autres anticoagulants : 1 mois<br>• Méthotrexate, Avodart : 6 mois<br>• Neotigason : 3 ans<br>• PrEP/PEP en comprimés : 4 mois<br><br>Pour ton traitement, c'est le centre qui décide. 💊`},
  {keys:['dentiste','dentaire','dent','hygiène dentaire','hygiene dentaire'],r:`Après un <span class="hl">détartrage</span>, il faut attendre 24 heures. Après une extraction simple, 1 semaine. Après une intervention compliquée, 2 semaines après la fin des antibiotiques. Le centre confirme ton cas. 🦷`},
  {keys:['vaccin','vaccination','vacciné','rage','tétanos','tetanos'],r:`Ça dépend du vaccin (Vaccine-Check, annexe 7.3) :<br>• Vaccins inactivés (grippe, COVID, tétanos, tique, rage Rabipur) : <span class="hl">48 heures</span><br>• Hépatite A ou B : 2 semaines<br>• Vaccins vivants (fièvre jaune, ROR, varicelle) : 4 semaines<br>• Immunoglobulines après une morsure ou une blessure (rage, tétanos) : 12 mois<br>Le centre vérifiera avec toi. 💉`},
  {keys:['test','analyse','dépistage','depistage','sérologie','serologie','vih','hiv','hépatite','hepatite'],r:`À chaque don, ton sang est testé pour <span class="hl">le VIH, les hépatites B, C et E et la syphilis</span>. Le parvovirus B19 et l'hépatite A sont aussi recherchés. D'autres analyses s'ajoutent selon la situation (paludisme, Chagas, CMV...). On détermine aussi ton groupe sanguin. Si un résultat est confirmé positif, le centre t'informe et le sang n'est pas utilisé. 🔬`},
  {keys:['après le don','après don','apres le don','post-don','post don','repos','condui'],r:`Après le don :<br>☕ Prends la collation et les boissons proposées<br>🩹 Garde le pansement au moins 2 heures<br>🚗 Attends <strong>30 minutes</strong> avant de conduire<br>⚠️ Attends au moins <strong>12 heures</strong> avant une activité, un loisir ou un métier qui pourrait te mettre en danger, toi ou d'autres personnes (annexe 7.7)<br>🏃 Évite le sport intense ; 48 heures avant la plongée, l'escalade ou une compétition<br><br>Si tu te sens mal dans les 14 jours, ou si tu réalises avoir mal répondu au questionnaire, <span class="hl">contacte le CTS</span> au +41 22 372 39 01 (24h/24). 🙏`},
  {keys:['avant le don','avant don','préparer','preparer','manger','boire','repas'],r:`Avant le don :<br>💧 Bois au moins <strong>1 litre</strong> de plus que d'habitude dans la journée<br>🥗 Ne viens pas à jeun, évite les repas lourds et l'alcool 24 heures avant<br>🪪 Amène une <strong>pièce d'identité</strong> (pas de version électronique pour un premier don)<br>⏰ Prévois environ 1 heure<br><br>T'es prêt·e ! 💪`},
  {keys:['fréquence','frequence','souvent','intervalle','délai','delai entre'],r:`Il faut au moins <span class="hl">10 semaines</span> entre deux dons de sang total. En général, 4 dons par an au plus pour un homme et 3 pour une femme (annexe 7.4). 🔄`},
  {keys:['protecti','données','donnees','secret','confidentiel','vie privée'],r:`Tes données sont protégées par le <span class="hl">secret médical</span>. Elles sont utilisées par Transfusion CRS Suisse et les services régionaux. Seules les infos codées (n° donneur, n° produit) et le groupe sanguin sont transmises pour les soins. Les SRTS respectent la Loi sur la protection des données. Tu peux t'opposer à l'anonymisation et à la réutilisation de ton don à tout moment. 🔒`},
  {keys:['rétracter','retracter','annuler','retirer','changer d\'avis','regrette'],r:`Tu peux demander le <span class="hl">rappel de ton don</span> à tout moment, sans te justifier, tant que ton sang n'a pas été transfusé (annexe 7.7 des Prescriptions). Contacte le centre où tu as donné ; aux HUG : +41 22 372 39 01. 🤝`},
  {keys:['tique','piqûre','piqure','morsure'],r:`Après une piqûre de tique sans symptôme, il faut attendre <span class="hl">4 semaines</span>. Signale-la au questionnaire, même en cas de doute. Le centre confirme ton cas. 🪲`},
  {keys:['acide folique','folique','vitamine','supplément','supplement','fer','magnésium','magnesium','zinc','omega','complément','complement','multivitamin'],r:`Les vitamines et compléments pris de temps en temps sont <span class="hl">en général acceptés</span>. Pour le <strong>fer</strong>, c'est le médecin du centre qui décide. Si tu prends un complément pour soigner une anémie, signale-le : c'est la maladie qui compte. 💊`},
  {keys:['alcool','bière','biere','vin','apéro','apero','soirée','soiree'],r:`Évite l'<span class="hl">alcool dans les 24 heures avant le don</span> (conseil des HUG). Une personne ivre ne peut pas donner. Bois plutôt de l'eau, avant et après. 🚫🍷`},
  {keys:['sport','exercice','gym','course','running','vélo','velo','muscul','entraîn','entrain','fitness'],r:`Évite le sport <span class="hl">intense la veille et le jour du don</span>, ainsi qu'après. Pour la plongée, l'escalade ou une compétition : 48 heures avant et après le don (conseils des HUG). 🏃`},
  {keys:['enceinte','grossesse','allaitement','allait','bébé','bebe','pregnant'],r:`Le don de sang n'est <span class="hl">pas possible pendant la grossesse</span> ni pendant les <strong>12 mois après l'accouchement</strong> (annexe 7.5, version 3). Pour l'allaitement, demande au centre. 🤰`},
  {keys:['poids','kilo','kg','maigre','mince','50'],r:`Le poids minimum pour donner est de <span class="hl">50 kg</span>. On prélève en général 450 ml de sang. ⚖️`},
  {keys:['âge','age','vieux','jeune','retraite','senior','18 ans','65 ans','mineur'],r:`En règle générale, on peut donner de <span class="hl">18 à 65 ans</span>. Un premier don à 60 ans ou plus demande l'accord d'un médecin. Les donneur·ses régulier·es peuvent continuer jusqu'à 75 ans, avec une évaluation médicale chaque année. Les mineurs ne peuvent pas donner. Ces règles sont en vigueur depuis le 1er février 2026. Dès le 1er février 2027, la version 4 des critères accepte les personnes de 18 à 59 ans ; de 60 à 75 ans, un premier don demandera l'avis d'un médecin. 🎂`},
  {keys:['vr','réalité virtuelle','realite virtuelle','casque','immersion'],r:`Le casque VR BeeMyBlood™ est un <span class="hl">projet en test</span>, avec plusieurs univers (plage, forêt, espace, fond marin). Il ne remplace pas l'accompagnement de l'équipe. Essaie la démo <a href="#" onclick="go('vr');return false" style="color:var(--gold)">ici</a> ! 🥽`},
  {keys:['hemorush','hémorush','jeu','jouer','game','quiz'],r:`HémoRush™ est notre jeu éducatif ! Tu dois matcher les poches de sang aux bons patients en respectant les compatibilités. 5 modes : Rush (2 min chrono), Défi 1v1, Apprentissage (sans chrono), Scénario (missions), et Saison (tournois). C'est fun et tu apprends la transfusion en jouant ! <a href="#" onclick="go('hemorush');return false" style="color:var(--gold)">Jouer maintenant</a> 🎮`},
  {keys:['compatib','universel','qui peut recevoir','qui peut donner','transfus'],r:`En transfusion de globules rouges :<br>🩸 <span class="hl">O−</span> peut être donné à tout patient en urgence<br>🩸 <span class="hl">AB+</span> peut recevoir de tous les groupes<br>En Suisse, environ 6 % des personnes sont O−.<br><br>Voir le <a href="#" onclick="go('hemorush');return false" style="color:var(--gold)">jeu HémoRush™</a> ! 🧬`},
  {keys:['grossesse','enceinte','allaite'],r:`La grossesse est une contre-indication temporaire : pas de don pendant la grossesse ni pendant les 12 mois après l'accouchement. Si tu as été enceinte, signale-le au questionnaire. 🤰`},
  {keys:['opération','operation','chirurgie','hôpital','hopital','accident'],r:`Après une opération, le délai dépend de l'intervention : en général 1 mois après une petite opération sans complication, 6 à 12 mois après une grande opération. Le questionnaire actuel demande les hospitalisations, accidents et opérations des <span class="hl">3 dernières années</span> (12 mois à partir du 1er février 2027). Une greffe d'organe venant d'une autre personne exclut le don. Le centre évaluera ton cas. 🏥`},
  {keys:['formulaire','questionnaire','papier','document','inscription'],r:`Le questionnaire médical se remplit le jour du don. Avec BeeMyBlood™, tu peux <a href="#" onclick="go('eligibilite');return false" style="color:var(--gold)">faire le test d'éligibilité</a> puis préparer le questionnaire des HUG, à imprimer et à signer sur place. 📄`},
  {keys:['comment ça se passe','étapes','à quoi s\'attendre','déroulement','guide','parcours du don'],r:`Aux HUG, le don prend <span class="hl">environ 1 heure</span> :<br>1️⃣ Accueil, questionnaire et inscription<br>2️⃣ Vidéo d'information<br>3️⃣ Contrôle de l'hémoglobine (piqûre au doigt)<br>4️⃣ Entretien confidentiel<br>5️⃣ Prélèvement de 450 ml (~10 min)<br>6️⃣ Repos et collation (~15 min)<br><br>Tout est expliqué dans le <a href="#" onclick="go('guide');return false" style="color:var(--gold)">Guide du don</a> 📺`},
  {demo:true,keys:['impact','à quoi sert','sauvé','vie','transfusé','utilité','résultat'],r:`Ton dernier don (#3, 14 janv.) a été <span class="hl">transfusé à un patient en chirurgie cardiaque</span> aux HUG, seulement 2 jours après ! 💛<br><br>En 3 dons, tu as pu aider jusqu'à <strong>9 personnes</strong> (chaque don donne 3 produits sanguins). Et avec ton phénotype Duffy négatif rare, ton sang est particulièrement précieux pour les personnes vivant avec une drépanocytose.<br><br>Consulte ton <a href="#" onclick="go('impact');return false" style="color:var(--gold)">historique d'impact</a> pour tout voir. ⭐`},
  {keys:['lounge','salon','confort','attente','ambiance','café','collation'],r:`BeeMyBlood™ imagine un <span class="hl">espace de repos plus accueillant</span>, inspiré d'un salon : lumière chaude, musique, collation. C'est un concept, pas encore en place dans les centres. Aujourd'hui, un temps de repos et une collation sont proposés après chaque don. Découvre l'idée dans le <a href="#" onclick="go('guide');return false" style="color:var(--gold)">Guide du don</a>.`},
  {demo:true,keys:['fratrie','frère','soeur','famille','inviter','recruter','héréditaire'],r:`Ton phénotype Duffy négatif est <span class="hl">héréditaire</span> ! 👨‍👩‍👦<br><br>Tes frères et sœurs ont une forte probabilité de partager ce profil rare. Le <strong>Programme Fratrie</strong> te permet de les inviter facilement.<br><br>🎁 <strong>Ce que tu gagnes :</strong><br>🧬 Membre testé → badge « Recruteur Rare » + 2'000 XP<br>🩸 Premier don d'un·e invité·e → badge « Héros Fratrie » + 5'000 XP<br>👑 3 membres actifs → escouade familiale + créneaux prioritaires<br>💛 Si un·e invité·e est aussi Duffy négatif, vous doublez le nombre de donneurs compatibles pour les personnes vivant avec une drépanocytose.<br><br>Va sur <a href="#" onclick="go('impact');return false" style="color:var(--gold)">Mon impact</a> pour inviter ta fratrie. 🧬`},
  {keys:['attestation','certificat','employeur','université','tpg','transport'],r:`Pour une attestation de don (employeur, école), demande-la au centre où tu as donné. 📄`},
  {keys:['flux','poches','stock','écran','tv','entré','sorti','temps réel','live'],r:`L'écran <span class="hl">Flux CTS</span> est une démonstration des mouvements de poches dans un centre de transfusion 📺. Les durées de conservation réelles : globules rouges jusqu'à 42 jours, plaquettes 7 jours, plasma congelé jusqu'à 2 ans. En Suisse, il faut environ 700 dons par jour, dont 50 dans le canton de Genève. <a href="#" onclick="go('flux');return false" style="color:var(--gold)">Voir la démonstration →</a> 📺`},
  {keys:['vidéo','video','film','témoignage','clip','regarder'],r:`On a 6 vidéos à te montrer 🎬 :<br><br>🎥 <strong>VIDÉOS MP4 :</strong><br>🥽 <strong>Démo VR pendant le don</strong> — comment le casque transforme l'expérience<br>📺 <strong>Guide 5 étapes</strong> — le parcours complet du donneur<br><br>🎨 <strong>ANIMATIONS INTERACTIVES :</strong><br>💬 <strong>Témoignage d'Amine</strong> — de la peur à donneur rare<br>📺 <strong>Le don en 30 sec</strong> — animation des 5 étapes<br>🥽 <strong>Simulation VR plage</strong> — coucher de soleil apaisant<br>📱 <strong>Guidage AR</strong> — flèches en réalité augmentée<br><br>Regarde-les dans l'onglet <a href="#" onclick="go('videos');return false" style="color:var(--gold)">Vidéos</a> ! 🎬`},
  {keys:['plaquette','plasma','érythrocyte','globule','produit sanguin','psl','durée de vie','péremption','expir'],r:`Le sang est séparé en <span class="hl">3 produits sanguins labiles</span> :<br><br>🩸 <strong>Globules rouges</strong> (concentrés érythrocytaires) : jusqu'à 42 jours entre 2 et 6 °C. Chirurgie, accidents, anémies sévères, maladies du globule rouge (drépanocytose, thalassémie)<br>💜 <strong>Plaquettes</strong> : <strong>7 jours</strong> entre 20 et 24 °C, sous agitation<br>💛 <strong>Plasma frais congelé</strong> : jusqu'à 2 ans à −25 °C ou moins<br><br>Les plaquettes se gardent peu de temps : les dons réguliers sont importants 🩸`},
  {keys:['quoi','sang','c\'est quoi','compose','composant','plaquette','plasma','globule'],r:`Ton sang contient plusieurs éléments :<br>🔴 <strong>Globules rouges</strong> : transportent l'oxygène<br>⚪ <strong>Globules blancs</strong> : défenses immunitaires<br>🟡 <strong>Plaquettes</strong> : coagulation<br>💛 <strong>Plasma</strong> : partie liquide (protéines, anticorps)<br><br>À chaque don (450 ml en général), le sang est séparé en globules rouges, plaquettes et plasma, utilisés pour différents patients. 🩸`},
  {keys:['merci','super','top','cool','génial','genial','parfait','nickel'],r:`Avec plaisir ! N'hésite jamais à me poser d'autres questions. Et si tu veux te lancer, le plus simple c'est de <a href="https://www.onedoc.ch/fr/hopital/geneve/e1jf/don-du-sang-hug" onclick="bmbReserver(this.href,&quot;onedoc&quot;,&quot;geneve&quot;)" target="_blank" aria-describedby="ext-link-notice" style="color:var(--gold)">prendre RDV sur OneDoc</a>. Chaque don compte, et toi tu comptes ! 💛🐝`},
  {keys:['actualité','actualite','news','loi','législation','parlement','conseil national','critère','discrimination','HSH','gay','gratuité','gratuit','FFDSB','association donneur','carence','fer','martiale','ferritine'],r:`La section <span class="hl">Actualités</span> suit l'actualité du don de sang 📰<br><br>🔴 <strong>1er février 2026</strong> : nouveaux critères d'aptitude en Suisse, approuvés par Swissmedic le 14 juillet 2025 (fin de l'exclusion définitive après une transfusion ou un séjour au Royaume-Uni entre 1980 et 1996)<br>📊 <strong>2025</strong> : 252'703 dons en Suisse (260'349 en 2024)<br>⚕️ <strong>Santé</strong> : des dons trop rapprochés peuvent faire baisser le fer ; c'est pourquoi les intervalles entre dons sont fixés<br><br><a href="#" onclick="go('actualites');return false" style="color:var(--gold)">Voir les actualités →</a>`},
  {keys:['bonjour','salut','hello','hey','coucou','yo'],r:`Salut ! 👋 Comment je peux t'aider ? Tu veux savoir sur ton éligibilité, les collectes à Genève, le casque VR, ou autre chose ? Je suis là pour toi ! 🐝`},
];

// Mots-clés des réponses locales dans les autres langues, rangés par le premier mot-clé français de chaque réponse.
// La recherche française reste inchangée : ces mots-clés s'ajoutent seulement quand une autre langue est choisie.
var KB_MOTS={
  'groupe':{en:['blood group','my group','b+','b positive','phenotype','duffy','rare'],de:['blutgruppe','meine gruppe','b+','b positiv','phänotyp','duffy','selten'],it:['gruppo sanguigno','il mio gruppo','b+','b positivo','fenotipo','duffy','raro'],rm:['gruppa da sang','mia gruppa','b+','b positiv','fenotip','duffy','rar']},
  'peur':{en:['afraid','fear','needle','anxious','anxiety','stress','scared'],de:['angst','nadel','spritze','nervös','stress'],it:['paura','ago','aghi','ansia','stress'],rm:['tema','agulla','anxietad','stress']},
  'éligible':{en:['eligible','eligibility','conditions','criteria','requirement'],de:['tauglich','spendetauglichkeit','kriterien','voraussetzung','bedingung'],it:['idoneo','idonea','idoneità','criteri','requisiti','condizioni'],rm:['abel','abla','abilitad','criteris','premissas','cundiziuns']},
  'où donner':{en:['where to donate','where can i','blood drive','centre','center','address','location'],de:['wo spenden','wo kann ich','blutspendeaktion','zentrum','adresse','ort'],it:['dove donare','dove posso','raccolta','centro','indirizzo','luogo'],rm:['nua donar','nua poss','collecta','center','adressa','lieu']},
  'mal':{en:['hurt','pain','painful','sting'],de:['weh','schmerz','schmerzhaft','tut es weh'],it:['male','dolore','doloroso','fa male'],rm:['mal','dolur','fa mal']},
  'combien de temps':{en:['how long','duration','minutes','total time'],de:['wie lange','dauer','minuten'],it:['quanto tempo','quanto dura','durata','minuti'],rm:['quant ditg','durada','minutas']},
  'rare':{en:['rare donor','extended phenotype'],de:['seltene spender','erweiterter phänotyp'],it:['donatore raro','donatrice rara','fenotipo esteso'],rm:['donatur rar','donatura rara','fenotip extendì']},
  'rdv':{en:['appointment','book','booking','onedoc'],de:['termin','buchen','reservieren','onedoc'],it:['appuntamento','prenotare','prenotazione','onedoc'],rm:['termin','reservar','reservaziun','onedoc']},
  'tatouage':{en:['tattoo','piercing','microblading','permanent make-up'],de:['tattoo','tätowierung','piercing','microblading','permanent-make-up'],it:['tatuaggio','piercing','microblading','trucco permanente'],rm:['tatuagi','piercing','microblading','maquillage permanent']},
  'voyage':{en:['travel','trip','abroad','holiday','country','travelcheck'],de:['reise','ausland','ferien','urlaub','land','travelcheck'],it:['viaggio','estero','vacanze','paese','travelcheck'],rm:['viadi','exteriur','vacanzas','pajais','travelcheck']},
  'médicament':{en:['medication','medicine','drug','treatment','pill','antibiotic','prep','pep','ibuprofen','paracetamol','aspirin','antidepressant','anticoagulant','insulin','finasteride','isotretinoin','lithium'],de:['medikament','arznei','behandlung','tablette','pille','antibiotik','prep','pep','ibuprofen','paracetamol','aspirin','antidepressiv','blutverdünner','insulin','finasterid','isotretinoin','lithium'],it:['farmaco','farmaci','medicamento','medicina','trattamento','pillola','antibiotic','prep','pep','ibuprofene','paracetamolo','aspirina','antidepressivo','anticoagulante','insulina','finasteride','isotretinoina','litio'],rm:['medicament','tractament','pirla','antibiotic','prep','pep','ibuprofen','paracetamol','aspirin','antidepressiv','anticoagulant','insulin','finasterid','isotretinoin','litium']},
  'dentiste':{en:['dentist','dental','tooth','teeth','scaling'],de:['zahnarzt','zahn','zähne','dentalhygiene','zahnreinigung'],it:['dentista','dentale','dente','denti','igiene dentale'],rm:['dentist','dent','dents','igiena dentala']},
  'vaccin':{en:['vaccine','vaccination','vaccinated','rabies','tetanus'],de:['impfung','impfen','geimpft','tollwut','tetanus'],it:['vaccino','vaccinazione','vaccinato','vaccinata','rabbia','tetano'],rm:['vaccin','vaccinaziun','vaccinà','rabgia','tetanus']},
  'test':{en:['test','analysis','screening','hiv','hepatitis'],de:['test','analyse','untersuchung','hiv','hepatitis'],it:['test','analisi','screening','hiv','epatite'],rm:['test','analisa','hiv','hepatitis']},
  'après le don':{en:['after donating','after the donation','after donation','rest','driving','drive'],de:['nach der spende','nach dem spenden','ausruhen','autofahren','fahren'],it:['dopo la donazione','dopo il dono','riposo','guidare'],rm:['suenter la donaziun','ruassar','manar auto']},
  'avant le don':{en:['before donating','before the donation','prepare','eat','drink','meal'],de:['vor der spende','vorbereiten','essen','trinken','mahlzeit'],it:['prima della donazione','prepararsi','mangiare','bere','pasto'],rm:['avant la donaziun','preparar','mangiar','baiver','tschavera']},
  'fréquence':{en:['how often','frequency','interval','between donations'],de:['wie oft','häufigkeit','abstand','zwischen zwei spenden'],it:['quanto spesso','frequenza','intervallo','tra due donazioni'],rm:['quant savens','frequenza','interval','tranter duas donaziuns']},
  'protecti':{en:['data protection','privacy','personal data','confidential'],de:['datenschutz','daten','vertraulich','privatsphäre'],it:['protezione dei dati','dati','riservat','privacy'],rm:['protecziun da datas','datas','confidenzial']},
  'rétracter':{en:['withdraw','cancel','change my mind','regret'],de:['zurückziehen','widerrufen','absagen','bereuen'],it:['ritirare','revocare','annullare','cambiare idea'],rm:['retrair','revocar','annullar']},
  'tique':{en:['tick','bite'],de:['zecke','zeckenstich','biss'],it:['zecca','morso','puntura di zecca'],rm:['zecca','morsa']},
  'acide folique':{en:['folic acid','vitamin','supplement','iron','magnesium','zinc','omega'],de:['folsäure','vitamin','nahrungsergänzung','eisen','magnesium','zink','omega'],it:['acido folico','vitamin','integratore','ferro','magnesio','zinco','omega'],rm:['acid folic','vitamin','supplement','fier','magnesium','zinc','omega']},
  'alcool':{en:['alcohol','beer','wine','party'],de:['alkohol','bier','wein','party','apéro'],it:['alcol','birra','vino','festa','aperitivo'],rm:['alcohol','biera','vin','festa']},
  'sport':{en:['sport','exercise','gym','running','cycling','training','fitness'],de:['sport','training','fitness','joggen','laufen','velo'],it:['sport','esercizio','palestra','corsa','bicicletta','allenamento','fitness'],rm:['sport','trenament','fitness','currer','velo']},
  'enceinte':{en:['pregnant','pregnancy','breastfeeding','baby'],de:['schwanger','schwangerschaft','stillen','baby'],it:['incinta','gravidanza','allattamento','bebè','neonato'],rm:['en speranza','gravidanza','allattar','poppin']},
  'poids':{en:['weight','kilo','kg','thin'],de:['gewicht','kilo','kg','dünn'],it:['peso','chilo','kg','magro','magra'],rm:['paisa','kilo','kg','magher']},
  'âge':{en:['age','old','young','retired','senior','minor'],de:['alter','alt','jung','pensioniert','senior','minderjährig'],it:['età','anziano','giovane','pensionato','minorenne'],rm:['vegliadetgna','vegl','giuven','pensiunà','minoren']},
  'vr':{en:['virtual reality','headset','immersion'],de:['virtuelle realität','vr-brille','immersion'],it:['realtà virtuale','visore','immersione'],rm:['realitad virtuala','casco','immersiun']},
  'hemorush':{en:['hemorush','hémorush','game','play','quiz'],de:['hemorush','hémorush','spiel','spielen','quiz'],it:['hemorush','hémorush','gioco','giocare','quiz'],rm:['hemorush','hémorush','gieu','giugar','quiz']},
  'compatib':{en:['compatib','universal','who can receive','who can donate'],de:['kompatib','verträglich','universal','wer kann empfangen','wer kann spenden'],it:['compatib','universale','chi può ricevere','chi può donare'],rm:['cumpatib','universal','tgi po retschaiver','tgi po donar']},
  'grossesse':{en:['pregnan'],de:['schwanger'],it:['gravidanz','incinta'],rm:['gravidanza']},
  'opération':{en:['operation','surgery','hospital','accident'],de:['operation','chirurgie','spital','unfall'],it:['operazione','chirurgia','ospedale','incidente'],rm:['operaziun','chirurgia','ospital','accident']},
  'formulaire':{en:['form','questionnaire','paperwork','registration'],de:['formular','fragebogen','anmeldung'],it:['modulo','questionario','registrazione'],rm:['formular','questiunari','annunzia']},
  'comment ça se passe':{en:['how does it work','what to expect','steps','process','guide'],de:['wie läuft','ablauf','schritte','was erwartet'],it:['come funziona','cosa aspettarsi','tappe','svolgimento','guida'],rm:['co funcziuna','pass','andament','guida']},
  'impact':{en:['impact','what is it for','saved','life','transfused'],de:['wirkung','wozu','gerettet','leben','transfundiert'],it:['impatto','a cosa serve','salvato','vita','trasfuso'],rm:['effect','per tge','salvà','vita','transfundì']},
  'lounge':{en:['lounge','comfort','waiting','coffee','snack'],de:['lounge','komfort','warten','kaffee','imbiss'],it:['lounge','comfort','attesa','caffè','spuntino'],rm:['lounge','confort','spetgar','caffè','marenda']},
  'fratrie':{en:['sibling','brother','sister','family','invite'],de:['geschwister','bruder','schwester','familie','einladen'],it:['fratelli','fratello','sorella','famiglia','invitare'],rm:['fragliuns','frar','sora','famiglia','envidar']},
  'attestation':{en:['certificate','attestation','employer','proof'],de:['bestätigung','bescheinigung','arbeitgeber'],it:['attestato','certificato','datore di lavoro'],rm:['attestaziun','certificat','patrun']},
  'flux':{en:['flow','bags','stock','screen','live'],de:['fluss','beutel','vorrat','bildschirm','live'],it:['flusso','sacche','scorte','schermo','in diretta'],rm:['flux','satgs','reserva','monitur','live']},
  'vidéo':{en:['video','film','testimony','watch'],de:['video','film','erfahrungsbericht','ansehen'],it:['video','filmato','testimonianza','guardare'],rm:['video','film','perditga','guardar']},
  'plaquette':{en:['platelet','plasma','red blood cell','blood product','shelf life','expiry','expire'],de:['thrombozyt','blutplättchen','plasma','erythrozyt','blutprodukt','haltbarkeit','verfall'],it:['piastrin','plasma','globuli rossi','emoderivat','emocomponent','scadenza','conservazione'],rm:['plachetta','plasma','globuls cotschens','product da sang','durabladad','scadenza']},
  'quoi':{en:['what is blood','blood made of','component'],de:['was ist blut','woraus besteht','bestandteil'],it:['cos\'è il sangue','di cosa è fatto','componente'],rm:['tge è sang','component']},
  'merci':{en:['thank','great','perfect','cool'],de:['danke','super','perfekt','toll'],it:['grazie','perfetto','fantastico','ottimo'],rm:['grazia','perfect','fantastic']},
  'actualité':{en:['news','law','criteria change','discrimination','iron','ferritin'],de:['neuigkeit','aktuell','gesetz','diskriminierung','eisen','ferritin'],it:['notizi','attualità','legge','discriminazione','ferro','ferritina'],rm:['novitad','actualitad','lescha','discriminaziun','fier','ferritin']},
  'bonjour':{en:['hello','hi ','hey'],de:['hallo','grüezi','guten tag','hoi','salü'],it:['ciao','buongiorno','salve'],rm:['allegra','bun di','chau']}
};
let chatApiAvailable=null; // null=unknown, true/false after first attempt

function findBestKBMatch(text){
  var tl=text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  var best=null,bestLen=0,lg=window.bmbLangue||'fr';
  for(var i=0;i<KB.length;i++){
    if(KB[i].demo&&!bmbDemo()) continue;
    // mots-cl\u00e9s fran\u00e7ais, toujours cherch\u00e9s, puis ceux de la langue choisie (KB_MOTS, plus bas)
    var cles=KB[i].keys.concat((lg!=='fr'&&KB_MOTS[KB[i].keys[0]]&&KB_MOTS[KB[i].keys[0]][lg])||[]);
    for(var j=0;j<cles.length;j++){
      var kn=cles[j].normalize('NFD').replace(/[\u0300-\u036f]/g,'');
      if(tl.includes(kn)&&kn.length>bestLen){bestLen=kn.length;best=KB[i];}
    }
  }
  return best;
}

function getLocalFallback(t){
  // Simple fallback — findBestKBMatch already tried by caller
  return `Bonne question ! 🤔 Pour une réponse précise, je te recommande :<br><br>📞 <strong>CTS HUG</strong> : +41 22 372 39 01<br>📧 accueil.donneurs@hug.ch<br>🌐 <a href="https://www.hug.ch/don-du-sang/donner-mon-sang" target="_blank" aria-describedby="ext-link-notice" style="color:var(--gold)">hug.ch, don du sang</a><br>🆓 Numéro gratuit du don de sang : 0800 148 148<br><br>Je peux aussi t'aider sur : ton groupe sanguin, l'éligibilité, les collectes, le casque VR, les médicaments, les voyages, la douleur, la durée, les donneurs rares... Essaie de reformuler ! 🐝`;
}

function toggleBeeBot(){var p=document.getElementById('beebot-panel');p.classList.toggle('open');var o=p.classList.contains('open');document.body.classList.toggle('bmb-panel-open',o);if(o){var m=document.getElementById('beebot-msgs');if(m)m.scrollTop=m.scrollHeight;}}
// Page vouvoyée (le test d'éligibilité porte data-vouvoiement) ; le reste de l'espace tutoie
function bmbVous(){ return !!(document.body&&document.body.hasAttribute('data-vouvoiement')); }
async function sendBeeBot(){
  var inp=document.getElementById('beebot-in');var q=inp.value.trim();if(!q)return;inp.value='';
  var msgs=document.getElementById('beebot-msgs');
  msgs.innerHTML+='<div class="beebot-msg user" data-no-i18n>'+bmbEsc(q)+'</div>'; // texte saisi : jamais interprété comme du HTML
  msgs.scrollTop=msgs.scrollHeight;
  // Typing indicator
  var typEl=document.createElement('div');typEl.className='beebot-msg bot';typEl.innerHTML='<span style="opacity:.5">🐝 réflexion…</span>';
  msgs.appendChild(typEl);msgs.scrollTop=msgs.scrollHeight;
  // KB match (fallback only)
  var match=findBestKBMatch(q);
  // ALWAYS try API first — same body format as chatReply
  var apiOk=false;
  try{
    var resp=await fetch('/donor/api.php',{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({message:q,history:[{role:'user',content:q}],lang:window.bmbLangue||'fr',vous:bmbVous()})
    });
    if(!resp.ok) throw new Error('HTTP '+resp.status);
    var data=JSON.parse((await resp.text()).replace(/^[\s\S]*?(?=\{)/,''));
    if(data.reply){
      apiOk=true;
      typEl.remove();
      var reply=data.reply
        .replace(/\*\*(.*?)\*\*/g,'<strong>$1</strong>')
        .replace(/\n\n/g,'<br><br>')
        .replace(/\n/g,'<br>');
      reply=window.bmbNettoyerHtml?bmbNettoyerHtml(reply):bmbEsc(data.reply); // réponse du modèle : mise en forme seulement
      msgs.innerHTML+='<div class="beebot-msg bot">'+reply+'</div>';
      msgs.scrollTop=msgs.scrollHeight;
      chatApiAvailable=true;
    } else {
      throw new Error(data.error||'empty reply');
    }
  }catch(e){
    console.warn('[BeeBot] API failed:',e.message||e);
    typEl.remove();
  }
  if(!apiOk){
    var answer=match?match.r:getLocalFallback(q);
    // page vouvoyée : les réponses locales sont écrites en « tu », on renvoie donc vers le numéro gratuit
    if(bmbVous()) answer='BeeBot ne répond pas pour le moment. Vous pouvez appeler le numéro gratuit du don de sang, 0800 148 148, ou consulter www.blutspende.ch.';
    if(window.bmbT) answer=bmbT(answer); // réponse locale dans la langue choisie (lot traductions-42-@donor-beebot)
    msgs.innerHTML+='<div class="beebot-msg bot">'+answer+'</div>';
    msgs.scrollTop=msgs.scrollHeight;
  }
}
function quickBot(q){document.getElementById('beebot-in').value=window.bmbT?bmbT(q):q;sendBeeBot();}
var BMB_PAGES_RESERVEES=['tableau-de-bord.html','impact.html','defis.html','flux.html','vr.html','parametres.html'];
// Statut du projet, affiché dans chaque assistant BeeBot (panneau flottant et page BeeBot) : prototype en version alpha,
// sans statut de dispositif médical, réservation sur l'outil officiel du centre. Le moteur de traduction suit ces nœuds.
document.addEventListener('DOMContentLoaded',function(){
  ['#beebot-panel .beebot-header','.chat-container .chat-head'].forEach(function(sel){
    var tete=document.querySelector(sel);
    if(!tete||tete.parentNode.querySelector('.bmb-statut-proto')) return;
    var n=document.createElement('p');
    n.className='bmb-statut-proto';
    n.style.cssText='margin:0;padding:8px 14px;font-size:12.5px;line-height:1.45;color:var(--text-dim);border-bottom:1px solid var(--dark-border)';
    n.textContent='BeeMyBlood est un prototype de recherche en version alpha, sans statut de dispositif médical. La réservation d’un don se fait sur l’outil officiel de chaque centre de transfusion.';
    tete.parentNode.insertBefore(n,tete.nextSibling);
  });
});
document.addEventListener('DOMContentLoaded',function(){
  var page=location.pathname.split('/').pop();
  if(BMB_PAGES_RESERVEES.indexOf(page)<0) return;
  bmbQuandAcces(function(acces){ setTimeout(function(){ if(!acces.deverrouille()) acces.exiger(function(){}); },600); });
});
// Réponses locales de BeeBot qui décrivent le persona ou des fonctions simulées : réservées au mode démonstration
['groupe','peur','rare','impact','lounge','fratrie','attestation','flux','vidéo','vr'].forEach(function(k){ KB.forEach(function(e){ if(e.keys[0]===k) e.demo=1; }); });
