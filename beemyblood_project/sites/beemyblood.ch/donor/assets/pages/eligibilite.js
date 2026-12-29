updateBreadcrumb('eligibilite');
const ELIG_QS=[
  {q:'Quel âge avez-vous ?',opts:['Moins de 18 ans','18 à 35 ans','36 à 65 ans','Plus de 65 ans'],ok:[1,2],ko:'En règle générale, on donne entre 18 et 65 ans. Après 65 ans, seuls les donneurs réguliers continuent, jusqu\'à 75 ans, avec une évaluation médicale chaque année.'},
  {q:'Combien pesez-vous ?',opts:['Moins de 50 kg','50 kg ou plus'],ok:[1],ko:'Le poids minimum requis est de 50 kg.'},
  {q:'Vous sentez-vous en bonne santé aujourd\'hui ?',opts:['Oui, je me sens bien','Non, je suis malade ou fatigué(e)'],ok:[0],ko:'Il est préférable de donner quand vous vous sentez en pleine forme.'},
  {q:'Avez-vous séjourné hors de Suisse dans les 6 derniers mois ?',opts:['Non','Oui, dans un pays à risque (paludisme, etc.)','Oui, mais dans un pays sans risque particulier'],ok:[0,2],ko:'Certains voyages imposent un délai d\'attente. Vérifiez avec le médecin du CTS.'},
  {q:'Avez-vous pris des médicaments cette semaine (hors contraception) ?',opts:['Non','Oui, des antibiotiques','Oui, autre chose'],ok:[0],ko:'Certains médicaments imposent un délai. Le médecin du CTS vous confirmera.'},
  {q:'Avez-vous eu une intervention chirurgicale ou un tatouage dans les 4 derniers mois ?',opts:['Non','Oui'],ok:[0],ko:'Un tatouage impose 4 mois d\'attente. Après une opération, le délai dépend de l\'intervention.'},
  {q:'Avez-vous déjà donné votre sang ?',opts:['Non, c\'est ma première fois ! 🎉','Oui, il y a plus de 10 semaines','Oui, il y a moins de 10 semaines'],ok:[0,1],ko:'Il faut au moins 10 semaines entre deux dons de sang total.'},
  {q:'Quel est votre sexe ? (pour le calcul de fréquence de don)',opts:['Femme','Homme','Préfère ne pas répondre'],ok:[0,1,2],ko:''},
];
let eligStep=0,eligAnswers=[];
function initElig(){eligStep=0;eligAnswers=[];renderElig();}
function renderElig(){
  const card=document.getElementById('elig-card');
  if(eligStep>=ELIG_QS.length){renderEligResult();return;}
  const q=ELIG_QS[eligStep];
  let h='<div class="elig-progress">'+ELIG_QS.map((_,i)=>'<div class="elig-step'+(i<eligStep?' done':i===eligStep?' current':'')+'"></div>').join('')+'</div>';
  h+='<div class="elig-q" id="elig-q" tabindex="-1"><span class="num">'+(eligStep+1)+'/'+ELIG_QS.length+'</span> — '+q.q+'</div>';
  h+='<div class="elig-opts" role="group" aria-labelledby="elig-q">'+q.opts.map((o,i)=>'<button type="button" class="elig-opt" aria-pressed="false" onclick="eligAnswer('+i+')"><span class="check" aria-hidden="true"></span><span>'+o+'</span></button>').join('')+'</div>';
  if(eligStep>0)h+='<div class="elig-nav"><button class="btn btn-outline btn-sm" onclick="eligStep--;renderElig()">← Retour</button><div></div></div>';
  card.innerHTML=h;
  eligFocus('#elig-q');
}
// Après une réponse, la carte est redessinée : le focus va sur la nouvelle question ou sur le résultat,
// pour que la personne au clavier ou au lecteur d'écran ne reparte pas du haut de la page.
let eligSuivi=false;
function eligFocus(sel){
  if(!eligSuivi)return;
  const el=document.querySelector('#elig-card '+sel);
  if(el){el.setAttribute('tabindex','-1');el.focus();}
}
function eligAnswer(i){
  eligAnswers[eligStep]=i;
  const q=ELIG_QS[eligStep];
  const opts=document.querySelectorAll('.elig-opt');
  opts[i].classList.add('selected');opts[i].setAttribute('aria-pressed','true');opts[i].querySelector('.check').textContent='✓';
  eligSuivi=true;

  // If answer is NOT ok and there's a ko message → stop immediately
  if(!q.ok.includes(i)&&q.ko){
    opts[i].style.borderColor='var(--orange)';opts[i].style.background='rgba(242,169,59,.08)';
    setTimeout(()=>{renderEligStop(q.ko);},500);
    return;
  }
  setTimeout(()=>{eligStep++;renderElig();},400);
}
function renderEligStop(reason){
  const card=document.getElementById('elig-card');
  const answered=eligStep+1;
  card.innerHTML='<div class="elig-progress">'+ELIG_QS.map((_,i)=>'<div class="elig-step'+(i<eligStep?' done':i===eligStep?' current':'')+'"></div>').join('')+'</div>'+
    '<div class="elig-result"><div class="elig-result-icon">⚠️</div>'+
    '<h2 style="color:var(--orange)">Éligibilité à vérifier</h2>'+
    '<p style="font-size:15px;color:var(--text-dim);line-height:1.6;margin:12px 0">'+reason+'</p>'+
    '<p style="font-size:14px;color:var(--text-dim);margin:8px 0">Cela ne veut pas forcément dire que vous n’êtes pas éligible. Le médecin du CTS pourra vous confirmer.</p>'+
    '<div style="margin-top:20px;display:flex;gap:10px;justify-content:center;flex-wrap:wrap">'+
    '<button class="btn btn-gold" onclick="goChat()">🤖 Vérifier avec le chatbot IA</button>'+
    '<a href="https://www.hug.ch/don-du-sang/donner-mon-sang" target="_blank" aria-describedby="ext-link-notice" class="btn btn-outline" style="text-decoration:none">🏥 Contacter le CTS HUG</a>'+
    '<button class="btn btn-outline btn-sm" onclick="initElig()">🔄 Refaire le test</button></div></div>';
  window._eligWarnings=[reason];
  eligFocus('h2');
}
function renderEligResult(){
  let pass=true,warnings=[];
  eligAnswers.forEach((a,i)=>{
    const q=ELIG_QS[i];
    if(!q.ok.includes(a)&&q.ko){warnings.push(q.ko);pass=false;}
  });
  const card=document.getElementById('elig-card');
  if(pass){
    card.innerHTML='<div class="elig-result"><div class="elig-result-icon">🎉</div><h2 style="color:var(--green)">Vous êtes probablement éligible !</h2><p>Tous les voyants sont au vert. La validation finale se fera avec le médecin du centre de transfusion.</p><div style="margin-top:20px;display:flex;gap:10px;justify-content:center;flex-wrap:wrap"><a href="https://www.onedoc.ch/fr/hopital/geneve/e1jf/don-du-sang-hug" onclick="bmbReserver(this.href,&quot;onedoc&quot;,&quot;geneve&quot;)" target="_blank" aria-describedby="ext-link-notice" class="btn btn-gold" style="text-decoration:none"><svg class="picto-l" aria-hidden="true" focusable="false"><use href="../../assets/pictos.svg?v=20261215c#calendrier"></use></svg>Prendre RDV sur OneDoc</a><button class="btn btn-outline" onclick="generateForm()">📝 Remplir mon questionnaire HUG</button><button class="btn btn-outline btn-sm" onclick="initElig()">🔄 Refaire le test</button></div></div>';
  }else{
    card.innerHTML='<div class="elig-result"><div class="elig-result-icon">⚠️</div><h2 style="color:var(--orange)">Éligibilité à vérifier</h2><p>Quelques points nécessitent une vérification avec le médecin :</p><ul style="text-align:left;margin:12px 0;padding-left:20px;font-size:15px;color:var(--text-dim);line-height:1.8">'+warnings.map(w=>'<li>'+w+'</li>').join('')+'</ul><p>Cela ne veut pas forcément dire que vous n’êtes pas éligible. Le médecin du CTS pourra vous confirmer.</p><div style="margin-top:20px;display:flex;gap:10px;justify-content:center;flex-wrap:wrap"><button class="btn btn-gold" onclick="goChat()">🤖 Vérifier avec le chatbot IA</button><a href="https://www.hug.ch/don-du-sang/donner-mon-sang" target="_blank" aria-describedby="ext-link-notice" class="btn btn-outline" style="text-decoration:none">🏥 Contacter le CTS HUG</a><button class="btn btn-outline btn-sm" onclick="initElig()">🔄 Refaire le test</button></div></div>';
    // Store warnings for chatbot context
    window._eligWarnings=warnings;
  }
  document.getElementById('form-area').style.display=pass?'block':'none';
  eligFocus('h2');
}
// refonte-multipage : generateForm() ouvrait l'accordéon du questionnaire dans la même page.
// Devenu une vraie page (questionnaire.html) : on transmet juste le sexe repéré par le pré-test
// (seule donnée qu'il pré-remplissait qui ne vient pas de la session), puis on y navigue.
// Le nom/prénom se pré-remplit lui-même sur questionnaire.html via la session BeeAcces, disponible partout.
function generateForm(){
  try{
    var g=eligAnswers[7]===0?'F':eligAnswers[7]===1?'M':'';
    if(g) sessionStorage.setItem('bmb-qh-sexe', g);
  }catch(e){}
  location.href='questionnaire.html';
}

// Init eligibility on first load (comportement d'origine : non conditionne a la navigation)
initElig();
