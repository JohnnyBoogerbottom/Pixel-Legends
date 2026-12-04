'use strict';
// ================= ZEICHNEN =================
function txt(s,x,y,size,col,align,shadow){
  const nb=(typeof FONT_NORMAL!=='undefined'&&FONT===FONT_NORMAL)?'bold ':'';
  ctx.font=nb+Math.round(size)+'px '+FONT;ctx.textAlign=align||'left';ctx.textBaseline='top';
  if('fontKerning' in ctx){ctx.fontKerning=nb?'auto':'none';}
  if('textRendering' in ctx){ctx.textRendering=nb?'auto':'optimizeSpeed';}
  x=Math.round(x);y=Math.round(y);
  if(shadow!==false){ctx.fillStyle='#000';ctx.fillText(s,x+1,y+1);}
  ctx.fillStyle=col;ctx.fillText(s,x,y);
}
function box(x,y,w,h,fill,border){
  ctx.fillStyle='#000';ctx.fillRect(x-2,y-2,w+4,h+4);
  ctx.fillStyle=border||'#6a5a7a';ctx.fillRect(x-1,y-1,w+2,h+2);
  ctx.fillStyle=fill;ctx.fillRect(x,y,w,h);
}
function bar(x,y,w,h,f,col,col2){
  box(x,y,w,h,'#1a1218','#3a2e40');
  const fw=Math.round((w-2)*clamp(f,0,1));
  if(fw>0){ctx.fillStyle=col;ctx.fillRect(x+1,y+1,fw,h-2);ctx.fillStyle=col2;ctx.fillRect(x+1,y+1,fw,Math.max(1,Math.floor(h/3)));}
}
function sq(x,y,s,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x-s/2),Math.round(y-s/2),s,s);}

