function esc(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
function T(s){ return window.bmbT ? window.bmbT(s) : s; }
function dt(s){ return s ? new Date(s).toLocaleString(window.bmbLocale||'fr-CH',{day:'2-digit',month:'2-digit',year:'2-digit',hour:'2-digit',minute:'2-digit'}) : ''; }
var ROLES={donneur:'Donneur·se',receveur:'Receveur·se',pro:'Professionnel·le',admin:'Admin',developpeur:'Développeur (tout)'};
var URLS={donneur:'https://beemyblood.ch/donor/',receveur:'https://beemyblood.ch/receiver/',pro:'https://beemyblood.ch/pro/'};
function rolesDe(d){ return (d.roles_approuves&&d.roles_approuves.length)?d.roles_approuves:(d.roles&&d.roles.length?d.roles:(d.role?[d.role]:[])); }
function libRoles(r){ return (r||[]).map(function(x){return '<span>'+(ROLES[x]||esc(x))+'</span>';}).join(', '); }
var sb, codes={};
var PANNEAUX=['demandes','acces','signatures','journal','recits','annonces','audits','benevoles'];
function ouvrirOnglet(nom){ if(PANNEAUX.indexOf(nom)<0) return; document.querySelectorAll('.tab').forEach(function(x){ var on=x.dataset.t===nom; x.classList.toggle('on',on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); }); PANNEAUX.forEach(function(p){ document.getElementById('pan-'+p).classList.toggle('hidden', p!==nom); }); }
document.querySelectorAll('.tab').forEach(function(t){ t.onclick=function(){ ouvrirOnglet(t.dataset.t); }; });

function lienCourriel(d){
  var appr=(d.roles_approuves&&d.roles_approuves.length)?d.roles_approuves:rolesDe(d);
  var dem=(d.roles&&d.roles.length)?d.roles:appr;
  var refus=dem.filter(function(x){return appr.indexOf(x)<0;});
  var sujet='Votre accès à la version alpha de BeeMyBlood';
  var corps='Bonjour '+d.nom+',\n\nVotre demande d’accès à BeeMyBlood est approuvée pour '+(appr.length>1?'les espaces suivants':'l’espace suivant')+' :\n'
    + appr.map(function(x){return '• '+ROLES[x]+' — '+URLS[x];}).join('\n')
    + (refus.length? '\n\nNon ouvert pour l’instant : '+libRoles(refus)+'. Nous reviendrons vers vous si cela évolue.' : '')
    + '\n\nVotre accès est lié à l’adresse '+d.email+' et reste ouvert 30 jours pour une première connexion ; ensuite il est permanent.\n\nPour entrer :\n1. Ouvrez https://beemyblood.ch/connexion/\n2. Saisissez cette adresse courriel : vous recevez aussitôt un code de connexion à chiffres (il n’y a pas de mot de passe) et vous restez connecté·e sur votre appareil\n3. Lisez et signez l’accord de confidentialité, puis choisissez votre espace\n\nLes données affichées sont fictives ou simulées : n’y saisissez aucune donnée réelle de patient. Merci pour votre aide, vos retours sont précieux.\n\nDavid-Zacharie Issom\nConvivens Lab, HEG-Genève (HES-SO)\ncontact@beemyblood.ch';
  return 'mailto:'+encodeURIComponent(d.email)+'?subject='+encodeURIComponent(sujet)+'&body='+encodeURIComponent(corps);
}

// ---------- Courriel de confirmation : depuis l'adresse du site (api/confirmation.php) ou depuis sa propre adresse (brouillon) ----------
var demandes=[], demandesChargees=false, envoi={pret:false,expediteur:'contact@beemyblood.ch',connu:false};
var cible=(function(){ var q=new URLSearchParams(location.search); return {demande:(q.get('demande')||'').replace(/[^0-9a-f-]/gi,''), action:q.get('action')||'', onglet:q.get('onglet')||'', fait:false}; })();
function voieChoisie(){ var v='site'; try{ v=localStorage.getItem('bmb_admin_voie')||'site'; }catch(e){} return envoi.pret ? v : 'personnel'; }
function dire(texte, classe){ var z=document.getElementById('envoiInfo'); z.textContent=texte; z.className='envoi-info'+(classe?' '+classe:''); z.focus(); }
function jeton(){ return sb.auth.getSession().then(function(r){ return (r.data&&r.data.session&&r.data.session.access_token)||''; }); }
function etatEnvoi(){
  return jeton().then(function(j){ return fetch('../api/confirmation.php',{headers:{'X-BMB-Jeton':j},cache:'no-store'}); }).then(function(r){ return r.json(); })
    .then(function(e){ envoi={pret:!!e.pret, expediteur:e.expediteur||'contact@beemyblood.ch', connu:true}; }, function(){ envoi.connu=true; })
    .then(function(){ if(demandesChargees) dessinerDemandes(); });
}
function tracer(id, voie){ return sb.rpc('admin_confirmation_envoyee',{p_id:id,p_voie:voie}).then(function(){}, function(){}); }
function ouvrirBrouillon(d){ tracer(d.id,'personnel').then(chargerDemandes); location.href=lienCourriel(d); }
// Envoie depuis l'adresse du site ; si l'envoi échoue, ouvre le brouillon pour que la confirmation parte quand même
function envoyerDuSite(d, forcer){
  dire(T('Envoi du courriel de confirmation à '+d.email+'…'));
  return jeton().then(function(j){ return fetch('../api/confirmation.php',{method:'POST',headers:{'Content-Type':'application/json','X-BMB-Jeton':j},body:JSON.stringify({id:d.id,forcer:!!forcer})}); })
    .then(function(r){ return r.json().then(function(x){ x.http=r.status; return x; }); })
    .then(function(x){
      if(x.ok){ dire(T('Courriel de confirmation envoyé à '+x.destinataire+' depuis '+x.expediteur+'.')+(x.copie?' '+T('Une copie arrive à '+x.copie+'.'):''),'ok'); if(!x.trace) return; return chargerDemandes(); }
      if(x.deja){ dire(T('Le courriel de confirmation est déjà parti le '+dt(x.envoye_le)+'.')+' '+T('Utilisez « Renvoyer » pour l’envoyer une nouvelle fois.'),'non'); return; }
      throw new Error(x.erreur+(x.detail?' ('+String(x.detail).split('\n').pop()+')':''));
    }).catch(function(ex){
      dire(T('L’envoi depuis '+envoi.expediteur+' a échoué.')+' '+ex.message+'. '+T('Votre logiciel de courriel s’ouvre avec le message prêt.'),'non');
      ouvrirBrouillon(d);
    });
}
function confirmer(d){ return voieChoisie()==='site' ? envoyerDuSite(d,false) : (dire('Votre logiciel de courriel s’ouvre avec le message prêt pour '+d.email+'.','ok'), ouvrirBrouillon(d)); }
function traceEnvoi(d){ return d.confirmation_envoyee_le ? '<span>'+(d.confirmation_voie==='personnel' ? 'Brouillon ouvert le ' : 'Courriel envoyé par le site le ')+dt(d.confirmation_envoyee_le)+'</span> · ' : ''; }
// Un courriel de notification ouvre cette page sur une demande précise : la ligne est mise en avant et le bouton correspondant reçoit le focus.
// Rien n'est décidé à l'ouverture. La liste se dessine deux fois au départ (demandes, puis état de l'envoi) : le focus est reposé jusqu'au second dessin.
function viserDemande(){
  if(!cible.demande) return;
  var l=document.querySelector('tr[data-demande="'+cible.demande+'"]');
  if(!l){ if(!cible.fait){ cible.fait=true; dire('La demande ouverte depuis le courriel est introuvable. Elle a peut-être été retirée.','non'); } return; }
  l.classList.add('cible');
  if(cible.fait) return;
  ouvrirOnglet('demandes'); l.scrollIntoView({block:'center'});
  var b=l.querySelector(cible.action==='refuser' ? 'button[data-a="non"]' : cible.action==='modifier' ? 'input[data-role]' : 'button[data-a="ok"]');
  if(b) b.focus();
  if(envoi.connu) cible.fait=true;
}

function chargerDemandes(){
  return sb.rpc('admin_lister_demandes').then(function(r){
    if(r.error) throw r.error;
    demandes=r.data||[]; demandesChargees=true; dessinerDemandes();
  }).catch(function(e){ document.getElementById('demandes').innerHTML='<p style="color:var(--crit)">'+esc(e.message)+'</p>'; });
}
function dessinerDemandes(){
    var rows=demandes; var attente=rows.filter(function(d){return d.statut==='en_attente';}).length;
    var voie=voieChoisie();
    var choix='<label class="voie">Courriel de confirmation <select data-voie '+(envoi.pret?'':'disabled')+'><option value="site"'+(voie==='site'?' selected':'')+'>Envoyer depuis '+esc(envoi.expediteur)+'</option><option value="personnel"'+(voie==='personnel'?' selected':'')+'>Autre adresse : ouvrir mon logiciel de courriel</option></select></label>'
      +(envoi.connu&&!envoi.pret?'<span class="muted" style="display:block;margin-bottom:6px">L’envoi par le site n’est pas configuré sur le serveur.</span>':'');
    document.getElementById('nbAttente').textContent=attente+' en attente';
    document.getElementById('demandes').innerHTML = rows.length ? '<table><tr><th>Date</th><th>Nom</th><th>Courriel</th><th>Espaces</th><th>Organisation / motif</th><th>Statut</th><th><span class="sr-only">Actions</span></th></tr>'
      + rows.map(function(d){
        var code=codes[d.id];
        // Une demande vient du formulaire public : l'espace « développeur » (tous les droits) n'est jamais coché d'avance
        var cases = ['donneur','receveur','pro','developpeur'].map(function(x){ return '<label style="display:inline-flex;gap:4px;align-items:center;margin-right:8px;font-size:12px"><input type="checkbox" data-role="'+x+'" '+(x!=='developpeur'&&(d.roles||[]).indexOf(x)>=0?'checked':'')+'> '+ROLES[x]+'</label>'; }).join('');
        var act = d.statut==='en_attente' ? '<div style="margin-bottom:6px">'+cases+'</div>'+choix+'<button class="b p" data-a="ok" data-id="'+d.id+'">Approuver les espaces cochés</button> <button class="b d" data-a="non" data-id="'+d.id+'">Refuser</button>'
                : d.statut==='approuvee' ? '<div class="mail"><span>Ouvert jusqu’au '+dt(d.code_expire_le)+'</span> · '+traceEnvoi(d)+(envoi.pret?'<button class="b" data-a="envoyer" data-id="'+d.id+'">✉️ '+(d.confirmation_envoyee_le?'Renvoyer':'Envoyer')+' depuis '+esc(envoi.expediteur)+'</button> · ':'')+'<a href="'+lienCourriel(d)+'" data-brouillon="'+d.id+'">✉️ Écrire depuis mon adresse</a> · <button class="b d" data-a="non" data-id="'+d.id+'">Annuler l’approbation</button></div><div style="margin:6px 0">'+cases.replace(/checked/g,'').replace(/data-role="(donneur|receveur|pro|developpeur)"/g,function(m0,x){ return 'data-role="'+x+'"'+((d.roles_approuves||[]).indexOf(x)>=0?' checked':''); })+'</div><button class="b" data-a="ok" data-id="'+d.id+'" title="Met à jour les espaces et prolonge de 30 jours">Mettre à jour</button>'
                : d.statut==='activee' ? '<span class="muted"><span>compte actif</span> · '+libRoles(d.roles_approuves)+'</span><div style="margin:6px 0">'+cases.replace(/checked/g,'').replace(/data-role="(donneur|receveur|pro|developpeur)"/g,function(m0,x){ return 'data-role="'+x+'"'+((d.roles_approuves||[]).indexOf(x)>=0?' checked':''); })+'</div><button class="b" data-a="ok" data-id="'+d.id+'" title="Modifie les espaces du compte">Mettre à jour</button>' : '<span class="muted">'+esc(d.note_admin||'')+'</span>';
        return '<tr data-demande="'+esc(d.id)+'"><td class="muted">'+dt(d.cree_le)+'</td><td>'+esc(d.nom)+'</td><td>'+esc(d.email)+'</td><td>'+libRoles(d.roles&&d.roles.length?d.roles:[d.role])+(d.roles_approuves&&d.statut!=='en_attente'?'<br><span class="muted"><span>approuvé :</span> '+libRoles(d.roles_approuves)+'</span>':'')+'</td><td><b>'+esc(d.organisation||'')+'</b><br><span class="muted">'+esc(d.motif||'')+'</span></td><td><span class="st '+d.statut+'">'+({en_attente:'En attente',approuvee:'Approuvée',activee:'Activée',refusee:'Refusée'}[d.statut]||d.statut.replace('_',' '))+'</span></td><td>'+act+'</td></tr>';
      }).join('')+'</table>' : '<p class="muted">Aucune demande pour le moment.</p>';
    viserDemande();
}
function chargerTableau(){
  sb.rpc('admin_tableau').then(function(r){
    if(r.error||!r.data) throw (r.error||new Error('non admin'));
    var t=r.data;
    document.getElementById('acces').innerHTML = t.acces.length ? '<table><tr><th>Activé le</th><th>Nom</th><th>Courriel</th><th>Espaces</th><th><span class="sr-only">Actions</span></th></tr>'+t.acces.map(function(a){return '<tr><td class="muted">'+dt(a.active_le)+'</td><td>'+esc(a.nom)+'</td><td>'+esc(a.email)+'</td><td>'+libRoles(a.roles&&a.roles.length?a.roles:[a.role])+'</td><td><button class="b d" data-a="retirer" data-email="'+esc(a.email)+'">Retirer l’accès</button></td></tr>';}).join('')+'</table>' : '<p class="muted">Aucun compte activé.</p>';
    document.getElementById('signatures').innerHTML = t.signatures.length ? '<table><tr><th>Signé le</th><th>Nom signé</th><th>Courriel</th><th>Version</th></tr>'+t.signatures.map(function(s){return '<tr><td class="muted">'+dt(s.signe_le)+'</td><td>'+esc(s.nom_signe)+'</td><td>'+esc(s.email)+'</td><td>'+esc(s.version)+'</td></tr>';}).join('')+'</table>' : '<p class="muted">Aucune signature.</p>';
    document.getElementById('journal').innerHTML = t.journal.length ? '<table><tr><th>Quand</th><th>Courriel</th><th>Espace</th></tr>'+t.journal.map(function(j){return '<tr><td class="muted">'+dt(j.at)+'</td><td>'+esc(j.email)+'</td><td>'+esc(j.espace)+'</td></tr>';}).join('')+'</table>' : '<p class="muted">Journal vide.</p>';
  }).catch(function(e){ document.getElementById('acces').innerHTML='<p style="color:var(--crit)">'+esc(e.message)+'</p>'; });
}
document.getElementById('demandes').addEventListener('click', function(e){
  var b=e.target.closest('button[data-a]'); if(!b) return;
  var id=b.dataset.id; b.disabled=true;
  if(b.dataset.a==='envoyer'){
    var d0=demandes.filter(function(x){return x.id===id;})[0];
    if(!d0 || (d0.confirmation_envoyee_le && !confirm(T('Un courriel de confirmation est déjà parti le '+dt(d0.confirmation_envoyee_le)+'.')+' '+T('L’envoyer une nouvelle fois à '+d0.email+' ?')))){ b.disabled=false; return; }
    envoyerDuSite(d0, !!d0.confirmation_envoyee_le).then(function(){ b.disabled=false; });
  } else if(b.dataset.a==='ok'){
    var roles=[].slice.call(b.closest('td').querySelectorAll('input[data-role]:checked')).map(function(i){return i.dataset.role;});
    if(!roles.length){ alert(T('Cochez au moins un espace.')); b.disabled=false; return; }
    var avant=demandes.filter(function(x){return x.id===id;})[0]||{};
    sb.rpc('admin_approuver',{p_id:id,p_roles:roles,p_jours:30}).then(function(r){
      if(r.error) throw r.error;
      chargerTableau();
      // Première approbation : le courriel de confirmation part aussitôt, par la voie choisie. Une mise à jour des espaces n'envoie rien.
      if(avant.statut!=='en_attente') return chargerDemandes();
      var d=Object.assign({},avant,{statut:'approuvee',roles_approuves:roles});
      return chargerDemandes().then(function(){ return confirmer(d); });
    }).catch(function(ex){ alert(ex.message); b.disabled=false; });
  } else {
    var note=prompt(T('Motif du refus (facultatif, visible dans la liste) :'),'');
    if(note===null){ b.disabled=false; return; }
    sb.rpc('admin_refuser',{p_id:id,p_note:note}).then(function(r){ if(r.error) throw r.error; chargerDemandes(); }).catch(function(ex){ alert(ex.message); b.disabled=false; });
  }
});
document.getElementById('demandes').addEventListener('change', function(e){ var c=e.target.closest('select[data-voie]'); if(!c) return; try{ localStorage.setItem('bmb_admin_voie', c.value); }catch(ex){} [].forEach.call(document.querySelectorAll('select[data-voie]'), function(x){ x.value=c.value; }); });
document.getElementById('demandes').addEventListener('click', function(e){ var a=e.target.closest('a[data-brouillon]'); if(a) tracer(a.dataset.brouillon,'personnel').then(chargerDemandes); });
document.getElementById('acces').addEventListener('click', function(e){
  var b=e.target.closest('button[data-a="retirer"]'); if(!b) return;
  var email=b.dataset.email;
  if(!confirm(T('Retirer l’accès de '+email+' ?')+' '+T('Le compte est supprimé et ses demandes passent en « refusée ». La personne pourra redemander un accès.'))) return;
  b.disabled=true;
  sb.rpc('admin_retirer_acces',{p_email:email,p_note:'Accès retiré par l’administration'}).then(function(r){ if(r.error) throw r.error; chargerDemandes(); chargerTableau(); }).catch(function(ex){ alert(/auto_retrait/.test(ex.message)?T('Vous ne pouvez pas retirer votre propre accès.'):ex.message); b.disabled=false; });
});
document.getElementById('refresh').onclick=function(){ chargerDemandes(); chargerTableau(); };
var STATUTS_RECIT={en_attente:'En attente',publie:'Publié',refuse:'Refusé',retire:'Retiré'};
var ROLES_RECIT={receveur:'A reçu du sang',proche:'Proche',donneur:'Donne son sang',empeche:'Ne peut pas donner',soignant:'Soigne',benevole:'Bénévole'};
function chargerRecits(){
  sb.rpc('recits_relecture_lister').then(function(r){
    if(r.error) throw r.error;
    var rows=r.data||[]; var attente=rows.filter(function(x){return x.statut==='en_attente';}).length;
    document.getElementById('nbRecits').textContent=attente+' en attente';
    document.getElementById('recits').innerHTML = rows.length ? '<table><tr><th>Date</th><th>Auteur</th><th>Témoignage</th><th>Photo</th><th>Statut</th><th><span class="sr-only">Actions</span></th></tr>'
      + rows.map(function(x){
        var photo = x.photo_chemin ? '<a href="'+sb.storage.from('recits').getPublicUrl(x.photo_chemin).data.publicUrl+'" target="_blank" rel="noopener">Voir la photo</a><br><span class="muted">'+esc(x.photo_alt||'sans description')+'</span>' : '<span class="muted">aucune</span>';
        var act = (x.statut!=='publie' ? '<button class="b p" data-r="publie" data-id="'+x.id+'">Publier</button> ' : '')
                + (x.statut==='en_attente' ? '<button class="b d" data-r="refuse" data-id="'+x.id+'">Refuser</button>' : '')
                + (x.statut==='publie' ? '<button class="b d" data-r="retire" data-id="'+x.id+'">Retirer</button>' : '');
        return '<tr><td class="muted">'+dt(x.cree_le)+'</td><td>'+esc(x.prenom)+'<br><span class="muted">'+esc(ROLES_RECIT[x.role]||x.role)+' · '+esc(x.commune)+'</span><br><a href="mailto:'+esc(x.courriel)+'">'+esc(x.courriel)+'</a></td><td><strong>'+esc(x.titre)+'</strong><br>'+esc(x.texte)+'</td><td>'+photo+'</td><td>'+esc(STATUTS_RECIT[x.statut]||x.statut)+'</td><td>'+act+'</td></tr>';
      }).join('')+'</table>' : '<p class="muted">Aucun témoignage proposé pour le moment.</p>';
  }).catch(function(e){ document.getElementById('recits').innerHTML='<p class="muted">Les témoignages s’affichent ici après l’exécution du script supabase/2026-11-27-recits.sql.</p>'; document.getElementById('nbRecits').textContent='…'; });
}
document.getElementById('recits').addEventListener('click', function(e){
  var b=e.target.closest('button[data-r]'); if(!b) return;
  var note = b.dataset.r==='publie' ? '' : (prompt(T('Motif (facultatif, non publié) :'))||'');
  b.disabled=true;
  sb.rpc('recit_decider',{p_id:b.dataset.id,p_statut:b.dataset.r,p_note:note}).then(function(r){ if(r.error) throw r.error; chargerRecits(); }).catch(function(ex){ alert(ex.message); b.disabled=false; });
});
function chargerRelecteurs(){
  sb.rpc('admin_relecteurs').then(function(r){
    if(r.error) throw r.error;
    var rows=r.data||[];
    document.getElementById('relecteurs').innerHTML = rows.length ? '<table><tr><th>Courriel</th><th>Nom et association</th><th>Depuis le</th><th><span class="sr-only">Actions</span></th></tr>'+rows.map(function(x){ return '<tr><td>'+esc(x.email)+'</td><td>'+esc(x.nom)+'</td><td class="muted">'+dt(x.ajoute_le)+'</td><td><button class="b d" data-rel="'+esc(x.email)+'">Retirer</button></td></tr>'; }).join('')+'</table>' : '<p class="muted">Seuls les comptes admin relisent pour le moment.</p>';
  }).catch(function(){ document.getElementById('relecteurs').innerHTML=''; });
}
document.getElementById('relAjouter').addEventListener('click', function(){
  var e=document.getElementById('relEmail'), n=document.getElementById('relNom');
  sb.rpc('admin_relecteur_ajouter',{p_email:e.value,p_nom:n.value}).then(function(r){ if(r.error) throw r.error; e.value=''; n.value=''; chargerRelecteurs(); }).catch(function(ex){ alert(ex.message==='courriel_invalide'?T('Vérifiez l’adresse de courriel.'):ex.message); });
});
document.getElementById('relecteurs').addEventListener('click', function(e){
  var b=e.target.closest('button[data-rel]'); if(!b) return;
  if(!confirm(T('Retirer '+b.dataset.rel+' de la relecture ?'))) return;
  sb.rpc('admin_relecteur_retirer',{p_email:b.dataset.rel}).then(function(r){ if(r.error) throw r.error; chargerRelecteurs(); }).catch(function(ex){ alert(ex.message); });
});
var TYPES_ANNONCE={campagne:'Campagne commune',lieu:'Lieu de collecte',benevoles:'Bénévoles',materiel:'Matériel',evenement:'Stand lors d’un événement',relais:'Relais d’un appel au don',autre:'Autre'};
var STATUTS_ANNONCE={en_attente:'En attente',publie:'Publiée',refuse:'Refusée',retire:'Retirée'};
function chargerAnnonces(){
  sb.rpc('annonces_relecture_lister').then(function(r){
    if(r.error) throw r.error;
    var rows=r.data||[]; var attente=rows.filter(function(x){return x.statut==='en_attente';}).length;
    document.getElementById('nbAnnonces').textContent=attente+' en attente';
    document.getElementById('annonces').innerHTML = rows.length ? '<table><tr><th>Date</th><th>Organisation</th><th>Annonce</th><th>Période</th><th>Statut</th><th><span class="sr-only">Actions</span></th></tr>'
      + rows.map(function(x){
        var act = (x.statut!=='publie' ? '<button class="b p" data-an="publie" data-id="'+esc(x.id)+'">Publier</button> ' : '')
                + (x.statut==='en_attente' ? '<button class="b d" data-an="refuse" data-id="'+esc(x.id)+'">Refuser</button>' : '')
                + (x.statut==='publie' ? '<button class="b d" data-an="retire" data-id="'+esc(x.id)+'">Retirer</button>' : '');
        return '<tr><td class="muted">'+dt(x.cree_le)+'</td><td>'+esc(x.organisation)+'<br><span class="muted">'+esc(x.canton)+(x.commune?' · '+esc(x.commune):'')+'</span><br><a href="mailto:'+esc(x.courriel)+'">'+esc(x.courriel)+'</a></td><td><span class="muted">'+esc(TYPES_ANNONCE[x.type]||x.type)+'</span><br><strong>'+esc(x.titre)+'</strong><br>'+esc(x.texte)+(x.lien?'<br><a href="'+esc(x.lien)+'" target="_blank" rel="noopener nofollow">'+esc(x.lien)+'</a>':'')+'<br><span class="muted">Contact publié : '+(x.contact?esc(x.contact):'aucun')+'</span></td><td class="muted">'+esc(x.debut)+'<br>'+esc(x.fin)+'</td><td>'+esc(STATUTS_ANNONCE[x.statut]||x.statut)+'</td><td>'+act+'</td></tr>';
      }).join('')+'</table>' : '<p class="muted">Aucune annonce proposée pour le moment.</p>';
  }).catch(function(){ document.getElementById('annonces').innerHTML='<p class="muted">Les annonces s’affichent ici après l’exécution du script supabase/2026-12-02-annonces-audits.sql.</p>'; document.getElementById('nbAnnonces').textContent='…'; });
}
document.getElementById('annonces').addEventListener('click', function(e){
  var b=e.target.closest('button[data-an]'); if(!b) return;
  var note = b.dataset.an==='publie' ? '' : (prompt(T('Motif (facultatif, non publié) :'))||'');
  b.disabled=true;
  sb.rpc('annonce_decider',{p_id:b.dataset.id,p_statut:b.dataset.an,p_note:note}).then(function(r){ if(r.error) throw r.error; chargerAnnonces(); }).catch(function(ex){ alert(ex.message); b.disabled=false; });
});
var STATUTS_AUDIT={recu:'Reçu',lu:'Lu',archive:'Archivé'};
var LIB_AUDIT={en_place:'oui',en_partie:'en partie',absent:'non',sans_objet:'ne s’applique pas'};
var auditsRecus=[];
function resumeAudit(c){
  var n={en_place:0,en_partie:0,absent:0,sans_objet:0}, rep=(c&&c.reponses)||{};
  Object.keys(rep).forEach(function(k){ var s=rep[k]&&rep[k].statut; if(n[s]!==undefined) n[s]++; });
  return Object.keys(n).map(function(k){ return n[k]+' '+LIB_AUDIT[k]; }).join(' · ');
}
function chargerAudits(){
  sb.rpc('admin_audits').then(function(r){
    if(r.error) throw r.error;
    var rows=auditsRecus=r.data||[]; var nouveaux=rows.filter(function(x){return x.statut==='recu';}).length;
    document.getElementById('nbAudits').textContent=nouveaux+' à lire';
    document.getElementById('audits').innerHTML = rows.length ? '<table><tr><th>Reçu le</th><th>Bénévole</th><th>Commune</th><th>Relevé</th><th>Statut</th><th><span class="sr-only">Actions</span></th></tr>'
      + rows.map(function(x,i){
        var c=x.contenu||{}, re=c.rencontre||{}, sy=c.synthese||{};
        var act = (x.statut!=='lu' ? '<button class="b" data-au="lu" data-id="'+esc(x.id)+'">Marquer lu</button> ' : '')
                + (x.statut!=='archive' ? '<button class="b" data-au="archive" data-id="'+esc(x.id)+'">Archiver</button> ' : '')
                + '<button class="b p" data-telecharger="'+i+'">Télécharger le fichier</button>';
        return '<tr><td class="muted">'+dt(x.recu_le)+'</td><td><a href="mailto:'+esc(x.courriel)+'">'+esc(x.courriel)+'</a>'+(re.benevole?'<br><span class="muted">'+esc(re.benevole)+'</span>':'')+'</td><td><strong>'+esc(x.commune)+'</strong>'+(x.canton?' ('+esc(x.canton)+')':'')+'<br><span class="muted">'+esc(re.organisation||'')+(x.date_rencontre?' · rencontre du '+esc(x.date_rencontre):'')+'</span></td><td><span class="muted">Grille '+esc(x.version_grille)+' · '+esc(resumeAudit(c))+'</span>'+(sy.forces?'<br><b>Points forts</b> : '+esc(sy.forces):'')+(sy.pistes?'<br><b>Pistes</b> : '+esc(sy.pistes):'')+(x.note?'<br><span class="muted">Note : '+esc(x.note)+'</span>':'')+'</td><td>'+esc(STATUTS_AUDIT[x.statut]||x.statut)+'</td><td>'+act+'</td></tr>';
      }).join('')+'</table>' : '<p class="muted">Aucun audit reçu pour le moment.</p>';
  }).catch(function(){ document.getElementById('audits').innerHTML='<p class="muted">Les audits s’affichent ici après l’exécution du script supabase/2026-12-02-annonces-audits.sql.</p>'; document.getElementById('nbAudits').textContent='…'; });
}
document.getElementById('audits').addEventListener('click', function(e){
  var t=e.target.closest('button[data-telecharger]');
  if(t){
    var x=auditsRecus[+t.dataset.telecharger]; if(!x) return;
    var a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([JSON.stringify(x.contenu,null,1)],{type:'application/json'}));
    a.download='audit-'+String(x.commune||'commune').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,'-')+'-'+String(x.recu_le||'').slice(0,10)+'.json';
    document.body.appendChild(a); a.click(); setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); },1000); return;
  }
  var b=e.target.closest('button[data-au]'); if(!b) return;
  b.disabled=true;
  sb.rpc('admin_audit_classer',{p_id:b.dataset.id,p_statut:b.dataset.au,p_note:null}).then(function(r){ if(r.error) throw r.error; chargerAudits(); }).catch(function(ex){ alert(ex.message); b.disabled=false; });
});
// Journal des corrections de témoignages (supabase/2026-12-02-recits-relecture-modification.sql)
var CHAMPS_RECIT={titre:'titre',texte:'texte',prenom:'prénom',commune:'commune',role:'lien avec le don',photo:'photo',photo_alt:'description de la photo',accord_photo_partage:'accord pour les images de partage'};
function valeurJournal(o){ return Object.keys(o||{}).filter(function(k){ return k!=='lat'&&k!=='lng'; }).map(function(k){ var v=o[k]; return '<b>'+esc(CHAMPS_RECIT[k]||k)+'</b> : '+esc(v===null?'(vide)':typeof v==='boolean'?(v?'oui':'non'):String(v).slice(0,300)); }).join('<br>'); }
function chargerJournalRecits(){
  sb.rpc('admin_recits_modifications',{p_recit:null}).then(function(r){
    if(r.error) throw r.error;
    var rows=r.data||[];
    document.getElementById('recitsJournal').innerHTML = rows.length ? '<table><tr><th>Quand</th><th>Par</th><th>Témoignage</th><th>Avant</th><th>Après</th><th>Accord</th></tr>'+rows.map(function(m){ return '<tr><td class="muted">'+dt(m.modifie_le)+'</td><td>'+esc(m.modifie_par)+'</td><td>'+esc(m.titre)+'<br><span class="muted">'+esc((m.champs||[]).map(function(c){return CHAMPS_RECIT[c]||c;}).join(', '))+(m.note?'<br>Note : '+esc(m.note):'')+'</span></td><td>'+valeurJournal(m.avant)+'</td><td>'+valeurJournal(m.apres)+'</td><td>'+(m.accord_personne?'oui':'non')+'</td></tr>'; }).join('')+'</table>' : '<p class="muted">Aucune correction pour le moment.</p>';
  }).catch(function(){ document.getElementById('recitsJournal').innerHTML='<p class="muted">Le journal s’affiche ici après l’exécution du script supabase/2026-12-02-recits-relecture-modification.sql.</p>'; });
}
// Bénévoles (supabase/2026-12-02-benevoles.sql) : codes de rôles stables, mêmes codes que projet/index.html
var ROLES_BENEVOLE=[
  ['temoignages_relire','Relire les témoignages'],['temoignages_accompagner','Aider des personnes à raconter leur histoire'],
  ['terrain_stand','Tenir un stand lors d’une collecte'],['terrain_affiche','Poser une affiche'],['communes_rencontre','Rencontrer une commune'],
  ['organisations_liste','Tenir à jour la liste des organisations'],['annonces_relire','Relire les annonces d’entraide'],['mise_en_relation','Mettre des personnes en relation'],
  ['pratiques_relire','Relire nos fiches de bonnes pratiques'],['etude_signaler','Nous envoyer une étude'],
  ['langue_de','Traduire ou relire en allemand'],['langue_it','Traduire ou relire en italien'],['langue_rm','Traduire ou relire en romanche'],['langue_en','Traduire ou relire en anglais'],['langue_autre','Traduire ou relire dans une autre langue'],
  ['essais_site','Essayer le site'],['tech_dev','Développer le site'],['tech_donnees','Données et cartes'],['image','Graphisme, illustration, photo, vidéo'],
  ['com_reseaux','Réseaux sociaux'],['com_presse','Presse et lettre d’information'],['soutien_fonds','Recherche de fonds et de partenaires'],
  ['expertise_transfusion','Expertise : médecine transfusionnelle'],['expertise_soins','Expertise : soins'],['expertise_droit','Expertise : droit'],['expertise_autre','Expertise : autre domaine'],['expertise_donnees','Expertise : protection des données'],['autre','Autre']
];
var LIB_BENEVOLE={}; ROLES_BENEVOLE.forEach(function(x){ LIB_BENEVOLE[x[0]]=x[1]; });
var STATUTS_BENEVOLE={nouveau:'Nouveau',contacte:'Contacté',archive:'Archivé'};
var TEMPS_BENEVOLE={parfois:'de temps en temps',mensuel:'quelques heures par mois',regulier:'régulièrement'};
var REGIONS_BENEVOLE={GE:'Genève',VD:'Vaud',VS:'Valais',FR:'Fribourg',NE:'Neuchâtel',JU:'Jura',BE:'Berne',AILLEURS:'Ailleurs'};
var benevoles=[];
document.getElementById('bvFiltre').innerHTML='<option value="">Tous les rôles</option>'+ROLES_BENEVOLE.map(function(x){ return '<option value="'+x[0]+'">'+esc(x[1])+'</option>'; }).join('');
function dessinerBenevoles(){
  var role=document.getElementById('bvFiltre').value, statut=document.getElementById('bvStatutFiltre').value;
  var rows=benevoles.filter(function(x){ return (!role||(x.roles||[]).indexOf(role)>=0)&&(!statut||x.statut===statut); });
  document.getElementById('benevoles').innerHTML = rows.length ? '<table><tr><th>Reçu le</th><th>Personne</th><th>Souhaits</th><th>Disponibilité et message</th><th>Statut et note</th><th><span class="sr-only">Actions</span></th></tr>'
    + rows.map(function(x){
      var act=(x.statut!=='contacte'?'<button class="b p" data-bv="contacte" data-id="'+esc(x.id)+'">Marquer contacté</button> ':'')
        +(x.statut!=='archive'?'<button class="b" data-bv="archive" data-id="'+esc(x.id)+'">Archiver</button> ':'')
        +(x.statut!=='nouveau'?'<button class="b" data-bv="nouveau" data-id="'+esc(x.id)+'">Remettre en nouveau</button> ':'')
        +'<button class="b" data-bvnote="'+esc(x.id)+'">Note</button>';
      return '<tr><td class="muted">'+dt(x.cree_le)+'</td><td>'+esc(x.nom)+'<br><a href="mailto:'+esc(x.courriel)+'">'+esc(x.courriel)+'</a><br><span class="muted">'+esc(REGIONS_BENEVOLE[x.region]||x.region)+' · langue '+esc(x.langue)+'</span></td><td>'+(x.roles||[]).map(function(c){ return esc(LIB_BENEVOLE[c]||c); }).join('<br>')+(x.autre?'<br><span class="muted">Autre : '+esc(x.autre)+'</span>':'')+'</td><td>'+(x.temps?esc(TEMPS_BENEVOLE[x.temps]||x.temps):'')+(x.disponibilite?'<br>'+esc(x.disponibilite):'')+(x.message?'<br><span class="muted">'+esc(x.message)+'</span>':'')+'</td><td>'+esc(STATUTS_BENEVOLE[x.statut]||x.statut)+(x.contacte_le?'<br><span class="muted">le '+dt(x.contacte_le)+(x.contacte_par?' par '+esc(x.contacte_par):'')+'</span>':'')+(x.note?'<br><span class="muted">Note : '+esc(x.note)+'</span>':'')+'</td><td>'+act+'</td></tr>';
    }).join('')+'</table>' : '<p class="muted">'+(benevoles.length?'Aucune proposition pour ce filtre.':'Aucune proposition pour le moment.')+'</p>';
}
function chargerBenevoles(){
  sb.rpc('admin_benevoles').then(function(r){
    if(r.error) throw r.error;
    benevoles=r.data||[];
    document.getElementById('nbBenevoles').textContent=benevoles.filter(function(x){return x.statut==='nouveau';}).length+' nouveaux';
    dessinerBenevoles();
  }).catch(function(){ document.getElementById('benevoles').innerHTML='<p class="muted">Les propositions s’affichent ici après l’exécution du script supabase/2026-12-02-benevoles.sql. D’ici là, elles arrivent par courriel à contact@beemyblood.ch.</p>'; document.getElementById('nbBenevoles').textContent='…'; });
}
document.getElementById('bvFiltre').addEventListener('change', dessinerBenevoles);
document.getElementById('bvStatutFiltre').addEventListener('change', dessinerBenevoles);
document.getElementById('benevoles').addEventListener('click', function(e){
  var n=e.target.closest('button[data-bvnote]');
  if(n){
    var x=benevoles.filter(function(b){ return b.id===n.dataset.bvnote; })[0]; if(!x) return;
    var note=prompt(T('Note pour l’équipe (non publiée) :'), x.note||''); if(note===null) return;
    n.disabled=true;
    sb.rpc('admin_benevole_classer',{p_id:x.id,p_statut:x.statut,p_note:note}).then(function(r){ if(r.error) throw r.error; chargerBenevoles(); }).catch(function(ex){ alert(ex.message); n.disabled=false; });
    return;
  }
  var b=e.target.closest('button[data-bv]'); if(!b) return;
  b.disabled=true;
  sb.rpc('admin_benevole_classer',{p_id:b.dataset.id,p_statut:b.dataset.bv,p_note:null}).then(function(r){ if(r.error) throw r.error; chargerBenevoles(); }).catch(function(ex){ alert(ex.message); b.disabled=false; });
});
window.bmbDeverrouiller=function(etat){
  sb=window.BeeAcces.client();
  document.getElementById('qui').textContent=etat.email;
  if(cible.onglet) ouvrirOnglet(cible.onglet);
  chargerDemandes(); etatEnvoi(); chargerTableau(); chargerRecits(); chargerRelecteurs(); chargerAnnonces(); chargerAudits(); chargerJournalRecits(); chargerBenevoles();
};
