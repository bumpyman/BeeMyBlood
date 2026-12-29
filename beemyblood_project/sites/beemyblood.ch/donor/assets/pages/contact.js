updateBreadcrumb('contact');
// ===== CONTACT FORM (FormSubmit.co) =====
function sendContact(){
  var name=document.getElementById('contact-name').value.trim();
  var email=document.getElementById('contact-email').value.trim();
  var subject=document.getElementById('contact-subject').value;
  var msg=document.getElementById('contact-msg').value.trim();
  var btn=document.getElementById('contact-send-btn');
  var status=document.getElementById('contact-status');

  if(!name||!email||!msg){
    status.style.display='block';
    status.style.color='var(--orange)';
    status.textContent='⚠️ Merci de remplir au moins ton nom, email et message.';
    return;
  }
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){
    status.style.display='block';
    status.style.color='var(--orange)';
    status.textContent='⚠️ Adresse email invalide.';
    return;
  }

  btn.disabled=true;
  btn.textContent='⏳ Envoi en cours...';
  status.style.display='none';

  var subjectLabels={'question':'Question don de sang','bug':'Bug report','suggestion':'Suggestion','partenariat':'Partenariat','benevole':'Devenir bénévole','corporate':'Corporate Blood League','media':'Presse / Médias','autre':'Autre'};
  var subjectText=subjectLabels[subject]||'Contact BeeMyBlood';

  var formData=new FormData();
  formData.append('name',name);
  formData.append('email',email);
  formData.append('_subject','[BeeMyBlood] '+subjectText+' — '+name);
  formData.append('message','Sujet: '+subjectText+'\n\nNom: '+name+'\nEmail: '+email+'\n\n'+msg);
  formData.append('_captcha','false');
  formData.append('_template','box');
  formData.append('_replyto',email);

  fetch('https://formsubmit.co/ajax/contact@beemyblood.ch',{
    method:'POST',
    body:formData
  }).then(function(r){return r.json();}).then(function(data){
    if(data.success){
      status.style.display='block';
      status.style.color='var(--green)';
      status.textContent='✅ Message envoyé ! Nous te répondrons sous 48h.';
      document.getElementById('contact-name').value='';
      document.getElementById('contact-email').value='';
      document.getElementById('contact-subject').value='';
      document.getElementById('contact-msg').value='';
    }else{
      status.style.display='block';
      status.style.color='var(--orange)';
      status.textContent='⚠️ Erreur d\u2019envoi. Réessaye ou écris directement à contact@beemyblood.ch';
    }
    btn.disabled=false;
    btn.textContent='📤 Envoyer';
  }).catch(function(){
    status.style.display='block';
    status.style.color='var(--orange)';
    status.textContent='⚠️ Erreur réseau. Réessaye ou écris à contact@beemyblood.ch';
    btn.disabled=false;
    btn.textContent='📤 Envoyer';
  });
}
