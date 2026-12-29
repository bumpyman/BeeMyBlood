var sb = window.supabase && window.supabase.createClient('https://uyrpozgbfklqfltnduvv.supabase.co','eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV5cnBvemdiZmtscWZsdG5kdXZ2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODg4NjEwNDMsImV4cCI6MjEwNDQzNzA0M30.pKHaT9sBOvWgnNTISgfJ4Gc5N-yiiEmShGl-acPZgVE');
document.querySelectorAll('.role input').forEach(function(i){ i.addEventListener('change', function(){ i.closest('.role').classList.toggle('on', i.checked); }); });
(function(){ var q=/[?&]espace=(donneur|receveur|pro)\b/.exec(location.search); var i=q && document.querySelector('.role input[value="'+q[1]+'"]'); if(i){ i.checked=true; i.closest('.role').classList.add('on'); } })();
// préremplissage avec ce que la personne a déjà saisi sur ce navigateur (profil de l'espace, adresse tapée à l'écran de connexion)
(function(){ try{ var q=/[?&]espace=(donneur|receveur)\b/.exec(location.search), n=document.getElementById('nom'), m=document.getElementById('email'); var p=q && JSON.parse(localStorage.getItem('bmb-profil:'+q[1]+':local')||'null'); if(p && !n.value) n.value=[p.prenom,p.nom].filter(Boolean).join(' '); var e=localStorage.getItem('bmba_email'); if(e && !m.value) m.value=e; }catch(x){} })();
document.getElementById('f').addEventListener('submit', function(e){
  e.preventDefault();
  var err=document.getElementById('err'), btn=document.getElementById('btn');
  var nom=document.getElementById('nom').value.trim(), email=document.getElementById('email').value.trim().toLowerCase();
  var roles=[].slice.call(document.querySelectorAll('input[name=role]:checked')).map(function(i){return i.value;});
  // la faute est annoncée (role="alert"), reliée au champ concerné et le focus y est placé
  function faute(sel, msg){
    [].forEach.call(document.querySelectorAll('[aria-invalid]'), function(x){ x.removeAttribute('aria-invalid'); });
    err.textContent = msg;
    var c = document.querySelector(sel); if(c){ c.setAttribute('aria-invalid','true'); c.setAttribute('aria-describedby','err'); c.focus(); }
  }
  if(nom.length<2){ faute('#nom','Indiquez votre prénom et votre nom.'); return; }
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){ faute('#email','Adresse courriel invalide.'); return; }
  if(!roles.length){ faute('.role input','Cochez au moins un espace.'); return; }
  [].forEach.call(document.querySelectorAll('[aria-invalid]'), function(x){ x.removeAttribute('aria-invalid'); });
  if(!sb){ err.textContent='Le service de demande est indisponible. Écrivez à contact@beemyblood.ch.'; return; }
  err.textContent=''; btn.disabled=true; btn.textContent='Envoi…';
  sb.rpc('demander_acces', { p:{ nom:nom, email:email, organisation:document.getElementById('org').value.trim(), roles:roles, role:roles[0], motif:document.getElementById('motif').value.trim() } })
    .then(function(r){
      if(r.error) throw r.error;
      var deja = r.data && r.data.deja;
      document.getElementById('box').innerHTML = '<h1 id="merci" tabindex="-1">Merci, <span>'+nom.replace(/</g,'&lt;')+'</span></h1>'
        + '<div class="ok">'+(deja ? '<b>Une demande est déjà en cours</b> pour '+email+'. Inutile d’en refaire une : vous recevrez un courriel dès qu’elle sera approuvée.' : '<b>Votre demande est enregistrée.</b> Vous recevrez un courriel à <b>'+email+'</b> dès qu’elle sera approuvée, en général sous 48 h.')
        + '<br><br>Ensuite : <a href="../connexion/">connectez-vous</a> avec cette adresse, validez le code reçu par courriel et signez l’accord de confidentialité. C’est tout.</div>'
        + '<p class="small">Une question ? <a href="mailto:contact@beemyblood.ch">contact@beemyblood.ch</a> · <a href="../">Retour à l’accueil</a></p>';
      var merci = document.getElementById('merci'); if(merci) merci.focus();
    })
    .catch(function(ex){
      btn.disabled=false; btn.textContent='Envoyer ma demande';
      var m=(ex.message||'')+''; err.textContent = /courriel_invalide/.test(m)?'Adresse courriel invalide.':/nom_manquant/.test(m)?'Indiquez votre nom.':'Envoi impossible pour le moment ('+m.slice(0,80)+'). Écrivez à contact@beemyblood.ch.';
    });
});
