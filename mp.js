'use strict';
// ================= KOOP (2 Spieler) - Verbindung, Lobby, Nachrichten =================
// Peer-to-peer ueber WebRTC (DataChannel). Kein Server noetig: Einladungs- und Antwortcode werden von Hand
// (Chat, Mail ...) ausgetauscht. Nur ein STUN-Server (Google) hilft beim Finden der Adresse.
// Spiellogik / Schnappschuesse: mpgame.js
const MP={pc:null,dc:null,open:false,role:null,inp:null,hello:null,gch:'mage',lost:false,view:'main'};

const MPS={
 de:{bCoop:'MULTIPLAYER (2 SPIELER)',title:'MULTIPLAYER - 2 Spieler Koop',host:'Spiel hosten',join:'Spiel beitreten',back:'Zurueck',
  h1:'1) Diesen Einladungscode kopieren und dem Freund schicken:',h2:'2) Den Antwortcode des Freundes hier einfuegen:',
  j1:'1) Einladungscode des Gastgebers hier einfuegen:',j2:'2) Diesen Antwortcode kopieren und dem Gastgeber zurueckschicken:',
  copy:'Kopieren',copied:'Kopiert!',connect:'Verbinden',mkAns:'Antwortcode erstellen',goC:'Kampagne starten',goE:'Infinity starten',
  gen:'Erstelle Code (bis 6 Sekunden) ...',gotOffer:'Code erstellt. Schick ihn dem Freund.',wait:'Warte auf die Verbindung ...',
  conn:'Verbunden! Freund spielt mit: ',connJ:'Verbunden! Warte, bis der Gastgeber das Spiel startet ...',bad:'Der Code ist ungueltig oder unvollstaendig.',
  fail:'Verbindung fehlgeschlagen. Zurueck und nochmal versuchen.',lock:'Dein gewaehlter Held ist noch gesperrt - waehle erst einen anderen Helden.',
  hero:'Dein Held: ',note:'Tipp: Waehle vorher im Menue deinen Helden. Gastgeber entscheidet ueber Karten, Level-Ups und Shop.',
  down:'K.O.',downSelf:'DU BIST K.O. - Ende der Welle wirst du wiederbelebt',hostBusy:'Gastgeber waehlt eine Karte ...',liveNote:'Das Spiel laeuft weiter! (Multiplayer)',
  peerLeft:'Der Mitspieler hat die Verbindung verloren.',peerLeftB:'Mitspieler getrennt - du spielst alleine weiter',nojoin:'Dein Browser unterstuetzt WebRTC nicht.'},
 en:{bCoop:'MULTIPLAYER (2 PLAYERS)',title:'MULTIPLAYER - 2 player co-op',host:'Host a game',join:'Join a game',back:'Back',
  h1:'1) Copy this invite code and send it to your friend:',h2:"2) Paste your friend's answer code here:",
  j1:"1) Paste the host's invite code here:",j2:'2) Copy this answer code and send it back to the host:',
  copy:'Copy',copied:'Copied!',connect:'Connect',mkAns:'Create answer code',goC:'Start Campaign',goE:'Start Infinity',
  gen:'Creating code (up to 6 seconds) ...',gotOffer:'Code ready. Send it to your friend.',wait:'Waiting for the connection ...',
  conn:'Connected! Your friend plays as: ',connJ:'Connected! Waiting for the host to start the game ...',bad:'That code is invalid or incomplete.',
  fail:'Connection failed. Go back and try again.',lock:'Your selected hero is still locked - pick another hero first.',
  hero:'Your hero: ',note:'Tip: pick your hero in the menu first. The host decides cards, level-ups and the shop.',
  down:'DOWN',downSelf:'YOU ARE DOWN - you get revived at the end of the wave',hostBusy:'Host is choosing a card ...',liveNote:'The game keeps running! (multiplayer)',
  peerLeft:'Your partner lost the connection.',peerLeftB:'Partner disconnected - you play on alone',nojoin:'Your browser does not support WebRTC.'}
};
function mt(k){const L=MPS[LANG]||MPS.en;return L[k]!==undefined?L[k]:(MPS.en[k]||k);}

