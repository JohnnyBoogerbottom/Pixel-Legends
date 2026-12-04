'use strict';
// ================= SPIELZUSTAND =================
let G=null,sel='mage';
// Kampagne = 50 Wellen, die Staerke steigt doppelt so schnell wie die Wellennummer (wie frueher 100)
// Boss alle 5 Wellen (Kampagne UND Infinity), Mini-Boss in Welle 3, 8, 13, ...
const dbl=()=>G.mode==='campaign'||G.mode==='bossrush'||!!G.cont; // Kampagnen-Stärke (Welle*2); G.cont = Kampagne geschafft und in Infinity weitergespielt
const campLen=()=>G.long?100:CAMP_WAVES;      // 100-Wellen-Kampagne (freigeschaltet, wenn alle 50er geschafft sind)
const cardMax=()=>(G&&(G.unl||G.mode==='sandbox'))?1e9:CARD_MAX;     // Unlimited-Modus: Karten unbegrenzt stapeln
const wmul=()=>dbl()?((G.long||G.mode==='bossrush')?1.5:2):1;         // lange Kampagne skaliert etwas sanfter pro Welle (100 statt 50 Wellen)
const ewv=()=>G.wave*wmul();
const isBossWave=n=>n%5===0;
const isMiniWave=n=>n%5===3;
const bossIdx=n=>(n/5-1)%BOSS.length;
const miniIdx=n=>Math.floor((n-3)/5)%10;
const keys={},mouse={x:W/2,y:H/2,l:false,r:false};
const xpFor=l=>Math.floor(14+9*l+1.6*l*l);
const aimWorld=()=>({x:G.cam.x+mouse.x,y:G.cam.y+mouse.y});
const aimAngle=()=>{const a=aimWorld();return Math.atan2(a.y-G.p.y,a.x-G.p.x);};

// ---- KOOP (mpgame.js / mpclient.js / mp.js), 2-6 Spieler: G.pl = Liste aller Spieler (Index 0 = Gastgeber). Jeder Spieler hat p.ch (Held), p.idx, bei Gaesten p.up (Upgrade-Stufen).
// asP(p,fn) fuehrt fn aus, als waere p der Spieler "G.p" (tauscht G.p, G.ch und save.up[Held]).
function asP(tp,fn){
  if(!G||!tp||tp===G.p)return fn();
  const op=G.p,oc=G.ch,id=tp.ch.id,up=tp.up,had=Object.prototype.hasOwnProperty.call(save.up,id),ou=save.up[id];
  G.p=tp;G.ch=tp.ch;if(up)save.up[id]=up;
  try{return fn();}finally{G.p=op;G.ch=oc;if(up){if(had)save.up[id]=ou;else delete save.up[id];}}
}
const asOwn=(b,fn)=>(b.own>0&&G.pl&&G.pl[b.own])?asP(G.pl[b.own],fn):fn();
function nearP(e){
  if(!G.pl)return G.p;
  let best=null,bd=1e18;
  for(const q of G.pl){if(q.down||q.gone)continue;const d=(q.x-e.x)*(q.x-e.x)+(q.y-e.y)*(q.y-e.y);if(d<bd){bd=d;best=q;}}
  return best||G.pl[0];
}
function hitP(tp,d,src){asP(tp,()=>damagePlayer(d,src));}
function spawnBase(){
  if(!G.pl)return G.p;
  const al=G.pl.filter(q=>!q.down&&!q.gone);
  return al.length?al[Math.floor(Math.random()*al.length)]:G.pl[0];
}

