'use strict';
// ================= OVERLAYS =================
const OVS=['title','options','menu','dex','hist','howto','levelup','craft','sbcards','sbmon','pause','over'];
function showOv(id){
  for(const o of OVS)$(o).classList.toggle('show',o===id);
  mouse.l=false;mouse.r=false;for(const k in keys)keys[k]=false;
}
function openLevel(kind){
  G.state='level';
  const minT=kind===2?2:kind===1?1:0,used={},offers=[];
  for(let i=0;i<3;i++){
    let a,g=0;do{a=pickAbility();g++;}while(used[a.id]&&g<40);
    used[a.id]=1;const o=rollOffer(a,minT);o.p=cardChance(o,minT);offers.push(o);
  }
  G.offers=offers;
  $('lvTitle').textContent=kind===2?t('bossReward'):kind===1?t('miniReward'):t('lvl',G.level);
  $('cards').innerHTML=offers.map((o,i)=>{
    const have=G.picks.filter(p=>p.a.id===o.a.id).length;
    return `<div class="card r${o.t}" data-i="${i}">
      <div class="rn">${RAR[o.t].n}</div>
      <img src="${iconURL(o.a.id)}" alt="">
      <div class="an">${abName(o.a)}</div>
      <div class="ad">${abDesc(o.a,+o.v.toFixed(2))}</div>
      <div class="sp">${o.special?t('special'):'&nbsp;'}</div>
      <div class="pc">${t('chance')}: ${chanceTxt(o.p)}</div>
      <div class="cnt">${have?t('have',have):'&nbsp;'}</div>
      <div class="key">[ ${i+1} ]</div></div>`;
  }).join('');
  showOv('levelup');
}
$('cards').addEventListener('click',e=>{const c=e.target.closest('.card');if(c)chooseOffer(+c.dataset.i);});

// ================= MENÜ =================
function coinImg(){return `<img class="cn" src="${iconURL('coin')}" alt="C">`;}
// Charakter-Seiten im Menü (4 pro Seite) und Shop-Charaktere (mit Münzen kaufen)
let menuPage=0;
const PAGE_SIZE=4;
const pageCount=()=>Math.max(1,Math.ceil(CHAR_IDS.length/PAGE_SIZE));
const pageIds=()=>{if(menuPage>=pageCount())menuPage=0;return CHAR_IDS.slice(menuPage*PAGE_SIZE,menuPage*PAGE_SIZE+PAGE_SIZE);};
const owned=id=>!CHARS[id].price||(save.own||[]).includes(id);
function renderMenu(){
  if(save.cheat)save.coins=999999999;
  $('coinsTop').innerHTML=coinImg()+' '+Math.floor(save.coins);
  const dk=save.opt.diff;
  $('chars').innerHTML=pageIds().map(id=>{
    const C=CHARS[id],locked=C.secret&&!save.secret,up=getUp(id);
    if(!locked&&C.price&&!owned(id))return `<div class="ch shop" data-id="${id}">
      <div class="chh"><canvas class="pv" data-id="${id}" width="64" height="64"></canvas><div><b>${chT(C,'name')}</b><br><small>${chT(C,'rangeTxt')}</small></div></div>
      <div class="cd">${chT(C,'desc')}</div>
      <div class="stats">${t('stLine',C.hp,C.dmg,C.range)}</div>
      <div class="ult">${t('rmb')}: ${chT(C,'ultName')} (${chT(C,'ultDesc')})</div>
      <div class="buyrow"><button class="buy" data-buy="${id}" ${save.coins<C.price?'disabled':''}>${t('buy')}: ${C.price} ${coinImg()}</button></div></div>`;
    if(locked)return `<div class="ch lock" data-id="${id}">
      <div class="chh"><canvas class="pv" data-id="${id}" width="64" height="64"></canvas><div><b>${t('secretName')}</b><br><small>${t('secretKind')}</small></div></div>
      <div class="cd">${t('lockedDesc')}</div>
      <div class="stats">${t('lockedStat')}</div></div>`;
    const rows=UPS.map(u=>{
      const lv=up[u.k],mx=lv>=u.max,cost=upCost(lv);
      return `<div class="up"><span>${upName(u)} <i>${u.show(lv)}</i></span><button data-c="${id}" data-k="${u.k}" ${mx||save.coins<cost?'disabled':''}>${mx?'MAX':cost+' '+coinImg()}</button></div>`;
    }).join('');
    const bc=save.best['campaign_'+dk+'_'+id]||0,be=save.best['endless_'+dk+'_'+id]||0;
    return `<div class="ch ${sel===id?'sel':''}" data-id="${id}">
      <div class="chh"><canvas class="pv" data-id="${id}" width="64" height="64"></canvas><div><b>${chT(C,'name')}</b><br><small>${chT(C,'rangeTxt')}</small></div></div>
      <div class="cd">${chT(C,'desc')}</div>
      <div class="stats">${t('stLine',C.hp,C.dmg,C.range)}</div>
      <div class="ult">${t('rmb')}: ${chT(C,'ultName')} (${chT(C,'ultDesc')})</div>
      <div class="hint" style="margin:0 0 4px">${t('best',bc,be)}</div>${rows}</div>`;
  }).join('');
  drawPreviews();
  if(typeof refreshExtra==='function')refreshExtra();
}
function drawPreviews(){
  const fr=((performance.now()/200)|0)%4;
  document.querySelectorAll('canvas.pv').forEach(c=>{
    const C=CHARS[c.dataset.id],x=c.getContext('2d');x.imageSmoothingEnabled=false;
    x.clearRect(0,0,64,64);x.drawImage(getSpr(C.defs[0],fr,false),0,0,64,64);
    if(C.secret&&!save.secret){x.globalCompositeOperation='source-atop';x.fillStyle='#000';x.fillRect(0,0,64,64);x.globalCompositeOperation='source-over';}
  });
}
setInterval(()=>{if($('menu').classList.contains('show'))drawPreviews();},200);

