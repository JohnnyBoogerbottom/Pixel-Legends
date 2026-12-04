'use strict';
// ================= KOOP (2-6 Spieler) - Spiellogik des Gastgebers =================
// Der Gastgeber (host) simuliert das ganze Spiel und hat bis zu 5 Gaeste (Stern-Topologie: jeder Gast hat eine eigene Verbindung).
// G.pl = Liste aller Spieler, Index 0 = Gastgeber, 1..5 = Gaeste. Jeder Spieler: p.idx, p.ch (Held), Gaeste: p.up (Upgrade-Stufen), p.peer (Verbindung).
// Ein getrennter Gast bekommt p.gone=true (bleibt in der Liste, damit die Indizes stabil bleiben).
// Der Gast (client) schickt nur seine Eingaben und zeichnet die Schnappschuesse des Gastgebers (alle 50 ms): mpclient.js.
// Verbindung + Lobby: mp.js. Hilfsfunktionen asP/asOwn/nearP/hitP/spawnBase stehen in game.js.
const MPG={defs:null,hpPer:0.45}; // hpPer: Gegner-Leben +45% pro zusaetzlichem Spieler (0 = aus)
const mpNum=v=>isFinite(+v)?+v:0;
const MP_COLS=['#ffd23f','#7dd3ff','#ff9ad5','#9aff8a','#ffb066','#c9a0ff'];
const mpCol=i=>MP_COLS[i]||'#7dd3ff';
function mpDefs(){
  if(MPG.defs)return MPG.defs;
  const m={};
  for(const d of NORM)m[d.key]=d;
  for(const d of BOSS)m[d.key]=d;
  if(typeof MBOSS!=='undefined')for(const d of MBOSS)m[d.key]=d;
  return MPG.defs=m;
}
function mpNewPlayer(x,y,withAim){
  const p={x,y,hp:1,maxhp:0,atkT:0,proj:0,inv:0,orb:0,sh:0,shT:0,used:0,s:null,castT:0,ultCd:0,ultMax:20,swing:null,spin:0,spinTick:0,spinA:0,breath:0,breathTick:0,barrage:0,barT:0,moving:false,face:1,down:false};
  if(withAim)p.aim=0;
  return p;
}
const mpGuests=()=>G.pl?G.pl.filter(q=>q.idx>0&&!q.gone):[];

// ---------- Hooks auf bestehende Funktionen ----------
// Stats: im Koop wird fuer jeden Gast dieselbe Rechnung mit seinem Helden gemacht (gemeinsame Karten)
const _mpCS=computeStats;
computeStats=function(){
  _mpCS();
  if(!G||!G.mp||G.mp.role!=='host'||!G.pl||G.mpCS)return;
  G.mp.sDirty=true;
  if(G.p.idx>0){G.mp.stale=true;return;}  // im Namen eines Gastes aufgerufen (z.B. Phoenix): alle werden im naechsten Tick neu berechnet
  G.mpCS=true;
  try{for(const q of mpGuests())asP(q,_mpCS);}finally{G.mpCS=false;}
};
// Mehr Spieler = zaehere Gegner
const _mpMults=mults;
mults=function(w){
  const r=_mpMults(w);
  if(G&&G.pl&&G.mp&&G.mp.role==='host'&&MPG.hpPer>0){
    const n=Math.max(1,G.pl.filter(q=>!q.gone).length),k=1+MPG.hpPer*(n-1);
    r.hp*=k;r.hb*=k;
  }
  return r;
};
// Spielende: alle Gaeste informieren
const _mpEnd=endRun;
endRun=function(win,quit){
  if(G&&G.mp&&G.mp.role==='host'&&G.state!=='over')mpSend({t:'end',win:!!win,quit:!!quit});
  _mpEnd(win,quit);
};