// ---------- Codes (JSON -> deflate -> base64) ----------
const mpB64=u8=>{let s='';for(let i=0;i<u8.length;i+=8192)s+=String.fromCharCode.apply(null,u8.subarray(i,i+8192));return btoa(s);};
const mpUnB64=b=>{const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u;};
async function mpPipe(u8,stream){
  const w=stream.writable.getWriter();w.write(u8);w.close();
  return new Uint8Array(await new Response(stream.readable).arrayBuffer());
}
async function mpEnc(obj){
  const u=new TextEncoder().encode(JSON.stringify(obj));
  if(typeof CompressionStream!=='undefined'){try{return 'Z'+mpB64(await mpPipe(u,new CompressionStream('deflate-raw')));}catch(e){}}
  return 'P'+mpB64(u);
}
async function mpDec(code){
  code=String(code||'').replace(/\s+/g,'');
  if(code.length<10)throw new Error('short');
  let u=mpUnB64(code.slice(1));
  if(code[0]==='Z')u=await mpPipe(u,new DecompressionStream('deflate-raw'));
  else if(code[0]!=='P')throw new Error('fmt');
  const o=JSON.parse(new TextDecoder().decode(u));
  if(!o||typeof o.sdp!=='string'||(o.t!=='offer'&&o.t!=='answer'))throw new Error('obj');
  return o;
}

// ---------- WebRTC ----------
function mpNewPC(){
  if(typeof RTCPeerConnection==='undefined')throw new Error('nortc');
  const pc=new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'}]});
  pc.onconnectionstatechange=()=>{if(MP.pc===pc&&(pc.connectionState==='failed'||pc.connectionState==='closed'))mpLost();};
  return pc;
}
function mpIce(pc){
  return new Promise(res=>{
    if(pc.iceGatheringState==='complete')return res();
    const done=()=>{pc.removeEventListener('icegatheringstatechange',chk);res();};
    const chk=()=>{if(pc.iceGatheringState==='complete')done();};
    pc.addEventListener('icegatheringstatechange',chk);
    setTimeout(done,6000);
  });
}
function mpWire(dc){
  MP.dc=dc;
  dc.onopen=()=>{
    MP.open=true;MP.lost=false;
    if(MP.role==='guest')mpSend({t:'hello',ch:MP.gch,up:Object.assign({},getUp(MP.gch))});
    mpUI();
  };
  dc.onmessage=e=>{let m;try{m=JSON.parse(e.data);}catch(x){return;}try{mpOnMsg(m);}catch(x){console.error(x);}};
  dc.onclose=()=>{if(MP.dc===dc)mpLost();};
}
function mpSend(o){
  const dc=MP.dc;
  if(!dc||!MP.open||dc.readyState!=='open')return;
  try{dc.send(JSON.stringify(o));}catch(e){}
}
function mpReset(){
  const dc=MP.dc,pc=MP.pc;
  MP.dc=null;MP.pc=null;MP.open=false;MP.role=null;MP.inp=null;MP.hello=null;MP.lost=false;
  try{if(dc){dc.onopen=dc.onmessage=dc.onclose=null;dc.close();}}catch(e){}
  try{if(pc){pc.onconnectionstatechange=null;pc.close();}}catch(e){}
}
// Verbindung weg: Gastgeber spielt allein weiter, Gast sieht das Ende
function mpLost(){
  if(MP.lost)return;
  MP.lost=true;MP.open=false;MP.inp=null;
  if(G&&G.mp&&G.state!=='over'){
    if(G.mp.role==='host'){
      const p=G.p;
      G.p2=null;G.ch2=null;G.mp=null;G.mpLose=false;G.mpMenu=false;
      if(p.down){p.down=false;p.hp=Math.max(1,Math.round(p.maxhp*0.5));p.inv=2;}
      if(G.state==='play')showOv(null);
      setBanner(mt('peerLeftB'),'');
    }else{
      G.mpMenu=false;
      endRun(false,true);
      const os=$('overStats');if(os)os.insertAdjacentHTML('beforeend','<br><b style="color:#ff9a3c">'+mt('peerLeft')+'</b>');
    }
  }
  mpUI();
}
function mpOnMsg(m){
  switch(m.t){
    case 'hello':
      if(MP.role!=='host')return;
      MP.hello={ch:CHARS[m.ch]?m.ch:'mage',up:m.up&&typeof m.up==='object'?m.up:{}};
      mpUI();break;
    case 'start':
      if(MP.role!=='guest')return;
      mpShow(false);
      mpClientStart(m);
      break;
    case 'in':if(MP.role==='host')MP.inp=m;break;
    case 's':if(G&&G.mp&&G.mp.role==='client'&&G.state==='play')mpApplySnap(m);break;
    case 'st':if(G&&G.mp&&G.mp.role==='client')G.mp.hostSt=m.st;break;
    case 'coin':{const v=+m.v;if(isFinite(v)&&v>0&&v<1e6){save.coins+=v;persist();}break;}
    case 'tp':if(G&&G.mp&&G.mp.role==='client'&&G.p){G.p.x=+m.x||G.p.x;G.p.y=+m.y||G.p.y;}break;
    case 'end':
      if(G&&G.mp&&G.mp.role==='client'&&G.state!=='over'){G.mpMenu=false;endRun(!!m.win,!!m.quit);}
      break;
  }
}

