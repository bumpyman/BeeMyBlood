updateBreadcrumb('chatbot');

// ===== CHATBOT — AI-powered with CTS HUG knowledge base =====
let chatHistory=[]; // Multi-turn conversation history

// ===== BEST-MATCH KB ALGORITHM =====
// Scores ALL KB entries, returns the one with the LONGEST matching key.
// "Puis-je prendre de l'acide folique" → "acide folique" (13 chars) > "puis-je" (7 chars)

function chatSg(btn){const t=btn.textContent;addMsg(t,'user');btn.remove();setTimeout(()=>chatReply(t),400);}
function chatSend(){const inp=document.getElementById('chat-in'),t=inp.value.trim();if(!t)return;inp.value='';addMsg(bmbEsc(t),'user');setTimeout(()=>chatReply(t),400);}

async function chatReply(t){
  // Show typing indicator
  const typing=document.createElement('div');typing.className='msg bot typing';
  typing.innerHTML='<div class="dots"><span></span><span></span><span></span></div>';
  document.getElementById('chat-msgs').appendChild(typing);
  document.getElementById('chat-msgs').scrollTop=9999;

  // 1. Try local KB — best match (longest key wins)
  const match=findBestKBMatch(t);

  if(match && chatApiAvailable===false){
    // Base locale seulement quand l'assistant est indisponible
    await delay(500+Math.random()*300);
    typing.remove();
    addMsg(bmbLocal(match.r),'bot');
    chatHistory.push({role:'user',content:t},{role:'assistant',content:match.r.replace(/<[^>]*>/g,'')});
    return;
  }

  // 2. Try Claude API via api.php proxy (with conversation history)
  chatHistory.push({role:'user',content:t});
  try{
    const resp=await fetch('/donor/api.php',{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({
        message:t,
        history:chatHistory.slice(-20),
        lang:window.bmbLangue||'fr'
      })
    });
    const data=JSON.parse((await resp.text()).replace(/^[\s\S]*?(?=\{)/,''));
    typing.remove();
    if(data.reply){
      chatApiAvailable=true;
      let reply=data.reply
        .replace(/\*\*(.*?)\*\*/g,'<strong>$1</strong>')
        .replace(/\n\n/g,'<br><br>')
        .replace(/\n/g,'<br>');
      reply=window.bmbNettoyerHtml?bmbNettoyerHtml(reply):bmbEsc(data.reply); // réponse du modèle : mise en forme seulement
      addMsg(reply,'bot');
      chatHistory.push({role:'assistant',content:data.reply});
    } else {
      throw new Error(data.error||'no reply');
    }
  }catch(e){
    typing.remove();
    if(chatApiAvailable===null) chatApiAvailable=false;
    // Fallback to local KB or generic response
    if(match){
      addMsg(bmbLocal(match.r),'bot');
      chatHistory.push({role:'assistant',content:match.r.replace(/<[^>]*>/g,'')});
    } else {
      const fb=bmbLocal(getLocalFallback(t));
      addMsg(fb,'bot');
      chatHistory.push({role:'assistant',content:fb.replace(/<[^>]*>/g,'')});
    }
  }
}

// Réponses locales de secours : dans la langue choisie (lot traductions-42-@donor-beebot)
function bmbLocal(h){ return window.bmbT?bmbT(h):h; }
function addMsg(html,type){
  const c=document.getElementById('chat-msgs'),m=document.createElement('div');
  m.className='msg '+type;if(type==='user')m.setAttribute('data-no-i18n','');m.innerHTML=html;c.appendChild(m);c.scrollTop=c.scrollHeight;
}

// Question en attente venant d'une autre page (ex: resultat d'eligibilite -> goChat() dans navigation.js)
(function(){
  var q=null;
  try{ q=sessionStorage.getItem('bmb-chat-pending'); if(q) sessionStorage.removeItem('bmb-chat-pending'); }catch(e){}
  if(q){
    setTimeout(function(){
      addMsg(bmbEsc(q),'user');
      setTimeout(function(){ chatReply(q); },500);
    },400);
  }
})();
