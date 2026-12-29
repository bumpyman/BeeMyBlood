/* BeeBot Pro : repères sourcés et discussion. */
// ========================= BEEBOT PRO =========================
// Les réponses locales et le panneau Protocoles viennent du condensé des textes officiels (../api/condense-prescriptions.json).
// Chaque point y porte son document, sa version, sa date d'entrée en vigueur et son paragraphe. Aucune réponse n'est écrite ici de mémoire.
// sec : sections du condensé reprises dans la réponse ; txt : position de BeeMyBlood, sans source externe ; docs : liste des textes suivis.
const proKB=[
  {keys:['rai positive','rai+','anti-c','anti-e','anti-k','allo-immunis','anticorps irrégulier'],sec:['pretransfusionnel']},
  {keys:['drépanocytose','drépanocytaire','scd','hbs','falciform','échange transfusion','érythrocytaphérèse','thalassémie'],sec:['drepanocytose']},
  {keys:['seuil','stock critique','alerte','minimum','commande'],txt:'Les seuils de stock affichés dans ce portail sont des valeurs de démonstration. Pour les seuils réels, adressez-vous à votre service de transfusion.'},
  {keys:['validité rai','durée rai','72h','96h','21 jours','péremption rai'],sec:['pretransfusionnel']},
  {keys:['plaquette','cp','compatibilité plaquette','thrombopénie','réfractaire'],sec:['plaquettes']},
  {keys:['duffy','fy','fy(a-b-)','duffy négatif','phénotype rare','rare'],sec:['rares']},
  {keys:['guideline','crs','protocole','réglementation','swissmedic','loi','directive','hémovigilance'],sec:['vigilance'],docs:true},
  {keys:['urgence','o négatif','transfusion massive','hémorragie','protocole urgence','massive'],sec:['urgence']},
  {keys:['groupe rare','registre','isbt','phénotype étendu','banque rare'],sec:['rares']}
];

// Mots-clés de la base locale dans la langue choisie, comme dans l'espace donneur (KB_MOTS) : une question posée
// en anglais, en allemand, en italien ou en romanche trouve la même fiche. Clé : premier mot-clé français de la fiche.
var PRO_KB_MOTS={
  'rai positive':{en:['antibody screen','positive screen','irregular antibod','alloantibod','alloimmunis','alloimmuniz','anti-c','anti-e','anti-k'],de:['antikorpersuchtest','antikorper','irregulare antikorper','alloimmunisierung','anti-c','anti-e','anti-k'],it:['ricerca anticorpi','anticorpi irregolari','alloimmunizzazione','anti-c','anti-e','anti-k'],rm:['anticorps irregular','alloimmunisaziun','anti-c','anti-e','anti-k']},
  'drépanocytose':{en:['sickle','hbs','exchange transfusion','red cell exchange','erythrocytapheresis'],de:['sichelzell','hbs','austauschtransfusion','erythrozytapherese'],it:['drepanocit','falciform','hbs','eritrocitoaferesi','eritroexchange'],rm:['drepanocit','falciform','hbs','eritrocitaferesa','transfusiun da barat']},
  'seuil':{en:['threshold','critical stock','alert','minimum stock','order'],de:['schwelle','kritischer bestand','alarm','mindestbestand','bestellung'],it:['soglia','scorta critica','allerta','scorta minima','ordine'],rm:['limita','stock critic','alarm','stock minimal','empustaziun']},
  'validité rai':{en:['screen validity','sample validity','valid for','72 h','72h','21 days'],de:['gultigkeit','gultig','72 h','72h','21 tage'],it:['validita','valido','72 ore','72h','21 giorni'],rm:['validitad','valid','72 uras','72h','21 dis']},
  'plaquette':{en:['platelet','thrombocytopenia','refractor'],de:['thrombozyt','thrombozytopenie','refraktar'],it:['piastrin','trombocitopenia','refrattar'],rm:['trombocit','trombocitopenia','refractar']},
  'duffy':{en:['duffy','rare phenotype','rare'],de:['duffy','seltener phanotyp','selten'],it:['duffy','fenotipo raro','raro'],rm:['duffy','fenotip rar','rar']},
  'guideline':{en:['guideline','regulation','law','directive','swissmedic'],de:['richtlinie','vorschrift','gesetz','swissmedic'],it:['linee guida','prescrizion','legge','direttiva','swissmedic'],rm:['directiva','prescripziun','lescha','swissmedic']},
  'urgence':{en:['emergency','massive transfusion','haemorrhage','hemorrhage','bleeding','o negative'],de:['notfall','massivtransfusion','blutung','o negativ'],it:['urgenza','emergenza','trasfusione massiva','emorragia','o negativo'],rm:['urgenza','transfusiun massiva','emorragia','sanguinaziun','o negativ']},
  'groupe rare':{en:['rare group','rare blood','registry','register','isbt','extended phenotype'],de:['seltene blutgruppe','register','isbt','erweiterter phanotyp'],it:['gruppo raro','registro','isbt','fenotipo esteso'],rm:['gruppa rara','register','isbt','fenotip extendi']}
};
function proKBMatch(q){
  q=q.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  var lg=window.bmbLangue||'fr';
  var best=null,bestScore=0;
  proKB.forEach(function(entry){
    var score=0;
    // mots-clés français, toujours cherchés, puis ceux de la langue choisie
    entry.keys.concat((lg!=='fr'&&PRO_KB_MOTS[entry.keys[0]]&&PRO_KB_MOTS[entry.keys[0]][lg])||[]).forEach(function(k){
      var kn=k.normalize('NFD').replace(/[\u0300-\u036f]/g,'');
      if(q.indexOf(kn)>-1) score+=3;
      else{kn.split(/\s+/).forEach(function(w){if(w.length>2&&q.indexOf(w)>-1)score+=1;});}
    });
    if(score>bestScore){bestScore=score;best=entry;}
  });
  return bestScore>=1?best:null;
}