// ---------- Spiel starten (Gastgeber) ----------
function mpHeroOk(id){const c=CHARS[id];return !!c&&!(c.secret&&!save.secret)&&!(c.price&&!owned(id));}
function mpHostStart(mode){
  if(!MP.open||MP.role!=='host'||!MP.hello)return;
  if(!mpHeroOk(sel)){mpSay(mt('lock'),'#ff8a8a');return;}
  const up2={},src=MP.hello.up||{};
  for(const k of UPK){const v=Math.floor(+src[k]);up2[k]=isFinite(v)?Math.max(0,Math.min(60,v)):0;}
  const hs=sel,gch=MP.hello.ch,seed=randomSeed();
  G=null;
  startRun(mode,seed,{mp:{role:'host',known:new Set(),up2,sDirty:true,coinAcc:0,lastBn:null,stale:false,ign:0}});
  if(!G||!G.mp)return;
  G.p1=G.p;G.ch2=CHARS[gch];
  G.p2=mpNewPlayer(G.p.x+50,G.p.y,true);
  computeStats();
  G.p2.hp=G.p2.maxhp;
  mpShow(false);
  mpSend({t:'start',seed:G.seed,mode,diff:G.diff,hostCh:hs,gx:Math.round(G.p2.x),gy:Math.round(G.p2.y),hx:Math.round(G.p.x),hy:Math.round(G.p.y)});
}

