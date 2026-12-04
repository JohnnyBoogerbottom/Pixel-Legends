'use strict';
// ================= KARTEN TAUSCHEN MIT RISIKO (2 Karten -> 1 neue) + MÜLLEIMER =================
let csel=[],cres=null,cout=null,trashMode=false,trashArm=false,trashTm=0;
const CRAFT_ROM=['I','II','III','IV','V','VI','VII','VIII'];
function disarmTrash(){trashArm=false;clearTimeout(trashTm);}
function openCraft(from){
  if(!G||(G.state!=='play'&&G.state!=='level'&&G.state!=='sbcards'))return;
  G.craftFrom=from;G.state='craft';csel=[];cres=null;cout=null;trashMode=false;disarmTrash();
  renderCraft();showOv('craft');
}
function closeCraft(){
  if(!G||G.state!=='craft')return;
  disarmTrash();trashMode=false;
  if(G.craftFrom==='sand'){openSbCards();return;}
  G.state=G.craftFrom==='level'?'level':'play';
  showOv(G.state==='level'?'levelup':null);
}
function cardHTML(o){
  return `<div class="r${o.t}" style="text-align:center"><div style="font-size:14px;text-transform:uppercase">${RAR[o.t].n}</div>
    <img src="${iconURL(o.a.id)}" alt=""><div style="font-size:17px">${abName(o.a)}</div>
    <div style="font-size:14px;color:#dde;line-height:1.15">${abDesc(o.a,+o.v.toFixed(2))}</div>
    <div style="font-size:13px;color:#ffd23f">${o.special?t('special'):''}</div>
    <div style="font-size:13px;color:#9fb0ff">${o.p?t('chance')+': '+chanceTxt(o.p):''}</div></div>`;
}
function renderCraft(){
  csel=csel.filter(c=>G.picks.indexOf(c)>=0);
  const n=csel.length,ok=!trashMode&&n>=CRAFT_MIN&&n<=CRAFT_MAX;
  let stat;
  if(trashMode)stat=n?t('trashSel',n):t('trashPick');
  else if(!ok)stat=t('craftPick',n);
  else{
    const od=craftOdds(csel),u=Math.round(od.pu*100),d=Math.round(od.pd*100);
    stat=t('craftStat',n,RAR[od.B].n,u,100-u-d,d);
  }
  $('craftInfo').innerHTML=(trashMode?t('trashInfo'):t('craftInfo'))+'<br><span style="color:#ffd23f">'+stat+'</span>';
  const shown=trashMode?[]:csel;
  let slots='';
  for(let i=0;i<CRAFT_MAX;i++){
    const p=shown[i];
    slots+=p?`<div class="slot fill r${p.t}"><img src="${iconURL(p.a.id)}" alt=""><div style="font-size:12px;margin-top:3px">${CRAFT_ROM[p.t]}</div></div>`:`<div class="slot"><span>${i<CRAFT_MIN?'?':'+'}</span></div>`;
  }
  $('craftSlots').innerHTML=slots;
  $('craftTop').style.opacity=trashMode?'0.3':'1';
  const res=$('craftRes');
  if(cres){
    const oc=cout==='up'?'#7dff8a':cout==='down'?'#ff8a8a':'#ffd23f',ot=cout==='up'?t('craftUp'):cout==='down'?t('craftDown'):t('craftSame');
    res.className='fill r'+cres.t;
    res.innerHTML=`<div style="font-size:14px;color:${oc}">${ot}</div><div style="font-size:12px;color:#ffd23f;margin-bottom:2px">${t('craftNew')}</div>`+cardHTML(cres);
  }else{res.className='';res.innerHTML='<span style="font-size:34px;color:#555a80">?</span>';}
  $('bCraftDo').disabled=!ok;
  $('bCraftDo').style.display=trashMode?'none':'';
  $('bCraftDel').style.display=trashMode?'':'none';
  $('bCraftDel').disabled=n===0;
  $('bCraftDel').textContent=trashArm?t('trashSure'):t('trashDel',n);
  $('bCraftTrash').textContent=trashMode?t('trashBack'):t('trashBtn');
  const idx=G.picks.map((p,i)=>i).sort((a,b)=>G.picks[b].t-G.picks[a].t||(G.picks[a].a.id<G.picks[b].a.id?-1:1));
  $('craftOwned').innerHTML=idx.map(i=>{
    const p=G.picks[i];
    return `<div class="ct rdy ${csel.indexOf(p)>=0?'on':''}" data-i="${i}" style="border-color:${rc(p.t)}">
    <img src="${iconURL(p.a.id)}" alt=""><div>${abName(p.a)}</div><b style="color:${rc(p.t)}">${CRAFT_ROM[p.t]}${p.special?' ★':''}</b></div>`;
  }).join('');
}
$('craftOwned').addEventListener('click',e=>{
  const c=e.target.closest('.ct');if(!c||!G||G.state!=='craft')return;
  const p=G.picks[+c.dataset.i];if(!p)return;
  const k=csel.indexOf(p);
  disarmTrash();
  if(k>=0)csel.splice(k,1);
  else if(trashMode||csel.length<CRAFT_MAX)csel.push(p);
  else return;
  const sc=$('craftOwned').scrollTop;
  renderCraft();$('craftOwned').scrollTop=sc;
});
$('craftSlots').addEventListener('click',e=>{
  if(trashMode)return;
  const s=e.target.closest('.slot.fill');if(!s)return;
  const i=[...$('craftSlots').children].indexOf(s);
  if(i>=0){csel.splice(i,1);renderCraft();}
});
$('bCraftDo').onclick=()=>{
  if(!G||G.state!=='craft'||trashMode)return;
  const r=doCraft(csel.slice());if(!r)return;
  cres=r.to;cout=r.out;csel=[];sfx(r.out==='down'?'hurt':'level');persist();renderCraft();
};
// Mülleimer: Modus umschalten (Auswahl wird zurückgesetzt)
$('bCraftTrash').onclick=()=>{
  if(!G||G.state!=='craft')return;
  trashMode=!trashMode;csel=[];disarmTrash();renderCraft();
};
// Gewählte Karten endgültig löschen (zweimal klicken). Danach sind die Plätze wieder frei (Maximum 5 gleiche Karten bleibt).
$('bCraftDel').onclick=()=>{
  if(!G||G.state!=='craft'||!trashMode||!csel.length)return;
  if(!trashArm){trashArm=true;clearTimeout(trashTm);trashTm=setTimeout(()=>{trashArm=false;if(G&&G.state==='craft')renderCraft();},4000);renderCraft();return;}
  disarmTrash();
  const del=csel.slice();
  G.picks=G.picks.filter(p=>del.indexOf(p)<0);
  csel=[];computeStats();sfx('hurt');persist();
  const sc=$('craftOwned').scrollTop;
  renderCraft();$('craftOwned').scrollTop=sc;
};
$('bCraftBack').onclick=closeCraft;