function drawHero(){
  const p=G.p,C=G.ch,a=p.aim!==undefined?p.aim:aimAngle(),ca=Math.cos(a);
  if(Math.abs(ca)>0.12)p.face=ca>0?1:-1;
  const casting=p.castT>0||p.spin>0||p.breath>0||p.barrage>0;
  const fr=p.moving?((G.t*10)|0)%4:0,idle=p.moving?0:(((G.t*2.5)|0)%2);
  const cy=p.y-9-idle;
  if(p.inv>0&&((G.t*24)|0)%2&&p.hp>0)ctx.globalAlpha=0.45;
  // Waffe hinter dem Körper (Schwert)
  const hx=p.x+p.face*10,hy=p.y-6-idle;
  if(C.ov==='bow'){
    ctx.save();ctx.translate(Math.round(p.x+Math.cos(a)*16),Math.round(p.y-6+Math.sin(a)*16));ctx.rotate(a);
    ctx.drawImage(bowImg(),-5*2,-11*2,20,44);ctx.restore();
  }
  drawSpr(C.defs[casting?1:0],fr,p.x,cy,2,p.face);
  if(C.ov==='gun'){
    const big=C.atk==='cannon',flip=Math.cos(a)<0,fl=p.castT>0.1||p.barrage>0;
    ctx.save();ctx.translate(Math.round(hx),Math.round(hy+2));ctx.rotate(a);if(flip)ctx.scale(1,-1);
    if(fl)ctx.translate(-3,0);
    if(big){
      ctx.fillStyle='#000';ctx.fillRect(-6,-8,38,16);ctx.fillStyle='#3a3a46';ctx.fillRect(-4,-6,34,12);ctx.fillStyle='#6a6a7a';ctx.fillRect(-4,-6,34,4);
      ctx.fillStyle='#000';ctx.fillRect(26,-9,8,18);ctx.fillStyle='#55556a';ctx.fillRect(28,-7,4,14);ctx.fillStyle='#8a5a2a';ctx.fillRect(-8,-4,6,8);
      if(fl){ctx.fillStyle='#ff8a1c';ctx.fillRect(34,-6,8,12);ctx.fillStyle='#ffe34a';ctx.fillRect(34,-3,10,6);}
    }else{
      ctx.fillStyle='#000';ctx.fillRect(-1,-4,25,8);ctx.fillRect(1,2,8,10);
      ctx.fillStyle='#8a8a96';ctx.fillRect(0,-3,23,5);ctx.fillStyle='#d0d0dc';ctx.fillRect(0,-3,23,2);ctx.fillStyle='#7a4a22';ctx.fillRect(2,2,6,9);
      if(fl){ctx.fillStyle='#ff8a1c';ctx.fillRect(24,-4,6,8);ctx.fillStyle='#ffe34a';ctx.fillRect(24,-2,9,4);}
    }
    ctx.restore();
  }
  const SK=C.swScale||1;
  if(C.ov==='sword'){
    let sa=a-p.face*1.0,off=0;
    if(C.atk==='swing'&&p.swing){const u=p.swing.t/p.swing.max;sa=a-p.swing.half+2*p.swing.half*u;}
    else if(C.atk==='swing'&&p.spin>0)sa=p.spinA;
    else if(casting){sa=a;off=-6;}
    ctx.save();ctx.translate(Math.round(hx+Math.cos(sa)*off),Math.round(hy+Math.sin(sa)*off));ctx.rotate(sa+Math.PI/2);
    ctx.drawImage(swordImg(C.swordCol),-9*SK,-38*SK,18*SK,44*SK);ctx.restore();
    if(C.atk==='swing'&&p.swing){
      const u=p.swing.t/p.swing.max,a0=a-p.swing.half;
      for(let i=0;i<14;i++){
        const f=i/13,aa=a0+(2*p.swing.half*u)*f;
        ctx.globalAlpha=0.15+0.7*f*(1-u*0.6);
        for(const r of [64*SK,78*SK,92*SK]){sq(p.x+Math.cos(aa)*r,hy+Math.sin(aa)*r,(r===78*SK?8:5),'#eaf6ff');}
      }
      ctx.globalAlpha=1;
    }
  }
  ctx.globalAlpha=1;
  if(p.sh>0){ctx.strokeStyle='rgba(120,230,255,0.8)';ctx.lineWidth=3;ctx.beginPath();ctx.arc(Math.round(p.x),Math.round(cy+4),30,0,7);ctx.stroke();}
}
function drawEnemy(e){
  const d=e.def,cy=e.y-e.sc*3,fr=((G.t*(e.boss?5:7)+e.id)|0)%4,white=e.flash>0;
  let alpha=d.alpha||0;
  // Schatten
  ctx.fillStyle='rgba(0,0,0,0.32)';
  const sw=e.r*1.2,sy=Math.round(e.y+e.sc*8);ctx.fillRect(Math.round(e.x-sw),sy,Math.round(sw*2),Math.max(4,e.sc*2));
  if(e.el){const pu=0.5+0.5*Math.sin(G.t*6+e.id),col=e.el===1?'255,210,63':'255,70,70';ctx.fillStyle=`rgba(${col},${(0.16+0.12*pu).toFixed(2)})`;ctx.beginPath();ctx.ellipse(Math.round(e.x),sy+4,e.r*1.5,e.r*0.6,0,0,7);ctx.fill();ctx.strokeStyle=`rgba(${col},${(0.6+0.4*pu).toFixed(2)})`;ctx.lineWidth=3;ctx.stroke();}
  if(e.slowT>0){ctx.fillStyle='rgba(120,210,255,0.35)';ctx.fillRect(Math.round(e.x-sw-3),sy-2,Math.round(sw*2+6),Math.max(6,e.sc*2+4));}
  let sh=0;if(e.boss&&e.st===1)sh=((G.t*40)|0)%2?3:-3;
  drawSpr(d,fr,e.x+sh,cy+(d.alpha?Math.round(Math.sin(G.t*3+e.id)*3):0),e.sc,e.face,white,alpha);
  // (Frost-Markierung am Boden reicht)
  if(e.burnT>0){for(let i=0;i<3;i++){const fx=e.x+Math.sin(G.t*9+i*2+e.id)*e.r*0.5,fy=cy-e.r*0.4-((G.t*40+i*9)%18);sq(fx,fy,4,i%2?'#ffe34a':'#ff6a1c');}}
  if(e.st===1&&(e.k==='c'||e.boss)){txt('!',e.x,cy-e.r-26,22,'#ff3b3b','center');}
}
function drawEnemyBar(e){
  const w=e.boss?Math.round(e.r*1.7):Math.max(28,Math.round(e.r*1.7)),h=e.boss?8:5;
  const x=Math.round(e.x-w/2),y=Math.round(e.y-e.sc*3-13*e.sc);
  const f=clamp(e.hp/e.maxhp,0,1);
  ctx.fillStyle='#000';ctx.fillRect(x-2,y-2,w+4,h+4);
  ctx.fillStyle='#401018';ctx.fillRect(x,y,w,h);
  ctx.fillStyle=f>0.5?'#58d048':f>0.25?'#f0c030':'#e84040';ctx.fillRect(x,y,Math.round(w*f),h);
  ctx.fillStyle='rgba(255,255,255,0.3)';ctx.fillRect(x,y,Math.round(w*f),Math.max(1,h>>2));
  if(e.el)txt('★',x+w/2,y-17,14,e.el===1?'#ffd23f':'#ff5a5a','center');
}
function drawTree(tr){
  const p=G.p,under=p.y<tr.b&&p.y>tr.b-100&&Math.abs(p.x-tr.cx)<46;
  if(under)ctx.globalAlpha=0.6;
  ctx.drawImage(tr.c,tr.ox,tr.oy);
  if(under)ctx.globalAlpha=1;
}
function drawProj(b){
  if(b.kind==='bullet'){
    ctx.save();ctx.translate(Math.round(b.x),Math.round(b.y));ctx.rotate(b.a);
    ctx.fillStyle='rgba(255,226,120,0.35)';ctx.fillRect(-22,-2,20,4);
    ctx.fillStyle='#000';ctx.fillRect(-5,-4,12,8);ctx.fillStyle='#ffd23f';ctx.fillRect(-4,-3,10,6);ctx.fillStyle='#fff6b0';ctx.fillRect(-2,-2,6,2);
    ctx.restore();
  }else if(b.kind==='cannon'){
    ctx.fillStyle='rgba(60,60,70,0.35)';for(let i=1;i<=3;i++)sq(b.x-b.vx*0.025*i,b.y-b.vy*0.025*i,16-i*3,'rgba(90,90,100,0.4)');
    sq(b.x,b.y,24,'#000');sq(b.x,b.y,20,'#2a2a34');sq(b.x,b.y,14,'#4a4a58');sq(b.x-3,b.y-3,5,'#8a8a9a');
  }else if(b.kind==='boomerang'){
    ctx.save();ctx.translate(Math.round(b.x),Math.round(b.y));ctx.rotate(b.rot||0);
    ctx.fillStyle='#000';ctx.fillRect(-16,-16,32,10);ctx.fillRect(-16,-16,10,32);
    ctx.fillStyle='#c8873a';ctx.fillRect(-14,-14,28,6);ctx.fillRect(-14,-14,6,28);
    ctx.fillStyle='#f0b868';ctx.fillRect(-14,-14,28,2);ctx.fillRect(-14,-14,2,28);
    ctx.restore();
  }else if(b.kind==='dagger'){
    ctx.save();ctx.translate(Math.round(b.x),Math.round(b.y));ctx.rotate(b.a);
    ctx.fillStyle='#000';ctx.fillRect(-9,-4,20,8);ctx.fillStyle='#d8dce8';ctx.fillRect(-3,-2,14,4);ctx.fillStyle='#fff';ctx.fillRect(-3,-2,14,1);ctx.fillStyle='#6a3a1a';ctx.fillRect(-8,-2,5,4);ctx.fillStyle='#c8a04a';ctx.fillRect(-4,-4,2,8);
    ctx.restore();
  }else if(b.kind==='arrow'){
    ctx.save();ctx.translate(Math.round(b.x),Math.round(b.y));ctx.rotate(b.a);
    ctx.fillStyle='#000';ctx.fillRect(-14,-3,28,6);
    ctx.fillStyle=b.burn?'#ff8a1c':'#a8743a';ctx.fillRect(-12,-1,22,2);
    ctx.fillStyle='#e8e8f0';ctx.fillRect(10,-3,6,6);ctx.fillStyle='#fff';ctx.fillRect(12,-1,4,2);
    ctx.fillStyle='#d8503a';ctx.fillRect(-13,-3,4,2);ctx.fillRect(-13,1,4,2);
    ctx.restore();
  }else if(b.kind==='wave'){
    ctx.save();ctx.translate(Math.round(b.x),Math.round(b.y));ctx.rotate(b.a);
    ctx.fillStyle='#000';ctx.fillRect(-4,-16,10,32);ctx.fillStyle='#bfe8ff';ctx.fillRect(-2,-14,6,28);ctx.fillStyle='#fff';ctx.fillRect(0,-9,3,18);
    ctx.restore();
  }else{
    const fire=b.kind==='fire',c1=fire?'#ff8a1c':'#4aa3ff',c2=fire?'#ffe34a':'#bfe8ff',c3=fire?'#a8300a':'#27489a';
    for(let i=1;i<=3;i++){ctx.globalAlpha=0.35-i*0.08;sq(b.x-b.vx*0.02*i,b.y-b.vy*0.02*i,14-i*3,c1);}
    ctx.globalAlpha=1;sq(b.x,b.y,18,'#000');sq(b.x,b.y,14,c3);sq(b.x,b.y,10,c1);sq(b.x,b.y,5,c2);
  }
}
function drawFx(f){
  const u=f.life/f.max;
  if(f.t==='ring'){ctx.strokeStyle=`rgba(${f.c},${(u*0.9).toFixed(2)})`;ctx.lineWidth=5;ctx.beginPath();ctx.arc(Math.round(f.x),Math.round(f.y),Math.max(1,f.r*(1-u*0.5)),0,7);ctx.stroke();ctx.fillStyle=`rgba(${f.c},${(u*0.18).toFixed(2)})`;ctx.fill();}
  else if(f.t==='p'){ctx.globalAlpha=Math.min(1,u*1.5);sq(f.x,f.y,Math.round(f.r),f.c);ctx.globalAlpha=1;}
  else if(f.t==='bolt'){
    ctx.strokeStyle='#fff27a';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(f.x,f.y);
    for(let i=1;i<5;i++){const k=i/5;ctx.lineTo(f.x+(f.x2-f.x)*k+rnd(-8,8),f.y+(f.y2-f.y)*k+rnd(-8,8));}
    ctx.lineTo(f.x2,f.y2);ctx.stroke();
  }
}
function drawDmgNums(){
  for(const f of G.fx){
    if(f.t!=='txt')continue;
    const u=f.life/f.max;ctx.globalAlpha=clamp(u*1.8-0.1,0,1);
    const big=f.c==='#ffd23f';
    txt(String(f.txt),Math.round(f.x),Math.round(f.y),big?16:12,f.c,'center');
  }
  ctx.globalAlpha=1;
}
function drawPickup(k){
  const by=Math.round(Math.sin(G.t*5+k.x)*2);
  if(k.type==='coin'){const x=Math.round(k.x),y=Math.round(k.y)+by,fl=((G.t*6+k.x)|0)%2;
    ctx.fillStyle='#000';ctx.fillRect(x-6,y-6,12,12);ctx.fillStyle='#e0a800';ctx.fillRect(x-5,y-5,10,10);ctx.fillStyle='#ffd23f';ctx.fillRect(x-4,y-4,fl?5:8,8);ctx.fillStyle='#fff3a0';ctx.fillRect(x-3,y-3,2,2);}
  else if(k.type==='heart'){const x=Math.round(k.x),y=Math.round(k.y)+by,P=['.##.##.','#######','#######','.#####.','..###..','...#...'];
    P.forEach((r,j)=>{for(let i=0;i<7;i++)if(r[i]==='#'){ctx.fillStyle='#000';ctx.fillRect(x-7+i*2-1,y-6+j*2-1,4,4);}});
    P.forEach((r,j)=>{for(let i=0;i<7;i++)if(r[i]==='#'){ctx.fillStyle='#e0243c';ctx.fillRect(x-7+i*2,y-6+j*2,2,2);}});
    ctx.fillStyle='#ff9aa8';ctx.fillRect(x-5,y-4,2,2);}
  else{const x=Math.round(k.x),y=Math.round(k.y)+by;
    ctx.fillStyle='#000';ctx.fillRect(x-5,y-2,10,4);ctx.fillRect(x-2,y-5,4,10);ctx.fillRect(x-4,y-4,8,8);
    ctx.fillStyle='#1fa8e0';ctx.fillRect(x-3,y-3,6,6);ctx.fillStyle='#8be8ff';ctx.fillRect(x-2,y-2,3,3);}
}
const MERCH={key:'merchant',dr:'human',pal:{skin:'#f1c9a0',cloth:'#7a3a8a',cloth2:'#4a2058',hat:'#5a2a78',beard:'#e6e6ee',eye:'#111'}};
function drawShopKeeper(){
  const S=SHOP,cx=S.x+S.w/2,idle=((G.t*2)|0)%2;
  drawSpr(MERCH,0,cx,S.y+58-idle,2,1);
  ctx.drawImage(BG,S.x,S.y,S.w,30,S.x,S.y,S.w,30);
  ctx.drawImage(BG,S.x,S.y+S.h-24,S.w,24,S.x,S.y+S.h-24,S.w,24);
}
function drawWorld(){
  const c=G.cam,sx=G.shake>0?rnd(-G.shake,G.shake)*0.5:0,sy=G.shake>0?rnd(-G.shake,G.shake)*0.5:0;
  const cx=Math.round(c.x+sx),cyy=Math.round(c.y+sy);
  ctx.drawImage(BG,cx,cyy,W,H,0,0,W,H);
  ctx.save();ctx.translate(-cx,-cyy);
  for(const m of G.sched){
    const u=1-m.t/m.max;
    ctx.fillStyle=`rgba(255,60,30,${0.12+0.1*u})`;ctx.beginPath();ctx.arc(m.x,m.y,m.r,0,7);ctx.fill();
    ctx.strokeStyle='rgba(255,80,40,0.9)';ctx.lineWidth=3;ctx.beginPath();ctx.arc(m.x,m.y,m.r*(0.3+0.7*u),0,7);ctx.stroke();
    ctx.beginPath();ctx.arc(m.x,m.y,m.r,0,7);ctx.stroke();
    if(m.t<0.35){const fy=-(m.t/0.35)*320;sq(m.x,m.y+fy,22,'#000');sq(m.x,m.y+fy,18,'#ff6a1c');sq(m.x,m.y+fy,9,'#ffe34a');}
  }
  for(const f of G.fx)if(f.t==='ring')drawFx(f);
  for(const k of G.pk)if(k.x>cx-20&&k.x<cx+W+20&&k.y>cyy-20&&k.y<cyy+H+20)drawPickup(k);
  const list=[];
  for(const e of G.en)if(e.x>cx-160&&e.x<cx+W+160&&e.y>cyy-200&&e.y<cyy+H+200)list.push({y:e.y,e});
  list.push({y:G.p.y,hero:true});if(G.pl)for(const q of G.pl)if(q!==G.p&&!q.down&&!q.gone)list.push({y:q.y,hero:true,two:q});
  for(const tr of TREES)if(tr.ox>cx-100&&tr.ox<cx+W&&tr.oy>cyy-110&&tr.oy<cyy+H)list.push({y:tr.b,tree:tr});
  for(const b of G.pr)list.push({y:b.y+28,pr:b});
  for(const b of G.eb)list.push({y:b.y+28,eb:b});
  list.push({y:SHOP.y+SHOP.h-28,shop:true});
  list.sort((a,b)=>a.y-b.y);
  const p=G.p;
  ctx.fillStyle='rgba(0,0,0,0.32)';ctx.fillRect(Math.round(p.x-16),Math.round(p.y+14),32,6);
  for(const o of list){if(o.hero){if(o.two){asP(o.two,drawHero);txt('P'+(o.two.idx+1),o.two.x,o.two.y-52,12,mpCol(o.two.idx),'center');}else if(p.hp>0&&!p.down)drawHero();}else if(o.shop)drawShopKeeper();else if(o.tree)drawTree(o.tree);else if(o.pr)drawProj(o.pr);else if(o.eb)drawEBul(o.eb);else drawEnemy(o.e);}
  drawDying(cx,cyy);if(G.pl)drawP2Extras();
  // Spin & Klingen
  if(p.spin>0){
    for(let i=0;i<4;i++){const a=p.spinA+i*Math.PI/2;ctx.save();ctx.translate(Math.round(p.x+Math.cos(a)*110),Math.round(p.y-6+Math.sin(a)*110));ctx.rotate(a+Math.PI/2+Math.PI);ctx.drawImage(swordImg(G.ch.swordCol||['#e6eaf2','#fff']),-9,-22,18,44);ctx.restore();}
  }
  if(p.s.orbit>0){
    const n=Math.ceil(p.s.orbit-1e-6);
    for(let i=0;i<n;i++){const a=p.orb+i*Math.PI*2/n,bx=p.x+Math.cos(a)*68,by=p.y-6+Math.sin(a)*68;
      ctx.save();ctx.translate(Math.round(bx),Math.round(by));ctx.rotate(a+Math.PI);ctx.drawImage(swordImg(['#4de1ff','#fff']),-5,-12,10,24);ctx.restore();}
  }
  for(const e of G.en)if(e.x>cx-160&&e.x<cx+W+160&&e.y>cyy-200&&e.y<cyy+H+200)drawEnemyBar(e);
  // (Geschosse werden in der Tiefenliste weiter oben gezeichnet, damit sie unter Baumkronen fliegen)
  function drawEBul(b){
    if(b.hm){const bl=((G.t*8)|0)%2;sq(b.x,b.y,18,'#000');sq(b.x,b.y,14,'#5a1a8a');sq(b.x,b.y,10,bl?'#d86bff':'#b04dff');sq(b.x,b.y,4,'#fff');sq(b.x-b.vx*0.03,b.y-b.vy*0.03,8,'rgba(176,77,255,0.5)');}
    else{sq(b.x,b.y,16,'#000');sq(b.x,b.y,12,'#8a1030');sq(b.x,b.y,8,'#ff4d6a');sq(b.x,b.y,3,'#fff');}
  }
  for(const f of G.fx)if(f.t!=='ring'&&f.t!=='txt')drawFx(f);
  drawDmgNums();
  {const S=SHOP,mx2=S.x+S.w/2;
   txt(t('shopName'),mx2,S.y-20,15,'#ffd23f','center');
   if(nearShop()){ctx.fillStyle='rgba(0,0,0,0.7)';ctx.fillRect(Math.round(mx2-95),S.y-52,190,26);txt(t(G.mode==='sandbox'?'sbShop':'shopPrompt'),mx2,S.y-48,16,((G.t*3)|0)%2?'#ffd23f':'#ffffff','center');}}
  ctx.restore();
}