function startRun(mode,seedOv,opts){
  const C=CHARS[sel];
  if(C.secret&&!save.secret)return;
  if(C.price&&!(save.own||[]).includes(sel)&&mode!=='sandbox')return;
  if(opts&&opts.long&&typeof longUnlocked==='function'&&!longUnlocked())return;
  const seed=normSeed(seedOv||$('seedIn').value)||randomSeed();
  buildWorld(seed);
  G={mode,seed,diff:save.opt.diff,ch:C,state:'play',t:0,wave:0,active:false,en:[],pr:[],eb:[],pk:[],fx:[],sched:[],dying:[],late:[],picks:[],agg:[],level:1,xp:0,xpNeed:xpFor(1),pend:[],
     kills:0,runCoins:0,dmgDone:0,shake:0,q:[],breakT:1.5,spawnT:0,id:1,banner:null,saveT:0,cam:{x:0,y:0},
     p:{x:WW/2,y:WH/2,hp:1,maxhp:0,atkT:0,proj:0,inv:0,orb:0,sh:0,shT:0,used:0,s:null,castT:0,ultCd:0,ultMax:20,swing:null,spin:0,spinTick:0,spinA:0,breath:0,breathTick:0,moving:false,face:1}};
  computeStats();G.p.hp=G.p.maxhp;
    if(opts)Object.assign(G,opts);
  G.cam.x=clamp(G.p.x-W/2,0,WW-W);G.cam.y=clamp(G.p.y-H/2,0,WH-H);
  showOv(null);
  if(mode==='sandbox'){G.wave=1;G.sb={cnt:1,el:0,god:false};setBanner(t('sbBan'),t('sbBanSub'));}else setBanner(t('bReady'),t('bSoon'));
  $('pSeed').textContent=t('stSeed')+': '+seed+' · '+thName();
}

// ================= STATS =================
function computeStats(){
  const C=G.ch,up=getUp(C.id),p=G.p;
  const s={hpMul:1+up.hp*0.08,regen:0,dmgMul:1+up.dmg*0.06,asMul:1+up.as*0.04,mvMul:1+up.mv*0.02,multi:0,crit:0.05+up.crit*0.015+(C.critB||0),critd:1.5,
    burnDmg:0,pierce:C.pierce,life:0,magnet:1,xp:0,coin:0,range:0,armor:C.armor,dodge:0,frost:0,chain:0,boom:0,thorns:0,shield:0,phoenix:0,phx:0,exec:0,boss:0,orbit:0,cdr:0,water:0,waterSpd:0,knock:0,heartd:0};
  for(const o of G.picks)o.a.f(s,o.v);
  s.crit=Math.min(1,s.crit);s.armor=Math.min(0.75,s.armor);s.dodge=Math.min(0.6,s.dodge);s.chain=Math.min(1,s.chain);
  s.frost=Math.min(1,s.frost);s.life=Math.min(0.4,s.life);s.asMul=Math.min(6,s.asMul);s.boom=Math.min(160,s.boom);s.orbit=Math.min(12,s.orbit);s.cdr=Math.min(0.6,s.cdr);s.waterSpd=Math.min(2,s.waterSpd);s.knock=Math.min(120,s.knock);s.heartd=Math.min(0.5,s.heartd);
  const oldMax=p.maxhp||0,oldSh=p.s?p.s.shield:0;
  p.s=s;p.maxhp=Math.round(C.hp*s.hpMul);
  if(oldMax)p.hp+=Math.max(0,p.maxhp-oldMax);
  p.hp=Math.min(p.hp,p.maxhp);p.sh+=Math.max(0,s.shield-oldSh);
  const m={};for(const o of G.picks){const k=o.a.id;if(!m[k])m[k]={a:o.a,n:0,t:0};m[k].n++;m[k].t=Math.max(m[k].t,o.t);}
  G.agg=Object.values(m);
}
const ultCooldown=()=>Math.max(4,ultCooldownBase(getUp(G.ch.id)))*(1-G.p.s.cdr);