// ---------- Lobby ----------
let mpEl=null;
const mq=id=>document.getElementById(id);
function mpShow(on){if(mpEl)mpEl.classList.toggle('show',!!on);}
function mpSay(s,c){const e=mq('mpSt');if(e){e.textContent=s;e.style.color=c||'#ffd23f';}}
function mpView(v){
  MP.view=v;
  mq('mpMain').style.display=v==='main'?'':'none';
  mq('mpHostP').style.display=v==='host'?'':'none';
  mq('mpJoinP').style.display=v==='join'?'':'none';
}
function mpUI(){
  if(!mpEl)return;
  const c=MP.open&&MP.hello?CHARS[MP.hello.ch]:null;
  mq('mpStart').style.display=(MP.role==='host'&&MP.open&&MP.hello)?'':'none';
  if(MP.role==='host'&&MP.open&&MP.hello)mpSay(mt('conn')+chT(c,'name'),'#7dff8a');
  else if(MP.role==='guest'&&MP.open)mpSay(mt('connJ'),'#7dff8a');
}
function mpLang(){
  const b=mq('bCoop');if(b)b.textContent=mt('bCoop');
  if(!mpEl)return;
  const set=(id,k)=>{const e=mq(id);if(e)e.textContent=mt(k);};
  set('mpT','title');set('mpHost','host');set('mpJoin','join');set('mpBack','back');set('mpH1','h1');set('mpH2','h2');set('mpJ1','j1');set('mpJ2','j2');
  set('mpCopyO','copy');set('mpCopyA','copy');set('mpConn','connect');set('mpMake','mkAns');set('mpGoC','goC');set('mpGoE','goE');set('mpNote','note');
}
async function mpCopy(id,btn){
  const ta=mq(id);if(!ta.value)return;
  ta.select();
  try{if(navigator.clipboard&&navigator.clipboard.writeText)await navigator.clipboard.writeText(ta.value);else document.execCommand('copy');}catch(e){try{document.execCommand('copy');}catch(x){}}
  btn.textContent=mt('copied');setTimeout(()=>{btn.textContent=mt('copy');},1200);
}
function mpBuild(){
  const par=$('title').parentNode;
  const st=document.createElement('style');
  st.textContent='#mpov{z-index:60;background:rgba(10,8,18,.97)!important}#mpov .mpbox{max-width:760px;width:92%}#mpov h2{margin:0 0 14px;font-size:22px}#mpov textarea{width:100%;height:84px;box-sizing:border-box;background:#14102a;color:#cfe8ff;border:3px solid #0d0b14;font:11px monospace;margin:6px 0;resize:none}#mpov .mpl{margin-top:12px;text-align:left;font-size:14px}#mpov button{margin:4px}#mpSt{min-height:24px;margin:12px 0;font-size:15px}#mpNote{font-size:12px;opacity:.75;margin:8px 0}';
  document.head.appendChild(st);
  mpEl=document.createElement('div');mpEl.id='mpov';mpEl.className='ov bgv';
  mpEl.innerHTML='<div class="mpbox"><h2 id="mpT"></h2>'
   +'<div id="mpMain"><button class="lbtn" id="mpHost"></button> <button class="lbtn" id="mpJoin"></button></div>'
   +'<div id="mpHostP" style="display:none"><div class="mpl" id="mpH1"></div><textarea id="mpOffer" readonly spellcheck="false"></textarea><button class="lbtn" id="mpCopyO"></button>'
   +'<div class="mpl" id="mpH2"></div><textarea id="mpAnsIn" spellcheck="false"></textarea><button class="lbtn" id="mpConn"></button>'
   +'<div id="mpStart" style="display:none"><button class="lbtn" id="mpGoC"></button> <button class="lbtn" id="mpGoE"></button></div></div>'
   +'<div id="mpJoinP" style="display:none"><div class="mpl" id="mpJ1"></div><textarea id="mpOfferIn" spellcheck="false"></textarea><button class="lbtn" id="mpMake"></button>'
   +'<div class="mpl" id="mpJ2"></div><textarea id="mpAns" readonly spellcheck="false"></textarea><button class="lbtn" id="mpCopyA"></button></div>'
   +'<div id="mpSt"></div><div id="mpNote"></div><button class="lbtn" id="mpBack"></button></div>';
  par.appendChild(mpEl);
  mpEl.querySelectorAll('textarea').forEach(t=>t.addEventListener('keydown',e=>e.stopPropagation()));
  mq('mpHost').onclick=async()=>{
    mpReset();mpView('host');mq('mpOffer').value='';mq('mpAnsIn').value='';mpSay(mt('gen'));
    try{
      MP.role='host';MP.pc=mpNewPC();mpWire(MP.pc.createDataChannel('pl'));
      await MP.pc.setLocalDescription(await MP.pc.createOffer());
      await mpIce(MP.pc);
      mq('mpOffer').value=await mpEnc({t:'offer',sdp:MP.pc.localDescription.sdp});
      mpSay(mt('gotOffer'));
    }catch(e){console.error(e);mpSay(e&&e.message==='nortc'?mt('nojoin'):mt('fail'),'#ff8a8a');}
  };
  mq('mpConn').onclick=async()=>{
    if(MP.role!=='host'||!MP.pc)return;
    try{
      const o=await mpDec(mq('mpAnsIn').value);
      if(o.t!=='answer')throw new Error('type');
      await MP.pc.setRemoteDescription({type:'answer',sdp:o.sdp});
      mpSay(mt('wait'));
    }catch(e){console.error(e);mpSay(mt('bad'),'#ff8a8a');}
  };
  mq('mpJoin').onclick=()=>{mpReset();mpView('join');mq('mpOfferIn').value='';mq('mpAns').value='';mpSay('');};
  mq('mpMake').onclick=async()=>{
    try{
      const o=await mpDec(mq('mpOfferIn').value);
      if(o.t!=='offer')throw new Error('type');
      mpReset();MP.role='guest';MP.gch=mpHeroOk(sel)?sel:'mage';
      mpSay(mt('gen'));
      const pc=MP.pc=mpNewPC();
      pc.ondatachannel=e=>mpWire(e.channel);
      await pc.setRemoteDescription({type:'offer',sdp:o.sdp});
      await pc.setLocalDescription(await pc.createAnswer());
      await mpIce(pc);
      mq('mpAns').value=await mpEnc({t:'answer',sdp:pc.localDescription.sdp});
      mpSay(mt('wait'));
    }catch(e){console.error(e);mpSay(e&&e.message==='nortc'?mt('nojoin'):mt('bad'),'#ff8a8a');}
  };
  mq('mpCopyO').onclick=e=>mpCopy('mpOffer',e.currentTarget);
  mq('mpCopyA').onclick=e=>mpCopy('mpAns',e.currentTarget);
  mq('mpGoC').onclick=()=>mpHostStart('campaign');
  mq('mpGoE').onclick=()=>mpHostStart('endless');
  mq('mpBack').onclick=()=>{
    if(MP.view!=='main'){mpReset();mpView('main');mpSay('');return;}
    mpShow(false);showOv('menu');
  };
  addEventListener('keydown',e=>{if(e.code==='Escape'&&mpEl.classList.contains('show')&&!G)mq('mpBack').click();});
}
function mpOpenLobby(){
  mpReset();mpView('main');mpSay('');
  showOv('menu');mpShow(true);mpLang();
}

