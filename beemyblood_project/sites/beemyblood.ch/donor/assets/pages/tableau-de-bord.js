updateBreadcrumb('dashboard');
// refonte-multipage : page reservee, meme garde qu'impact.html au chargement.
try{
  if(window.BeeAcces && !window.BeeAcces.deverrouille()){
    window.BeeAcces.exiger(function(){});
  }
}catch(e){}

function toggleSetting(el){
  el.classList.toggle('on');
  const label=el.closest('div[style]').querySelector('strong').textContent;
  const state=el.classList.contains('on')?'activé':'désactivé';
  showToast(label+' '+state);
}
function cycleSetting(el){
  const opts=['Urgences uniquement','Toutes les alertes','1× par jour','Désactivé'];
  const lbl=el.closest('div[style]').querySelector('.setting-freq-lbl');
  if(!lbl)return;
  let idx=opts.indexOf(lbl.textContent);
  idx=(idx+1)%opts.length;
  lbl.textContent=opts[idx];
  el.textContent=opts[idx]==='Désactivé'?'Activer →':'Modifier →';
  showToast('Fréquence : '+opts[idx]);
}

// ===== BLOOD TYPE COMPATIBILITY EXPLORER =====
const COMPAT_INFO={
  'O-':{give:['O-','O+','A-','A+','B-','B+','AB-','AB+'],recv:['O-'],pct:'7%',note:'Donneur universel 🏆 — Stock toujours critique'},
  'O+':{give:['O+','A+','B+','AB+'],recv:['O-','O+'],pct:'38%',note:'Groupe le plus courant en Suisse'},
  'A-':{give:['A-','A+','AB-','AB+'],recv:['O-','A-'],pct:'6%',note:'Demandé pour les urgences'},
  'A+':{give:['A+','AB+'],recv:['O-','O+','A-','A+'],pct:'32%',note:'Deuxième groupe le plus courant'},
  'B-':{give:['B-','B+','AB-','AB+'],recv:['O-','B-'],pct:'2%',note:'Rare en Suisse — très recherché'},
  'B+':{give:['B+','AB+'],recv:['O-','O+','B-','B+'],pct:'11%',note:'Environ une personne sur dix en Suisse',noteDemo:'Ton groupe, Amine ! 🐝'},
  'AB-':{give:['AB-','AB+'],recv:['O-','A-','B-','AB-'],pct:'1%',note:'Le plus rare — chaque don est précieux'},
  'AB+':{give:['AB+'],recv:['O-','O+','A-','A+','B-','B+','AB-','AB+'],pct:'4%',note:'Receveur universel — peut recevoir de tous'}
};
function selectCompat(grp){
  document.querySelectorAll('.compat-cell').forEach(c=>{
    c.classList.toggle('selected',c.textContent.trim().replace('🩸','')===grp);
  });
  const c=COMPAT_INFO[grp];if(!c)return;
  document.getElementById('compat-result').innerHTML=
    `<strong style="color:var(--gold)">${grp}</strong> · <span style="color:var(--text-muted)">${c.pct} de la population</span><br>`+
    `<span class="compat-give">✅ Peut donner à :</span> <strong>${c.give.join(', ')}</strong> (${c.give.length} groupe${c.give.length>1?'s':''})<br>`+
    `<span class="compat-recv">📥 Peut recevoir de :</span> <strong>${c.recv.join(', ')}</strong> (${c.recv.length} groupe${c.recv.length>1?'s':''})<br>`+
    `<span style="color:var(--text-muted)">${(c.noteDemo&&document.documentElement.classList.contains('bmb-demo'))?c.noteDemo:c.note}</span>`;
}

// ===== COUNTDOWN RING ANIMATION =====
function animateCountdownRing(){
  const prog=document.getElementById('cd-prog');if(!prog)return;
  const circumference=2*Math.PI*38;
  const pct=0.48; // 48% elapsed
  prog.style.strokeDasharray=circumference;
  prog.style.strokeDashoffset=circumference;
  setTimeout(()=>{prog.style.strokeDashoffset=circumference*(1-pct);},200);
}