// ================= LEVEL-UP =================
const CARD_MAX=5;
const abCount=id=>G.picks.filter(p=>p.a.id===id).length;
function pickAbility(excl){
  let pool=ABIL.filter(a=>abCount(a.id)<cardMax()&&!(excl&&excl[a.id]));
  if(!pool.length)pool=ABIL;
  let tot=0;for(const a of pool)tot+=a.w||1;
  let x=Math.random()*tot;for(const a of pool){x-=a.w||1;if(x<=0)return a;}
  return pool[0];
}
// Tauschen mit Risiko: genau 2 beliebige Karten -> 1 neue zufällige Karte.
// Basis = durchschnittliche Seltenheit (gerundet). Chance auf Aufstieg: 20% (formel in craftOdds bleibt für n>2 gültig).
// Rest: 65% gleiche Seltenheit, 35% Abstieg um eine Stufe -> bei 2 Karten: 20% Aufstieg, 52% gleich, 28% Abstieg.
const CRAFT_MIN=2,CRAFT_MAX=2;
function craftOdds(cards){
  const n=cards.length,B=Math.round(cards.reduce((s,p)=>s+p.t,0)/Math.max(1,n));
  let pu=Math.min(0.5,0.2+(n-CRAFT_MIN)*0.06),pd=(1-pu)*0.35,ps=1-pu-pd;
  if(B>=7){ps+=pu;pu=0;}
  if(B<=0){ps+=pd;pd=0;}
  return {n,B,pu,ps,pd};
}
function craftChance(o,pt,excl){
  let pool=ABIL.filter(a=>abCount(a.id)<cardMax()&&!(excl&&excl[a.id]));
  if(!pool.length)pool=ABIL;
  let tot=0;for(const a of pool)tot+=a.w||1;
  return ((o.a.w||1)/tot)*pt*(o.special?RAR[o.t].sp:1-RAR[o.t].sp);
}
function doCraft(cards){
  if(!cards||cards.length<CRAFT_MIN||cards.length>CRAFT_MAX)return null;
  if(cards.some(c=>G.picks.indexOf(c)<0))return null;
  const od=craftOdds(cards),r=Math.random();
  let t2=od.B,out='same',pt=od.ps;
  if(r<od.pu){t2=od.B+1;out='up';pt=od.pu;}
  else if(r<od.pu+od.pd){t2=od.B-1;out='down';pt=od.pd;}
  const excl={};cards.forEach(c=>{excl[c.a.id]=1;});
  G.picks=G.picks.filter(p=>cards.indexOf(p)<0);
  const a=pickAbility(excl),special=Math.random()<RAR[t2].sp;
  const o={a,t:t2,special,v:a.v[t2]*(special?1.2:1)};
  o.p=craftChance(o,pt,excl);
  G.picks.push(o);dexCard(o);computeStats();
  return {from:cards,to:o,out};
}
function rollOffer(a,minT){
  const luck=1+ewv()*0.008;let tot=0;
  const ws=RAR.map((r,i)=>{const w=i<minT?0:r.w*Math.pow(luck,i);tot+=w;return w;});
  let x=Math.random()*tot,t=0;for(t=0;t<7;t++){x-=ws[t];if(x<=0)break;}
  const special=Math.random()<RAR[t].sp;
  return {a,t,special,v:a.v[t]*(special?1.2:1)};
}
// Chance, genau DIESE Karte (Fähigkeit + Seltenheit + ggf. Spezial) zu bekommen
function cardChance(o,minT,excl){
  minT=minT||0;
  let pool=ABIL.filter(a=>abCount(a.id)<cardMax()&&!(excl&&excl[a.id]));
  if(!pool.length)pool=ABIL;
  let tot=0;for(const a of pool)tot+=a.w||1;
  const pa=(o.a.w||1)/tot,luck=1+ewv()*0.008;
  let rt=0;const ws=RAR.map((r,i)=>{const w=i<minT?0:r.w*Math.pow(luck,i);rt+=w;return w;});
  return pa*(ws[o.t]/rt)*(o.special?RAR[o.t].sp:1-RAR[o.t].sp);
}
const chanceTxt=p=>t('chanceN',Math.max(1,Math.round(1/Math.max(p,1e-9))).toLocaleString('en-US').replace(/,/g,'.'));
function dexCard(o){if(G&&G.mode==='sandbox')return;const c=save.dex.cards;(c[o.a.id]=c[o.a.id]||{})[o.t]=1;}
function checkLevel(){if(G&&G.mode==='sandbox'){G.pend.length=0;return;}
  if(G&&G.state==='play'&&G.pend.length){
    const kind=G.pend.shift();
    G.state='lvlanim';G.anim={t:0,max:1,kind,lvl:G.level};
    mouse.l=false;mouse.r=false;sfx('level');
  }
}
function updLvlAnim(dt){
  const a=G.anim;G.t+=dt;a.t+=dt;
  if(a.t>=a.max){G.anim=null;openLevel(a.kind);}
}
function chooseOffer(i){
  if(!G||G.state!=='level'||!G.offers[i])return;
  G.picks.push(G.offers[i]);dexCard(G.offers[i]);persist();computeStats();G.state='play';showOv(null);checkLevel();
}
function addXp(v){if(G.mode==='sandbox')return;G.xp+=v*(1+G.p.s.xp);while(G.xp>=G.xpNeed){G.xp-=G.xpNeed;G.level++;G.xpNeed=xpFor(G.level);G.pend.push(0);}}