// ================= HUD =================
function drawHUD(){
  const p=G.p,s=p.s,C=G.ch,top=H-92;
  // Bodenleiste
  ctx.fillStyle='#000';ctx.fillRect(0,top-4,W,96);
  ctx.fillStyle='#2a2030';ctx.fillRect(0,top-2,W,94);ctx.fillStyle='#4a3c58';ctx.fillRect(0,top-2,W,3);ctx.fillStyle='#1a1220';ctx.fillRect(0,top+1,W,2);
  // Porträt
  box(14,top+8,72,72,'#3a4a3a','#8a7a5a');drawSpr(C.defs[0],0,50,top+42,2,1);
  // HP
  const hx=102,hw=390;
  bar(hx,top+8,hw,28,p.hp/p.maxhp,'#d82a3c','#ff8a96');
  if(p.sh>0)bar(hx,top+38,hw,6,p.sh/Math.max(1,s.shield),'#2ab8e0','#a0f0ff');
  txt(t('hp')+'  '+Math.max(0,Math.ceil(p.hp))+' / '+p.maxhp,hx+hw/2,top+14,16,'#fff','center');
  // XP
  bar(hx,top+50,hw,16,G.xp/G.xpNeed,'#2a90e0','#8be8ff');
  txt(t('lv')+' '+G.level+'   '+t('xp')+' '+Math.floor(G.xp)+' / '+G.xpNeed,hx+hw/2,top+51,12,'#fff','center');
  txt(t('hudCoins')+' '+Math.floor(G.runCoins)+'   '+t('hudKills')+' '+G.kills,hx,top+72,12,'#ffd23f');
  // Stats
  const sx=520,cells=[
   [t('sDmg'),Math.round(C.dmg*s.dmgMul)],[t('sSpd'),fmt(+(s.asMul/C.interval).toFixed(2))+'/s'],[t('sRun'),Math.round(C.speed*s.mvMul)],
   [t('sCrit'),Math.round(s.crit*100)+'%'],[t('sCritD'),'x'+fmt(+s.critd.toFixed(2))],[t('sArmor'),Math.round(s.armor*100)+'%'],
   [t('sRegen'),'+'+fmt(+s.regen.toFixed(1))+(LANG==='en'?'/wave':'/Welle')],[t('sRange'),Math.round(C.range*(1+s.range))],[t('sDodge'),Math.round(s.dodge*100)+'%']];
  box(sx-8,top+6,420,76,'#241a2c','#4a3c58');
  cells.forEach((c,i)=>{const cx=sx+(i%3)*136,cy=top+11+Math.floor(i/3)*23;txt(c[0],cx,cy,10,'#9a8fb0');txt(String(c[1]),cx,cy+10,13,'#ffffff');});
  // Ult
  const ux=976;
  box(ux,top+10,68,68,'#241a2c',p.ultCd<=0?'#ffd23f':'#6a5a7a');
  ctx.drawImage(iconCanvas(ULT_ICON[C.ult]),ux+4,top+14,60,60);
  if(p.ultCd>0){ctx.fillStyle='rgba(0,0,0,0.65)';const hh=Math.round(68*clamp(p.ultCd/p.ultMax,0,1));ctx.fillRect(ux,top+10,68,hh);txt(Math.ceil(p.ultCd)+'s',ux+34,top+34,22,'#fff','center');}
  txt(t('ultKey'),ux+82,top+12,11,'#9a8fb0');
  txt(chT(C,'ultName').toUpperCase(),ux+82,top+28,16,p.ultCd<=0?'#ffd23f':'#cfc8dc');
  txt(p.ultCd<=0?t('ready'):t('charging'),ux+82,top+50,14,p.ultCd<=0?'#7dff8a':'#ff8a8a');
  txt(t('cooldown')+' '+fmt(+ultCooldown().toFixed(1))+'s',ux+82,top+68,11,'#9a8fb0');
  // Oben: Welle
  const wt=G.mode==='sandbox'?t('waveSb',G.wave):G.mode==='bossrush'?t('brWave',G.wave,BOSS.length):G.mode==='campaign'?t('waveOf',G.wave,campLen()):(G.wave>CAMPAIGN_WAVES?t('waveBuff',G.wave):t('waveEnd',G.wave));
  box(W/2-130,10,260,44,'#241a2c','#6a5a7a');
  txt(wt,W/2,15,18,'#fff','center');txt(t('enemies')+(G.en.length+G.q.length),W/2,36,13,'#cfc8dc','center');
  txt(t('stSeed')+': '+G.seed+'   ·   '+thName(),W/2,top-22,12,'#b8b0d0','center');
  if(G.mode==='sandbox')txt(t('sbHint')+(G.sb&&G.sb.god?'  ·  '+t('sbGod'):''),12,top-22,12,'#7dff8a');
  // Münzen
  box(W-212,10,200,26,'#241a2c','#6a5a7a');sq(W-196,23,12,'#e0a800');sq(W-196,23,8,'#ffd23f');
  txt(String(Math.floor(save.coins)),W-182,16,15,'#ffd23f');
  // Minimap
  const mx=W-212,my=44;box(mx,my,200,150,'#000','#6a5a7a');ctx.drawImage(MINI,mx,my);
  ctx.fillStyle='rgba(255,255,255,0.7)';ctx.strokeStyle='#fff';ctx.lineWidth=1;ctx.strokeRect(mx+G.cam.x/WW*200+0.5,my+G.cam.y/WH*150+0.5,W/WW*200,H/WH*150);
  for(const e of G.en){ctx.fillStyle=e.boss?'#ff2a4a':e.el?'#ffd23f':'#ff5a5a';const z=e.boss?6:e.el?4:2;ctx.fillRect(mx+e.x/WW*200-z/2,my+e.y/WH*150-z/2,z,z);}
  ctx.fillStyle='#fff';ctx.fillRect(mx+p.x/WW*200-2,my+p.y/WH*150-2,4,4);
  ctx.fillStyle='#ffd23f';ctx.fillRect(mx+(SHOP.x+SHOP.w/2)/WW*200-3,my+(SHOP.y+SHOP.h/2)/WH*150-3,6,6);
  {const rdy=G.agg.some(g=>g.n>=cardMax());txt(t('craftHint'),W-12,my+158,13,rdy&&((G.t*3)|0)%2?'#ffd23f':rdy?'#fff':'#8a8aa8','right');}
  // Fähigkeiten
  G.agg.forEach((g,i)=>{
    const x=12+(i%12)*36,y=12+Math.floor(i/12)*36;
    ctx.fillStyle='#000';ctx.fillRect(x-2,y-2,34,34);ctx.fillStyle=rc(g.t);ctx.fillRect(x-1,y-1,32,32);ctx.fillStyle='#241a2c';ctx.fillRect(x+1,y+1,28,28);
    ctx.drawImage(iconCanvas(g.a.id),x+1,y+1,28,28);
    if(g.n>1)txt((g.n>=cardMax()?'MAX':'x'+g.n),x+30,y+19,11,g.n>=cardMax()?'#ffd23f':'#fff','right');
  });
  // Bossleiste
  const boss=G.en.find(e=>e.boss);
  if(boss){
    const bw=520,bx=W/2-bw/2;
    bar(bx,64,bw,18,boss.hp/boss.maxhp,boss.mini?'#d8741a':'#c0182a',boss.mini?'#ffc27a':'#ff7a8a');
    txt(enName(boss.def).toUpperCase(),W/2,66,14,'#fff','center');
  }
  // Banner
  if(G.banner){
    const b=G.banner,u=b.life/b.max,a=clamp(Math.min(u*4,(1-u)*6),0,1);
    ctx.globalAlpha=a;
    ctx.fillStyle='rgba(0,0,0,0.55)';ctx.fillRect(0,170,W,92);
    txt(b.t,W/2,182,40,'#ffd23f','center');txt(b.s||'',W/2,230,18,'#fff','center');
    ctx.globalAlpha=1;
  }
  if(p.hp<p.maxhp*0.3){ctx.fillStyle=`rgba(200,0,0,${(0.08+0.06*Math.sin(G.t*6)).toFixed(3)})`;ctx.fillRect(0,0,W,top-4);}
}
function drawReticle(){
  const x=Math.round(mouse.x),y=Math.round(mouse.y),ready=G.p.ultCd<=0;
  for(const pass of [0,1]){
    const o=pass?0:2,col=pass?(ready?'#ffd23f':'#ffffff'):'#000';
    ctx.fillStyle=col;
    for(let i=0;i<16;i++){const a=i*Math.PI/8;ctx.fillRect(Math.round(x+Math.cos(a)*14)-1+o,Math.round(y+Math.sin(a)*14)-1+o,3,3);}
    ctx.fillRect(x-1+o,y-30+o,3,10);ctx.fillRect(x-1+o,y+21+o,3,10);ctx.fillRect(x-30+o,y-1+o,10,3);ctx.fillRect(x+21+o,y-1+o,10,3);
    ctx.fillRect(x-1+o,y-1+o,3,3);
  }
  ctx.fillStyle='#ff3b3b';ctx.fillRect(x,y,1,1);
}
// 1 Sekunde Level-Up-Animation (vor der Kartenauswahl)
function drawLevelAnim(){
  const a=G.anim;if(!a)return;
  const u=clamp(a.t/a.max,0,1),p=G.p,px=Math.round(p.x-G.cam.x),py=Math.round(p.y-G.cam.y-8);
  const fade=u<0.12?u/0.12:u>0.88?(1-u)/0.12:1,boss=a.kind===2;
  const c1=boss?'#ff8a3c':'#ffd23f',c2=boss?'#ffe0a0':'#ffffff';
  ctx.fillStyle=`rgba(10,5,30,${(0.45*fade).toFixed(2)})`;ctx.fillRect(0,0,W,H-96);
  // Ringe aus Pixeln
  for(let k=0;k<3;k++){
    const r=u*1.5-k*0.28;if(r<=0||r>=1)continue;
    ctx.globalAlpha=1-r;const rad=r*300;
    for(let i=0;i<48;i++){const an=i*Math.PI/24;sq(px+Math.cos(an)*rad,py+Math.sin(an)*rad,k===0?8:6,k%2?c2:c1);}
  }
  // Strahlen
  for(let i=0;i<12;i++){
    const an=i*Math.PI/6+u*1.2;
    for(let j=0;j<5;j++){const r=u*380-j*26;if(r<30)continue;ctx.globalAlpha=clamp((1-u)*(1-j*0.18),0,1);sq(px+Math.cos(an)*r,py+Math.sin(an)*r,j===0?8:5,j%2?c1:c2);}
  }
  // aufsteigende Funken
  for(let i=0;i<18;i++){
    const sx=px+Math.sin(i*12.9)*90,sy=py+20-((u*(120+(i%5)*40)+i*13)%220);
    ctx.globalAlpha=fade*0.9;sq(sx,sy,i%3?4:6,i%2?c1:c2);
  }
  ctx.globalAlpha=1;
  // Text
  const pop=Math.min(1,u*4),size=Math.round(20+24*pop);
  txt(boss?t('bossReward'):a.kind===1?t('miniReward'):t('lvl',a.lvl),W/2,230-Math.round(size/2),size,c1,'center');
  // Karte dreht sich
  if(u>0.3){
    const f=(u-0.3)/0.7,cw=Math.max(6,Math.round(104*Math.abs(Math.cos(f*Math.PI*2.5)))),ch=136,cy=330+Math.round((1-Math.min(1,f*2))*40);
    box(Math.round(W/2-cw/2),cy,cw,ch,'#2a2160',c1);
    if(cw>50){txt('?',W/2,cy+ch/2-18,40,c2,'center');}
  }
}
function render(){
  ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);
  if(!G){return;}
  drawWorld();drawHUD();if(G.mp)drawMpHud();
  if(G.state==='lvlanim')drawLevelAnim();
  if(G.state==='play')drawReticle();
}
