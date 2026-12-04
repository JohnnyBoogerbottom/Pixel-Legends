const fracInt=v=>{const f=Math.floor(v);return f+(Math.random()<v-f?1:0);};
// freie Sicht zwischen zwei Punkten (keine Wand/Fels dazwischen)
function losClear(x1,y1,x2,y2){
  const d=Math.hypot(x2-x1,y2-y1),n=Math.ceil(d/10);
  for(let i=1;i<n;i++){const k=i/n;if(hitSolid(x1+(x2-x1)*k,y1+(y2-y1)*k,3))return false;}
  return true;
}
// Nahkampf: kann der Spieler diesen Gegner treffen? (Wand dazwischen = nein; bei grossen Gegnern zählt ihr vorderer Rand)
function canHit(p,e){
  const dx=e.x-p.x,dy=e.y-p.y,d=Math.hypot(dx,dy)||1,k=Math.max(0,d-e.r*0.8)/d;
  return losClear(p.x,p.y,p.x+dx*k,p.y+dy*k);
}
function playerAttack(dt){
  const p=G.p,s=p.s,C=G.ch;
  // Mehrfachschüsse laufen hintereinander ab (Warteschlange), nicht als Fächer nebeneinander
  const Q=(G.p2&&p===G.p2)?(p.shotQ||(p.shotQ=[])):(G.shotQ||(G.shotQ=[]));
  for(let i=0;i<Q.length;i++){const q=Q[i];q.t-=dt;if(q.t<=0){Q.splice(i,1);i--;fireQ(q);}}
  p.atkT-=dt;if(!mouse.l||p.atkT>0||p.down)return;
  const rng=C.range*(1+s.range),ang=aimAngle(),base=C.dmg*s.dmgMul;
  p.atkT=C.interval/s.asMul;p.castT=0.18;sfx(C.atk);
  if(C.atk==='swing'){
    const half=C.half||0.95;p.proj++;const burn=s.burnDmg>0&&p.proj%4===0;
    p.swing={t:0,max:0.2,a:ang,half};
    for(const e of G.en){
      if(e.dead)continue;
      const dx=e.x-p.x,dy=e.y-p.y,d=Math.hypot(dx,dy);
      if(d-e.r>rng)continue;
      if(d>e.r+22&&angDiff(Math.atan2(dy,dx),ang)>half)continue;
      if(!canHit(p,e))continue;
      const dd=hurt(e,base);applyOnHit(e,dd||base,burn,0,false);
    }
    const n=fracInt(s.multi);
    for(let i=0;i<n;i++){const q={t:i*SHOT_GAP,a:ang,dmg:base*0.6,spd:C.pspd,life:0.7,wave:true};if(i===0)fireQ(q);else Q.push(q);}
  }else{
    const n=1+fracInt(s.multi),spd=C.pspd*(1+s.range*0.5),life=rng/spd*1.15;
    for(let i=0;i<n;i++){const q={t:i*SHOT_GAP,a:ang,dmg:base,spd,life,kind:C.atk,aoe:C.aoe,first:i===0};if(i===0)fireQ(q);else Q.push(q);}
  }
}
const SHOT_GAP=0.09; // Sekunden zwischen den Schüssen einer Salve
function fireQ(q){
  const p=G.p,s=p.s;
  if(q.wave){pshot(q.a,q.dmg,q.spd,q.life,'wave',2+fracInt(s.pierce),false,0);return;}
  // Gegner, die direkt an dir kleben (auch hinter dir): Projektile starten vor dir und treffen sie sonst nie
  const close=G.en.filter(e=>!e.dead&&Math.hypot(e.x-p.x,e.y-p.y)<e.r+PR+10&&losClear(p.x,p.y,e.x,e.y));
  // Wand direkt vor dir: Geschoss würde durch die Wand starten -> es wird gar nicht erst abgefeuert
  const sx0=p.x+Math.cos(q.a)*16,sy0=p.y+Math.sin(q.a)*16,blocked=hitSolid(sx0,sy0,3)||!losClear(p.x,p.y,sx0,sy0);
  p.proj++;const burn=s.burnDmg>0&&p.proj%4===0;
  if(!blocked){
    pshot(q.a,q.dmg,q.spd,q.life,q.kind,fracInt(s.pierce),burn,q.aoe);
    const pj=G.pr[G.pr.length-1];for(const e of close)pj.hit.add(e.id);
    if(q.kind==='boomerang')initBoom(pj,q.life);
  }else if(q.first)spark(sx0,sy0,'#d8d8e0',3);
  if(q.first)for(const e of close){const dd=hurt(e,q.dmg);applyOnHit(e,dd||q.dmg,burn,q.aoe,false);}
}
// Rückstoß: Gegner wird in kleinen Schritten vom Spieler weggeschoben (bleibt vor Mauern und - als Bodengegner - vor Wasser stehen)
function knockEnemy(e,dist){
  const p=G.p,dx=e.x-p.x,dy=e.y-p.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d,rr=e.r*0.7,fly=isFlyer(e.def);
  for(let i=0;i<dist;i+=6){
    const nx=e.x+ux*6,ny=e.y+uy*6;
    if(hitSolid(nx,ny,rr)||(!fly&&pondAt(nx,ny,rr)))break;
    e.x=nx;e.y=ny;
  }
}
function applyOnHit(e,dmg,burn,aoe,chained){
  const s=G.p.s;
  if(s.knock>0&&!e.dead&&!e.boss&&!(e.k==='c'&&e.st===2))knockEnemy(e,s.knock);
  if(burn&&!e.dead){e.burnT=3;e.burnD=Math.max(e.burnD,dmg*s.burnDmg);}
  if(!e.dead&&Math.random()<s.frost)e.slowT=2;
  if(!chained&&Math.random()<s.chain){
    let t=null,bd=190;
    for(const o of G.en){if(o===e||o.dead)continue;const d=Math.hypot(o.x-e.x,o.y-e.y);if(d<bd){bd=d;t=o;}}
    if(t){G.fx.push({t:'bolt',x:e.x,y:e.y,x2:t.x,y2:t.y,life:0.15,max:0.15});hurt(t,dmg*0.5,{reduced:true});}
  }
  const rad=(aoe||0)+s.boom;
  if(rad>0){
    for(const o of G.en){if(o===e||o.dead)continue;if(Math.hypot(o.x-e.x,o.y-e.y)<rad+o.r&&losClear(e.x,e.y,o.x,o.y))hurt(o,dmg*0.45,{reduced:true});}
    G.fx.push({t:'ring',x:e.x,y:e.y,r:rad,life:0.25,max:0.25,c:'255,150,60'});
  }
}