// ================= WELLEN =================
function mults(w){
  const we=w*wmul();
  let hp=1+0.11*(we-1)+0.0005*(we-1)*(we-1),hb=1+0.05*(we-1),dm=1+0.05*(we-1),sp=1;
  if((G.mode==='endless'||G.mode==='sandbox')&&w>CAMPAIGN_WAVES){
    const k=w-CAMPAIGN_WAVES,bh=1.5*Math.pow(1.06,k),bd=1.3*Math.pow(1.045,k);
    hp*=bh;hb*=bh;dm*=bd;sp=Math.min(1.4,1+k*0.004);
  }
  const D=DIFF[G.diff];return {hp:hp*D.hp,hb:hb*D.hp,dm:dm*D.dm,sp:sp*D.sp};
}
const waveCount=w=>Math.max(3,Math.floor((G.mode==='campaign'?(G.long?6+w*1.6:6+w*2.2):Math.min(600,6+w*1.8+w*w*0.004))*DIFF[G.diff].cnt));
function pickNormal(w,R){const f=R||Math.random,av=[],we=w*wmul();NORM.forEach((d,i)=>{const need=(dbl()&&d.mwc)?d.mwc*wmul():d.mw;if(need<=we)av.push(i);});av.sort((a,b)=>NORM[a].mw-NORM[b].mw||a-b);return av[Math.floor(Math.max(f(),f())*av.length)];}
function setBanner(t,s){G.banner={t,s,life:2.4,max:2.4};}
function startWave(n){
  G.wave=n;G.active=true;G.q=[];
  const boss=isBossWave(n),mini=!boss&&isMiniWave(n);let cnt=waveCount(n);if(boss)cnt=Math.floor(cnt*0.5);else if(mini)cnt=Math.floor(cnt*0.7);
  const WR=mulberry32((seedHash(G.seed)^Math.imul(n+1,0x9E3779B1))>>>0);
  for(let i=0;i<cnt;i++)G.q.push(pickNormal(n,WR));
  G.spawnT=0.5;
  if(boss){spawnBoss();setBanner(t('bBoss')+enName(BOSS[bossIdx(n)]),t('bWave')+n);}
  else if(mini){spawnMiniBoss();setBanner(t('bMini')+enName(MBOSS[miniIdx(n)]),t('bWave')+n);}
  else if(G.mode==='endless'&&n===CAMPAIGN_WAVES+1)setBanner(t('bWave')+n,t('bBuff'));
  else setBanner(t('bWave')+n,G.mode==='campaign'?t('bOf',campLen()):t('bInf'));
}
function waveDone(){
  G.active=false;for(const k of G.pk)if(k.type==='xp')k.vac=true;
  if(G.mode==='campaign'&&G.wave>=campLen()){endRun(true);return;}
  if(G.p.s.regen>0&&G.p.hp>0){const h0=G.p.hp;heal(G.p.s.regen);const gh=Math.round(G.p.hp-h0);if(gh>0)floaty(G.p.x,G.p.y-30,'+'+gh,'#6bff8a');}
  if(G.pl&&G.mp&&G.mp.role==='host')mpWaveEnd();
  G.breakT=2.5;setBanner(t('bDone',G.wave),'');
}
function spawnPos(rad,fly){
  const p=spawnBase();let x=0,y=0;
  for(let i=0;i<14;i++){
    const a=Math.random()*6.283,d=rnd(640,840);
    x=clamp(p.x+Math.cos(a)*d,110,WW-110);y=clamp(p.y+Math.sin(a)*d,110,WH-110);
    if(!hitSolid(x,y,rad)&&(fly||!pondAt(x,y,rad)))return {x,y};
  }
  return {x,y};
}
function spawnNormal(idx,x,y){
  const d=NORM[idx],m=mults(G.wave),pos=x===undefined?spawnPos(d.r,isFlyer(d)):{x,y},hp=d.hp*m.hp;
  const e={id:G.id++,x:pos.x,y:pos.y,def:d,r:d.r,sc:d.sc,k:d.k,hp,maxhp:hp,dmg:d.dmg*m.dm,spd:d.spd*m.sp*rnd(0.92,1.08),
    xp:(2+(d.tr!==undefined?d.tr:idx)*1.9)*(1+ewv()*0.05),coin:Math.max(1,Math.round((1+Math.floor((d.tr!==undefined?d.tr:idx)/3))*(1+ewv()*0.05)*DIFF[G.diff].coin)),
    cd:rnd(0,0.5),st:0,stT:0,ct:rnd(1,3),shoot:rnd(1,2.5),flash:0,slowT:0,burnT:0,burnD:0,orbCd:0,blk:0,sideT:0,side:1,face:1,boss:false,sh:d.sh,dx:0,dy:0};
  if(x===undefined&&G.wave>=3&&Math.random()<Math.min(0.15,0.03+ewv()*0.0015))makeElite(e);
  G.en.push(e);
}
// Elite-Gegner: el=1 (gold) = zäher Wächter, el=2 (rot) = schneller Wüterich. Mehr XP/Münzen, Extra-Beute beim Tod (killEnemy)
function makeElite(e,k){
  e.el=k||(Math.random()<0.5?1:2);
  if(e.el===1){e.hp*=3.5;e.dmg*=1.25;e.spd*=0.95;}else{e.hp*=2.2;e.dmg*=1.4;e.spd*=1.3;}
  e.maxhp=e.hp;e.xp*=4;e.coin=Math.max(1,Math.round(e.coin*3));
  if(e.sc<3){e.sc+=1;e.r=Math.round(e.r*1.4);}
}
function spawnBoss(ix){
  const idx=ix===undefined?bossIdx(G.wave):ix,d=BOSS[idx],m=mults(G.wave),hp=d.hp*m.hb,pos=spawnPos(d.r);
  G.en.push({id:G.id++,x:pos.x,y:pos.y,def:d,r:d.r,sc:d.sc,k:'b',hp,maxhp:hp,dmg:(14+(idx<10?idx*6:54+(idx-9)*3))*m.dm,spd:Math.min(110,55+idx*5)*m.sp,
    xp:150*(idx+1)*(1+ewv()*0.05),coin:Math.max(1,Math.round((6+idx*3)*(1+ewv()*0.05)*DIFF[G.diff].coin)),
    cd:1,st:0,stT:0,flash:0,slowT:0,burnT:0,burnD:0,orbCd:0,blk:0,sideT:0,side:1,face:1,boss:true,tier:idx,pats:d.pats,pi:0,pt:2.5,spT:0,spA:0,spC:0,dx:0,dy:0});
}