// ---------- Einbau in das bestehende Spiel ----------
(function(){
  mpBuild();
  // Menue-Knopf
  const bc=$('bCamp');
  if(bc){
    const b=bc.cloneNode(false);b.id='bCoop';b.removeAttribute('data-i18n');b.onclick=mpOpenLobby;
    // Der Knopf kommt ins Modus-Raster des Menues (extra.js blendet die alte Knopfreihe aus - dort war er unsichtbar)
    const grid=$('modeGrid');
    const cs=document.createElement('style');
    cs.textContent='#bCoop{background:#1fa89a;border-color:#08241f;box-shadow:-3px -3px 0 inset #136b62,3px 3px 0 inset #6fe0d2}#bCoop:hover:not(:disabled){background:#2cc4b4}';
    document.head.appendChild(cs);
    if(grid){
      grid.appendChild(b);
      grid.style.gridTemplateColumns='repeat(4,1fr)';
    }else{
      const xr=$('extraRow'),src=xr||bc.parentNode,after=$('extraHint')||src;
      const row=src.cloneNode(false);
      row.style.display='';
      row.id='coopRow';row.appendChild(b);
      after.parentNode.insertBefore(row,after.nextSibling);
    }
  }
  // showOv: Lobby schliessen, Pause-Menue im Koop laeuft das Spiel weiter
  const _so=showOv;
  showOv=function(id){
    if(G&&G.mpMenu&&id!=='pause')G.mpMenu=false;
    if(id!=='menu')mpShow(false);
    _so(id);
    if(id==='pause'){const sx=$('bSaveExit');if(sx)sx.style.display=(G&&G.mp)?'none':'';}
  };
  const _tp=togglePause;
  togglePause=function(){
    if(G&&G.mp&&G.state==='play'){
      if(G.mpMenu)showOv(null);else{showOv('pause');G.mpMenu=true;}
      return;
    }
    _tp();
  };
  const later=()=>setTimeout(()=>{if(!(G&&G.mp&&G.state!=='over'))mpReset();},500);
  $('bResume').addEventListener('click',()=>{if(G&&G.mp&&G.mpMenu)showOv(null);});
  $('bQuit').addEventListener('click',()=>{if(G&&G.mp&&G.mpMenu&&G.state==='play'){G.mpMenu=false;showOv(null);endRun(false,true);later();}});
  ['bMenu','bAgain','bSame'].forEach(id=>{const b=$(id);if(b)b.addEventListener('click',later);});
  const _al=applyLang;
  applyLang=function(){_al.apply(this,arguments);mpLang();};
  mpLang();
})();
