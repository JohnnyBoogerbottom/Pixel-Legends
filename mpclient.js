'use strict';
// ================= KOOP (2-6 Spieler) - Gast: Spielstart, Schnappschuesse, Zeichnen =================
// Auf dem Gast-PC ist G.pl[you] = G.p (der Gast selbst), alle anderen Eintraege von G.pl (auch der Gastgeber = Index 0) werden nur gezeichnet.
// Gastgeber-Logik: mpgame.js, Verbindung + Lobby: mp.js.

function mpClientStart(m){
  const you=Math.max(0,m.you|0),chs=Array.isArray(m.chs)?m.chs:['mage'],pos=Array.isArray(m.pos)?m.pos:[];
  buildWorld(m.seed);
  const pl=chs.map((id,i)=>{
    const ps=pos[i]||[WW/2,WH/2],q=mpNewPlayer(mpNum(ps[0]),mpNum(ps[1]),i!==you);
    q.idx=i;q.ch=CHARS[id]||CHARS.mage;q.s={orbit:0,shield:0};q.tx=q.x;q.ty=q.y;
    return q;
  });
  const me=pl[you]||pl[0];
  G={mode:m.mode,seed:m.seed,diff:m.diff,ch:me.ch,state:'play',t:0,wave:0,active:false,en:[],pr:[],eb:[],pk:[],fx:[],sched:[],dying:[],late:[],picks:[],agg:[],level:1,xp:0,xpNeed:xpFor(1),pend:[],
     kills:0,runCoins:0,dmgDone:0,shake:0,q:[],breakT:0,spawnT:0,id:1,banner:null,saveT:0,cam:{x:0,y:0},
     p:me,pl,mp:{role:'client',emap:new Map(),hostSt:'play',inT:0,you:pl.indexOf(me)}};
  computeStats();G.p.hp=G.p.maxhp;
  G.cam.x=clamp(G.p.x-W/2,0,WW-W);G.cam.y=clamp(G.p.y-H/2,0,WH-H);
  showOv(null);
  setBanner(t('bReady'),t('bSoon'));
  $('pSeed').textContent=t('stSeed')+': '+m.seed+' · '+thName();
}

// ---------- Gast: jedes Bild ----------
function mpClientUpdate(dt){
  const m=G.mp,p=G.p,s=p.s||{};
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
  const fo=p.down?G.pl.find(q=>q!==p&&!q.down&&!q.gone):null,fp=fo||p;
  const tx=clamp(fp.x-W/2,0,WW-W),ty=clamp(fp.y-H/2,0,WH-H),k=Math.min(1,dt*7);
  G.cam.x+=(tx-G.cam.x)*k;G.cam.y+=(ty-G.cam.y)*k;
  const f1=Math.min(1,dt*14);
  for(const o of G.pl){
    if(o.gone)continue;
    o.orb+=dt*2.4;o.castT-=dt;o.inv-=dt;o.ultCd=Math.max(0,o.ultCd-dt);
    if(o.swing){o.swing.t+=dt;if(o.swing.t>=o.swing.max)o.swing=null;}
    if(o.spin>0){o.spin-=dt;o.spinA+=dt*14;}
    if(o!==p&&o.tx!==undefined){o.x+=(o.tx-o.x)*f1;o.y+=(o.ty-o.y)*f1;}
  }
  for(const e of G.en){if(e.tx===undefined)continue;e.x+=(e.tx-e.x)*f1;e.y+=(e.ty-e.y)*f1;if(e.flash>0)e.flash-=dt;}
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
  if(!self){p.tx=a[0];p.ty=a[1];if(p.fresh){p.x=a[0];p.y=a[1];p.fresh=false;}p.face=a[9];p.moving=!!a[10];p.aim=a[11];p.orb=a[16];}
  if(self&&a[2]<p.hp-0.5)sfx('hurt');
  p.hp=a[2];p.maxhp=a[3];p.sh=a[4];p.inv=a[5]?0.12:0;
  if(self&&a[6]>p.castT+0.02)sfx(G.ch.atk);
  p.castT=a[6];p.ultCd=a[7];p.ultMax=a[8];
  p.spin=a[12];p.spinA=a[13];p.breath=a[14];p.barrage=a[15];p.down=!!a[17];
  p.swing=a[18]?{t:a[18][0],max:a[18][1],a:a[18][2],half:a[18][3]}:null;
}
// Werte aller Spieler + gemeinsame Karten (kommt nur, wenn sie sich geaendert haben)
function mpApplyStats(m){
  if(!G||!G.mp||G.mp.role!=='client')return;
  (m.ss||[]).forEach((s,i)=>{const q=G.pl[i];if(q&&s)q.s=s;});
  if(m.cd){
    G.picks=[];const agg={};
    for(const [id,tier,v] of m.cd){
      const a=ABIL.find(x=>x.id===id);if(!a)continue;
      G.picks.push({a,t:tier,v});
      if(!agg[id])agg[id]={a,n:0,t:0};agg[id].n++;agg[id].t=Math.max(agg[id].t,tier);
    }
    G.agg=Object.values(agg);
  }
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
  (m.pp||[]).forEach((a,i)=>{
    const q=G.pl[i];if(!q)return;
    if(!a){q.gone=true;return;}
    q.gone=false;
    mpUnpack(q,a,q===G.p);
  });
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
// Extras der anderen Spieler (Wirbel-Ring, Orbit-Kugeln); die Helden selbst zeichnet render.js
function drawP2Extras(){
  for(const q of G.pl){
    if(q===G.p||q.down||q.gone)continue;
    const s=q.s||{};
    if(q.spin>0){ctx.strokeStyle='rgba(220,240,255,0.55)';ctx.lineWidth=4;ctx.beginPath();ctx.arc(Math.round(q.x),Math.round(q.y-6),110,0,7);ctx.stroke();}
    if(s.orbit>0){
      const n=Math.ceil(s.orbit-1e-6);
      for(let i=0;i<n;i++){const a=q.orb+i*Math.PI*2/n,bx=q.x+Math.cos(a)*68,by=q.y-6+Math.sin(a)*68;sq(bx,by,16,'#000');sq(bx,by,12,'#4aa3ff');sq(bx,by,5,'#ffffff');}
    }
  }
}
// Oben links: Liste der Mitspieler (Name, Held, Lebensbalken)
function drawMpHud(){
  const m=G.mp;
  let row=0;
  for(const q of G.pl||[]){
    if(q===G.p||q.gone)continue;
    const x=12,y=12+row*34,w=170;row++;
    ctx.fillStyle='rgba(0,0,0,0.55)';ctx.fillRect(x,y,w+16,32);
    txt('P'+(q.idx+1)+' · '+chT(q.ch,'name'),x+8,y+3,11,mpCol(q.idx));
    bar(x+8,y+18,w,9,q.down?0:clamp(q.hp/Math.max(1,q.maxhp),0,1),'#d82a3c','#ff8a96');
    if(q.down)txt(mt('down'),x+8+w/2,y+17,9,'#fff','center');
  }
  if(G.p.down)txt(mt('downSelf'),W/2,300,26,'#ff6b6b','center');
  if(m.role==='client'&&m.hostSt!=='play')txt(mt('hostBusy'),W/2,130,22,'#ffd23f','center');
  if(G.mpMenu)txt(mt('liveNote'),W/2,100,16,'#cfc8dc','center');
}