// ---------- Gastgeber: die Gaeste ----------
function mpGuestsTick(dt){
  const m=G.mp;
  if(!m||m.role!=='host')return;
  if(m.stale){m.stale=false;computeStats();}
  for(const q of mpGuests())mpGuestTick(q,dt);
}
function mpGuestTick(q,dt){
  const inp=q.peer&&q.peer.inp;
  if(!inp)return;
  q.ign=(q.ign||0)-dt;
  if(!q.down&&q.ign<=0){q.x=clamp(mpNum(inp.x),70,WW-70);q.y=clamp(mpNum(inp.y),70,WH-70);q.moving=!!inp.mv;}
  asP(q,()=>{
    const p=G.p,s=p.s,C=G.ch;
    p.aim=Math.atan2(mpNum(inp.ay)-p.y,mpNum(inp.ax)-p.x);
    p.inv-=dt;p.orb+=dt*2.4;p.castT-=dt;p.ultCd-=dt;
    if(p.swing){p.swing.t+=dt;if(p.swing.t>=p.swing.max)p.swing=null;}
    if(s.shield>0&&p.sh<s.shield){p.shT+=dt;if(p.shT>=8){p.sh=s.shield;p.shT=0;}}
    if(p.down)return;
    // Eingabe des Gastes vortaeuschen (Zielpunkt in Weltkoordinaten, Kamera auf 0)
    const sv={l:mouse.l,r:mouse.r,x:mouse.x,y:mouse.y,cx:G.cam.x,cy:G.cam.y},n0=G.sched.length;
    G.cam.x=0;G.cam.y=0;mouse.x=mpNum(inp.ax);mouse.y=mpNum(inp.ay);mouse.l=!!inp.l;
    try{
      playerAttack(dt);
      if(inp.r&&p.ultCd<=0)castUlt();
      updateUlt(dt);
    }finally{
      mouse.l=sv.l;mouse.r=sv.r;mouse.x=sv.x;mouse.y=sv.y;G.cam.x=sv.cx;G.cam.y=sv.cy;
    }
    for(let i=n0;i<G.sched.length;i++)G.sched[i].own=p.idx;
    if(s.orbit>0){
      const n=Math.ceil(s.orbit-1e-6),f=s.orbit/n;
      for(let i=0;i<n;i++){
        const a=p.orb+i*Math.PI*2/n,bx=p.x+Math.cos(a)*68,by=p.y+Math.sin(a)*68;
        for(const e of G.en){if(e.dead||e.orbCd>0)continue;if(Math.hypot(e.x-bx,e.y-by)<e.r+12){e.orbCd=0.4;hurt(e,C.dmg*s.dmgMul*0.6*f,{reduced:true});}}
      }
    }
  });
}
function mpGuestsPickup(dt){
  for(const q of mpGuests()){
    if(q.down)continue;
    asP(q,()=>{
      const p=G.p,mag=95*p.s.magnet;
      for(const k of G.pk){
        if(k.got)continue;
        const dx=p.x-k.x,dy=p.y-k.y,d=Math.hypot(dx,dy);
        if(d<mag||(k.vac&&k.type==='xp')){const sp=k.vac?Math.max(520,320+(mag-d)*3):320+(mag-d)*3;k.x+=dx/(d||1)*sp*dt;k.y+=dy/(d||1)*sp*dt;}
        if(d<PR+8)collect(k);
      }
    });
  }
}
// Gegnerische Geschosse gegen alle Gaeste: true = ein Gast wurde getroffen
function mpHitGuests(b){
  for(const q of mpGuests()){
    if(q.down)continue;
    if(Math.hypot(b.x-q.x,b.y-q.y)<b.r+PR-2){asP(q,()=>damagePlayer(b.dmg,null));return true;}
  }
  return false;
}
// Muenzen eines Gastes gehoeren dem Gast (sein Spielstand), nicht dem Gastgeber
function mpCoin(q,v){q.coinAcc=(q.coinAcc||0)+v;}
// Spieler am Boden (G.p = der Getroffene): wird am Ende der naechsten Welle mit halber Gesundheit wiederbelebt. Alle am Boden = verloren.
function mpDown(){
  const p=G.p;
  p.hp=0;p.down=true;p.sh=0;p.spin=0;p.breath=0;p.barrage=0;p.swing=null;
  floaty(p.x,p.y-30,'DOWN','#ff6b6b');
  if(!G.pl.some(q=>!q.down&&!q.gone))G.mpLose=true;
}
function mpWaveEnd(){
  // Regeneration der Gaeste (die des Gastgebers macht waveDone selbst)
  for(const q of mpGuests()){
    asP(q,()=>{const p=G.p;if(!p.down&&p.hp>0&&p.s.regen>0){const h0=p.hp;heal(p.s.regen);const gh=Math.round(p.hp-h0);if(gh>0)floaty(p.x,p.y-30,'+'+gh,'#6bff8a');}});
  }
  // Wiederbelebung: jeder Spieler am Boden steht neben einem lebenden Spieler wieder auf
  const alive=G.pl.filter(q=>!q.down&&!q.gone);
  if(!alive.length)return;
  for(const p of G.pl){
    if(!p.down||p.gone)continue;
    const o=alive[(p.idx||0)%alive.length],a=(p.idx||0)*1.05;
    p.down=false;p.hp=Math.max(1,Math.round(p.maxhp*0.5));p.inv=2.5;
    p.x=clamp(o.x+Math.cos(a)*34,70,WW-70);p.y=clamp(o.y+Math.sin(a)*34,70,WH-70);
    if(p.idx>0){p.ign=0.5;mpSend({t:'tp',x:Math.round(p.x),y:Math.round(p.y)},p.peer);}
    floaty(p.x,p.y-30,'+'+Math.round(p.hp),'#6bff8a');
    G.fx.push({t:'ring',x:p.x,y:p.y,r:90,life:0.5,max:0.5,c:'120,255,160'});
  }
}