const FONT_PIXEL='"PxNum","Pixelify Sans","Courier New",monospace',FONT_NORMAL='"Segoe UI",Arial,Helvetica,sans-serif';
function applyFont(){
  const n=save.opt.font==='normal';
  FONT=n?FONT_NORMAL:FONT_PIXEL;
  document.body.classList.toggle('nf',n);
  $('fPix').classList.toggle('sel',!n);$('fNor').classList.toggle('sel',n);
}
function applyLang(){
  applyFont();
  document.documentElement.lang=LANG;
  document.querySelectorAll('[data-i18n]').forEach(e=>{e.textContent=t(e.dataset.i18n);});
  $('bCamp').textContent=t('bCamp');$('bEnd').textContent=t('bEnd');$('bSand').textContent=t('bSand');
  document.querySelectorAll('.dbtn').forEach(b=>{b.textContent=t('d'+b.dataset.d);b.classList.toggle('sel',+b.dataset.d===save.opt.diff);});
  $('lDe').classList.toggle('sel',LANG==='de');$('lEn').classList.toggle('sel',LANG==='en');
  $('vol').value=Math.round(save.opt.vol*100);$('volv').textContent=Math.round(save.opt.vol*100)+'%';
  renderMenu();
  if($('dex').classList.contains('show'))renderDex();
  if($('hist').classList.contains('show'))renderHist();
  if(typeof renderHow==='function'&&$('howto').classList.contains('show'))renderHow();
  $('seedIn').placeholder=t('seedPh');
  if($('codeIn'))$('codeIn').placeholder=t('codePh');
  if($('codeMsg'))$('codeMsg').textContent='';
  if($('upMsg'))$('upMsg').textContent='';
  disarmUpReset();
  disarmReset();
}
$('chars').addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(b){
    e.stopPropagation();
    if(b.dataset.buy){
      const id=b.dataset.buy,C=CHARS[id];
      if(C&&C.price&&!owned(id)&&save.coins>=C.price){save.coins-=C.price;save.own.push(id);sel=id;persist();sfx('level');renderMenu();}
      return;
    }
    const id=b.dataset.c,k=b.dataset.k,u=UPS.find(x=>x.k===k);
    if(!u||!id)return;
    const up=getUp(id),lv=up[k],cost=upCost(lv);
    if(lv<u.max&&save.coins>=cost){save.coins-=cost;up[k]++;persist();renderMenu();}
    return;
  }
  const c=e.target.closest('.ch');
  if(c&&!c.classList.contains('lock')&&!c.classList.contains('shop')){sel=c.dataset.id;renderMenu();}
});
document.querySelectorAll('.dbtn').forEach(b=>b.addEventListener('click',()=>{save.opt.diff=+b.dataset.d;persist();applyLang();}));
$('bPlay').onclick=()=>{renderMenu();showOv('menu');};
$('bOpt').onclick=()=>{applyLang();showOv('options');};
$('bOptBack').onclick=()=>showOv('title');
// ---- Code-Feld in den Optionen (der Code selbst steht nicht im Klartext hier, nur sein SHA-256-Hash) ----
const SECRET_HASH='cc57603dccaf824e5a23b94990f48dfb46544902cb9f667a3c3070f3e9fb6974';
function codeHash(s){
  if(!window.crypto||!crypto.subtle)return Promise.resolve('');
  const b=new TextEncoder().encode('pixellegends|'+s);
  return crypto.subtle.digest('SHA-256',b).then(r=>Array.from(new Uint8Array(r),x=>x.toString(16).padStart(2,'0')).join(''));
}
(function(){
  const st=document.createElement('style');
  st.textContent='#codeBox .orow,#saveBox .orow{margin:8px 0}'
    +'.oin{background:#0e0c1a;border:3px solid #0d0b14;color:#fff;font-family:inherit;font-size:16px;padding:7px 9px;outline:none;box-sizing:border-box;vertical-align:middle}'
    +'.oin:focus{border-color:#ffd23f}'
    +'.omsg{font-size:14px;text-align:right;margin:-4px 0 6px;min-height:0;line-height:1.2}'
    +'#codeBox .lbtn,#saveBox .lbtn{vertical-align:middle}';
  document.head.appendChild(st);
})();
let upArm=false,upTm=0;
// ---- Cheat-Modus: alles frei, unendlich Muenzen; Reset-Button stellt den Stand davor wieder her ----
function devCheatOn(){
  const msg=$('codeMsg');
  if(save.cheat){msg.style.color='#ffd23f';msg.textContent=t('cheatHave');return;}
  save.cheat={coins:save.coins,secret:!!save.secret,own:(save.own||[]).slice(),up:JSON.parse(JSON.stringify(save.up||{}))};
  save.secret=true;
  save.own=CHAR_IDS.filter(id=>CHARS[id].price);
  for(const id of CHAR_IDS){const up=getUp(id);for(const u of UPS)up[u.k]=u.max;}
  save.coins=999999999;
  persist();renderMenu();
  msg.style.color='#7dff8a';msg.textContent=t('cheatOn');sfx('level');
}
function devCheatOff(){
  const um=$('upMsg'),b=save.cheat;
  disarmUpReset();
  save.coins=b.coins;save.secret=b.secret;save.own=b.own;save.up=b.up;delete save.cheat;
  const c=(typeof sel!=='undefined')?CHARS[sel]:null;
  if(c&&((c.price&&!owned(sel))||(c.secret&&!save.secret)))sel='mage';
  try{const rs=JSON.parse(localStorage.getItem('pixellegends_run'));if(rs&&CHARS[rs.ch]&&((CHARS[rs.ch].price&&!owned(rs.ch))||(CHARS[rs.ch].secret&&!save.secret)))localStorage.removeItem('pixellegends_run');}catch(e){}
  persist();renderMenu();
  um.style.color='#7dff8a';um.textContent=t('cheatOff',Math.floor(b.coins));sfx('coin');
}
function disarmUpReset(){upArm=false;clearTimeout(upTm);const b=$('bUpReset');if(b)b.textContent=t('upResetBtn');}
(function(){
  const host=$('optBox');if(!host)return;
  const box=document.createElement('div');
  box.id='codeBox';
  box.innerHTML='<div class="orow"><span class="lab" data-i18n="codeLab"></span>'
    +'<span><input id="codeIn" class="oin" type="text" autocomplete="off" spellcheck="false" maxlength="40" style="width:150px"> <button class="lbtn" id="bCode" data-i18n="codeBtn" style="min-width:110px"></button></span></div>'
    +'<div id="codeMsg" class="omsg"></div>'
    +'<div class="orow"><span class="lab" data-i18n="upLab"></span>'
    +'<span><button class="lbtn" id="bUpReset" data-i18n="upResetBtn" style="background:#a86a1a;min-width:260px"></button></span></div>'
    +'<div id="upMsg" class="omsg"></div>';
  host.appendChild(box);
  const inp=$('codeIn'),msg=$('codeMsg');
  function redeem(){
    const v=inp.value.trim().toLowerCase();
    if(!v)return;
    codeHash(v).then(h=>{
    if(h===SECRET_HASH){devCheatOn();inp.value='';return;
      if(save.secret){msg.style.color='#ffd23f';msg.textContent=t('codeHave');}
      else{save.secret=true;persist();renderMenu();msg.style.color='#7dff8a';msg.textContent=t('codeOk');sfx('level');}
      inp.value='';
    }else{msg.style.color='#ff8a8a';msg.textContent=t('codeBad');sfx('hurt');}
    });
  }
  $('bCode').onclick=redeem;
  // Nur Upgrades zurücksetzen: alle investierten Münzen kommen zurück (zweimal klicken). Münzen, Index, Verlauf, Geheimcharakter bleiben.
  $('bUpReset').onclick=()=>{if(save.cheat){devCheatOff();return;}
    const um=$('upMsg');
    let refund=0,any=false;
    for(const id in save.up){const u=save.up[id];for(const k of UPK){const lv=u[k]||0;for(let l=0;l<lv;l++)refund+=upCost(l);if(lv>0)any=true;}}
    // gekaufte Shop-Charaktere: Kaufpreis zurück, Charakter wieder gesperrt
    const ownedList=(save.own||[]).filter(id=>CHARS[id]&&CHARS[id].price);
    for(const id of ownedList){refund+=CHARS[id].price;any=true;}
    if(!any){disarmUpReset();um.style.color='#ffd23f';um.textContent=t('upResetNone');return;}
    if(!upArm){upArm=true;$('bUpReset').textContent=t('upResetSure');clearTimeout(upTm);upTm=setTimeout(disarmUpReset,4000);return;}
    disarmUpReset();
    save.coins+=refund;save.up={};save.own=[];
    if(typeof sel!=='undefined'&&CHARS[sel]&&CHARS[sel].price)sel='mage';
    try{const rs=JSON.parse(localStorage.getItem('pixellegends_run'));if(rs&&CHARS[rs.ch]&&CHARS[rs.ch].price)localStorage.removeItem('pixellegends_run');}catch(e){}
    persist();renderMenu();
    um.style.color='#7dff8a';um.textContent=t('upResetDone',refund);sfx('coin');
  };
  inp.addEventListener('keydown',e=>{e.stopPropagation();if(e.code==='Enter')redeem();});
})();
// ---- Speichercode: Fortschritt als Text-Code (wie der Seed) auf ein anderes Gerät mitnehmen ----
// Enthält Münzen, Upgrades, Bestwellen, Geheimcharakter, Index und Verlauf (nicht die Optionen wie Sprache/Lautstärke).
// Format: "PL2." + Base64(gzip(JSON)); ohne Kompression im Browser: "PL1." + Base64(JSON).
let saveArm=false,saveTm=0;
function disarmSaveImp(){saveArm=false;clearTimeout(saveTm);const b=$('bSaveImp');if(b)b.textContent=t('saveImp');}
function bytesToB64(u8){let s='';for(let i=0;i<u8.length;i+=0x8000)s+=String.fromCharCode.apply(null,u8.subarray(i,i+0x8000));return btoa(s);}
function b64ToBytes(b){const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u;}
async function pipeBytes(u8,stream){return new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(stream)).arrayBuffer());}
async function makeSaveCode(){
  const d={v:1,coins:save.coins,up:save.up,best:save.best,secret:!!save.secret,dex:save.dex,hist:save.hist,own:save.own,wins:save.wins};
  const raw=new TextEncoder().encode(JSON.stringify(d));
  if(typeof CompressionStream!=='undefined'){try{return 'PL2.'+bytesToB64(await pipeBytes(raw,new CompressionStream('gzip')));}catch(e){}}
  return 'PL1.'+bytesToB64(raw);
}
async function readSaveCode(str){
  const m=/^PL([12])\.([A-Za-z0-9+/=]+)$/.exec(String(str||'').replace(/\s+/g,''));
  if(!m)return null;
  try{
    let u=b64ToBytes(m[2]);
    if(m[1]==='2'){if(typeof DecompressionStream==='undefined')return null;u=await pipeBytes(u,new DecompressionStream('gzip'));}
    const d=JSON.parse(new TextDecoder().decode(u));
    const isObj=o=>o&&typeof o==='object'&&!Array.isArray(o);
    if(!d||typeof d.coins!=='number'||!isFinite(d.coins)||!isObj(d.up)||!isObj(d.best)||!isObj(d.dex)||!Array.isArray(d.hist))return null;
    const up={};
    for(const id in d.up){if(!CHARS[id]||!isObj(d.up[id]))continue;up[id]={};for(const k of UPK){const v=Number(d.up[id][k]);up[id][k]=isFinite(v)?Math.max(0,Math.min(60,Math.floor(v))):0;}}
    return {coins:Math.max(0,d.coins),up,best:d.best,secret:!!d.secret,dex:{kills:isObj(d.dex.kills)?d.dex.kills:{},cards:isObj(d.dex.cards)?d.dex.cards:{}},hist:d.hist.slice(0,200),own:(Array.isArray(d.own)?d.own:[]).filter(x=>CHARS[x]&&CHARS[x].price),wins:isObj(d.wins)?d.wins:{}};
  }catch(e){return null;}
}
(function(){
  const host=$('optBox');if(!host)return;
  const box=document.createElement('div');
  box.id='saveBox';
  box.innerHTML='<div class="orow"><span class="lab" data-i18n="saveLab"></span>'
    +'<span><input id="saveIn" class="oin" type="text" autocomplete="off" spellcheck="false" style="width:260px"></span></div>'
    +'<div class="orow" style="margin-top:8px"><span></span>'
    +'<span><button class="lbtn" id="bSaveExp" data-i18n="saveExp"></button> <button class="lbtn" id="bSaveImp" data-i18n="saveImp"></button></span></div>'
    +'<div id="saveMsg" class="omsg"></div>';
  host.appendChild(box);
  const inp=$('saveIn'),msg=$('saveMsg');
  inp.addEventListener('keydown',e=>e.stopPropagation());
  $('bSaveExp').onclick=async()=>{
    disarmSaveImp();
    const c=await makeSaveCode();
    inp.value=c;inp.select();try{if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(c).catch(()=>{});else document.execCommand('copy');}catch(e){}
    msg.style.color='#7dff8a';msg.textContent=t('saveCopied');
  };
  $('bSaveImp').onclick=async()=>{
    if(!inp.value.trim()){disarmSaveImp();msg.style.color='#ffd23f';msg.textContent=t('saveEmpty');return;}
    const d=await readSaveCode(inp.value);
    if(!d){disarmSaveImp();msg.style.color='#ff8a8a';msg.textContent=t('saveBad');sfx('hurt');return;}
    if(!saveArm){saveArm=true;$('bSaveImp').textContent=t('saveSure');clearTimeout(saveTm);saveTm=setTimeout(disarmSaveImp,4000);return;}
    disarmSaveImp();
    save.coins=d.coins;save.up=d.up;save.best=d.best;save.secret=d.secret;save.dex=d.dex;save.hist=d.hist;save.own=d.own;save.wins=d.wins;
    if(typeof sel!=='undefined'&&CHARS[sel]&&((CHARS[sel].secret&&!save.secret)||!owned(sel)))sel='mage';
    persist();renderMenu();inp.value='';
    msg.style.color='#7dff8a';msg.textContent=t('saveOk');sfx('level');
  };
})();
// ---- Kampagne geschafft: im Infinity-Modus weiterspielen (gleiche Welle, Fähigkeiten, Map) ----
(function(){
  const again=$('bAgain'),host=again&&again.parentNode?again.parentNode:$('over');
  const box=document.createElement('div');
  box.id='overCont';box.style.cssText='display:none;margin:12px 0;text-align:center;width:100%';
  box.innerHTML='<div data-i18n="contAsk" style="margin-bottom:8px"></div><button id="bCont" data-i18n="contBtn"></button>';
  host.insertBefore(box,again&&again.parentNode?again:host.firstChild);
  $('bCont').onclick=()=>{
    if(!G||G.state!=='over'||G.mode!=='campaign')return;
    G.mode='endless';G.cont=true;G.logged=false;
    G.state='play';G.active=false;G.breakT=2.5;G.q=[];G.eb.length=0;
    box.style.display='none';showOv(null);
    setBanner(t('bContinue'),t('bWave')+(G.wave+1));
  };
})();
function setContBox(on){const b=$('overCont');if(b)b.style.display=on?'block':'none';}
$('bMenuBack').onclick=()=>showOv('title');
$('bHome').onclick=()=>showOv('title');
$('bDex').onclick=()=>{renderDex();showOv('dex');};
$('bDexBack').onclick=()=>showOv('title');
$('bHist').onclick=()=>{renderHist();showOv('hist');};
$('bHistBack').onclick=()=>showOv('title');
$('bSame').onclick=()=>{if(G)startRun(G.mode,G.seed);};
$('bCopyP').onclick=e=>{if(G)copyText(G.seed,e.currentTarget);};
$('bCopyO').onclick=e=>{if(G)copyText(G.seed,e.currentTarget);};
$('seedIn').addEventListener('keydown',e=>e.stopPropagation());
$('lDe').onclick=()=>{setLang('de');applyLang();};
$('lEn').onclick=()=>{setLang('en');applyLang();};
$('fPix').onclick=()=>{save.opt.font='pixel';persist();applyFont();};
$('fNor').onclick=()=>{save.opt.font='normal';persist();applyFont();};
$('vol').addEventListener('input',e=>{
  save.opt.vol=+e.target.value/100;$('volv').textContent=e.target.value+'%';applyVol();persist();audioInit();sfx('coin');
});
// Fortschritt zurücksetzen (zweimal klicken): Münzen, Upgrades, Bestwellen, Geheimcharakter, Index und Verlauf. Optionen bleiben.
let resetArm=false,resetTm=0;
function disarmReset(){resetArm=false;clearTimeout(resetTm);const b=$('bReset');if(b)b.textContent=t('resetBtn');}
$('bReset').onclick=()=>{
  if(!resetArm){resetArm=true;$('bReset').textContent=t('resetSure');clearTimeout(resetTm);resetTm=setTimeout(disarmReset,4000);return;}
  disarmReset();
  save.coins=0;save.up={};save.best={};save.secret=false;save.dex={kills:{},cards:{}};save.hist=[];save.own=[];save.wins={};
  try{localStorage.removeItem(RUN_KEY);}catch(e){}
  if(typeof sel!=='undefined'&&CHARS[sel]&&(CHARS[sel].secret||!owned(sel)))sel='mage';
  persist();renderMenu();
  $('bReset').textContent=t('resetDone');resetTm=setTimeout(disarmReset,1800);
};
$('bCamp').onclick=()=>startRun('campaign');
$('bEnd').onclick=()=>startRun('endless');
$('bSand').onclick=()=>startRun('sandbox');
$('bResume').onclick=()=>{if(G&&G.state==='pause'){G.state='play';showOv(null);}};
$('bQuit').onclick=()=>{if(G&&G.state==='pause'){if(G.mode==='sandbox'){G=null;renderMenu();showOv('menu');return;}G.state='play';endRun(false,true);}};
$('bAgain').onclick=()=>{if(G)startRun(G.mode);};
$('bMenu').onclick=()=>{G=null;renderMenu();showOv('menu');};
document.addEventListener('click',e=>{if(e.target.closest('button'))sfx('click');});