// ================= KAMPF =================
function floaty(x,y,txt,c){if(G.fx.length<280)G.fx.push({t:'txt',x:x+rnd(-6,6),y,txt,c,life:0.45,max:0.45});}
function spark(x,y,c,n){for(let i=0;i<n;i++)if(G.fx.length<320)G.fx.push({t:'p',x,y,vx:rnd(-120,120),vy:rnd(-120,120),life:0.35,max:0.35,c,r:rnd(2,4)});}
function heal(v){const p=G.p;p.hp=Math.min(p.maxhp,p.hp+v);}
function hurt(e,base,o){
  o=o||{};const s=G.p.s;if(e.dead)return 0;
  let d=base;
  if(e.boss)d*=1+s.boss;
  if(e.hp<e.maxhp*0.3)d*=1+s.exec;
  let crit=false;
  if(!o.nocrit&&Math.random()<s.crit){d*=s.critd;crit=true;}
  if(!o.silent)d*=rnd(0.92,1.08);
  e.hp-=d;e.flash=0.08;G.dmgDone+=d;
  if(s.life>0&&!o.silent)heal(Math.min(d*s.life*(o.reduced?0.3:1),G.p.maxhp*0.02));
  if(!o.silent){floaty(e.x,e.y-e.r,Math.round(d),crit?'#ffd23f':'#ffffff');sfx('hit');}
  if(e.hp<=0)killEnemy(e);
  return d;
}
function pickup(type,x,y,v){G.pk.push({type,x:x+rnd(-16,16),y:y+rnd(-16,16),v});}
function killEnemy(e){
  if(e.dead)return;e.dead=true;G.kills++;const s=G.p.s;sfx(e.boss?'boom':'kill');
  if(e.def&&e.def.key&&G.mode!=='sandbox'){const dk=save.dex.kills;dk[e.def.key]=(dk[e.def.key]||0)+1;}
  if(e.boss){
    for(let i=0;i<6;i++)pickup('xp',e.x,e.y,e.xp/6);
    for(let i=0;i<8;i++)pickup('coin',e.x,e.y,e.coin);
    G.late.push({t:G.t+(e.mini?1.0:1.8),k:e.mini?1:2});G.dying.push({x:e.x,y:e.y,def:e.def,sc:e.sc,face:e.face,r:e.r,t0:G.t,max:e.mini?1.0:1.8,mini:!!e.mini});
    G.fx.push({t:'ring',x:e.x,y:e.y,r:300,life:0.7,max:0.7,c:'255,210,63'});
    G.shake=e.mini?9:14;setBanner(t(e.mini?'bMiniDown':'bBossDown'),t(e.mini?'bMiniRew':'bBossRew'));spark(e.x,e.y,'#ffd23f',30);
  }else{
    pickup('xp',e.x,e.y,e.xp);
    if(Math.random()<Math.min(0.9,0.3*(1+s.coin)))pickup('coin',e.x,e.y,e.coin);
    blood(e.x,e.y,e.r);if(Math.random()<0.05+s.heartd)pickup('heart',e.x,e.y,5);
    if(e.el){for(let i=0;i<3;i++)pickup('coin',e.x,e.y,e.coin);if(Math.random()<0.35)pickup('heart',e.x,e.y,5);spark(e.x,e.y,e.el===1?'#ffd23f':'#ff5a5a',14);}
  }
}
function ebul(x,y,a,spd,dmg,hm){G.eb.push({x,y,vx:Math.cos(a)*spd,vy:Math.sin(a)*spd,dmg,r:7,life:hm?6:7,hm:hm||0});}
function damagePlayer(d,src){
  const p=G.p,s=p.s;if(p.down||p.inv>0||(G.sb&&G.sb.god))return;
  if(Math.random()<s.dodge){floaty(p.x,p.y-30,t('dodged'),'#8cf');p.inv=0.2;return;}
  d*=1-s.armor;p.inv=0.35;p.shT=0;sfx('hurt');
  if(p.sh>0){const ab=Math.min(p.sh,d);p.sh-=ab;d-=ab;}
  if(src&&s.thorns>0&&!src.dead)hurt(src,G.ch.dmg*s.dmgMul*s.thorns,{nocrit:true,reduced:true});
  if(d>0){p.hp-=d;floaty(p.x,p.y-30,'-'+Math.round(d),'#ff6b6b');G.shake=Math.max(G.shake,5);}
  if(p.hp<=0){
    if(s.phoenix>0){
      // Phönixfeder wird verbraucht: die SCHWÄCHSTE Phönix-Karte verschwindet (Wiederbelebung mit deren Wert), Stats werden neu berechnet
      let phx=s.phx,bi=-1;
      for(let i=0;i<G.picks.length;i++){const o=G.picks[i];if(o.a.id!=='phoenix')continue;if(bi<0||o.t<G.picks[bi].t||(o.t===G.picks[bi].t&&o.v<G.picks[bi].v))bi=i;}
      if(bi>=0){phx=Math.min(1,G.picks[bi].v/100);G.picks.splice(bi,1);}
      p.used++;computeStats();
      p.hp=p.maxhp*phx;p.inv=2.5;
      G.fx.push({t:'ring',x:p.x,y:p.y,r:300,life:0.8,max:0.8,c:'255,140,40'});
      for(const e of G.en){const dx=e.x-p.x,dy=e.y-p.y,dd=Math.hypot(dx,dy)||1;if(dd<300&&!e.boss){e.x+=dx/dd*150;e.y+=dy/dd*150;}}
      G.eb.length=0;setBanner(t('phoenix'),t('revived'));
    }else if(G.mode==='sandbox'){p.hp=p.maxhp;p.inv=2.5;G.eb.length=0;setBanner(t('sbRevive'),'');}else if(G.pl&&G.mp&&G.mp.role==='host')mpDown();else endRun(false);
  }
}
function pshot(ang,dmg,speed,life,kind,pierce,burn,aoe){
  const p=G.p;
  G.pr.push({x:p.x+Math.cos(ang)*16,y:p.y+Math.sin(ang)*16,vx:Math.cos(ang)*speed,vy:Math.sin(ang)*speed,a:ang,dmg,life,kind,pierce,burn,aoe,own:p.idx||0,hit:new Set(),r:kind==='arrow'?6:kind==='wave'?13:kind==='bullet'?5:kind==='cannon'?11:kind==='boomerang'?14:kind==='dagger'?7:8});
}
