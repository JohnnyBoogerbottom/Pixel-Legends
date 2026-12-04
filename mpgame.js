'use strict';
// ================= KOOP (2 Spieler) - Spiellogik =================
// Gastgeber (host) simuliert das ganze Spiel. G.p1 = Gastgeber, G.p2 = Gast (G.ch2 = Held des Gastes).
// Der Gast (client) schickt nur seine Eingaben und zeichnet die Schnappschuesse des Gastgebers (alle 50 ms).
// Auf dem Gast-PC ist G.p = der Gast selbst und G.p2 = der Gastgeber (nur zum Zeichnen).
// Verbindung + Lobby: mp.js. Hilfsfunktionen asP2/asOwn/nearP/hitP/spawnBase stehen in game.js.
const MPG={defs:null};
const mpNum=v=>isFinite(+v)?+v:0;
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

// ---------- Hooks auf bestehende Funktionen ----------
// Stats: im Koop wird fuer den Gast dieselbe Rechnung mit seinem Helden gemacht (gemeinsame Karten)
const _mpCS=computeStats;
computeStats=function(){
  _mpCS();
  if(!G||!G.mp||G.mp.role!=='host'||!G.p2||G.mpCS)return;
  G.mp.sDirty=true;
  if(G.p===G.p2){G.mp.stale=true;return;}  // im Namen des Gastes aufgerufen (z.B. Phoenix): der Gastgeber wird im naechsten Tick neu berechnet
  G.mpCS=true;
  try{asP2(_mpCS);}finally{G.mpCS=false;}
};
// Spielende: den Gast informieren
const _mpEnd=endRun;
endRun=function(win,quit){
  if(G&&G.mp&&G.mp.role==='host'&&G.state!=='over')mpSend({t:'end',win:!!win,quit:!!quit});
  _mpEnd(win,quit);
};