function togglePause(){
  if(!G)return;
  if(G.state==='play'){G.state='pause';showOv('pause');}
  else if(G.state==='pause'){G.state='play';showOv(null);}
}

// ================= EINGABE =================
['pointerdown','keydown'].forEach(ev=>addEventListener(ev,audioInit));
addEventListener('keydown',e=>{
  if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)&&G)e.preventDefault();
  if(!G){if(e.code==='Escape'){if($('menu').classList.contains('show')||$('options').classList.contains('show')||$('dex').classList.contains('show')||$('hist').classList.contains('show')||$('howto').classList.contains('show'))showOv('title');}return;}
  if(G.state==='craft'){if(e.code==='Escape'||e.code==='KeyE')closeCraft();return;}
  if(G.state==='sbcards'||G.state==='sbmon'){if(e.code==='Escape'||e.code==='KeyE'||e.code==='KeyM')closeSb();return;}
  if(e.code==='KeyM'&&G.state==='play'&&G.mode==='sandbox'){openSbMon();return;}
  if(e.code==='KeyE'&&G.state==='play'){if(G.mp&&G.mp.role==='client')return;if(nearShop()){if(G.mode==='sandbox')openSbCards();else openCraft('play');}return;}
  if(e.code==='Escape'||e.code==='KeyP'){togglePause();return;}
  if(G.state==='level'){const i={Digit1:0,Digit2:1,Digit3:2,Numpad1:0,Numpad2:1,Numpad3:2}[e.code];if(i!==undefined)chooseOffer(i);return;}
  keys[e.code]=true;
});
addEventListener('keyup',e=>{keys[e.code]=false;});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;mouse.l=false;mouse.r=false;if(G&&G.state==='play'&&!G.mp){G.state='pause';showOv('pause');}});
function setMouse(e){
  const r=cv.getBoundingClientRect();
  mouse.x=clamp((e.clientX-r.left)/r.width*W,0,W);mouse.y=clamp((e.clientY-r.top)/r.height*H,0,H);
}
cv.addEventListener('mousemove',setMouse);
cv.addEventListener('mousedown',e=>{setMouse(e);if(!G||G.state!=='play')return;if(e.button===0)mouse.l=true;if(e.button===2)mouse.r=true;e.preventDefault();});
addEventListener('mouseup',e=>{if(e.button===0)mouse.l=false;if(e.button===2)mouse.r=false;});
document.addEventListener('contextmenu',e=>e.preventDefault());
function resize(){
  const s=Math.min(innerWidth/W,innerHeight/H);
  $('wrap').style.transform=`translate(-50%,-50%) scale(${s})`;
}
addEventListener('resize',resize);resize();

