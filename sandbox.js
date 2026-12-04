'use strict';
// ================= SANDBOX-MODUS =================
// Modus 'sandbox' (G.mode): keine Wellen, keine XP/Level-Ups, keine Münzen, kein Index-Fortschritt, kein Verlauf.
// - Händler [E]: freie Kartenwahl (Seltenheit + Spezial wählbar, Maximum 5 gleiche Karten), von dort auch Tauschen/Mülleimer (craft.js)
// - Taste [M]: Monster-Spawner (alle Gegner, Mini-Bosse und Bosse; Stärke, Anzahl, Elite, Unverwundbar, Heilen, Gegner entfernen)
// Zustände von G.state: 'sbcards' (Kartenwahl) und 'sbmon' (Monsterwahl). G.sb = {cnt,el,god}.
let sbRar=0,sbSp=false,sbClrArm=false,sbClrTm=0,sbMsg='';
const SB_CNT=[1,5,10,25,50],SB_MAXW=300,SB_MAXEN=150;
const isSb=()=>!!(G&&G.mode==='sandbox');
function sbKeep(id,fn){const el=$(id),sc=el.scrollTop;fn();el.scrollTop=sc;}
function openSbCards(){
  if(!isSb())return;
  G.state='sbcards';sbClrArm=false;clearTimeout(sbClrTm);
  renderSbCards();showOv('sbcards');
}
function openSbMon(){
  if(!isSb())return;
  G.state='sbmon';sbMsg='';
  renderSbMon();showOv('sbmon');
}
function closeSb(){
  if(!G||(G.state!=='sbcards'&&G.state!=='sbmon'))return;
  clearTimeout(sbClrTm);sbClrArm=false;
  G.state='play';showOv(null);
}

// ---------- Kartenwahl ----------
function renderSbCards(){
  $('sbRar').innerHTML=RAR.map((r,i)=>`<button class="rb r${i}${i===sbRar?' on':''}" data-r="${i}">${r.n}</button>`).join('')
    +`<button class="rb${sbSp?' on':''}" data-sp="1" style="color:#ffd23f;border-color:#ffd23f">★ ${t('sbSpecial')}</button>`;
  $('sbInfo').textContent=t('sbCardsInfo',G.picks.length);
  $('sbGrid').innerHTML=ABIL.map((a,i)=>{
    const n=abCount(a.id),v=a.v[sbRar]*(sbSp?1.2:1),full=n>=cardMax();
    return `<div class="sbc r${sbRar}${full?' full':''}" data-i="${i}"><img src="${iconURL(a.id)}" alt=""><div><b>${abName(a)}</b><div class="sbd">${abDesc(a,+v.toFixed(2))}</div><div class="sbn">${n}${cardMax()>1e8?'':'/'+CARD_MAX}</div></div></div>`;
  }).join('');
  $('bSbClear').textContent=sbClrArm?t('trashSure'):t('sbClear');
  $('bSbClear').disabled=!G.picks.length;
}
$('sbRar').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||!isSb()||G.state!=='sbcards')return;
  if(b.dataset.sp)sbSp=!sbSp;else sbRar=+b.dataset.r;
  sbKeep('sbGrid',renderSbCards);
});
$('sbGrid').addEventListener('click',e=>{
  const c=e.target.closest('.sbc');if(!c||!isSb()||G.state!=='sbcards')return;
  const a=ABIL[+c.dataset.i],room=cardMax()-abCount(a.id);
  if(room<=0){sfx('hurt');return;}
  const n=e.shiftKey?Math.min(room,10):1;
  for(let i=0;i<n;i++)G.picks.push({a,t:sbRar,special:sbSp,v:a.v[sbRar]*(sbSp?1.2:1)});
  computeStats();sfx('level');
  sbKeep('sbGrid',renderSbCards);
});
// alle Karten löschen (zweimal klicken)
$('bSbClear').onclick=()=>{
  if(!isSb()||G.state!=='sbcards'||!G.picks.length)return;
  if(!sbClrArm){
    sbClrArm=true;clearTimeout(sbClrTm);
    sbClrTm=setTimeout(()=>{sbClrArm=false;if(isSb()&&G.state==='sbcards')renderSbCards();},4000);
    renderSbCards();return;
  }
  clearTimeout(sbClrTm);sbClrArm=false;
  G.picks=[];computeStats();sfx('hurt');
  sbKeep('sbGrid',renderSbCards);
};
$('bSbTrash').onclick=()=>{if(isSb()&&G.state==='sbcards')openCraft('sand');};
$('bSbCardsBack').onclick=closeSb;

