'use strict';
// ================= KARTE =================
const OBS=[],GRID={},CS=128,TREES=[];
let BG=null,MINI=null,SHOP=null,TH=null;const POOLS=[];
const nearShop=()=>{const p=G.p,cx=clamp(p.x,SHOP.x,SHOP.x+SHOP.w),cy=clamp(p.y,SHOP.y,SHOP.y+SHOP.h);return Math.hypot(p.x-cx,p.y-cy)<100;};
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}

const SEEDCH='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function randomSeed(){let s='';for(let i=0;i<8;i++)s+=SEEDCH[Math.floor(Math.random()*SEEDCH.length)];return s.slice(0,4)+'-'+s.slice(4);}
function normSeed(s){s=String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,12);return s.length===8?s.slice(0,4)+'-'+s.slice(4):s;}
function seedHash(s){let h=2166136261;const k=s.replace(/-/g,'');for(let i=0;i<k.length;i++){h^=k.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
let MR=Math.random;

// Welt aus Seed: Theme, Mauern, Objekte (alles deterministisch)
function buildWorld(seed){
  const R=mulberry32(seedHash(normSeed(seed)||'PIXEL')),rr=(a,b)=>a+R()*(b-a);
  TH=THEMES[Math.floor(R()*THEMES.length)];
  OBS.length=0;POOLS.length=0;TREES.length=0;for(const k in GRID)delete GRID[k];
  const rect=(x,y,w,h,t)=>{const o={x:Math.round(x),y:Math.round(y),w:Math.round(w),h:Math.round(h),t};OBS.push(o);return o;};
  const BW=64;
  rect(0,0,WW,BW,'wall');rect(0,WH-BW,WW,BW,'wall');rect(0,BW,BW,WH-2*BW,'wall');rect(WW-BW,BW,BW,WH-2*BW,'wall');
  SHOP=rect(WW/2-64,WH/2-220,128,96,'shop');
  const free=(x,y,w,h,m)=>{
    if(x<BW+40||y<BW+40||x+w>WW-BW-40||y+h>WH-BW-40)return false;
    const cx=WW/2,cy=WH/2;if(x+w>cx-280&&x<cx+280&&y+h>cy-280&&y<cy+280)return false;
    for(const o of OBS)if(x<o.x+o.w+m&&x+w>o.x-m&&y<o.y+o.h+m&&y+h>o.y-m)return false;
    for(const o of POOLS)if(x<o.x+o.w+m&&x+w>o.x-m&&y<o.y+o.h+m&&y+h>o.y-m)return false;
    return true;
  };
  // Teiche / Lavaseen (nur Deko, nicht solid)
  for(let i=0,t=0;i<TH.pool.n&&t<200;t++){
    const w=Math.round(rr(150,260)),h=Math.round(rr(90,150)),x=rr(150,WW-150-w),y=rr(150,WH-150-h);
    if(free(x,y,w,h,20)){POOLS.push({x:Math.round(x),y:Math.round(y),w,h});i++;}
  }
  // Mauern (mit Luecken)
  let placed=0,tries=0;
  while(placed<TH.walls&&tries++<500){
    const hor=R()<0.5,L=rr(180,460),x=rr(150,WW-150),y=rr(150,WH-150);
    const w=hor?L:32,h=hor?32:L;
    if(!free(x,y,w,h,70))continue;
    if(L>300){const g=rr(L*0.35,L*0.65);
      if(hor){rect(x,y,g-35,32,'wall');rect(x+g+35,y,L-g-35,32,'wall');}
      else{rect(x,y,32,g-35,'wall');rect(x,y+g+35,32,L-g-35,'wall');}
    }else rect(x,y,w,h,'wall');
    placed++;
  }
  // Kisten-Gruppen
  for(let c=0;c<TH.crates;c++){
    let bx=0,by=0,ok=false;
    for(let t=0;t<40&&!ok;t++){bx=rr(150,WW-300);by=rr(150,WH-250);ok=free(bx,by,150,110,30);}
    if(!ok)continue;
    const n=2+Math.floor(R()*4),used={};
    for(let i=0;i<n;i++){const gx=Math.floor(R()*3),gy=Math.floor(R()*2),k=gx+','+gy;if(used[k])continue;used[k]=1;rect(bx+gx*40,by+gy*40,36,36,'crate');}
  }
  // Theme-Objekte (Baeume, Kakteen, Lavafelsen, Teiche ...)
  for(const [type,n] of TH.objs){
    const sz=OBJSZ[type];
    for(let i=0,t=0;i<n&&t<n*14;t++){
      let w=sz[0],h=sz[1];
      const x=rr(150,WW-150-w),y=rr(150,WH-150-h);
      if(free(x,y,w,h,sz[2])){rect(x,y,w,h,type);i++;}
    }
  }
  for(const o of OBS){
    for(let gx=Math.floor(o.x/CS);gx<=Math.floor((o.x+o.w)/CS);gx++)for(let gy=Math.floor(o.y/CS);gy<=Math.floor((o.y+o.h)/CS);gy++){
      const k=gx+','+gy;(GRID[k]||(GRID[k]=[])).push(o);}
  }
  renderBG(R);
}
function obsNear(x,y,r){
  const out=[];
  for(let gx=Math.floor((x-r)/CS);gx<=Math.floor((x+r)/CS);gx++)for(let gy=Math.floor((y-r)/CS);gy<=Math.floor((y+r)/CS);gy++){
    const l=GRID[gx+','+gy];if(l)for(const o of l)if(out.indexOf(o)<0)out.push(o);
  }
  return out;
}
function hitSolid(x,y,r){
  for(const o of obsNear(x,y,r)){
    const cx=clamp(x,o.x,o.x+o.w),cy=clamp(y,o.y,o.y+o.h),dx=x-cx,dy=y-cy;
    if(dx*dx+dy*dy<r*r)return true;
  }
  return false;
}
// ---------- Wasser: Teiche/Lavaseen sind für den Spieler (ohne Wasserstiefel) und Bodengegner nicht begehbar ----------
// Schwebende Gegner (Geister, Fledermäuse, Vögel, Drachen ...) fliegen darüber. Geschosse sind vom Wasser nie betroffen. Bosse ignorieren Wasser (wie Mauern).
const FLYDR={ghost:1,bat:1,bird:1,dragon:1,eye:1,kraken:1};
const isFlyer=d=>!!(d&&FLYDR[d.dr]);
const canCrossWater=e=>e===G.p?!!(G.p.s&&G.p.s.water>0):isFlyer(e.def);
function pondAt(x,y,r){
  r=r||0;
  for(const p of POOLS){
    const A=p.w/2*0.92+r*0.6,B=p.h/2*0.92+r*0.6,dx=x-(p.x+p.w/2),dy=y-(p.y+p.h/2);
    if(dx*dx/(A*A)+dy*dy/(B*B)<1)return p;
  }
  return null;
}
function pondPush(e,rad){
  const p=pondAt(e.x,e.y,rad);if(!p)return;
  const A=p.w/2*0.92+rad*0.6,B=p.h/2*0.92+rad*0.6,cx=p.x+p.w/2,cy=p.y+p.h/2,dx=e.x-cx,dy=e.y-cy,n=Math.sqrt(dx*dx/(A*A)+dy*dy/(B*B));
  if(n<0.0001){e.y=cy-B-1;return;}
  e.x=cx+dx/n*1.005;e.y=cy+dy/n*1.005;
}
// Baum/Tanne als eigenes Bild (wird in render.js nach Tiefe sortiert gezeichnet: wer dahinter steht oder darüber fliegt, liegt UNTER der Krone)
function treeSpr(fn,o){
  const c=mkCanvas(100,110),g=c.getContext('2d'),mid=o.x+o.w/2,b=o.y+o.h;
  g.imageSmoothingEnabled=false;
  fn(g,{x:50-o.w/2,y:105-o.h,w:o.w,h:o.h,t:o.t});
  TREES.push({c,ox:Math.round(mid-50),oy:Math.round(b-105),b,cx:mid});
}
function resolveCircle(e,rad){
  if(POOLS.length&&G&&!canCrossWater(e))pondPush(e,rad);
  resolveWalls(e,rad);
}
function resolveWalls(e,rad){
  for(const o of obsNear(e.x,e.y,rad)){
    const cx=clamp(e.x,o.x,o.x+o.w),cy=clamp(e.y,o.y,o.y+o.h),dx=e.x-cx,dy=e.y-cy,d2=dx*dx+dy*dy;
    if(d2>=rad*rad)continue;
    if(d2>0.0001){const d=Math.sqrt(d2),push=rad-d;e.x+=dx/d*push;e.y+=dy/d*push;}
    else{
      const l=e.x-o.x,r=o.x+o.w-e.x,t=e.y-o.y,b=o.y+o.h-e.y,m=Math.min(l,r,t,b);
      if(m===l)e.x=o.x-rad;else if(m===r)e.x=o.x+o.w+rad;else if(m===t)e.y=o.y-rad;else e.y=o.y+o.h+rad;
    }
  }
}

// ---------- Hintergrund: Boden, Details, Teiche, Platz, Objekte ----------
function drawPool(x,p){
  const cx=p.x+p.w/2,cy=p.y+p.h/2,a=p.w/2,b=p.h/2,c=TH.pool.c,gl=TH.pool.glow;
  for(let yy=p.y-16;yy<p.y+p.h+16;yy+=8)for(let xx=p.x-16;xx<p.x+p.w+16;xx+=8){
    const nx=(xx+4-cx)/a,ny=(yy+4-cy)/b,d=nx*nx+ny*ny+(MR()-0.5)*0.14;
    if(gl&&d>=1&&d<1.7)PX(x,'rgba(255,106,28,0.14)',xx-4,yy-4,16,16);
    if(d<1)PX(x,c[0],xx,yy,8,8);
    if(d<0.72){PX(x,c[1],xx,yy,8,8);if(d<0.5&&MR()<0.1)PX(x,c[2],xx,yy+2,6,2);if(!gl&&d<0.6&&MR()<0.03)PX(x,'#4a8a3a',xx,yy,8,6);}
  }
}
function drawDetails(x,kind,n,cols){
  for(let i=0;i<n;i++){
    const a=Math.round(MR()*(WW-80)+40),b=Math.round(MR()*(WH-80)+40),c=cols[Math.floor(MR()*cols.length)];
    if(kind==='tuft'){PX(x,c,a,b,2,6);PX(x,c,a-3,b+2,2,4);PX(x,c,a+3,b+2,2,4);}
    else if(kind==='flower'){PX(x,'#3a7a2a',a+1,b+4,2,5);PX(x,c,a-1,b,6,6);PX(x,'#ffe34a',a+1,b+2,2,2);}
    else if(kind==='stone'){PX(x,cols[1],a,b,9,6);PX(x,cols[0],a+1,b,7,3);}
    else if(kind==='dot'){PX(x,c,a,b,4,4);}
    else if(kind==='bone'){PX(x,c,a,b,12,3);PX(x,c,a-2,b-2,4,7);PX(x,c,a+10,b-2,4,7);}
    else if(kind==='drift'){PX(x,cols[0],a,b,28,5);PX(x,cols[1],a+5,b-4,18,5);}
    else if(kind==='dune'){PX(x,cols[0],a,b,30,3);PX(x,cols[1],a+4,b-3,22,3);}
    else if(kind==='ember'){PX(x,c,a,b,4,4);PX(x,'#fff3a0',a+1,b+1,2,2);}
  }
}
function renderBG(R){
  MR=R;
  BG=mkCanvas(WW,WH);const x=BG.getContext('2d');x.imageSmoothingEnabled=false;
  const g=TH.g;
  PX(x,g[0],0,0,WW,WH);
  for(let yy=0;yy<WH;yy+=8)for(let xx=0;xx<WW;xx+=8){if(MR()<0.55)continue;PX(x,g[1+Math.floor(MR()*4)],xx,yy,8,8);}
  // grosse Flecken
  x.globalAlpha=0.5;
  for(let i=0;i<70;i++){
    const cx=MR()*WW,cy=MR()*WH,r=40+MR()*110,col=TH.bl[MR()<0.5?0:1];
    for(let yy=Math.floor((cy-r)/8)*8;yy<cy+r;yy+=8)for(let xx=Math.floor((cx-r)/8)*8;xx<cx+r;xx+=8){
      const d=Math.hypot(xx-cx,yy-cy);if(d<r*(0.6+0.4*MR()))PX(x,col,xx,yy,8,8);
    }
  }
  x.globalAlpha=1;
  for(const p of POOLS)drawPool(x,p);
  for(const d of TH.det)drawDetails(x,d[0],d[1],d[2]);
  // Platz in der Mitte
  const pl=TH.pl,px0=WW/2-240,py0=WH/2-240;
  for(let ty=0;ty<15;ty++)for(let tx=0;tx<15;tx++){
    if(Math.hypot((tx-7)*32,(ty-7)*32)>262)continue;
    const X=px0+tx*32,Y=py0+ty*32;
    PX(x,pl[MR()<0.5?0:1],X,Y,32,32);PX(x,pl[2],X,Y,32,2);PX(x,pl[2],X,Y,2,32);
    if(MR()<0.3)PX(x,'rgba(255,255,255,0.12)',X+4,Y+4,12,8);
    if(MR()<0.15)PX(x,'rgba(0,0,0,0.15)',X+14,Y+16,12,10);
  }
  disc(x,WW/2,WH/2+60,60,pl[2]);disc(x,WW/2,WH/2+60,52,pl[1]);disc(x,WW/2,WH/2+60,28,pl[2]);disc(x,WW/2,WH/2+60,20,pl[0]);
  // Objekte von hinten nach vorne
  const list=OBS.slice().sort((a,b)=>(a.y+a.h)-(b.y+b.h));
  for(const o of list){
    switch(o.t){
      case 'wall':artWall(x,o);break;case 'crate':artCrate(x,o);break;case 'barrel':artBarrel(x,o);break;
      case 'rock':treeSpr((g,q)=>artRock(g,q,false),o);break;case 'lrock':treeSpr((g,q)=>artRock(g,q,true),o);break;case 'shop':artShop(x,o);break;
      case 'tree':treeSpr(artTree,o);break;case 'pine':treeSpr(artPine,o);break;case 'bush':treeSpr(artBush,o);break;case 'stump':artStump(x,o);break;
      case 'mush':treeSpr(artMush,o);break;case 'snowman':treeSpr(artSnowman,o);break;case 'ice':treeSpr(artIce,o);break;case 'cactus':treeSpr(artCactus,o);break;
      case 'tomb':treeSpr(artTomb,o);break;case 'pillar':treeSpr(artPillar,o);break;case 'dead':treeSpr(artDead,o);break;
      default:artCrate(x,o);
    }
  }
  MINI=mkCanvas(200,150);const mx=MINI.getContext('2d');mx.drawImage(BG,0,0,200,150);for(const tr of TREES)mx.drawImage(tr.c,tr.ox*200/WW,tr.oy*150/WH,tr.c.width*200/WW,tr.c.height*150/WH);
}
function artShop(x,o){
  const {x:ox,y:oy,w,h}=o;
  // Boden hinter dem Tresen
  x.fillStyle='#3a2a1c';x.fillRect(ox,oy,w,h);x.fillStyle='#4a3622';for(let i=0;i<w;i+=16)x.fillRect(ox+i,oy+20,8,h-36);
  // Seitenpfosten
  x.fillStyle='#6e4620';x.fillRect(ox,oy,6,h);x.fillRect(ox+w-6,oy,6,h);x.fillStyle='#8f6030';x.fillRect(ox,oy,2,h);x.fillRect(ox+w-6,oy,2,h);
  // Markise (rot/weiss gestreift, gezackt)
  for(let i=0;i<w;i+=16){
    x.fillStyle=(i/16)%2?'#f2ecdc':'#d03a3a';x.fillRect(ox+i,oy,16,22);
    x.fillStyle=(i/16)%2?'#cfc8b4':'#9a2626';x.fillRect(ox+i,oy+16,16,3);
    x.fillStyle=(i/16)%2?'#f2ecdc':'#d03a3a';x.fillRect(ox+i+2,oy+22,12,4);x.fillRect(ox+i+5,oy+26,6,3);
  }
  x.fillStyle='#fff';x.fillRect(ox,oy,w,2);
  // Tresen vorne
  x.fillStyle='#8a5a2b';x.fillRect(ox,oy+h-22,w,22);x.fillStyle='#a8743a';x.fillRect(ox,oy+h-22,w,6);x.fillStyle='#5a3a18';x.fillRect(ox,oy+h-4,w,4);
  for(let i=8;i<w;i+=24){x.fillStyle='#6e4620';x.fillRect(ox+i,oy+h-14,2,10);}
  // Waren auf dem Tresen (Karten, Traenke, Muenzen)
  const cols=['#4aa3ff','#d84dff','#ffb02e','#5fd068','#ff4d5e'];
  for(let i=0;i<5;i++){x.fillStyle='#000';x.fillRect(ox+14+i*20,oy+h-30,12,14);x.fillStyle=cols[i];x.fillRect(ox+15+i*20,oy+h-29,10,12);x.fillStyle='#fff';x.fillRect(ox+17+i*20,oy+h-27,3,3);}
  x.fillStyle='#ffd23f';x.fillRect(ox+w-22,oy+h-20,6,4);x.fillRect(ox+w-28,oy+h-18,6,4);
}