// ================= ULTIMATE (Rechtsklick) =================
function castUlt(){
  const p=G.p,C=G.ch,s=p.s;if(p.ultCd>0)return;
  p.ultMax=ultCooldown();p.ultCd=p.ultMax;p.castT=0.3;sfx('ult');
  const a=aimAngle(),aw=aimWorld(),base=C.dmg*s.dmgMul;
  if(C.ult==='meteor'){
    for(let i=0;i<8;i++){const t=0.8+i*0.15;G.sched.push({t,max:t,x:aw.x+rnd(-170,170),y:aw.y+rnd(-170,170),dmg:base*4,r:95});}
  }else if(C.ult==='spin'){p.spin=1.4;p.spinTick=0;}
  else if(C.ult==='volley'){for(let i=0;i<18;i++){pshot(a+(i-8.5)*0.06,base*1.5,900,0.9,'arrow',3,false,0);}G.shake=6;}
  else if(C.ult==='breath'){p.breath=3.5;p.breathTick=0;}
  else if(C.ult==='barrage'){p.barrage=1.3;p.barT=0;}
  else if(C.ult==='daggers'){for(let i=0;i<24;i++)pshot(i*Math.PI*2/24,base*1.7,650,0.8,'dagger',4,false,0);G.shake=5;}
  else if(C.ult==='boomstorm'){for(let i=0;i<5;i++){pshot(a+(i-2)*0.4,base*2.2,600,1.3,'boomerang',999,false,0);initBoom(G.pr[G.pr.length-1],1.3);}}
  else if(C.ult==='broadside'){for(let i=0;i<12;i++){const t0=0.5+i*0.12,dist=90+i*48;G.sched.push({t:t0,max:t0,x:p.x+Math.cos(a)*dist+rnd(-40,40),y:p.y+Math.sin(a)*dist+rnd(-40,40),dmg:base*3.4,r:85});}G.shake=6;}
}
function updateUlt(dt){
  const p=G.p,s=p.s,C=G.ch,base=C.dmg*s.dmgMul;
  if(p.barrage>0){
    p.barrage-=dt;p.barT-=dt;
    while(p.barT<=0&&p.barrage>0){p.barT+=0.045;pshot(aimAngle()+rnd(-0.1,0.1),base*1.1,1000,0.7,'bullet',2,false,0);sfx('bullet');}
  }
  if(p.spin>0){
    p.spin-=dt;p.spinA+=dt*14;p.spinTick-=dt;
    if(p.spinTick<=0){p.spinTick=0.18;
      for(const e of G.en){if(e.dead)continue;if(Math.hypot(e.x-p.x,e.y-p.y)<150+e.r&&canHit(p,e))hurt(e,base*1.4);}
      G.fx.push({t:'ring',x:p.x,y:p.y,r:150,life:0.2,max:0.2,c:'220,240,255'});}
  }
  if(p.breath>0){
    p.breath-=dt;p.breathTick-=dt;const a=aimAngle();
    for(let i=0;i<4;i++)if(G.fx.length<320){const aa=a+rnd(-0.4,0.4),sp=rnd(250,420);G.fx.push({t:'p',x:p.x+Math.cos(a)*20,y:p.y+Math.sin(a)*20,vx:Math.cos(aa)*sp,vy:Math.sin(aa)*sp,life:0.5,max:0.5,w:1,c:Math.random()<0.5?'#ff8a1c':'#ffe34a',r:rnd(4,8)});}
    if(p.breathTick<=0){p.breathTick=0.1;
      for(const e of G.en){if(e.dead)continue;
        const dx=e.x-p.x,dy=e.y-p.y,d=Math.hypot(dx,dy);
        if(d-e.r<330&&(d<e.r+30||angDiff(Math.atan2(dy,dx),a)<0.45)&&losClear(p.x,p.y,e.x,e.y)){const dd=hurt(e,base*0.8);e.burnT=3;e.burnD=Math.max(e.burnD,base*0.3);}}}
  }
  for(const m of (G.p2&&G.p===G.p2?[]:G.sched)){
    m.t-=dt;
    if(m.t<=0){
      m.done=true;sfx('boom');
      asOwn(m,()=>{for(const e of G.en){if(e.dead)continue;if(Math.hypot(e.x-m.x,e.y-m.y)<m.r+e.r)hurt(e,m.dmg);}});
      G.fx.push({t:'ring',x:m.x,y:m.y,r:m.r,life:0.35,max:0.35,c:'255,120,40'});spark(m.x,m.y,'#ff8a1c',10);G.shake=Math.max(G.shake,6);
    }
  }
  G.sched=G.sched.filter(m=>!m.done);
}