// ---------- Gastgeber: zweiter Spieler ----------
function mpP2Tick(dt){
  const m=G.mp,inp=MP.inp;
  if(!m||m.role!=='host'||!inp)return;
  if(m.stale){m.stale=false;computeStats();}
  m.ign=(m.ign||0)-dt;
  const q=G.p2;
  if(!q.down&&m.ign<=0){q.x=clamp(mpNum(inp.x),70,WW-70);q.y=clamp(mpNum(inp.y),70,WH-70);q.moving=!!inp.mv;}
  asP2(()=>{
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
    for(let i=n0;i<G.sched.length;i++)G.sched[i].own=2;
    if(s.orbit>0){
      const n=Math.ceil(s.orbit-1e-6),f=s.orbit/n;
      for(let i=0;i<n;i++){
        const a=p.orb+i*Math.PI*2/n,bx=p.x+Math.cos(a)*68,by=p.y+Math.sin(a)*68;
        for(const e of G.en){if(e.dead||e.orbCd>0)continue;if(Math.hypot(e.x-bx,e.y-by)<e.r+12){e.orbCd=0.4;hurt(e,C.dmg*s.dmgMul*0.6*f,{reduced:true});}}
      }
    }
  });
}
function mpP2Pickup(dt){
  asP2(()=>{
    const p=G.p,mag=95*p.s.magnet;
    for(const k of G.pk){
      if(k.got)continue;
      const dx=p.x-k.x,dy=p.y-k.y,d=Math.hypot(dx,dy);
      if(d<mag||(k.vac&&k.type==='xp')){const sp=k.vac?Math.max(520,320+(mag-d)*3):320+(mag-d)*3;k.x+=dx/(d||1)*sp*dt;k.y+=dy/(d||1)*sp*dt;}
      if(d<PR+8)collect(k);
    }
  });
}
// Muenzen des Gastes gehoeren dem Gast (sein Spielstand), nicht dem Gastgeber
function mpCoin(v){if(G&&G.mp)G.mp.coinAcc=(G.mp.coinAcc||0)+v;}
// Spieler am Boden: wird am Ende der naechsten Welle mit halber Gesundheit wiederbelebt. Beide am Boden = verloren.
function mpDown(){
  const p=G.p;
  p.hp=0;p.down=true;p.sh=0;p.spin=0;p.breath=0;p.barrage=0;p.swing=null;
  floaty(p.x,p.y-30,'DOWN','#ff6b6b');
  if(G.p1&&G.p2&&G.p1.down&&G.p2.down)G.mpLose=true;
}
function mpWaveEnd(){
  // Regeneration des Gastes (die des Gastgebers macht waveDone selbst)
  asP2(()=>{const p=G.p;if(!p.down&&p.hp>0&&p.s.regen>0){const h0=p.hp;heal(p.s.regen);const gh=Math.round(p.hp-h0);if(gh>0)floaty(p.x,p.y-30,'+'+gh,'#6bff8a');}});
  const a=G.p1,b=G.p2,m2=G.mp;
  for(const [p,o] of [[a,b],[b,a]]){
    if(!p.down||o.down)continue;
    p.down=false;p.hp=Math.max(1,Math.round(p.maxhp*0.5));p.inv=2.5;
    p.x=o.x+30;p.y=o.y;
    if(p===b){m2.ign=0.5;mpSend({t:'tp',x:Math.round(p.x),y:Math.round(p.y)});}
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
  const m=G.mp,p1=G.p1,p2=G.p2,en=[],ne=[],seen=new Set();
  for(const e of G.en){
    if(e.dead||!e.def||!e.def.key)continue;
    seen.add(e.id);
    if(!m.known.has(e.id)){m.known.add(e.id);ne.push({id:e.id,dk:e.def.key,r:e.r,sc:e.sc,k:e.k,mh:Math.round(e.maxhp),b:e.boss?1:0,mi:e.mini?1:0,el:e.el||0});}
    en.push([e.id,Math.round(e.x),Math.round(e.y),Math.round(e.hp),e.face,e.flash>0?1:0,e.st||0,e.burnT>0?1:0,e.slowT>0?1:0]);
  }
  for(const id of m.known)if(!seen.has(id))m.known.delete(id);
  const o={t:'s',w:G.wave,act:G.active?1:0,xp:+G.xp.toFixed(1),xn:G.xpNeed,lv:G.level,k:G.kills,rc:Math.floor(G.runCoins),qn:G.q.length,sh:+G.shake.toFixed(1),
    p:mpPack(p1,aimAngle()),q:mpPack(p2,p2.aim||0),en,ne,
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
  if(G.banner&&G.banner!==m.lastBn){m.lastBn=G.banner;o.bn={t:G.banner.t,s:G.banner.s,life:G.banner.life,max:G.banner.max};}
  if(m.sDirty){m.sDirty=false;o.s1=p1.s;o.s2=p2.s;o.cd=G.picks.map(c=>[c.a.id,c.t,+c.v.toFixed(2)]);}
  return o;
}
function mpHostSend(){
  const m=G.mp;
  if(G.state==='over')return;
  if(m.coinAcc>0){mpSend({t:'coin',v:m.coinAcc});m.coinAcc=0;}
  if(G.state!=='play'){mpSend({t:'st',st:G.state});return;}
  if(MP.dc&&MP.dc.bufferedAmount>300000)return;
  mpSend(mpSnap());
}
setInterval(()=>{
  try{if(G&&G.mp&&G.mp.role==='host'&&G.p2&&MP.open)mpHostSend();}catch(e){console.error(e);}
},50);

// ---------- Gast: Spiel starten ----------
function mpClientStart(m){
  const C=CHARS[MP.gch]||CHARS.mage;
  buildWorld(m.seed);
  G={mode:m.mode,seed:m.seed,diff:m.diff,ch:C,state:'play',t:0,wave:0,active:false,en:[],pr:[],eb:[],pk:[],fx:[],sched:[],dying:[],late:[],picks:[],agg:[],level:1,xp:0,xpNeed:xpFor(1),pend:[],
     kills:0,runCoins:0,dmgDone:0,shake:0,q:[],breakT:0,spawnT:0,id:1,banner:null,saveT:0,cam:{x:0,y:0},
     p:mpNewPlayer(mpNum(m.gx),mpNum(m.gy),false)};
  computeStats();G.p.hp=G.p.maxhp;
  G.ch2=CHARS[m.hostCh]||CHARS.mage;
  G.p2=mpNewPlayer(mpNum(m.hx),mpNum(m.hy),true);
  G.p2.tx=G.p2.x;G.p2.ty=G.p2.y;G.p2.s={orbit:0,shield:0};
  G.mp={role:'client',emap:new Map(),hostSt:'play',inT:0};
  G.cam.x=clamp(G.p.x-W/2,0,WW-W);G.cam.y=clamp(G.p.y-H/2,0,WH-H);
  showOv(null);
  setBanner(t('bReady'),t('bSoon'));
  $('pSeed').textContent=t('stSeed')+': '+m.seed+' · '+thName();
}

// ---------- Gast: jedes Bild ----------
function mpClientUpdate(dt){
  const m=G.mp,p=G.p,q=G.p2,s=p.s||{};
  G.t+=dt;
  const frozen=m.hostSt!=='play';
  let mx=0,my=0;
  if(!G.mpMenu&&!frozen&&!p.down){
    if(keys.KeyA||keys.ArrowLeft)mx--;if(keys.KeyD||keys.ArrowRight)mx++;
    if(keys.KeyW||keys.ArrowUp)my--;if(keys.KeyS||keys.ArrowDown)my++;
  }
  p.moving=!!(mx||my);
  if(p.moving){const l=Math.hypot(mx,my),sp=G.ch.speed*(s.mvMul||1)*(s.water>0&&pondAt(p.x,p.y,0)?1+s.waterSpd:1);p.x+=mx/l*sp*dt;p.y+=my/l*sp*dt;}
  resolveCircle(p,PR);p.x=clamp(p.x,70,WW-70);p.y=clamp(p.y,70,WH-70);
  const fp=(p.down&&!q.down)?q:p,tx=clamp(fp.x-W/2,0,WW-W),ty=clamp(fp.y-H/2,0,WH-H),k=Math.min(1,dt*7);
  G.cam.x+=(tx-G.cam.x)*k;G.cam.y+=(ty-G.cam.y)*k;
  for(const o of [p,q]){
    o.orb+=dt*2.4;o.castT-=dt;o.inv-=dt;o.ultCd=Math.max(0,o.ultCd-dt);
    if(o.swing){o.swing.t+=dt;if(o.swing.t>=o.swing.max)o.swing=null;}
    if(o.spin>0){o.spin-=dt;o.spinA+=dt*14;}
  }
  if(q.tx!==undefined){const f=Math.min(1,dt*14);q.x+=(q.tx-q.x)*f;q.y+=(q.ty-q.y)*f;}
  const f2=Math.min(1,dt*14);
  for(const e of G.en){if(e.tx===undefined)continue;e.x+=(e.tx-e.x)*f2;e.y+=(e.ty-e.y)*f2;if(e.flash>0)e.flash-=dt;}
  for(const b of G.pr){if(b.kind==='boomerang')b.rot=(b.rot||0)+dt*18;else{b.x+=b.vx*dt;b.y+=b.vy*dt;}}
  for(const b of G.eb){b.x+=b.vx*dt;b.y+=b.vy*dt;}
  for(const c of G.sched)c.t-=dt;
  for(const f of G.fx){f.life-=dt;if(f.t==='txt')f.y-=28*dt;if(f.t==='p'){f.x+=f.vx*dt;f.y+=f.vy*dt;}}
  G.fx=G.fx.filter(f=>f.life>0);
  if(G.dying.length)G.dying=G.dying.filter(d=>G.t-d.t0<d.max);
  if(G.banner){G.banner.life-=dt;if(G.banner.life<=0)G.banner=null;}
  G.shake=Math.max(0,G.shake-dt*30);
  G.saveT+=dt;if(G.saveT>5){G.saveT=0;persist();}
  // Eingabe an den Gastgeber (30x pro Sekunde)
  m.inT-=dt;
  if(m.inT<=0){
    m.inT=0.033;
    const aw=aimWorld(),act=!G.mpMenu&&!frozen&&!p.down;
    mpSend({t:'in',x:Math.round(p.x),y:Math.round(p.y),mv:p.moving?1:0,ax:Math.round(aw.x),ay:Math.round(aw.y),l:act&&mouse.l?1:0,r:act&&(mouse.r||keys.Space)?1:0});
  }
}
function mpUnpack(p,a,self){
  if(!self){p.tx=a[0];p.ty=a[1];if(p.x===undefined||(p.fresh)){p.x=a[0];p.y=a[1];p.fresh=false;}p.face=a[9];p.moving=!!a[10];p.aim=a[11];p.orb=a[16];}
  if(self&&a[2]<p.hp-0.5)sfx('hurt');
  p.hp=a[2];p.maxhp=a[3];p.sh=a[4];p.inv=a[5]?0.12:0;
  if(self&&a[6]>p.castT+0.02)sfx(G.ch.atk);
  p.castT=a[6];p.ultCd=a[7];p.ultMax=a[8];
  p.spin=a[12];p.spinA=a[13];p.breath=a[14];p.barrage=a[15];p.down=!!a[17];
  p.swing=a[18]?{t:a[18][0],max:a[18][1],a:a[18][2],half:a[18][3]}:null;
}
function mpApplySnap(m){
  const c=G.mp,defs=mpDefs();
  c.hostSt='play';
  G.wave=m.w;G.active=!!m.act;
  if(m.lv>G.level)sfx('level');
  if(m.k>G.kills)sfx('kill');
  G.xp=m.xp;G.xpNeed=m.xn;G.level=m.lv;G.kills=m.k;G.runCoins=m.rc;
  G.q=new Array(m.qn);
  if(m.sh>G.shake)G.shake=m.sh;
  if(m.s1)G.p2.s=m.s1;
  if(m.s2){G.p.s=m.s2;}
  if(m.cd){
    G.picks=[];const agg={};
    for(const [id,tier,v] of m.cd){
      const a=ABIL.find(x=>x.id===id);if(!a)continue;
      G.picks.push({a,t:tier,v});
      if(!agg[id])agg[id]={a,n:0,t:0};agg[id].n++;agg[id].t=Math.max(agg[id].t,tier);
    }
    G.agg=Object.values(agg);
  }
  mpUnpack(G.p,m.q,true);mpUnpack(G.p2,m.p,false);
  // Gegner
  const seen=new Set();
  for(const n of m.ne||[]){
    const d=defs[n.dk];if(!d)continue;
    c.emap.set(n.id,{id:n.id,x:0,y:0,tx:0,ty:0,def:d,r:n.r,sc:n.sc,k:n.k,hp:n.mh,maxhp:n.mh,boss:!!n.b,mini:!!n.mi,el:n.el||0,flash:0,slowT:0,burnT:0,st:0,face:1,fresh:true});
  }
  for(const a of m.en){
    const e=c.emap.get(a[0]);if(!e)continue;
    seen.add(a[0]);
    e.tx=a[1];e.ty=a[2];
    if(e.fresh){e.x=e.tx;e.y=e.ty;e.fresh=false;}
    e.hp=a[3];e.face=a[4];if(a[5])e.flash=0.08;e.st=a[6];e.burnT=a[7]?1:0;e.slowT=a[8]?1:0;
  }
  for(const [id,e] of c.emap){if(!seen.has(id)){c.emap.delete(id);if(!e.boss)blood(e.x,e.y,e.r);}}
  G.en=Array.from(c.emap.values());
  G.pr=m.pr.map(a=>({x:a[0],y:a[1],vx:a[2],vy:a[3],a:a[4],kind:a[5],r:a[6],burn:a[7],rot:a[8]}));
  G.eb=m.eb.map(a=>({x:a[0],y:a[1],vx:a[2],vy:a[3],r:a[4],hm:a[5]}));
  G.pk=m.pk.map(a=>({type:a[0]===0?'coin':a[0]===1?'heart':'xp',x:a[1],y:a[2],v:0}));
  G.sched=m.sc.map(a=>({x:a[0],y:a[1],t:a[2],max:a[3],r:a[4]}));
  for(const f of m.fx||[]){
    if(G.fx.length>320)break;
    G.fx.push(f);
    if(f.t==='txt'&&(f.c==='#ffffff'||f.c==='#ffd23f'))sfx('hit');
  }
  for(const d of m.dy||[]){const def=defs[d.dk];if(def)G.dying.push({x:d.x,y:d.y,def,sc:d.sc,face:d.face,r:d.r,t0:G.t,max:d.max,mini:!!d.mini});}
  if(m.bn)G.banner={t:m.bn.t,s:m.bn.s,life:m.bn.life,max:m.bn.max||2.4};
}

// ---------- Zeichnen (Koop) ----------
function drawP2Extras(){
  const q=G.p2;if(!q||q.down)return;
  const s=q.s||{};
  if(q.spin>0){ctx.strokeStyle='rgba(220,240,255,0.55)';ctx.lineWidth=4;ctx.beginPath();ctx.arc(Math.round(q.x),Math.round(q.y-6),110,0,7);ctx.stroke();}
  if(s.orbit>0){
    const n=Math.ceil(s.orbit-1e-6);
    for(let i=0;i<n;i++){const a=q.orb+i*Math.PI*2/n,bx=q.x+Math.cos(a)*68,by=q.y-6+Math.sin(a)*68;sq(bx,by,16,'#000');sq(bx,by,12,'#4aa3ff');sq(bx,by,5,'#ffffff');}
  }
}
function drawMpHud(){
  const m=G.mp,q=G.p2;
  if(q){
    const x=12,y=12,w=190;
    ctx.fillStyle='rgba(0,0,0,0.55)';ctx.fillRect(x,y,w+16,42);
    txt('P2 · '+chT(G.ch2,'name'),x+8,y+4,12,'#7dd3ff');
    bar(x+8,y+22,w,12,q.down?0:clamp(q.hp/Math.max(1,q.maxhp),0,1),'#d82a3c','#ff8a96');
    if(q.down)txt(mt('down'),x+8+w/2,y+22,11,'#fff','center');
  }
  if(G.p.down)txt(mt('downSelf'),W/2,300,26,'#ff6b6b','center');
  if(m.role==='client'&&m.hostSt!=='play')txt(mt('hostBusy'),W/2,130,22,'#ffd23f','center');
  if(G.mpMenu)txt(mt('liveNote'),W/2,100,16,'#cfc8dc','center');
}
