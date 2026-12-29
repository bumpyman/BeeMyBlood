updateBreadcrumb('impact');
// refonte-multipage : page reservee. Dans la SPA, BMB_RESERVE interceptait go('impact')
// avant meme d'afficher la vue si le visiteur n'etait pas connecte (exiger()). Une page
// individuelle peut desormais etre atteinte directement par URL (favori, lien partage) sans
// passer par un clic de nav ou bmbGuard() intercepte deja - il faut donc le meme controle ici,
// au chargement.
try{
  if(window.BeeAcces && !window.BeeAcces.deverrouille()){
    window.BeeAcces.exiger(function(){});
  }
}catch(e){}

function toggleLike(el){
  const liked=el.dataset.liked==='1';
  let count=parseInt(el.dataset.count);
  if(liked){count--;el.dataset.liked='0';el.classList.remove('liked');el.innerHTML='🤍 '+count;}
  else{count++;el.dataset.liked='1';el.classList.add('liked');el.innerHTML='❤️ '+count;
    // Quick pulse animation
    el.style.transform='scale(1.3)';setTimeout(()=>el.style.transform='',200);
  }
  el.dataset.count=count;
}
function openComment(el){
  const post=el.closest('.social-post');
  if(post.querySelector('.sp-comment-form'))return; // already open
  const form=document.createElement('div');form.className='sp-comment-form';
  form.innerHTML='<input type="text" placeholder="Écrire un commentaire..." maxlength="200"><button onclick="sendComment(this)">Envoyer</button>';
  post.appendChild(form);
  form.querySelector('input').focus();
  form.querySelector('input').addEventListener('keydown',function(e){if(e.key==='Enter')sendComment(form.querySelector('button'));});
}
function sendComment(btn){
  const form=btn.closest('.sp-comment-form');
  const input=form.querySelector('input');
  const text=input.value.trim();
  if(!text)return;
  const post=form.closest('.social-post');
  // Update comment count
  const commentBtn=post.querySelector('.sp-comment');
  if(commentBtn){const n=parseInt(commentBtn.textContent.match(/\d+/)[0])+1;commentBtn.textContent='💬 '+n;}
  // Add comment bubble
  const bubble=document.createElement('div');bubble.className='sp-comment-bubble';
  bubble.innerHTML='<strong>Faucon-283 (toi)</strong> · '+bmbEsc(text);
  post.insertBefore(bubble,form);
  // Replace form with "sent" feedback
  form.innerHTML='<div style="font-size:12px;color:var(--green);padding:4px 0">✓ Commentaire publié</div>';
  setTimeout(()=>form.remove(),2000);
}

function launchConfetti(){
  const container=document.createElement('div');container.className='confetti-container';document.body.appendChild(container);
  const colors=['#F2A93B','#B3261E','#0F95F1','#0F95F1','#0F95F1','#F2A93B'];
  for(let i=0;i<80;i++){
    const c=document.createElement('div');c.className='confetti';
    c.style.left=Math.random()*100+'%';
    c.style.top=-10+'px';
    c.style.width=(6+Math.random()*8)+'px';
    c.style.height=(6+Math.random()*8)+'px';
    c.style.background=colors[Math.floor(Math.random()*colors.length)];
    c.style.borderRadius=Math.random()>0.5?'50%':'2px';
    c.style.animation=`confettiFall ${2+Math.random()*2}s ease-out ${Math.random()*0.8}s forwards`;
    container.appendChild(c);
  }
  setTimeout(()=>container.remove(),4000);
}