// ================= UPDATE =================
function stepEnemy(e,dx,dy,spd,dt){
  if(e.sideT>0){e.sideT-=dt;const t=dx;dx=-dy*e.side;dy=t*e.side;}
  const ox=e.x,oy=e.y;
  e.x+=dx*spd*dt;e.y+=dy*spd*dt;
  resolveCircle(e,e.r*0.7);
  const moved=Math.hypot(e.x-ox,e.y-oy);
  if(moved<spd*dt*0.4){e.blk+=dt;if(e.blk>0.45){e.blk=0;e.sideT=1;e.side=Math.random()<0.5?1:-1;}}else e.blk=Math.max(0,e.blk-dt);
  e.x=clamp(e.x,70,WW-70);e.y=clamp(e.y,70,WH-70);
}
function update(dt){
  if(G.mp&&G.mp.role==='client'){mpClientUpdate(dt);return;}
  const p=G.p,s=p.s,C=G.ch;
  G.t+=dt;
  let mx=0,my=0;
  if(keys.KeyA||keys.ArrowLeft)mx--;if(keys.KeyD||keys.ArrowRight)mx++;
  if(keys.KeyW||keys.ArrowUp)my--;if(keys.KeyS||keys.ArrowDown)my++;
  if(p.down||G.mpMenu){mx=0;my=0;}
  p.moving=!!(mx||my);
  if(p.moving){const l=Math.hypot(mx,my),sp=C.speed*s.mvMul*(s.water>0&&pondAt(p.x,p.y,0)?1+s.waterSpd:1);p.x+=mx/l*sp*dt;p.y+=my/l*sp*dt;}
  resolveCircle(p,PR);p.x=clamp(p.x,70,WW-70);p.y=clamp(p.y,70,WH-70);
  const fp=(p.down&&G.p2&&!G.p2.down)?G.p2:p,tx=clamp(fp.x-W/2,0,WW-W),ty=clamp(fp.y-H/2,0,WH-H),k=Math.min(1,dt*7);
  G.cam.x+=(tx-G.cam.x)*k;G.cam.y+=(ty-G.cam.y)*k;
  p.inv-=dt;p.orb+=dt*2.4;p.castT-=dt;p.ultCd-=dt;
  if(p.swing){p.swing.t+=dt;if(p.swing.t>=p.swing.max)p.swing=null;}
  // Regeneration heilt nicht mehr pro Sekunde, sondern einmal am Wellenende (siehe waveDone in game.js)
  if(s.shield>0&&p.sh<s.shield){p.shT+=dt;if(p.shT>=8){p.sh=s.shield;p.shT=0;}}
  playerAttack(dt);
  if((mouse.r||keys.Space)&&p.ultCd<=0&&!p.down&&!G.mpMenu)castUlt();
  updateUlt(dt);
  if(s.orbit>0){
    const n=Math.ceil(s.orbit-1e-6),f=s.orbit/n;
    for(let i=0;i<n;i++){
      const a=p.orb+i*Math.PI*2/n,bx=p.x+Math.cos(a)*68,by=p.y+Math.sin(a)*68;
      for(const e of G.en){if(e.dead||e.orbCd>0)continue;if(Math.hypot(e.x-bx,e.y-by)<e.r+12){e.orbCd=0.4;hurt(e,C.dmg*s.dmgMul*0.6*f,{reduced:true});}}
    }
  }
  if(G.p2)mpP2Tick(dt);
  // Wellen
  if(G.mode==='sandbox'){/* Sandbox: keine Wellen */}
  else if(!G.active){G.breakT-=dt;if(G.breakT<=0)startWave(G.wave+1);}
  else if(G.q.length){
    G.spawnT-=dt;
    if(G.spawnT<=0){
      G.spawnT=Math.max(0.08,0.7-ewv()*0.006);
      const burst=1+Math.floor(ewv()/30),cap=Math.min(110,45+ewv()*0.7);
      for(let i=0;i<burst;i++)if(G.q.length&&G.en.length<cap)spawnNormal(G.q.shift());
    }
  }else if(G.en.length===0&&!G.dying.length&&!G.late.length)waveDone();
  // Gegner
  const en=G.en;
  for(const e of en){
    if(e.dead)continue;
    e.flash-=dt;e.cd-=dt;e.orbCd-=dt;
    if(e.burnT>0){e.burnT-=dt;hurt(e,e.burnD*dt,{silent:true,nocrit:true});if(e.dead)continue;}
    const sf=e.slowT>0?0.55:1;if(e.slowT>0)e.slowT-=dt;
    const tp=nearP(e),dx=tp.x-e.x,dy=tp.y-e.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d;
    if(Math.abs(dx)>4)e.face=dx>0?1:-1;
    if(e.boss)bossAI(e,dt,dx,dy,d);
    else if(e.k==='m')stepEnemy(e,ux,uy,e.spd*sf,dt);
    else if(e.k==='r'){
      const sh=e.sh||{},far=sh.far||300,near=sh.near||200;
      if(d>far)stepEnemy(e,ux,uy,e.spd*sf,dt);else if(d<near)stepEnemy(e,-ux,-uy,e.spd*sf,dt);
      e.shoot-=dt;
      if(e.shoot<=0&&d<(sh.rng||560)){
        const iv=sh.iv||[1.8,2.6],n=sh.n||1,a0=Math.atan2(dy,dx);
        e.shoot=rnd(iv[0],iv[1]);
        for(let i=0;i<n;i++)ebul(e.x,e.y,a0+(i-(n-1)/2)*(sh.sp2||0.2),sh.sp||230,e.dmg*(sh.dm||1),sh.hm);
      }
    }else if(e.k==='c'){
      if(e.st===0){stepEnemy(e,ux,uy,e.spd*sf,dt);e.ct-=dt;if(e.ct<=0&&d<380){e.st=1;e.stT=0.5;}}
      else if(e.st===1){e.stT-=dt;if(e.stT<=0){e.st=2;e.stT=0.55;e.dx=ux;e.dy=uy;}}
      else{e.x+=e.dx*e.spd*3.6*dt;e.y+=e.dy*e.spd*3.6*dt;resolveCircle(e,e.r*0.7);e.stT-=dt;if(e.stT<=0){e.st=0;e.ct=rnd(2,4);}}
    }
    if(d<e.r+PR&&e.cd<=0){hitP(tp,e.dmg*(e.k==='r'?0.5:1),e);e.cd=e.boss?0.7:0.9;}
  }
  for(let i=0;i<en.length;i++){
    const a=en[i];if(a.dead||a.boss)continue;
    for(let j=i+1;j<en.length;j++){
      const b=en[j];if(b.dead||b.boss)continue;
      const dx=b.x-a.x,dy=b.y-a.y,m=(a.r+b.r)*0.8;
      if(Math.abs(dx)<m&&Math.abs(dy)<m){const d2=dx*dx+dy*dy;if(d2<m*m&&d2>0.01){const d=Math.sqrt(d2),push=(m-d)*0.25;a.x-=dx/d*push;a.y-=dy/d*push;b.x+=dx/d*push;b.y+=dy/d*push;}}
    }
  }
  // Geschosse
  for(const b of G.eb){
    if(b.hm){
      const sp=Math.hypot(b.vx,b.vy),cur=Math.atan2(b.vy,b.vx),tq=nearP(b),want=Math.atan2(tq.y-b.y,tq.x-b.x);
      const df=((want-cur+Math.PI)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI,st=b.hm*dt,na=cur+clamp(df,-st,st);
      b.vx=Math.cos(na)*sp;b.vy=Math.sin(na)*sp;
    }
    b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;
    if(!p.down&&Math.hypot(b.x-p.x,b.y-p.y)<b.r+PR-2){damagePlayer(b.dmg,null);b.life=0;}
    else if(G.p2&&!G.p2.down&&Math.hypot(b.x-G.p2.x,b.y-G.p2.y)<b.r+PR-2){asP2(()=>damagePlayer(b.dmg,null));b.life=0;}
    else if(hitSolid(b.x,b.y,b.r*0.6)||b.x<0||b.x>WW||b.y<0||b.y>WH)b.life=0;
  }
  G.eb=G.eb.filter(b=>b.life>0);
  for(const b of G.pr){
    if(b.kind==='boomerang'){asOwn(b,()=>updBoomerang(b,dt));continue;}
    const ox=b.x,oy=b.y;b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;
    if(hitSolid(b.x,b.y,3)||!losClear(ox,oy,b.x,b.y)){b.life=0;spark(b.x,b.y,'#d8d8e0',3);continue;}
    for(const e of en){
      if(e.dead||b.hit.has(e.id))continue;
      if(Math.hypot(e.x-b.x,e.y-b.y)<e.r+b.r){
        b.hit.add(e.id);asOwn(b,()=>{const d=hurt(e,b.dmg);applyOnHit(e,d||b.dmg,b.burn,b.aoe,false);});spark(b.x,b.y,'#ffffff',3);
        if(b.pierce<=0){b.life=0;break;}b.pierce--;
      }
    }
  }
  G.pr=G.pr.filter(b=>b.life>0);
  G.en=en.filter(e=>!e.dead);
  // Aufsammeln
  const mag=95*s.magnet;
  for(const k of (p.down?[]:G.pk)){
    const dx=p.x-k.x,dy=p.y-k.y,d=Math.hypot(dx,dy);
    if(d<mag||(k.vac&&k.type==='xp')){const sp=k.vac?Math.max(520,320+(mag-d)*3):320+(mag-d)*3;k.x+=dx/(d||1)*sp*dt;k.y+=dy/(d||1)*sp*dt;}
    if(d<PR+8)collect(k);
  }
  if(G.p2&&!G.p2.down)mpP2Pickup(dt);
  G.pk=G.pk.filter(k=>!k.got);
  while(G.pk.length>250)collect(G.pk.shift());
  for(const f of G.fx){f.life-=dt;if(f.t==='txt')f.y-=28*dt;if(f.t==='p'){f.x+=f.vx*dt;f.y+=f.vy*dt;if(f.w&&hitSolid(f.x,f.y,2))f.life=0;}}
  G.fx=G.fx.filter(f=>f.life>0);
  if(G.banner){G.banner.life-=dt;if(G.banner.life<=0)G.banner=null;}
  G.shake=Math.max(0,G.shake-dt*30);
  G.saveT+=dt;if(G.saveT>5){G.saveT=0;persist();}
  if(G.mpLose){G.mpLose=false;endRun(false);return;}
  fxTick();
  if(G.state==='play')checkLevel();
}
function collect(k){if(k.got)return;k.got=true;if(k.type==='coin'){if(G.mode!=='sandbox'){if(G.p2&&G.p===G.p2)mpCoin(k.v);else save.coins+=k.v;}G.runCoins+=k.v;sfx('coin');}else if(k.type==='heart'){heal(k.v);floaty(G.p.x,G.p.y-30,'+'+k.v,'#ff6b8a');sfx('coin');}else{addXp(k.v);sfx('xp');}}
function bossAI(e,dt,dx,dy,d){
  const sp=e.spd*(e.slowT>0?0.6:1);
  if(e.st===1){e.stT-=dt;if(e.stT<=0){e.st=2;e.stT=0.75;e.dx=dx/d;e.dy=dy/d;}}
  else if(e.st===2){e.stT-=dt;e.x+=e.dx*420*dt;e.y+=e.dy*420*dt;if(e.stT<=0)e.st=0;}
  else if(d>90){e.x+=dx/d*sp*dt;e.y+=dy/d*sp*dt;}
  e.x=clamp(e.x,100,WW-100);e.y=clamp(e.y,100,WH-100);
  if(e.spT>0){e.spT-=dt;e.spA+=dt*2.6;e.spC-=dt;if(e.spC<=0){e.spC=0.1;ebul(e.x,e.y,e.spA,210,e.dmg*0.6);ebul(e.x,e.y,e.spA+Math.PI,210,e.dmg*0.6);}}
  e.pt-=dt;
  if(e.pt<=0&&e.st===0){
    const pat=e.pats[e.pi++%e.pats.length];
    if(pat==='ring'){const n=Math.min(30,12+e.tier*2),o=Math.random()*6;for(let i=0;i<n;i++)ebul(e.x,e.y,o+i*Math.PI*2/n,190,e.dmg*0.55);}
    else if(pat==='fan'){const n=Math.min(11,5+Math.floor(e.tier/3)),a=Math.atan2(dy,dx);for(let i=0;i<n;i++)ebul(e.x,e.y,a+(i-(n-1)/2)*0.17,280,e.dmg*0.6);}
    else if(pat==='summon'){const n=Math.min(8,2+Math.floor(e.tier/2));for(let i=0;i<n;i++)if(G.en.length<130)spawnNormal(pickNormal(G.wave),e.x+rnd(-90,90),e.y+rnd(-90,90));}
    else if(pat==='charge'){e.st=1;e.stT=0.6;}
    else if(pat==='spiral')e.spT=2.4;
    e.pt=Math.max(1.2,2.8-Math.min(e.tier,11)*0.14);
  }
}

// ================= ENDE =================
function logRun(win,quit){
  if(!G||G.logged||G.mode==='sandbox')return;G.logged=true;
  const key=G.mode+(G.long&&G.mode==='campaign'?'L':'')+(G.unl?'U':'')+'_'+G.diff+'_'+G.ch.id;save.best[key]=Math.max(save.best[key]||0,G.wave);
  save.hist.unshift({ts:Date.now(),mode:G.mode,diff:G.diff,ch:G.ch.id,seed:G.seed,wave:G.wave,level:G.level,kills:G.kills,dmg:Math.round(G.dmgDone),time:Math.round(G.t),coins:Math.floor(G.runCoins),win:!!win,quit:!!quit,long:!!G.long,unl:!!G.unl});
  if(save.hist.length>200)save.hist.length=200;
}
// Seite schliessen / neu laden / Tab verlassen mitten im Lauf: Runde trotzdem speichern
addEventListener('pagehide',()=>{if(G&&G.state!=='over'&&G.t>2){logRun(false,true);persist();}});
function endRun(win,quit){
  if(G.state==='over')return;
  G.state='over';mouse.l=false;mouse.r=false;
  let unlocked=false;
  if(win&&!save.secret&&G.diff>=2){save.secret=true;unlocked=true;}
  let longNew=false;
  if(win&&G.mode==='campaign'&&!G.long&&!G.cont){const b4=longUnlocked();save.wins[G.diff]=1;longNew=!b4&&longUnlocked();}
  logRun(win,quit);
  persist();sfx(win?'win':'lose');
  $('overTitle').textContent=win?t('overWin'):quit?t('hQuit'):t('overLose');
  const mins=Math.floor(G.t/60),secs=Math.floor(G.t%60);
  $('overStats').innerHTML=`${chT(G.ch,'name')} · ${modeName(G)} · ${t('d'+G.diff)}<br>${t('stWave')}: <b>${G.wave}</b> · ${t('stLevel')}: <b>${G.level}</b> · ${t('stKills')}: <b>${G.kills}</b><br>${t('stDmg')}: ${Math.round(G.dmgDone)} · ${t('stTime')}: ${mins}:${String(secs).padStart(2,'0')}<br>${t('stCoinsRun')}: <b style="color:#ffd23f">${Math.floor(G.runCoins)}</b> · ${t('stTotal')}: ${Math.floor(save.coins)}<br>${t('stSeed')}: <b style="color:#9fb0ff">${G.seed}</b> · ${t('thLabel')}: <b>${thName()}</b>${unlocked?'<br><b style="color:#ff9a3c">'+t('unlocked')+'</b>':''}${longNew?'<br><b style="color:#ff9a3c">'+t('longUnlocked')+'</b>':''}<br><small>${t('lostNote')}</small>`;
  if(typeof setContBox==='function')setContBox(!!win&&G.mode==='campaign');
  showOv('over');
}