// ================= ANIMIERTER HINTERGRUND (Rolltreppe) =================
const bgc=$('bgc'),bgx=bgc.getContext('2d');bgx.imageSmoothingEnabled=false;
function pxCanvas(w,h,fn){
  const c=mkCanvas(w,h),x=c.getContext('2d');
  fn((a,b,cw,ch,col)=>{x.fillStyle=col;x.fillRect(a+1,b+1,cw,ch);});
  outlineCanvas(c,[20,16,24]);return c;
}
let BGI=null;
function makeBgImgs(){
  const coin=pxCanvas(12,12,R=>{R(2,0,6,10,'#e0a800');R(0,2,10,6,'#e0a800');R(1,1,8,8,'#ffd23f');R(2,2,2,3,'#fff3a0');R(4,3,2,4,'#e0a800');R(6,6,2,2,'#e0a800');});
  const arrow=pxCanvas(24,7,R=>{R(2,3,16,1,'#a8743a');R(2,2,16,1,'#8a5a2b');R(18,0,2,5,'#e8e8f0');R(20,1,2,3,'#e8e8f0');R(22,2,1,1,'#fff');R(0,0,3,2,'#d8503a');R(0,3,3,2,'#d8503a');R(1,1,2,3,'#b83a2a');});
  const wand=pxCanvas(9,26,R=>{R(3,8,2,16,'#7a4a21');R(3,8,1,16,'#9a6a35');R(2,22,4,2,'#c9a227');R(1,2,6,6,'#4de1ff');R(2,1,4,8,'#4de1ff');R(2,3,2,2,'#fff');R(3,0,2,1,'#bfe8ff');R(0,4,1,2,'#bfe8ff');R(7,4,1,2,'#bfe8ff');});
  BGI=[swordImg(['#e6eaf2','#fff']),coin,arrow,wand,bowImg()];
}
function drawMenuBG(ts){
  if(!BGI)makeBgImgs();
  const T=ts/1000;
  const g=bgx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#2a1650');g.addColorStop(1,'#0b0919');
  bgx.fillStyle=g;bgx.fillRect(0,0,W,H);
  const SX=190,SY=150,px=T*32,py=T*19,nx=Math.floor(px/SX),ny=Math.floor(py/SY),ox=px-nx*SX,oy=py-ny*SY;
  for(let j=-1;j<6;j++)for(let i=-1;i<8;i++){
    const gi=i-nx,gj=j-ny,type=(((gi+2*gj)%5)+5)%5;
    const x=i*SX+ox+((gj&1)?SX/2:0),y=j*SY+oy+Math.sin(T*1.3+gi+gj*2)*6;
    const img=BGI[type],sc=type===1?5:type===4?3.4:type===2?3.2:4,a=T*0.7*((gi+gj)&1?-1:1)+gi*1.7+gj*2.3;
    bgx.save();bgx.globalAlpha=0.55;bgx.translate(Math.round(x),Math.round(y));bgx.rotate(a);
    bgx.drawImage(img,Math.round(-img.width*sc/2),Math.round(-img.height*sc/2),Math.round(img.width*sc),Math.round(img.height*sc));bgx.restore();
  }
}

// ================= HAUPTSCHLEIFE =================
let lastT=0,bgShown=true;
function loop(ts){
  const dt=Math.min(0.05,(ts-lastT)/1000||0);lastT=ts;
  try{
    if(G){
      if(bgShown){bgc.style.display='none';bgShown=false;}
      if(G.state==='play')update(dt);else if(G.state==='lvlanim')updLvlAnim(dt);
      render();
    }else{
      if(!bgShown){bgc.style.display='block';bgShown=true;}
      drawMenuBG(ts);
    }
  }catch(err){console.error(err);}
  requestAnimationFrame(loop);
}
buildWorld();
if(document.fonts&&document.fonts.load){document.fonts.load('400 16px "Pixelify Sans"');document.fonts.load('600 16px "Pixelify Sans"');document.fonts.load('16px "Press Start 2P"');document.fonts.load('400 16px "PxNum"','0123456789');document.fonts.load('700 16px "PxNum"','0123456789');}
applyLang();
showOv('title');
requestAnimationFrame(loop);