// ---------- Monster-Spawner ----------
function renderSbMon(){
  const sb=G.sb,m=mults(G.wave),on=c=>c?' on':'';
  let h=`<span class="sbl">${t('sbStr')}: <b>${G.wave}</b></span>`;
  for(const d of [-10,-1,1,10])h+=`<button class="rb" data-a="w" data-d="${d}">${d>0?'+':''}${d}</button>`;
  h+=`<span class="sbl" style="margin-left:18px">${t('sbCnt')}:</span>`;
  for(const c of SB_CNT)h+=`<button class="rb${on(sb.cnt===c)}" data-a="c" data-d="${c}">${c}x</button>`;
  h+=`<span class="sbl" style="margin-left:18px">${t('sbElite')}:</span>`;
  h+=[0,1,2].map(k=>`<button class="rb${on(sb.el===k)}" data-a="e" data-d="${k}" style="${k===1?'color:#ffd23f':k===2?'color:#ff5a5a':''}">${k?'★ '+t(k===1?'sbGold':'sbRed'):t('sbNone')}</button>`).join('');
  $('sbCtl').innerHTML=h;
  $('sbCtl2').innerHTML=`<button class="rb${on(sb.god)}" data-a="g">${t('sbGod')}: ${sb.god?t('sbOn'):t('sbOff')}</button>`
    +`<button class="rb" data-a="h">${t('sbHeal')}</button><button class="rb" data-a="x" style="color:#ff8a8a">${t('sbClearEn')}</button>`;
  $('sbMsg').textContent=sbMsg||t('sbMonHint');
  const tile=(d,k,i,hp)=>`<div class="dx sbm${k==='n'?'':' bs'}" data-k="${k}" data-i="${i}"><img src="${monURL(d,false)}" alt=""><div class="dn">${enName(d)}</div><div>${t('dexHp')}: ${fmt(Math.round(hp))}</div></div>`;
  const order=NORM.map((d,i)=>i).sort((a,b)=>NORM[a].mw-NORM[b].mw||a-b);
  $('sbMonBody').innerHTML=
    `<h3>${t('dexNorm')}</h3><div class="dgrid m">${order.map(i=>tile(NORM[i],'n',i,NORM[i].hp*m.hp)).join('')}</div>`
    +`<h3>${t('dexMini')}</h3><div class="dgrid m">${MBOSS.map((d,i)=>tile(d,'m',i,d.hp*m.hb)).join('')}</div>`
    +`<h3>${t('dexBoss')}</h3><div class="dgrid m">${BOSS.map((d,i)=>tile(d,'b',i,d.hp*m.hb)).join('')}</div>`;
}
// Spawn-Position: 260-460 Pixel um den Spieler, nicht in Wänden (Bodengegner auch nicht im Wasser)
function sbPos(rad,fly){
  const p=G.p;let x=p.x,y=p.y;
  for(let i=0;i<24;i++){
    const a=Math.random()*6.283,d=rnd(260,460);
    x=clamp(p.x+Math.cos(a)*d,110,WW-110);y=clamp(p.y+Math.sin(a)*d,110,WH-110);
    if(!hitSolid(x,y,rad)&&(fly||!pondAt(x,y,rad)))return {x,y};
  }
  return {x,y};
}
function sbSpawn(k,i){
  const sb=G.sb,def=k==='n'?NORM[i]:k==='m'?MBOSS[i]:BOSS[i];
  let made=0;
  for(let j=0;j<sb.cnt&&G.en.length<SB_MAXEN;j++){
    if(k==='n'){
      const pos=sbPos(def.r,isFlyer(def));
      spawnNormal(i,pos.x,pos.y);
      if(sb.el)makeElite(G.en[G.en.length-1],sb.el);
    }else{
      if(k==='m')spawnMiniBoss(i);else spawnBoss(i);
      const e=G.en[G.en.length-1],pos=sbPos(e.r,true);
      e.x=pos.x;e.y=pos.y;
    }
    made++;
  }
  sbMsg=made?t('sbSpawned',made,enName(def)):t('sbFull');
  sfx('click');
}
$('sbMonBody').addEventListener('click',e=>{
  const c=e.target.closest('.sbm');if(!c||!isSb()||G.state!=='sbmon')return;
  sbSpawn(c.dataset.k,+c.dataset.i);
  sbKeep('sbMonBody',renderSbMon);
});
function sbCtlClick(e){
  const b=e.target.closest('button');if(!b||!isSb()||G.state!=='sbmon')return;
  const a=b.dataset.a,d=+b.dataset.d,sb=G.sb,p=G.p;
  if(a==='w'){G.wave=clamp(G.wave+d,1,SB_MAXW);sbMsg='';}
  else if(a==='c')sb.cnt=d;
  else if(a==='e')sb.el=d;
  else if(a==='g')sb.god=!sb.god;
  else if(a==='h'){p.hp=p.maxhp;p.sh=Math.max(p.sh,p.s.shield);sbMsg=t('sbHealed');}
  else if(a==='x'){G.en.length=0;G.eb.length=0;G.q.length=0;sbMsg=t('sbCleared');}
  sbKeep('sbMonBody',renderSbMon);
}
$('sbCtl').addEventListener('click',sbCtlClick);
$('sbCtl2').addEventListener('click',sbCtlClick);
$('bSbMonBack').onclick=closeSb;
