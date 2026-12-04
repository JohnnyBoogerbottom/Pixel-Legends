'use strict';
// ================= KOOP (2-6 Spieler) - Verbindung, Lobby, Nachrichten =================
// Peer-to-peer ueber WebRTC (DataChannel). Kein Server noetig: Einladungs- und Antwortcode werden von Hand
// (Chat, Mail ...) ausgetauscht. Nur ein STUN-Server (Google) hilft beim Finden der Adresse.
// Stern-Topologie: der Gastgeber hat bis zu 5 Verbindungen (MP.peers, je eine pro Freund, je ein eigener Code), ein Gast hat genau eine (MP.link).
// Spiellogik: mpgame.js (Gastgeber) und mpclient.js (Gast)
const MP={role:null,peers:[],link:null,gch:'mage',view:'main',slots:[],MAXG:5};

const MPS={
 de:{bCoop:'MULTIPLAYER (2-6 SPIELER)',title:'MULTIPLAYER - Koop mit bis zu 6 Spielern',host:'Spiel hosten',join:'Spiel beitreten',back:'Zurueck',
  slotN:n=>'Freund '+n,mkO:'Einladungscode erstellen',h1:'Einladungscode kopieren und dem Freund schicken:',h2:'Antwortcode des Freundes hier einfuegen:',
  add:'+ Weiteren Freund einladen',cnt:n=>n+' von 5 Freunden verbunden',discon:'Getrennt',
  j1:'1) Einladungscode des Gastgebers hier einfuegen:',j2:'2) Diesen Antwortcode kopieren und dem Gastgeber zurueckschicken:',
  copy:'Kopieren',copied:'Kopiert!',connect:'Verbinden',mkAns:'Antwortcode erstellen',goC:'Kampagne starten',goE:'Infinity starten',
  gen:'Erstelle Code (bis 6 Sekunden) ...',gotOffer:'Code erstellt. Schick ihn dem Freund.',wait:'Warte auf die Verbindung ...',
  conn:'Verbunden! Spielt als: ',connJ:'Verbunden! Warte, bis der Gastgeber das Spiel startet ...',bad:'Der Code ist ungueltig oder unvollstaendig.',
  fail:'Verbindung fehlgeschlagen. Zurueck und nochmal versuchen.',lock:'Dein gewaehlter Held ist noch gesperrt - waehle erst einen anderen Helden.',
  hero:'Dein Held: ',note:'Tipp: Waehle vorher im Menue deinen Helden. Jeder Freund braucht einen eigenen Einladungscode. Gestartet wird mit allen, die verbunden sind (mind. 1). Gastgeber entscheidet ueber Karten, Level-Ups und Shop.',
  down:'K.O.',downSelf:'DU BIST K.O. - Ende der Welle wirst du wiederbelebt',hostBusy:'Gastgeber waehlt eine Karte ...',liveNote:'Das Spiel laeuft weiter! (Multiplayer)',
  peerLeft:'Die Verbindung zum Gastgeber ist weg.',peerLeftB:'Alle Mitspieler getrennt - du spielst alleine weiter',peerLeftN:n=>'Spieler P'+n+' hat die Verbindung verloren',nojoin:'Dein Browser unterstuetzt WebRTC nicht.'},
 en:{bCoop:'MULTIPLAYER (2-6 PLAYERS)',title:'MULTIPLAYER - co-op for up to 6 players',host:'Host a game',join:'Join a game',back:'Back',
  slotN:n=>'Friend '+n,mkO:'Create invite code',h1:'Copy this invite code and send it to your friend:',h2:"Paste your friend's answer code here:",
  add:'+ Invite another friend',cnt:n=>n+' of 5 friends connected',discon:'Disconnected',
  j1:"1) Paste the host's invite code here:",j2:'2) Copy this answer code and send it back to the host:',
  copy:'Copy',copied:'Copied!',connect:'Connect',mkAns:'Create answer code',goC:'Start Campaign',goE:'Start Infinity',
  gen:'Creating code (up to 6 seconds) ...',gotOffer:'Code ready. Send it to your friend.',wait:'Waiting for the connection ...',
  conn:'Connected! Plays as: ',connJ:'Connected! Waiting for the host to start the game ...',bad:'That code is invalid or incomplete.',
  fail:'Connection failed. Go back and try again.',lock:'Your selected hero is still locked - pick another hero first.',
  hero:'Your hero: ',note:'Tip: pick your hero in the menu first. Every friend needs their own invite code. The game starts with everyone who is connected (at least 1). The host decides cards, level-ups and the shop.',
  down:'DOWN',downSelf:'YOU ARE DOWN - you get revived at the end of the wave',hostBusy:'Host is choosing a card ...',liveNote:'The game keeps running! (multiplayer)',
  peerLeft:'The connection to the host was lost.',peerLeftB:'All partners disconnected - you play on alone',peerLeftN:n=>'Player P'+n+' lost the connection',nojoin:'Your browser does not support WebRTC.'}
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

// ---------- WebRTC (eine Verbindung = ein "Peer") ----------
function mpNewPeer(slot){return {slot,pc:null,dc:null,open:false,hello:null,inp:null,pl:null,known:new Set(),needS:false,lost:false};}
function mpNewPC(P){
  if(typeof RTCPeerConnection==='undefined')throw new Error('nortc');
  const pc=new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'}]});
  pc.onconnectionstatechange=()=>{if(P.pc===pc&&(pc.connectionState==='failed'||pc.connectionState==='closed'))mpPeerLost(P);};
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
function mpWire(P,dc){
  P.dc=dc;
  dc.onopen=()=>{
    P.open=true;P.lost=false;
    if(MP.role==='guest')mpSend({t:'hello',ch:MP.gch,up:Object.assign({},getUp(MP.gch))},P);
    mpUI();
  };
  dc.onmessage=e=>{let m;try{m=JSON.parse(e.data);}catch(x){return;}try{mpOnMsg(m,P);}catch(x){console.error(x);}};
  dc.onclose=()=>{if(P.dc===dc)mpPeerLost(P);};
}
function mpSendRaw(P,str){
  if(!P||!P.dc||!P.open||P.dc.readyState!=='open')return;
  try{P.dc.send(str);}catch(e){}
}
// P = nur an diesen Peer; ohne P: Gastgeber -> alle Gaeste, Gast -> Gastgeber
function mpSend(o,P){
  const s=JSON.stringify(o);
  if(P){mpSendRaw(P,s);return;}
  if(MP.role==='host'){for(const x of MP.peers)mpSendRaw(x,s);}
  else mpSendRaw(MP.link,s);
}
function mpClosePeer(P){
  if(!P)return;
  const dc=P.dc,pc=P.pc;
  P.dc=null;P.pc=null;P.open=false;P.inp=null;
  try{if(dc){dc.onopen=dc.onmessage=dc.onclose=null;dc.close();}}catch(e){}
  try{if(pc){pc.onconnectionstatechange=null;pc.close();}}catch(e){}
}
function mpReset(){
  for(const P of MP.peers)mpClosePeer(P);
  mpClosePeer(MP.link);
  MP.peers=[];MP.link=null;MP.role=null;
}
// Eine Verbindung ist weg. Gastgeber: dieser Spieler faellt raus, der Rest spielt weiter (alle weg = allein weiter). Gast: Spielende.
function mpPeerLost(P){
  if(!P||P.lost)return;
  P.lost=true;P.open=false;P.inp=null;
  if(G&&G.mp&&G.state!=='over'){
    if(G.mp.role==='host'&&P.pl&&G.pl){
      P.pl.gone=true;
      if(!G.pl.some(q=>q.idx>0&&!q.gone)){
        const p=G.pl[0];
        G.pl=null;G.mp=null;G.mpLose=false;G.mpMenu=false;
        if(p.down){p.down=false;p.hp=Math.max(1,Math.round(p.maxhp*0.5));p.inv=2;}
        if(G.state==='play')showOv(null);
        setBanner(mt('peerLeftB'),'');
      }else{
        if(G.pl.every(q=>q.down||q.gone))G.mpLose=true;
        setBanner(mt('peerLeftN')(P.pl.idx+1),'');
      }
    }else if(G.mp.role==='client'){
      G.mpMenu=false;
      endRun(false,true);
      const os=$('overStats');if(os)os.insertAdjacentHTML('beforeend','<br><b style="color:#ff9a3c">'+mt('peerLeft')+'</b>');
    }
  }
  mpUI();
}
function mpOnMsg(m,P){
  switch(m.t){
    case 'hello':
      if(MP.role!=='host'||!P)return;
      P.hello={ch:CHARS[m.ch]?m.ch:'mage',up:m.up&&typeof m.up==='object'?m.up:{}};
      mpUI();break;
    case 'start':
      if(MP.role!=='guest')return;
      mpShow(false);
      mpClientStart(m);
      break;
    case 'in':if(MP.role==='host'&&P)P.inp=m;break;
    case 's':if(G&&G.mp&&G.mp.role==='client'&&G.state==='play')mpApplySnap(m);break;
    case 'ss':mpApplyStats(m);break;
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
  if(MP.role!=='host')return;
  const ps=MP.peers.filter(P=>P&&P.open&&P.hello&&!P.lost).slice(0,MP.MAXG);
  if(!ps.length)return;
  if(!mpHeroOk(sel)){mpSay(mt('lock'),'#ff8a8a');return;}
  // nicht fertig verbundene Plaetze schliessen
  for(const P of MP.peers)if(P&&!ps.includes(P))mpClosePeer(P);
  MP.peers=ps;
  G=null;
  startRun(mode,randomSeed(),{mp:{role:'host',sDirty:true,stale:false,lastBn:null,ssMsg:null}});
  if(!G||!G.mp)return;
  const host=G.p;host.idx=0;host.ch=G.ch;G.pl=[host];
  ps.forEach((P,i)=>{
    const a=i*Math.PI*2/ps.length,q=mpNewPlayer(host.x+Math.cos(a)*50,host.y+Math.sin(a)*50,true);
    const src=P.hello.up||{},up={};
    for(const k of UPK){const v=Math.floor(+src[k]);up[k]=isFinite(v)?Math.max(0,Math.min(60,v)):0;}
    q.idx=i+1;q.ch=CHARS[P.hello.ch]||CHARS.mage;q.up=up;q.peer=P;q.ign=0;q.coinAcc=0;
    P.pl=q;P.known=new Set();P.needS=false;G.pl.push(q);
  });
  computeStats();
  for(const q of G.pl)if(q.idx>0)q.hp=q.maxhp;
  mpShow(false);
  const chs=G.pl.map(q=>q.ch.id),pos=G.pl.map(q=>[Math.round(q.x),Math.round(q.y)]);
  ps.forEach((P,i)=>mpSend({t:'start',seed:G.seed,mode,diff:G.diff,you:i+1,chs,pos},P));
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
  if(MP.role==='host'){
    let n=0;
    MP.slots.forEach((S,s)=>{
      const P=MP.peers[s];let tx='',col='#ffd23f';
      if(P&&P.lost){tx=mt('discon');col='#ff8a8a';}
      else if(P&&P.open&&P.hello){tx=mt('conn')+chT(CHARS[P.hello.ch],'name');col='#7dff8a';n++;}
      else if(P&&P.open){tx=mt('wait');}
      S.ss.textContent=tx;S.ss.style.color=col;
    });
    mq('mpStart').style.display=n?'':'none';
    mq('mpAdd').style.display=MP.slots.length<MP.MAXG?'':'none';
    mpSay(mt('cnt')(n),n?'#7dff8a':'#ffd23f');
  }else if(MP.role==='guest'&&MP.link&&MP.link.open)mpSay(mt('connJ'),'#7dff8a');
}
function mpSlotLang(S,s){
  S.sn.textContent=mt('slotN')(s+1);S.mk.textContent=mt('mkO');S.cp.textContent=mt('copy');S.h2.textContent=mt('h2');S.cn.textContent=mt('connect');
  S.h1.textContent=mt('h1');
}
function mpLang(){
  const b=mq('bCoop');if(b)b.textContent=mt('bCoop');
  if(!mpEl)return;
  const set=(id,k)=>{const e=mq(id);if(e)e.textContent=mt(k);};
  set('mpT','title');set('mpHost','host');set('mpJoin','join');set('mpBack','back');set('mpJ1','j1');set('mpJ2','j2');
  set('mpCopyA','copy');set('mpMake','mkAns');set('mpGoC','goC');set('mpGoE','goE');set('mpNote','note');set('mpAdd','add');
  MP.slots.forEach((S,s)=>mpSlotLang(S,s));
}
async function mpCopy(ta,btn){
  if(!ta.value)return;
  ta.select();
  try{if(navigator.clipboard&&navigator.clipboard.writeText)await navigator.clipboard.writeText(ta.value);else document.execCommand('copy');}catch(e){try{document.execCommand('copy');}catch(x){}}
  btn.textContent=mt('copied');setTimeout(()=>{btn.textContent=mt('copy');},1200);
}
// Ein Platz fuer einen Freund (Einladungscode erstellen, Antwortcode einfuegen)
function mpAddSlot(){
  const s=MP.slots.length;
  if(s>=MP.MAXG)return;
  const el=document.createElement('div');el.className='mpslot';
  el.innerHTML='<div class="mpl mpSN"></div><button class="lbtn mpMk"></button><div class="mpl mpH1"></div><textarea class="mpOf" readonly spellcheck="false"></textarea><button class="lbtn mpCp"></button>'
   +'<div class="mpl mpH2"></div><textarea class="mpAn" spellcheck="false"></textarea><button class="lbtn mpCn"></button><div class="mpSS"></div>';
  const g=c=>el.querySelector('.'+c);
  const S={el,sn:g('mpSN'),mk:g('mpMk'),h1:g('mpH1'),of:g('mpOf'),cp:g('mpCp'),h2:g('mpH2'),an:g('mpAn'),cn:g('mpCn'),ss:g('mpSS')};
  el.querySelectorAll('textarea').forEach(t=>t.addEventListener('keydown',e=>e.stopPropagation()));
  S.mk.onclick=async()=>{
    mpClosePeer(MP.peers[s]);
    const P=MP.peers[s]=mpNewPeer(s);
    S.of.value='';S.an.value='';S.ss.textContent=mt('gen');S.ss.style.color='#ffd23f';
    try{
      P.pc=mpNewPC(P);mpWire(P,P.pc.createDataChannel('pl'));
      await P.pc.setLocalDescription(await P.pc.createOffer());
      await mpIce(P.pc);
      S.of.value=await mpEnc({t:'offer',sdp:P.pc.localDescription.sdp});
      S.ss.textContent=mt('gotOffer');
    }catch(e){console.error(e);S.ss.textContent=e&&e.message==='nortc'?mt('nojoin'):mt('fail');S.ss.style.color='#ff8a8a';}
  };
  S.cp.onclick=e=>mpCopy(S.of,e.currentTarget);
  S.cn.onclick=async()=>{
    const P=MP.peers[s];
    if(MP.role!=='host'||!P||!P.pc)return;
    try{
      const o=await mpDec(S.an.value);
      if(o.t!=='answer')throw new Error('type');
      await P.pc.setRemoteDescription({type:'answer',sdp:o.sdp});
      S.ss.textContent=mt('wait');S.ss.style.color='#ffd23f';
    }catch(e){console.error(e);S.ss.textContent=mt('bad');S.ss.style.color='#ff8a8a';}
  };
  mq('mpSlots').appendChild(el);
  MP.slots.push(S);
  mpSlotLang(S,s);
  mpUI();
}
function mpBuild(){
  const par=$('title').parentNode;
  const st=document.createElement('style');
  st.textContent='#mpov{z-index:60;background:rgba(10,8,18,.97)!important}#mpov .mpbox{max-width:760px;width:92%;max-height:92vh;overflow-y:auto}#mpov h2{margin:0 0 14px;font-size:22px}#mpov textarea{width:100%;height:84px;box-sizing:border-box;background:#14102a;color:#cfe8ff;border:3px solid #0d0b14;font:11px monospace;margin:6px 0;resize:none}#mpov .mpslot textarea{height:52px}#mpov .mpslot{border:3px solid #0d0b14;background:rgba(255,255,255,.05);padding:6px 12px 8px;margin:8px 0;text-align:left}#mpov .mpSN{font-size:15px;color:#7dd3ff;margin:2px 0 4px}#mpov .mpSS{min-height:20px;font-size:13px;margin-top:4px}#mpov .mpl{margin-top:8px;text-align:left;font-size:14px}#mpov button{margin:4px}#mpSt{min-height:24px;margin:12px 0;font-size:15px}#mpNote{font-size:12px;opacity:.75;margin:8px 0}';
  document.head.appendChild(st);
  mpEl=document.createElement('div');mpEl.id='mpov';mpEl.className='ov bgv';
  mpEl.innerHTML='<div class="mpbox"><h2 id="mpT"></h2>'
   +'<div id="mpMain"><button class="lbtn" id="mpHost"></button> <button class="lbtn" id="mpJoin"></button></div>'
   +'<div id="mpHostP" style="display:none"><div id="mpSlots"></div><button class="lbtn" id="mpAdd"></button>'
   +'<div id="mpStart" style="display:none"><button class="lbtn" id="mpGoC"></button> <button class="lbtn" id="mpGoE"></button></div></div>'
   +'<div id="mpJoinP" style="display:none"><div class="mpl" id="mpJ1"></div><textarea id="mpOfferIn" spellcheck="false"></textarea><button class="lbtn" id="mpMake"></button>'
   +'<div class="mpl" id="mpJ2"></div><textarea id="mpAns" readonly spellcheck="false"></textarea><button class="lbtn" id="mpCopyA"></button></div>'
   +'<div id="mpSt"></div><div id="mpNote"></div><button class="lbtn" id="mpBack"></button></div>';
  par.appendChild(mpEl);
  mpEl.querySelectorAll('textarea').forEach(t=>t.addEventListener('keydown',e=>e.stopPropagation()));
  mq('mpHost').onclick=()=>{
    mpReset();MP.role='host';MP.slots=[];mq('mpSlots').innerHTML='';
    mpView('host');mpAddSlot();
  };
  mq('mpAdd').onclick=()=>mpAddSlot();
  mq('mpJoin').onclick=()=>{mpReset();MP.slots=[];mpView('join');mq('mpOfferIn').value='';mq('mpAns').value='';mpSay('');};
  mq('mpMake').onclick=async()=>{
    try{
      const o=await mpDec(mq('mpOfferIn').value);
      if(o.t!=='offer')throw new Error('type');
      mpReset();MP.role='guest';MP.gch=mpHeroOk(sel)?sel:'mage';
      mpSay(mt('gen'));
      const P=MP.link=mpNewPeer(0);
      const pc=P.pc=mpNewPC(P);
      pc.ondatachannel=e=>mpWire(P,e.channel);
      await pc.setRemoteDescription({type:'offer',sdp:o.sdp});
      await pc.setLocalDescription(await pc.createAnswer());
      await mpIce(pc);
      mq('mpAns').value=await mpEnc({t:'answer',sdp:pc.localDescription.sdp});
      mpSay(mt('wait'));
    }catch(e){console.error(e);mpSay(e&&e.message==='nortc'?mt('nojoin'):mt('bad'),'#ff8a8a');}
  };
  mq('mpCopyA').onclick=e=>mpCopy(mq('mpAns'),e.currentTarget);
  mq('mpGoC').onclick=()=>mpHostStart('campaign');
  mq('mpGoE').onclick=()=>mpHostStart('endless');
  mq('mpBack').onclick=()=>{
    if(MP.view!=='main'){mpReset();MP.slots=[];mpView('main');mpSay('');return;}
    mpShow(false);showOv('menu');
  };
  addEventListener('keydown',e=>{if(e.code==='Escape'&&mpEl.classList.contains('show')&&!G)mq('mpBack').click();});
}
function mpOpenLobby(){
  mpReset();MP.slots=[];mpView('main');mpSay('');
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