// ---------- Gastgeber: Schnappschuss ----------
function mpPack(p,a){
  const sw=p.swing;
  return [Math.round(p.x),Math.round(p.y),Math.round(p.hp),p.maxhp,Math.round(p.sh),p.inv>0?1:0,+Math.max(0,p.castT).toFixed(2),+Math.max(0,p.ultCd).toFixed(1),+p.ultMax.toFixed(1),p.face,p.moving?1:0,+a.toFixed(2),+Math.max(0,p.spin).toFixed(2),+p.spinA.toFixed(2),p.breath>0?1:0,p.barrage>0?1:0,+p.orb.toFixed(2),p.down?1:0,sw?[+sw.t.toFixed(3),sw.max,+sw.a.toFixed(2),sw.half]:0];
}
function mpSnap(){
  const en=[];
  for(const e of G.en){
    if(e.dead||!e.def||!e.def.key)continue;
    en.push([e.id,Math.round(e.x),Math.round(e.y),Math.round(e.hp),e.face,e.flash>0?1:0,e.st||0,e.burnT>0?1:0,e.slowT>0?1:0]);
  }
  const o={t:'s',w:G.wave,act:G.active?1:0,xp:+G.xp.toFixed(1),xn:G.xpNeed,lv:G.level,k:G.kills,rc:Math.floor(G.runCoins),qn:G.q.length,sh:+G.shake.toFixed(1),
    pp:G.pl.map((q,i)=>q.gone?0:mpPack(q,i===0?aimAngle():(q.aim||0))),en,
    pr:G.pr.slice(0,300).map(b=>[Math.round(b.x),Math.round(b.y),Math.round(b.vx),Math.round(b.vy),+b.a.toFixed(2),b.kind,b.r,b.burn?1:0,+(b.rot||0).toFixed(1)]),
    eb:G.eb.slice(0,400).map(b=>[Math.round(b.x),Math.round(b.y),Math.round(b.vx),Math.round(b.vy),b.r,b.hm||0]),
    pk:G.pk.slice(0,250).map(k=>[k.type==='coin'?0:k.type==='heart'?1:2,Math.round(k.x),Math.round(k.y)]),
    sc:G.sched.map(s=>[Math.round(s.x),Math.round(s.y),+s.t.toFixed(2),s.max,s.r])};
  const fx=[];
  for(const f of G.fx){
    if(f.sent||(f.t!=='txt'&&f.t!=='ring'&&f.t!=='bolt'))continue;
    f.sent=1;if(fx.length<40)fx.push(Object.assign({},f,{sent:undefined}));
  }
  if(fx.length)o.fx=fx;
  const dy=[];
  for(const d of G.dying){if(d.sent||!d.def||!d.def.key)continue;d.sent=1;dy.push({x:d.x,y:d.y,dk:d.def.key,sc:d.sc,face:d.face,r:d.r,max:d.max,mini:d.mini?1:0});}
  if(dy.length)o.dy=dy;
  const m=G.mp;
  if(G.banner&&G.banner!==m.lastBn){m.lastBn=G.banner;o.bn={t:G.banner.t,s:G.banner.s,life:G.banner.life,max:G.banner.max};}
  return o;
}
// Statische Gegnerdaten (Typ, Groesse ...) werden pro Gast nur einmal geschickt
function mpNewEnemies(P){
  const ne=[],seen=new Set();
  for(const e of G.en){
    if(e.dead||!e.def||!e.def.key)continue;
    seen.add(e.id);
    if(!P.known.has(e.id)){P.known.add(e.id);ne.push({id:e.id,dk:e.def.key,r:e.r,sc:e.sc,k:e.k,mh:Math.round(e.maxhp),b:e.boss?1:0,mi:e.mini?1:0,el:e.el||0});}
  }
  for(const id of P.known)if(!seen.has(id))P.known.delete(id);
  return ne;
}
function mpHostSend(){
  const m=G.mp;
  if(G.state==='over')return;
  const ps=MP.peers.filter(P=>P&&P.open&&P.pl&&!P.pl.gone);
  if(!ps.length)return;
  for(const P of ps){if(P.pl.coinAcc>0){mpSend({t:'coin',v:P.pl.coinAcc},P);P.pl.coinAcc=0;}}
  if(G.state!=='play'){mpSend({t:'st',st:G.state});return;}
  if(m.sDirty){
    m.sDirty=false;
    m.ssMsg=JSON.stringify({t:'ss',ss:G.pl.map(q=>q.gone?0:q.s),cd:G.picks.map(c=>[c.a.id,c.t,+c.v.toFixed(2)])});
    for(const P of ps)P.needS=true;
  }
  const o=mpSnap(),base=JSON.stringify(o);
  for(const P of ps){
    if(!P.dc||P.dc.bufferedAmount>300000)continue;
    if(P.needS&&m.ssMsg){mpSendRaw(P,m.ssMsg);P.needS=false;}
    const ne=mpNewEnemies(P);
    mpSendRaw(P,ne.length?JSON.stringify(Object.assign({},o,{ne})):base);
  }
}
setInterval(()=>{
  try{if(G&&G.mp&&G.mp.role==='host'&&G.pl)mpHostSend();}catch(e){console.error(e);}
},50);
