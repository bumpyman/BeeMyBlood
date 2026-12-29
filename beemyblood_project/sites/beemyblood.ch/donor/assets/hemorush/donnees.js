/* Compatibilités, patients et questions du quiz. */
// ===== HEMORUSH ENGINE — 5 MODES =====
const COMPAT={'O-':['O-','O+','A-','A+','B-','B+','AB-','AB+'],'O+':['O+','A+','B+','AB+'],'A-':['A-','A+','AB-','AB+'],'A+':['A+','AB+'],'B-':['B-','B+','AB-','AB+'],'B+':['B+','AB+'],'AB-':['AB-','AB+'],'AB+':['AB+']};
const GROUPS=['O-','O+','A-','A+','B-','B+','AB-','AB+'];
const PATIENTS_DATA=[
  {emoji:'👶',lbl:'Néonatologie'},{emoji:'🤕',lbl:'Accident route'},{emoji:'🤰',lbl:'Hémorragie post-partum'},
  {emoji:'👴',lbl:'Chirurgie cardiaque'},{emoji:'🧒',lbl:'Leucémie'},{emoji:'🤒',lbl:'Anémie sévère'},
  {emoji:'👩',lbl:'Transplantation'},{emoji:'🧑',lbl:'Drépanocytose'},{emoji:'👨',lbl:'Polytrauma'},
  {emoji:'👧',lbl:'Thalassémie'},{emoji:'🧓',lbl:'Chirurgie hanche'},{emoji:'👱',lbl:'Brûlure grave'}
];
const QUIZ_QUESTIONS=[
  {q:'Quel groupe est donneur universel de globules rouges ?',opts:['O-','AB+','A+','B-'],answer:0},
  {q:'Quel groupe est receveur universel ?',opts:['O-','A+','AB+','B+'],answer:2},
  {q:'Un patient A+ peut recevoir du...',opts:['B+','O+','AB-','B-'],answer:1},
  {q:'Un patient O- peut UNIQUEMENT recevoir du...',opts:['O+','O-','A-','AB-'],answer:1},
  {q:'Le sang B- peut donner à...',opts:['B- et B+ seulement','B-, B+, AB-, AB+','Tous les groupes','B- seulement'],answer:1},
  {q:'Combien de combinaisons de groupes sanguins ABO et Rhésus existe-t-il?',opts:['4','6','8','10'],answer:2},
  {q:'Un patient AB- peut recevoir du...',opts:['AB+ aussi','O-, A-, B-, AB-','O- seulement','Tous'],answer:1},
  {q:'La règle Rh dit que...',opts:['Rh+ donne à Rh-','Rh- donne à Rh- et Rh+','Rh n\'a pas d\'importance','Rh- ne donne qu\'à Rh-'],answer:1},
  {q:'Un patient B+ peut recevoir de...',opts:['B+, B-, O+, O-','B+ seulement','Tous les groupes','B+ et O+'],answer:0},
  {q:'Quel est le groupe le plus rare en Suisse ?',opts:['AB-','O-','B+','A-'],answer:0,src:1},
  // Questions difficiles, vérifiées contre la table COMPAT du jeu (globules rouges, ABO et Rhésus D)
  {q:'Une poche A+ convient à combien de groupes de patients?',opts:['1','2','4','8'],answer:1},
  {q:'Une poche O+ convient à combien de groupes de patients?',opts:['2','4','6','8'],answer:1},
  {q:'Un patient B- peut recevoir combien de groupes de poches?',opts:['1','2','4','8'],answer:1},
  {q:'Un patient A+ peut recevoir combien de groupes de poches?',opts:['2','4','6','8'],answer:1},
  {q:'Un patient AB- peut recevoir combien de groupes de poches?',opts:['2','4','6','8'],answer:1},
  {q:'Quelle poche convient à la fois à un patient A- et à un patient B-?',opts:['O+','O-','AB-','A-'],answer:1},
  {q:'Trois patients A+, B+ et O+ attendent. Quelle poche convient aux trois?',opts:['O+','A+','AB+','B-'],answer:0},
  {q:'Deux patients A- et O+ attendent. Quelle poche convient aux deux?',opts:['O+','A-','O-','B-'],answer:2},
  {q:'Quelle poche un patient A+ doit-il refuser?',opts:['A-','O+','AB+','O-'],answer:2},
  {q:'Quel patient doit refuser une poche O+?',opts:['A+','AB+','B-','O+'],answer:2},
  {q:'Quelle poche peut soigner un patient AB-?',opts:['AB+','O+','B-','A+'],answer:2},
  {q:'Une poche AB- peut soigner...',opts:['AB- seulement','AB- et AB+','A-, B- et AB-','Tous les groupes'],answer:1},
  {q:'Il reste une poche B+. Quels patients peut-elle soigner?',opts:['B+ et AB+','B+ et B-','B+, B-, AB+ et AB-','B+ seulement'],answer:0},
  {q:'Parmi ces poches, laquelle convient au plus grand nombre de patients?',opts:['A+','O+','B+','AB-'],answer:1},
  {q:'Quel patient accepte une poche A- et refuse une poche A+?',opts:['A+','AB+','AB-','O-'],answer:2},
  // Questions tirées de la page « Groupes sanguins » de Transfusion CRS Suisse, lue le 14.12.2026
  // (https://www.blutspende.ch/fr/donnees-sur-le-sang/groupes-sanguins) : A+ 38%, A- 7%, B+ 8%, B- 1%, AB+ 4%, AB- 1%, O+ 35%, O- 6% ;
  // « En Suisse, 85% de la population est de Rhésus positif » ; antigène D ; tableau d'hérédité (O et AB : A ou B ; A et B : A, B, O ou AB ; AB et AB : A, B ou AB)
  {q:'En Suisse, quel groupe sanguin est le plus fréquent?',opts:['O+','A+','B+','O-'],answer:1,src:1},
  {q:'En Suisse, quelle part de la population est de Rhésus positif?',opts:['55%','70%','85%','95%'],answer:2,src:1},
  {q:'En Suisse, quelle part de la population est du groupe O-?',opts:['1%','6%','15%','35%'],answer:1,src:1},
  {q:'Quel antigène porte le sang de Rhésus positif?',opts:['Antigène A','Antigène B','Antigène D','Antigène O'],answer:2,src:1},
  {q:'Une mère du groupe O et un père du groupe AB. Quel groupe leur enfant peut-il avoir?',opts:['O ou AB','A ou B','AB seulement','A, B, AB ou O'],answer:1,src:1},
  {q:'Une mère du groupe A et un père du groupe B. Quel groupe leur enfant peut-il avoir?',opts:['A ou B','AB seulement','A, B ou AB','A, B, AB ou O'],answer:3,src:1},
  {q:'Deux parents du groupe AB. Quel groupe est exclu pour leur enfant?',opts:['A','B','AB','O'],answer:3,src:1}
];

let gScore=0,gCombo=1,gMaxCombo=1,gSaved=0,gTime=120,gInterval=null,gRunning=false;
let gSelPat=null,gMode=1,gLives=3,gWave=1,gQuizIdx=0,gQuizCorrect=0,gRoundCount=0,gPaused=false;
let gQuiz=[],gQuizFige=false,gSuite=null,gPatTic=null,gPatT=0;
