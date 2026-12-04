'use strict';
// ================= INDEX (Monster & Karten) =================
let dexTab='mon';
const DEXIMG={};
function silURL(src){
  const c=mkCanvas(src.width,src.height),x=c.getContext('2d');
  x.drawImage(src,0,0);x.globalCompositeOperation='source-atop';x.fillStyle='#000';x.fillRect(0,0,c.width,c.height);
  return c.toDataURL();
}
function monURL(def,sil){
  const k=def.key+(sil?'s':'');
  if(!DEXIMG[k]){const c=getSpr(def,0,false);DEXIMG[k]=sil?silURL(c):c.toDataURL();}
  return DEXIMG[k];
}
function icoURL(id,sil){
  const k='i'+id+(sil?'s':'');
  if(!DEXIMG[k]){const c=iconCanvas(id);DEXIMG[k]=sil?silURL(c):c.toDataURL();}
  return DEXIMG[k];
}
// Grundchance einer Karte (Fähigkeit x Seltenheit) bei Welle 1, ohne Spezial
function baseChance(a,tier){
  let ta=0;for(const x of ABIL)ta+=x.w||1;
  let tr=0;for(const r of RAR)tr+=r.w;
  return (a.w||1)/ta*RAR[tier].w/tr;
}
function shortN(p){
  const n=Math.max(1,Math.round(1/p));
  return n>=10000?Math.round(n/1000)+'k':n>=1000?(n/1000).toFixed(1)+'k':String(n);
}
function monTile(d,boss,idx){
  const kills=save.dex.kills[d.key]||0,known=kills>0,q='???';
  const wave=boss===2?(3+idx*5)+' / '+(3+idx*5):boss?((idx+1)*5)+' / '+((idx+1)*5):(d.mwc||Math.ceil(d.mw/2))+' / '+d.mw;
  const type=boss===2?t('dexMiniT'):boss?t('dexB'):d.spr?t('dexS'):t(d.k==='r'?'dexR':d.k==='c'?'dexC':'dexM');
  return `<div class="dx ${known?'':'unk'} ${boss?'bs':''}"><img src="${monURL(d,!known)}" alt="">
    <div class="dn">${known?enName(d):q}</div>
    <div>${t('dexType')}: ${known?type:q}</div>
    <div>${t('dexHp')}: ${known?fmt(d.hp):q}</div>
    <div>${t('dexDmg')}: ${known?fmt(boss===true?14+idx*6:d.dmg):q}</div>
    <div>${t('dexWave')}: ${known?wave:q}</div>
    <div style="color:#ffd23f">${t('dexKills')}: ${known?kills:q}</div></div>`;
}
function cardTile(a){
  const got=save.dex.cards[a.id]||{},any=Object.keys(got).length>0;
  let chips='';
  for(let i=0;i<RAR.length;i++){
    const on=!!got[i],col=i===7?'#ff7adf':RAR[i].c;
    chips+=`<div class="chip ${on?'on':''}" title="${RAR[i].n}" style="border-top-color:${col}"><b ${on?`style="color:${col}"`:''}>${on?ROMAN[i]:'?'}</b>1/${shortN(baseChance(a,i))}</div>`;
  }
  return `<div class="dx ${any?'':'unk'}"><img class="ci" src="${icoURL(a.id,!any)}" alt="">
    <div class="dn">${any?abName(a):'???'}</div><div class="chips">${chips}</div></div>`;
}
function renderDex(){
  $('dexTabMon').classList.toggle('sel',dexTab==='mon');
  $('dexTabCards').classList.toggle('sel',dexTab==='cards');
  let html='',found=0,total=0;
  if(dexTab==='mon'){
    NORM.forEach(d=>{total++;if(save.dex.kills[d.key])found++;});
    BOSS.forEach(d=>{total++;if(save.dex.kills[d.key])found++;});
    MBOSS.forEach(d=>{total++;if(save.dex.kills[d.key])found++;});
    html+=`<h3>${t('dexNorm')}</h3><div class="dgrid m">${NORM.slice().sort((a,b)=>a.mw-b.mw).map((d,i)=>monTile(d,false,i)).join('')}</div>`;
    html+=`<h3>${t('dexMini')}</h3><div class="dgrid m">${MBOSS.map((d,i)=>monTile(d,2,i)).join('')}</div>`;
    html+=`<h3>${t('dexBoss')}</h3><div class="dgrid m">${BOSS.map((d,i)=>monTile(d,true,i)).join('')}</div>`;
    $('dexHint').textContent=t('dexWaveHint');
  }else{
    ABIL.forEach(a=>{total++;if(save.dex.cards[a.id]&&Object.keys(save.dex.cards[a.id]).length)found++;});
    html+=`<div class="dgrid c">${ABIL.map(cardTile).join('')}</div>`;
    $('dexHint').textContent=t('dexHint');
  }
  $('dexCount').textContent=t('dexFound',found,total);
  $('dexBody').innerHTML=html;
}
$('dexTabMon').onclick=()=>{dexTab='mon';renderDex();$('dexBody').scrollTop=0;};
$('dexTabCards').onclick=()=>{dexTab='cards';renderDex();$('dexBody').scrollTop=0;};

// Haus-Symbol (Pixel) für den Home-Button
(function(){
  const rows=['.....rr.....','....rrrr....','...rrrrrr...','..rrrrrrrr..','.rrrrrrrrrr.','rrrrrrrrrrrr','.wwwwwwwwww.','.wwwwwwwwww.','.wwddwwgggw.','.wwddwwgggw.','.wwddwwgggw.','.wwddwwwwww.'];
  const col={r:'#d8503a',w:'#f0d9a0',d:'#7a4a21',g:'#8be8ff'};
  const c=mkCanvas(14,14),x=c.getContext('2d');
  rows.forEach((row,y)=>{for(let i=0;i<12;i++){const ch=row[i];if(ch==='.')continue;x.fillStyle=col[ch];x.fillRect(i+1,y+1,1,1);}});
  outlineCanvas(c,[20,16,24]);
  const h=$('homeIc').getContext('2d');h.imageSmoothingEnabled=false;h.drawImage(c,0,0);
})();