// ===== DAILY BLOOD FACTS =====
const DAILY_FACTS=[
  {icon:'💡',text:'Les plaquettes se conservent <strong style="color:var(--gold)">7 jours</strong> seulement. C\'est pourquoi les dons réguliers comptent autant.'},
  {icon:'🧬',demo:true,text:'Ton phénotype Duffy négatif est présent chez <strong style="color:var(--gold)">&lt;1%</strong> de la population suisse, mais chez <strong style="color:var(--gold)">68%</strong> des personnes d\'ascendance africaine.'},
  {icon:'🏥',text:'En Suisse, il faut environ <strong style="color:var(--gold)">700 dons par jour</strong>, dont 50 dans le canton de Genève.'},
  {icon:'🌍',text:'Environ <strong style="color:var(--gold)">120 millions</strong> de dons de sang sont collectés dans le monde. En Suisse, on a compté 252\'703 dons en 2025.'},
  {icon:'❄️',text:'Le plasma frais congelé se conserve <strong style="color:var(--gold)">2 ans</strong> à −25 °C ou moins, les globules rouges jusqu\'à 42 jours entre 2 et 6 °C, les plaquettes 7 jours entre 20 et 24 °C sous agitation.'},
  {icon:'🧪',text:'Chaque don est testé pour le <strong style="color:var(--gold)">VIH, les hépatites B, C et E et la syphilis</strong>. D\'autres analyses s\'ajoutent selon la situation.'},
  {icon:'🩸',text:'En général, un homme peut donner <strong style="color:var(--gold)">4 fois par an</strong>, une femme <strong style="color:var(--gold)">3 fois</strong>. Il faut au moins 10 semaines entre deux dons de sang total.'},
  {icon:'🔬',text:'L\'<strong style="color:var(--gold)">érythrocytaphérèse</strong> permet de prélever deux concentrés de globules rouges en une seule séance.'},
  {icon:'🐝',text:'Le nom « BeeMyBlood » vient de l\'abeille : <strong style="color:var(--gold)">travailleuse collective</strong>, chaque individu contribue à la survie de la ruche. Comme chaque donneur.'}
];
let dfIdx=0;
// Les faits qui décrivent le personnage fictif ne s'affichent qu'en mode démonstration.
function dfListe(){const demo=document.documentElement.classList.contains('bmb-demo');return DAILY_FACTS.filter(f=>!f.demo||demo);}
function nextDailyFact(){
  const liste=dfListe();
  dfIdx=(dfIdx+1)%liste.length;
  const f=liste[dfIdx];
  const icon=document.getElementById('df-icon');
  const text=document.getElementById('df-text');
  const counter=document.getElementById('df-counter');
  // Fade out/in
  text.style.opacity='0';text.style.transform='translateX(8px)';
  setTimeout(()=>{
    icon.textContent=f.icon;
    text.innerHTML=f.text;
    counter.textContent=(dfIdx+1)+'/'+liste.length;
    text.style.opacity='1';text.style.transform='translateX(0)';
  },200);
}
(function(){const c=document.getElementById('df-counter');if(c)c.textContent='1/'+dfListe().length;})();
// Add transition to fact text
setTimeout(()=>{
  const t=document.getElementById('df-text');
  if(t)t.style.transition='opacity .2s,transform .2s';
},100);

setTimeout(animateCountdownRing,300);