// ---- Repères sourcés (condensé des textes officiels) ----
var proCondense=null;
var PRO_STATUT='BeeMyBlood est un prototype de recherche, sans statut de dispositif médical. Le texte officiel et le protocole de votre établissement font foi.';
var PRO_ICONES={pretransfusionnel:'🔬',urgence:'🩸',drepanocytose:'🧬',plaquettes:'📊',rares:'🧩',vigilance:'⚖️'};
function proEsc(x){return String(x==null?'':x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
function proJour(x){ // '01/02/2026' ou '2026-12-06' -> '01.02.2026'
  var m=String(x||'').match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return m?m[3]+'.'+m[2]+'.'+m[1]:String(x||'').replace(/\//g,'.');
}
function proDocSource(d){ // titre officiel (gardé en français), numéro, version, date d'entrée en vigueur
  var T=window.bmbT||String;
  return '<span translate="no" lang="fr">'+proEsc(d.titre)+'</span>, n° '+proEsc(d.numero)+(d.version?', '+T('version')+' '+proEsc(d.version):'')+', '+T('en vigueur dès le')+' '+proJour(d.en_vigueur_des);
}
function proSection(id){
  var r=null;
  ((proCondense&&proCondense.sections)||[]).forEach(function(x){if(x.id===id)r=x;});
  return r;
}
// Une section : ses points, le paragraphe entre parenthèses, puis la source complète et la date de lecture
function proSectionHtml(sec){
  var T=window.bmbT||String,docs={},cites=[],h='<ul class="rep-liste">';
  proCondense.documents.forEach(function(d){docs[d.cle]=d;});
  sec.points.forEach(function(pt){
    (pt.refs||[]).forEach(function(k){if(docs[k]&&cites.indexOf(k)<0)cites.push(k);});
    h+='<li>'+proEsc(T(pt.texte))+(pt.passage?' <span class="rep-pass" translate="no" lang="fr">('+proEsc(pt.passage)+')</span>':'')+'</li>';
  });
  h+='</ul><p class="rep-src">📄 '+cites.map(function(k){return proDocSource(docs[k]);}).join(' · ')+'. '
    +proEsc(T('Lu à la source par BeeMyBlood le '+proJour(sec.lu_le||proCondense.verifie_le)+'. Le texte officiel fait foi.'))+'</p>';
  return h;
}
function proDocsHtml(){ // textes en vigueur suivis par BeeMyBlood, avec version et date
  var T=window.bmbT||String,c=proCondense,h='<b>'+proEsc(T('Textes officiels suivis par BeeMyBlood'))+'</b><ul class="rep-liste">';
  c.documents.forEach(function(d){if(d.statut!=='à venir')h+='<li>'+proDocSource(d)+'</li>';});
  h+='</ul><p class="rep-src">'+proEsc(T('Liste contrôlée le '+proJour(c.verifie_le)+'.'))
    +(c.a_venir&&c.a_venir.date?' '+proEsc(T('De nouvelles versions entrent en vigueur le '+proJour(c.a_venir.date)+'.')):'')
    +' <a href="https://vorschriften.blutspende.ch/fr/downloads/" target="_blank" rel="noopener" style="color:var(--amber-400)" translate="no">vorschriften.blutspende.ch</a></p>';
  return h;
}
function proStatutHtml(){return '<p class="rep-statut">'+proEsc((window.bmbT||String)(PRO_STATUT))+'</p>';}
// Réponse locale de BeeBot Pro pour une fiche de proKB ; null si le condensé n'est pas chargé
function proReponseLocale(fiche){
  var T=window.bmbT||String,h='';
  if(fiche.txt) h+=proEsc(T(fiche.txt));
  if(fiche.sec||fiche.docs){
    if(!proCondense) return null;
    (fiche.sec||[]).forEach(function(id){var x=proSection(id);if(x)h+='<b>'+proEsc(T(x.titre))+'</b>'+proSectionHtml(x);});
    if(fiche.docs) h+=proDocsHtml();
  }
  return h+proStatutHtml();
}
function proRendreReperes(){
  var el=document.getElementById('proReperes'),T=window.bmbT||String;
  if(!el||!proCondense) return;
  var ouverts={};
  el.querySelectorAll('.pro-acc.open').forEach(function(a){ouverts[a.getAttribute('data-rep')]=1;});
  el.setAttribute('data-no-i18n',''); // textes déjà rendus dans la langue choisie
  el.innerHTML=proCondense.sections.filter(function(x){return x.repere_pro;}).map(function(x){
    var o=ouverts[x.id];
    return '<div class="pro-acc'+(o?' open':'')+'" data-rep="'+proEsc(x.id)+'">'
      +'<button type="button" class="pro-acc-head" aria-expanded="'+(o?'true':'false')+'" onclick="toggleProAcc(this)">'
      +'<span style="display:flex;align-items:center;gap:.5rem"><span aria-hidden="true">'+(PRO_ICONES[x.id]||'📄')+'</span><span style="font-weight:700">'+proEsc(T(x.titre))+'</span></span>'
      +'<svg class="acc-chev" viewBox="0 0 24 24" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg></button>'
      +'<div class="pro-acc-body"><div class="rep-corps">'+proSectionHtml(x)+'</div></div></div>';
  }).join('')+proStatutHtml();
}

// Conversion Markdown simple -> HTML (gras, italique, listes, titres, sauts de ligne)
function mdToHtml(s){
  if(!s) return '';
  var esc=String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  esc=esc.replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/(^|[^*])\*([^*\n]+)\*/g,'$1<i>$2</i>').replace(/`([^`]+)`/g,'<code>$1</code>');
  var out=[],inList=false,listType='';
  esc.split('\n').forEach(function(l){
    var mUl=l.match(/^\s*[-•*]\s+(.*)/),mOl=l.match(/^\s*\d+[.)]\s+(.*)/),mH=l.match(/^\s*#{1,4}\s+(.*)/);
    if(mUl||mOl){var t=mUl?'ul':'ol';if(!inList||listType!==t){if(inList)out.push('</'+listType+'>');out.push('<'+t+'>');inList=true;listType=t;}out.push('<li>'+(mUl?mUl[1]:mOl[1])+'</li>');}
    else{if(inList){out.push('</'+listType+'>');inList=false;}if(mH)out.push('<b>'+mH[1]+'</b><br>');else if(l.trim()==='')out.push('<br>');else out.push(l+'<br>');}
  });
  if(inList)out.push('</'+listType+'>');
  return out.join('').replace(/(<br>){3,}/g,'<br><br>').replace(/<\/(ul|ol)><br>/g,'</$1>').replace(/(<br>)+$/,'');
}
// Réponse du modèle : HTML nettoyé (assets/nettoyer-html.js, avec gras Markdown résiduel converti), sinon Markdown -> HTML
function formatBotReply(s){
  if(!s) return '';
  if(/<(b|br|ul|ol|li|p|a|strong|em|sup)\b/i.test(s)){
    var h=s.replace(/\*\*(.+?)\*\*/g,'<b>$1</b>');
    if(!/<(br|p|li)\b/i.test(h)) h=h.replace(/\n/g,'<br>');
    return window.bmbNettoyerHtml?window.bmbNettoyerHtml(h):mdToHtml(s);
  }
  return mdToHtml(s);
}

function proAddMsg(html,isUser){
  var el=document.getElementById('proBotMsgs');
  var d=document.createElement('div');
  d.className=isUser?'user-msg-pro':'bot-msg-pro';
  d.setAttribute('data-no-i18n',''); // question saisie et réponse déjà dans la langue choisie : le moteur n'y touche pas
  if(isUser)d.textContent=html; else d.innerHTML=formatBotReply(html);
  el.appendChild(d);
  el.scrollTop=el.scrollHeight;
}

function proShowTyping(){
  var el=document.getElementById('proBotMsgs');
  var d=document.createElement('div');
  d.className='bot-msg-pro';d.id='pro-typing';
  d.innerHTML='<span style="color:var(--slate-400);font-size:.8rem;margin-right:6px">BeeBot Pro réfléchit</span><span class="typing-dot"></span><span class="typing-dot"></span><span class="typing-dot"></span>';
  el.appendChild(d);el.scrollTop=el.scrollHeight;
}
function proRemoveTyping(){var t=document.getElementById('pro-typing');if(t)t.remove();}

function proSg(btn){
  var q=btn.textContent.trim(), qFr=btn.getAttribute('data-q')||q; // libellé affiché (traduit) ; data-q garde le français pour la base locale
  proAddMsg(q,true);
  btn.remove();
  proShowTyping();
  setTimeout(function(){ proCallAPI(q,qFr); },300);
}

function proSend(){
  var input=document.getElementById('proBotInput');
  var q=input.value.trim();if(!q)return;
  input.value='';
  proAddMsg(q,true);
  proShowTyping();
  setTimeout(function(){ proCallAPI(q); },300);
}

function proCallAPI(q,qFr){
  // Try API first, fallback to local KB
  var T=window.bmbT||String, lang=window.bmbLangue||'fr';
  fetch('api.php',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(lang==='fr'?{question:q,context:'pro'}:{question:q,context:'pro',lang:lang})})
  .then(function(r){if(!r.ok)throw new Error('API unavailable');return r.text();}).then(function(t){return JSON.parse(t.replace(/^[sS]*?(?={)/,''));})
  .then(function(data){
    proRemoveTyping();
    if(data.answer) proAddMsg(data.answer,false);
    else throw new Error('No answer');
  })
  .catch(function(){
    proRemoveTyping();
    // Fallback to local KB
    var match=proKBMatch(qFr||q), rep=match?proReponseLocale(match):null;
    if(rep) proAddMsg(rep,false);
    else proAddMsg(proEsc(T('Cette question sort des repères vérifiés par BeeMyBlood, et l’assistant en ligne est indisponible pour le moment.'))+'<br><br>'+proEsc(T('Consultez les Prescriptions de Transfusion CRS Suisse ou le protocole de votre établissement.'))+' <a href="https://vorschriften.blutspende.ch/fr/downloads/" target="_blank" rel="noopener" style="color:var(--amber-400)" translate="no">vorschriften.blutspende.ch</a>'+proStatutHtml(),false);
  });
}
