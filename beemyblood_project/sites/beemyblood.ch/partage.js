/*
 * BeeMyBlood — Partage de l’état des stocks de sang sur les réseaux
 * Lit le baromètre officiel (api/donnees.php), compose un message d’appel au don et une image, puis propose les réseaux.
 * Usage : BeePartage.stocks({ code:'geneve', ton:'donneur' | 'pro', donnees: <réponse de donnees.php, facultatif> })
 * Inclure : <script src="partage.js" defer></script> (chemin relatif à la page)
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */
(function(){
  'use strict';
  var SITE = 'https://www.beemyblood.ch';
  function urlPartage(r){ return SITE + '/stocks/' + (r && r.code && r.code !== 'geneve' ? '?r=' + r.code : ''); }
  var NIV = {
    critique:{ l:'Critique', c:'#E5484D', signe:'!!' },
    bas:     { l:'Bas',      c:'#F2A93B', signe:'!'  },
    normal:  { l:'Normal',   c:'#3B9BE8', signe:''   },
    eleve:   { l:'Élevé',    c:'#8FD0FF', signe:''   },
    inconnu: { l:'Non communiqué', c:'#8a8a99', signe:'' }
  };
  var cache = null;
  function esc(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;'); }
  function charger(){
    if(cache) return Promise.resolve(cache);
    return fetch('/api/donnees.php',{cache:'no-store'}).then(function(r){ if(!r.ok) throw new Error('http '+r.status); return r.text(); })
      .then(function(t){ cache = JSON.parse(t.replace(/^[\s\S]*?(?=\{)/,'')); return cache; });
  }
  function region(d, code){
    var s = (d && d.stocks) || []; if(!s.length) return null;
    return s.filter(function(x){ return x.code===code; })[0] || s[0];
  }
  // ---------- Langue du message et de l’image : celle de la page (français, anglais, allemand, italien, romanche) ----------
  var M = {
    fr:{ ge:'Genève', ch:'Suisse', titre:'Stocks de sang', a:'à', crit:'Niveau critique', bas:'Niveau bas', ok:'Tous les groupes sont à un niveau normal ou élevé aujourd’hui.',
      besoinGe:'Saviez-vous que Genève a besoin de 10 nouveaux donneurs chaque semaine? Et si c’était vous aujourd’hui?', besoin:'Les stocks tiennent grâce aux donneurs réguliers. Et si c’était vous aujourd’hui?',
      pro:'Nous avons besoin de vous. ', appel:'Un don prend 45 minutes et peut aider jusqu’à 3 personnes. Vérifiez votre éligibilité en 2 minutes et trouvez une collecte près de chez vous sur: ',
      source:'Source: baromètre officiel de Transfusion CRS Suisse.', partage:'Partagé depuis BeeMyBlood.', tags:['#DonDuSang','#Genève'],
      court:'Sang', corrects:'Stocks corrects.', besoinCourtGe:'Il faut 10 nouveaux donneurs par semaine. Et si c’était vous?', besoinCourt:'Les donneurs réguliers font la différence. Et si c’était vous?', appelCourt:'Vérifiez votre éligibilité en 2 minutes: ',
      bandeGe:['Genève a besoin de 10 nouveaux','donneurs chaque semaine.'], bande:['Les donneurs réguliers','font la différence.'], question:'Et si c’était vous aujourd’hui?', objet:'on a besoin de donneurs',
      niveaux:{ critique:'Critique', bas:'Bas', normal:'Normal', eleve:'Élevé', inconnu:'Non communiqué' } },
    en:{ ge:'Geneva', ch:'Switzerland', titre:'Blood stocks', a:'in', crit:'Critical level', bas:'Low level', ok:'All blood groups are at a normal or high level today.',
      besoinGe:'Did you know that Geneva needs 10 new donors every week? What if it were you today?', besoin:'The blood supply holds thanks to regular donors. What if it were you today?',
      pro:'We need you. ', appel:'A donation takes 45 minutes and can help up to 3 people. Check your eligibility in 2 minutes and find a blood drive near you at: ',
      source:'Source: official barometer of Swiss Transfusion SRC.', partage:'Shared from BeeMyBlood.', tags:['#BloodDonation','#Geneva'],
      court:'Blood', corrects:'Stocks are adequate.', besoinCourtGe:'Geneva needs 10 new donors a week. What if it were you?', besoinCourt:'Regular donors make the difference. What if it were you?', appelCourt:'Check your eligibility in 2 minutes: ',
      bandeGe:['Geneva needs 10 new','donors every week.'], bande:['Regular donors','make the difference.'], question:'What if it were you today?', objet:'donors needed',
      niveaux:{ critique:'Critical', bas:'Low', normal:'Normal', eleve:'High', inconnu:'Not reported' } },
    de:{ ge:'Genf', ch:'Schweiz', titre:'Blutvorräte', a:'in', crit:'Kritischer Stand', bas:'Tiefer Stand', ok:'Alle Blutgruppen sind heute auf einem normalen oder hohen Stand.',
      besoinGe:'Wussten Sie, dass Genf jede Woche 10 neue Spenderinnen und Spender braucht? Und wenn Sie es heute wären?', besoin:'Die Vorräte halten dank regelmässiger Spenderinnen und Spender. Und wenn Sie es heute wären?',
      pro:'Wir brauchen Sie. ', appel:'Eine Spende dauert 45 Minuten und kann bis zu 3 Menschen helfen. Prüfen Sie in 2 Minuten Ihre Spendetauglichkeit und finden Sie eine Blutspendeaktion in Ihrer Nähe: ',
      source:'Quelle: offizielles Barometer von Blutspende SRK Schweiz.', partage:'Geteilt über BeeMyBlood.', tags:['#Blutspende','#Genf'],
      court:'Blut', corrects:'Vorräte ausreichend.', besoinCourtGe:'Es braucht 10 neue Spender:innen pro Woche. Und wenn Sie es wären?', besoinCourt:'Regelmässige Spender:innen machen den Unterschied. Und wenn Sie es wären?', appelCourt:'Prüfen Sie Ihre Spendetauglichkeit in 2 Minuten: ',
      bandeGe:['Genf braucht jede Woche','10 neue Spender:innen.'], bande:['Regelmässige Spender:innen','machen den Unterschied.'], question:'Und wenn Sie es heute wären?', objet:'Spender:innen gesucht',
      niveaux:{ critique:'Kritisch', bas:'Tief', normal:'Normal', eleve:'Hoch', inconnu:'Keine Angabe' } },
    it:{ ge:'Ginevra', ch:'Svizzera', titre:'Scorte di sangue', a:'a', crit:'Livello critico', bas:'Livello basso', ok:'Oggi tutti i gruppi sono a un livello normale o alto.',
      besoinGe:'Sapeva che Ginevra ha bisogno di 10 nuovi donatori ogni settimana? E se oggi fosse Lei?', besoin:'Le scorte reggono grazie ai donatori regolari. E se oggi fosse Lei?',
      pro:'Abbiamo bisogno di Lei. ', appel:'Una donazione dura 45 minuti e può aiutare fino a 3 persone. Verifichi la Sua idoneità in 2 minuti e trovi una raccolta vicino a Lei su: ',
      source:'Fonte: barometro ufficiale di Trasfusione CRS Svizzera.', partage:'Condiviso da BeeMyBlood.', tags:['#DonazioneSangue','#Ginevra'],
      court:'Sangue', corrects:'Scorte adeguate.', besoinCourtGe:'Servono 10 nuovi donatori a settimana. E se fosse Lei?', besoinCourt:'I donatori regolari fanno la differenza. E se fosse Lei?', appelCourt:'Verifichi la Sua idoneità in 2 minuti: ',
      bandeGe:['Ginevra ha bisogno di 10 nuovi','donatori ogni settimana.'], bande:['I donatori regolari','fanno la differenza.'], question:'E se oggi fosse Lei?', objet:'servono donatori',
      niveaux:{ critique:'Critico', bas:'Basso', normal:'Normale', eleve:'Alto', inconnu:'Non comunicato' } },
    rm:{ ge:'Genevra', ch:'Svizra', titre:'Reservas da sang', a:'a', crit:'Nivel critic', bas:'Nivel bass', ok:'Oz èn tut las gruppas sin in nivel normal u aut.',
      besoinGe:'Savais Vus che Genevra dovra mintga emna 10 novas donaturas e novs donaturs? E sche Vus fissas quai oz?', besoin:'Las reservas tegnan grazia a las donaturas ed als donaturs regulars. E sche Vus fissas quai oz?',
      pro:'Nus avain basegn da Vus. ', appel:'Ina donaziun dura 45 minutas e po gidar fin a 3 persunas. Controllai Vossa idoneitad en 2 minutas e chattai ina collecta en Vossa vischinanza sin: ',
      source:'Funtauna: barometer uffizial da Transfusiun CRS Svizra.', partage:'Partì davent da BeeMyBlood.', tags:['#DonaziunDaSang','#Genevra'],
      court:'Sang', corrects:'Reservas suffizientas.', besoinCourtGe:'I dovra 10 novas donaturas e novs donaturs per emna. E sche Vus fissas quai?', besoinCourt:'Las donaturas ed ils donaturs regulars fan la differenza. E sche Vus fissas quai?', appelCourt:'Controllai Vossa idoneitad en 2 minutas: ',
      bandeGe:['Genevra dovra mintga emna','10 novas donaturas e donaturs.'], bande:['Las donaturas ed ils donaturs','regulars fan la differenza.'], question:'E sche Vus fissas quai oz?', objet:'i dovra donaturas e donaturs',
      niveaux:{ critique:'Critic', bas:'Bass', normal:'Normal', eleve:'Aut', inconnu:'Betg communitgà' } }
  };
  function m(){ return M[window.bmbLangue] || M.fr; }
  var M_ = m; // même fonction, pour les endroits où une variable locale s’appelle m
  function T(t){ return (window.bmbT || String)(t); }
  function lieu(r){ return r.code==='geneve' ? m().ge : r.code==='gesamt' ? m().ch : (r.court||r.label||''); }
  function liste(r, niveau){ return (r.groupes||[]).filter(function(g){ return g.niveau===niveau; }).map(function(g){ return g.groupe; }); }
  function dateFr(r){ var d = r.date || new Date().toLocaleDateString('fr-CH'); return d; }

  // ---------- Message ----------
  function texte(r, ton, court){
    var crit = liste(r,'critique'), bas = liste(r,'bas'), ou = lieu(r), ge = r.code==='geneve', t = m();
    var niveaux = [];
    if(crit.length) niveaux.push(t.crit+': '+crit.join(', ')+'.');
    if(bas.length) niveaux.push(t.bas+': '+bas.join(', ')+'.');
    var ouTexte = ge ? t.a+' '+ou : '· '+ou;
    // besoin annoncé par les HUG (juin 2025) : 10 nouveaux donneurs chaque semaine
    if(court){
      return t.court+' '+ouTexte+': '+(niveaux.length ? niveaux.join(' ') : t.corrects)+' '+(ge ? t.besoinCourtGe : t.besoinCourt)+' '+t.appelCourt+urlPartage(r)+' '+t.tags[0];
    }
    // un paragraphe par idée, séparés par une ligne vide : état des stocks, besoin, appel, source, mots-clés
    return [ t.titre+' '+ouTexte+', '+dateFr(r),
      niveaux.length ? niveaux.join('\n') : t.ok,
      ge ? t.besoinGe : t.besoin,
      (ton==='pro' ? t.pro : '')+t.appel+urlPartage(r),
      t.source+' '+t.partage,
      t.tags[0]+' '+(ge ? t.tags[1]+' ' : '')+'#BeeMyBlood' ].join('\n\n');
  }

  // ---------- Image (1080 × 1350) ----------
  function image(r){
    var W=1080, H=1350, c=document.createElement('canvas'); c.width=W; c.height=H; var x=c.getContext('2d');
    var serif='"Playfair Display", Georgia, serif', sans='"DM Sans", "Segoe UI", Arial, sans-serif';
    x.fillStyle='#12121e'; x.fillRect(0,0,W,H);
    var g=x.createRadialGradient(W*0.8,0,20,W*0.8,0,900); g.addColorStop(0,'rgba(200,169,96,.22)'); g.addColorStop(1,'rgba(200,169,96,0)'); x.fillStyle=g; x.fillRect(0,0,W,H);
    x.textBaseline='alphabetic';
    x.fillStyle='#E8D5A3'; x.font='700 46px '+serif; x.fillText('BeeMyBlood', 70, 100);
    x.fillStyle='#8b8b9e'; x.font='500 28px '+sans; x.textAlign='right'; x.fillText(dateFr(r), W-70, 98); x.textAlign='left';
    var t=m(), titre=t.titre, tt=84; do { x.font='700 '+tt+'px '+serif; tt -= 4; } while(x.measureText(titre).width > W-140 && tt > 48);
    x.fillStyle='#f0ece2'; x.fillText(titre, 70, 215);
    x.fillStyle='#C8A960'; x.font='700 60px '+serif; x.fillText(lieu(r), 70, 290);
    var y=345, hL=88, gs=(r.groupes||[]).slice(0,8);
    gs.forEach(function(gr){
      var n=NIV[gr.niveau]||NIV.inconnu, taux=Math.max(6, Math.min(100, +gr.taux||0));
      x.fillStyle='#f0ece2'; x.font='700 50px '+sans; x.fillText(gr.groupe, 70, y+52);
      x.fillStyle='#26263a'; rond(x, 210, y+14, 560, 48, 24); x.fill();
      x.fillStyle=n.c; rond(x, 210, y+14, 560*taux/100, 48, 24); x.fill();
      if(gr.niveau==='critique'){ x.strokeStyle='#ffffff'; x.lineWidth=3; for(var k=226;k<210+560*taux/100-10;k+=26){ x.beginPath(); x.moveTo(k,y+56); x.lineTo(k+14,y+20); x.stroke(); } }
      var nomNiveau = t===M.fr ? (gr.libelle||n.l) : (t.niveaux[gr.niveau]||t.niveaux.inconnu), tn=38;
      do { x.font='700 '+tn+'px '+sans; tn -= 2; } while(x.measureText((n.signe?n.signe+' ':'')+nomNiveau).width > W-800-40 && tn > 22);
      x.fillStyle=n.c; x.fillText((n.signe?n.signe+' ':'')+nomNiveau, 800, y+50);
      y+=hL;
    });
    var yb=1082; x.fillStyle='#C8A960'; rond(x, 50, yb, W-100, 208, 28); x.fill();
    var bande = r.code==='geneve' ? t.bandeGe : t.bande, tb = 46;
    do { x.font='700 '+tb+'px '+sans; tb -= 2; } while(Math.max(x.measureText(bande[0]).width, x.measureText(bande[1]).width) > W-168 && tb > 28); // les deux lignes restent dans le bandeau
    x.fillStyle='#12121e';
    x.fillText(bande[0], 84, yb+66);
    x.fillText(bande[1], 84, yb+122);
    var bas = t.question+'  ·  beemyblood.ch', taille = 38;
    do { x.font='700 '+taille+'px '+sans; taille -= 2; } while(x.measureText(bas).width > W-168 && taille > 22); // la ligne reste dans le bandeau
    x.fillText(bas, 84, yb+180);
    x.fillStyle='#8b8b9e'; x.font='400 24px '+sans; x.fillText(t.source.replace(/\.$/, '')+' · '+dateFr(r), 70, H-32);
    return c;
  }
  function rond(x, a, b, w, h, r){ r=Math.min(r,w/2,h/2); x.beginPath(); x.moveTo(a+r,b); x.arcTo(a+w,b,a+w,b+h,r); x.arcTo(a+w,b+h,a,b+h,r); x.arcTo(a,b+h,a,b,r); x.arcTo(a,b,a+w,b,r); x.closePath(); }

  // ---------- Fenêtre ----------
  var CSS = '.bmbs-ov{position:fixed;inset:0;background:rgba(5,5,12,.78);z-index:3000;display:flex;align-items:center;justify-content:center;padding:14px}'
    +'.bmbs{background:#16161f;color:#f0ece2;border:1px solid #6B6B89;border-radius:18px;max-width:860px;width:100%;max-height:calc(100vh - 28px);overflow:auto;font-family:"DM Sans",system-ui,sans-serif;box-shadow:0 20px 60px rgba(0,0,0,.6)}'
    +'.bmbs-h{display:flex;align-items:center;gap:12px;padding:16px 20px;border-bottom:1px solid #3a3a52}.bmbs-h h2{font-size:19px;margin:0;flex:1;line-height:1.25}'
    +'.bmbs-x{min-width:44px;min-height:44px;border-radius:12px;border:1px solid #6B6B89;background:transparent;color:#f0ece2;font-size:20px;cursor:pointer}'
    +'.bmbs-b{display:grid;grid-template-columns:minmax(0,300px) minmax(0,1fr);gap:18px;padding:18px 20px}@media(max-width:700px){.bmbs-b{grid-template-columns:1fr}.bmbs-img{max-width:240px;margin:0 auto}}'
    +'.bmbs-img canvas{width:100%;height:auto;border-radius:12px;border:1px solid #3a3a52;display:block}'
    +'.bmbs label{display:block;font-size:14px;color:#b9b9c9;margin-bottom:6px}'
    +'.bmbs textarea{width:100%;min-height:210px;background:#0d0d14;color:#f0ece2;border:1px solid #6B6B89;border-radius:12px;padding:12px;font:inherit;font-size:16px;line-height:1.45;resize:vertical}'
    +'.bmbs-r{display:grid;grid-template-columns:repeat(auto-fill,minmax(138px,1fr));gap:8px;margin-top:12px}'
    +'.bmbs-r a,.bmbs-r button{display:flex;align-items:center;justify-content:center;gap:8px;min-height:46px;padding:8px 10px;border-radius:12px;border:1px solid #6B6B89;background:#1f1f2c;color:#f0ece2;font:inherit;font-size:15px;font-weight:700;text-decoration:none;cursor:pointer;text-align:center}'
    +'.bmbs-r .or{background:#C8A960;color:#12121e;border-color:#C8A960}'
    +'.bmbs-r a:hover,.bmbs-r button:hover{filter:brightness(1.15)}.bmbs :focus-visible{outline:3px solid #E8D5A3;outline-offset:2px}'
    +'.bmbs-n{font-size:13px;color:#b9b9c9;margin-top:12px;line-height:1.45}.bmbs-ok{color:#8FD0FF;font-weight:700;min-height:20px;margin-top:8px;font-size:14px}body:has(.bmbs-ov) .bmb-pill,body:has(.bmbs-ov) .beebot-fab{display:none!important}';
  function style(){ if(document.getElementById('bmbs-css')) return; var s=document.createElement('style'); s.id='bmbs-css'; s.textContent=CSS; document.head.appendChild(s); }
  function compter(reseau, code){ try{ var sb=window.BeeAcces&&window.BeeAcces.client&&window.BeeAcces.client(); if(sb) sb.rpc('cd_evenement',{ p:{ region:code||'geneve', type:'partage_stocks', ref:String(reseau).slice(0,40) } }).then(function(){},function(){}); }catch(e){} }

  function fenetre(r, ton){
    style();
    var prev=document.activeElement, ov=document.createElement('div'); ov.className='bmbs-ov'; ov.setAttribute('role','dialog'); ov.setAttribute('aria-modal','true'); ov.setAttribute('aria-labelledby','bmbs-t');
    var cv=image(r), t=texte(r,ton,false);
    ov.innerHTML='<div class="bmbs"><div class="bmbs-h"><h2 id="bmbs-t">'+esc(T('Partager l’état des stocks'))+' · '+esc(lieu(r))+'</h2><button class="bmbs-x" type="button" aria-label="Fermer">✕</button></div>'
      +'<div class="bmbs-b"><div class="bmbs-img"></div><div><label for="bmbs-txt">Message, modifiable avant l’envoi</label><textarea id="bmbs-txt"></textarea>'
      +'<div class="bmbs-r">'
      +'<button type="button" class="or" data-a="natif">Partager avec l’image</button>'
      +'<a data-r="whatsapp" target="_blank" rel="noopener">WhatsApp</a><a data-r="linkedin" target="_blank" rel="noopener">LinkedIn</a><a data-r="facebook" target="_blank" rel="noopener">Facebook</a>'
      +'<a data-r="x" target="_blank" rel="noopener">X</a><a data-r="bluesky" target="_blank" rel="noopener">Bluesky</a><a data-r="threads" target="_blank" rel="noopener">Threads</a><a data-r="telegram" target="_blank" rel="noopener">Telegram</a>'
      +'<a data-r="courriel">Courriel</a><button type="button" data-a="copier">Copier le texte</button><button type="button" data-a="copier-image">Copier l’image</button><button type="button" data-a="image">Télécharger l’image</button>'
      +'</div><div class="bmbs-ok" role="status" aria-live="polite"></div>'
      +'<p class="bmbs-n">Les réseaux affichent l’image du jour dans l’aperçu du lien. Sur téléphone, « Partager avec l’image » joint l’image elle-même. Sur ordinateur, « Copier l’image » permet de la coller dans la publication. Instagram demande de télécharger l’image.</p></div></div></div>';
    document.body.appendChild(ov); ov.querySelector('.bmbs-img').appendChild(cv);
    var ta=ov.querySelector('#bmbs-txt'), ok=ov.querySelector('.bmbs-ok'); ta.value=t;
    function dire(m){ m=T(m); ok.textContent=m; setTimeout(function(){ if(ok.textContent===m) ok.textContent=''; }, 4000); }
    function liens(){
      var m=ta.value, e=encodeURIComponent, c=e(texte(r,ton,true)), u=e(urlPartage(r));
      var L={ whatsapp:'https://api.whatsapp.com/send?text='+e(m), linkedin:'https://www.linkedin.com/sharing/share-offsite/?url='+u, facebook:'https://www.facebook.com/sharer/sharer.php?u='+u+'&quote='+e(m),
        x:'https://twitter.com/intent/tweet?text='+c, bluesky:'https://bsky.app/intent/compose?text='+c, threads:'https://www.threads.net/intent/post?text='+e(m),
        telegram:'https://t.me/share/url?url='+u+'&text='+e(m), courriel:'mailto:?subject='+e(M_().titre+' · '+lieu(r)+': '+M_().objet)+'&body='+e(m) };
      ov.querySelectorAll('[data-r]').forEach(function(a){ a.href=L[a.getAttribute('data-r')]; });
    }
    liens(); ta.addEventListener('input', liens);
    function copier(){ var m=ta.value; if(navigator.clipboard&&navigator.clipboard.writeText){ return navigator.clipboard.writeText(m).then(function(){ dire('Texte copié.'); }, function(){ ta.select(); document.execCommand('copy'); dire('Texte copié.'); }); } ta.select(); try{ document.execCommand('copy'); dire('Texte copié.'); }catch(e){} return Promise.resolve(); }
    function fichier(cb){ cv.toBlob(function(b){ cb(b ? new File([b], 'stocks-de-sang-'+(r.code||'suisse')+'.png', {type:'image/png'}) : null); }, 'image/png'); }
    function fermer(){ ov.remove(); document.removeEventListener('keydown', clavier); if(prev&&prev.focus) prev.focus(); }
    function clavier(ev){ if(ev.key==='Escape') fermer(); }
    document.addEventListener('keydown', clavier);
    ov.addEventListener('click', function(ev){
      if(ev.target===ov || ev.target.closest('.bmbs-x')){ fermer(); return; }
      var a=ev.target.closest('[data-r]'); if(a){ compter(a.getAttribute('data-r'), r.code); if(a.getAttribute('data-r')==='linkedin'){ copier().then(function(){ dire('Texte copié: collez-le dans votre publication LinkedIn.'); }); } return; }
      var b=ev.target.closest('[data-a]'); if(!b) return; var act=b.getAttribute('data-a');
      if(act==='copier'){ copier(); compter('copie', r.code); }
      if(act==='copier-image'){ fichier(function(f){ if(!f) return; try{ navigator.clipboard.write([new ClipboardItem({'image/png':f})]).then(function(){ dire('Image copiée: collez-la dans votre publication.'); }, function(){ dire('Votre navigateur refuse la copie d’image. Utilisez « Télécharger l’image ».'); }); }catch(x){ dire('Votre navigateur refuse la copie d’image. Utilisez « Télécharger l’image ».'); } }); compter('copie-image', r.code); }
      if(act==='image'){ fichier(function(f){ if(!f) return; var l=document.createElement('a'); l.href=URL.createObjectURL(f); l.download=f.name; document.body.appendChild(l); l.click(); setTimeout(function(){ URL.revokeObjectURL(l.href); l.remove(); },500); dire('Image enregistrée.'); }); compter('image', r.code); }
      if(act==='natif'){
        fichier(function(f){
          var donnees={ title:M_().titre+' · '+lieu(r), text:ta.value };
          if(f && navigator.canShare && navigator.canShare({files:[f]})) donnees.files=[f];
          if(navigator.share){ navigator.share(donnees).then(function(){ compter('natif', r.code); }, function(){}); }
          else { copier().then(function(){ dire('Votre navigateur ne propose pas le partage direct. Le texte est copié, choisissez un réseau ci-dessous.'); }); }
        });
      }
    });
    setTimeout(function(){ ov.querySelector('.bmbs-x').focus(); }, 50);
  }

  function stocks(opts){
    opts = opts || {};
    var p = opts.donnees ? Promise.resolve(opts.donnees) : charger();
    return p.then(function(d){
      var r = region(d, opts.code || 'geneve');
      if(!r){ alert(T('Le baromètre officiel est momentanément indisponible. Réessayez dans quelques minutes.')); return; }
      fenetre(r, opts.ton || 'donneur');
    }, function(){ alert(T('Le baromètre officiel est momentanément indisponible. Réessayez dans quelques minutes.')); });
  }
  window.BeePartage = { stocks:stocks, texte:texte, image:image, charger:charger, region:region };
})();