// ===== WRAPPED VIDEO CAROUSEL =====
const wrappedVids=[
  {emoji:'💛',name:'Amina, 24 ans',role:'Vit avec une drépanocytose · Receveuse',quote:'« Chaque poche que je reçois vient d\'un inconnu. Toi, Faucon-283, tu es cet inconnu. Et tu changes ma vie tous les mois. Merci. »',attr:'— Amina · Vit avec une drépanocytose'},
  {emoji:'🏥',name:'Dre Waldvogel',role:'Responsable CTS · HUG',quote:'« En 15 ans de médecine, je n\'ai jamais vu un outil qui connecte autant les donneurs à l\'impact de leur geste. Vous n\'êtes pas juste des numéros dans notre frigo — vous êtes des partenaires. »',attr:'— Dre Waldvogel · CTS HUG'},
  {emoji:'👨‍👩‍👧',name:'Papa de Léa, 6 ans',role:'Père d\'une enfant transfusée · Chirurgie cardiaque',quote:'« Ma fille a reçu 4 poches pendant son opération. On ne saura jamais qui a donné ce sang. Mais ce quelqu\'un a donné à Léa la chance de souffler ses bougies cette année. »',attr:'— Papa de Léa · Chirurgie cardiaque pédiatrique'},
  {emoji:'💪',name:'Moussa, 31 ans',role:'Vit avec une drépanocytose · Retour au travail',quote:'« J\'ai frôlé la mort en crise vaso-occlusive. 6 poches de CE phénotypés en 48h. Trois semaines après, j\'étais de retour au bureau. Sans les donneurs rares, je ne serais pas là pour vous dire merci. »',attr:'— Moussa · Vit avec une drépanocytose'},
  {emoji:'🐝',name:'L\'équipe BeeMyBlood',role:'Convivens Lab · HEG Genève · 2026',quote:'« Merci, Amine. Tu fais partie d\'une communauté de héros silencieux. Chaque don, chaque parrainage, chaque partie de HémoRush rapproche quelqu\'un d\'une vie sauvée. Continue. On a besoin de toi. »',attr:'— L\'équipe BeeMyBlood™'}
];
let wvIdx=0,wvTimer=null;
function goWrappedVid(i){
  wvIdx=i;
  const v=wrappedVids[i];
  document.getElementById('wv-emoji').textContent=v.emoji;
  document.getElementById('wv-name').textContent=v.name;
  document.getElementById('wv-role').textContent=v.role;
  document.getElementById('wv-quote').textContent=v.quote;
  document.getElementById('wv-attr').textContent=v.attr;
  document.getElementById('wv-poster').style.display='flex';
  document.getElementById('wv-playing').style.display='none';
  document.getElementById('wv-progress').style.width='0';
  if(wvTimer)clearInterval(wvTimer);
  document.querySelectorAll('.wv-dot').forEach((d,di)=>{d.style.background=di===i?'var(--gold)':'var(--dark-border)';});
}
function cycleWrappedVid(){
  const poster=document.getElementById('wv-poster');
  const playing=document.getElementById('wv-playing');
  if(playing.style.display==='flex'){
    // Currently playing → go to next
    if(wvTimer)clearInterval(wvTimer);
    wvIdx=(wvIdx+1)%wrappedVids.length;
    goWrappedVid(wvIdx);
    return;
  }
  // Start playing
  poster.style.display='none';
  playing.style.display='flex';
  const prog=document.getElementById('wv-progress');
  let pct=0;
  const duration=8000; // 8 seconds per message
  const step=50;
  wvTimer=setInterval(()=>{
    pct+=step/duration*100;
    prog.style.width=Math.min(pct,100)+'%';
    if(pct>=100){
      clearInterval(wvTimer);
      // Auto-advance after 1s pause
      setTimeout(()=>{
        wvIdx=(wvIdx+1)%wrappedVids.length;
        goWrappedVid(wvIdx);
      },1000);
    }
  },step);
}

// ===== SHAREABLE DONOR CARD =====
function shareCard(target){
  if(target==='instagram'){
    alert('📸 Carte exportée ! Ouvre Instagram Stories et colle l\'image.\n\n(En production : export canvas → partage natif)');
  } else {
    const url='https://beemyblood.ch/invite/faucon-283';
    if(navigator.clipboard){
      navigator.clipboard.writeText(url).then(()=>alert('📋 Lien copié !\n'+url));
    } else {
      alert('📋 Ton lien de parrainage :\n'+url);
    }
  }
}
