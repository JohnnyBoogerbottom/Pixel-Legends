'use strict';
// ================= SPRITE-ENGINE (Pixel-Art, im Code gezeichnet) =================
const SPR={};
function mkCanvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
function outlineCanvas(c,col){
  const x=c.getContext('2d'),w=c.width,h=c.height,d=x.getImageData(0,0,w,h),a=d.data,op=new Uint8Array(w*h);
  for(let i=0;i<w*h;i++)op[i]=a[i*4+3]>0?1:0;
  for(let y=0;y<h;y++)for(let xx=0;xx<w;xx++){
    const i=y*w+xx;if(op[i])continue;
    if((xx>0&&op[i-1])||(xx<w-1&&op[i+1])||(y>0&&op[i-w])||(y<h-1&&op[i+w])){a[i*4]=col[0];a[i*4+1]=col[1];a[i*4+2]=col[2];a[i*4+3]=255;}
  }
  x.putImageData(d,0,0);
}
function whiteOf(c){
  const n=mkCanvas(c.width,c.height),x=n.getContext('2d');x.drawImage(c,0,0);
  const d=x.getImageData(0,0,c.width,c.height);
  for(let i=0;i<d.data.length;i+=4)if(d.data[i+3]>0){d.data[i]=d.data[i+1]=d.data[i+2]=255;}
  x.putImageData(d,0,0);return n;
}
// ---- HD-Pass: 32x32 Zeichnung -> 64x64 (Scale2x-Glättung + Licht/Schatten + feine 1px-Outline) ----
const SPR_HD=true; // false = altes grobes 32x32-Aussehen
function hdOf(c){
  const w=c.width,h=c.height,W2=w*2,H2=h*2,sd=c.getContext('2d').getImageData(0,0,w,h).data;
  const K=new Int32Array(w*h);
  for(let i=0;i<w*h;i++)K[i]=sd[i*4+3]>0?(((sd[i*4]<<16)|(sd[i*4+1]<<8)|sd[i*4+2])+1):0;
  const k=(x,y)=>(x<0||y<0||x>=w||y>=h)?0:K[y*w+x];
  const K2=new Int32Array(W2*H2);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const P=k(x,y),A=k(x,y-1),B=k(x+1,y),C=k(x-1,y),D=k(x,y+1);
    let v1=P,v2=P,v3=P,v4=P;
    if(C===A&&C!==D&&A!==B)v1=A;
    if(A===B&&A!==C&&B!==D)v2=B;
    if(D===C&&D!==B&&C!==A)v3=C;
    if(B===D&&B!==A&&D!==C)v4=D;
    const i=(y*2)*W2+x*2;K2[i]=v1;K2[i+1]=v2;K2[i+W2]=v3;K2[i+W2+1]=v4;
  }
  const o=mkCanvas(W2,H2),ox=o.getContext('2d'),img=ox.createImageData(W2,H2),d=img.data;
  const g=(x,y)=>(x<0||y<0||x>=W2||y>=H2)?0:K2[y*W2+x];
  for(let y=0;y<H2;y++)for(let x=0;x<W2;x++){
    const kk=K2[y*W2+x],i=(y*W2+x)*4;
    if(!kk)continue;
    const v=kk-1;let r=v>>16,gg=(v>>8)&255,b=v&255;
    const up=g(x,y-1),dn=g(x,y+1),lf=g(x-1,y),rt=g(x+1,y);
    let f=0;
    if(up!==kk)f+=26;if(dn!==kk)f-=34;if(lf!==kk)f+=12;if(rt!==kk)f-=16;
    f-=y*0.25;
    if(up===kk&&dn===kk&&lf===kk&&rt===kk){let q=Math.imul(x+7,73856093)^Math.imul(y+3,19349663);q=Math.imul(q^(q>>>13),1274126177);f+=(((q^(q>>>16))>>>0)%9)-4;}
    const m=1+f/110,a=f*0.35;
    d[i]=Math.max(0,Math.min(255,r*m+a));d[i+1]=Math.max(0,Math.min(255,gg*m+a));d[i+2]=Math.max(0,Math.min(255,b*m+a));d[i+3]=255;
  }
  // feine Outline (1px bei 64er Auflösung), getönt in der Farbe des Nachbarn
  const op=new Uint8Array(W2*H2);for(let i=0;i<W2*H2;i++)op[i]=K2[i]?1:0;
  for(let y=0;y<H2;y++)for(let x=0;x<W2;x++){
    const i=y*W2+x;if(op[i])continue;
    let n=-1;
    if(x>0&&op[i-1])n=i-1;else if(x<W2-1&&op[i+1])n=i+1;else if(y>0&&op[i-W2])n=i-W2;else if(y<H2-1&&op[i+W2])n=i+W2;
    if(n<0)continue;
    d[i*4]=Math.round(20+d[n*4]*0.12);d[i*4+1]=Math.round(16+d[n*4+1]*0.12);d[i*4+2]=Math.round(24+d[n*4+2]*0.12);d[i*4+3]=255;
  }
  ox.putImageData(img,0,0);return o;
}
function getSpr(def,fr,white){
  const key=def.key+'|'+fr;let s=SPR[key];
  if(!s){
    let c=mkCanvas(32,32);const x=c.getContext('2d');
    const R=(px,py,w,h,col)=>{if(w<=0||h<=0)return;x.fillStyle=col;x.fillRect(px,py,w,h);};
    DRAW[def.dr](R,fr,def.pal);
    if(def.crown){const cx=def.crown[0],cy=def.crown[1],g='#f2c230',g2='#ffe97a';
      R(cx-3,cy,7,2,g);R(cx-3,cy-2,1,2,g);R(cx,cy-3,1,3,g);R(cx+3,cy-2,1,2,g);R(cx,cy,1,1,'#e33');R(cx-3,cy,7,1,g2);}
    if(SPR_HD)c=hdOf(c);else outlineCanvas(c,[20,16,24]);
    s={n:c,w:null};SPR[key]=s;
  }
  if(white){if(!s.w)s.w=whiteOf(s.n);return s.w;}
  return s.n;
}
function drawSpr(def,fr,x,y,sc,face,white,alpha){
  const img=getSpr(def,fr,white);
  ctx.save();ctx.translate(Math.round(x),Math.round(y));
  if(face<0)ctx.scale(-1,1);
  if(alpha)ctx.globalAlpha=alpha;
  ctx.drawImage(img,-16*sc,-16*sc,32*sc,32*sc); // HD (64px) oder alt (32px): gleiche Bildschirmgröße
  ctx.restore();
}

// ================= ZEICHNER =================
const DRAW={};
DRAW.human=function(R,fr,p){
  const bob=[0,-1,0,-1][fr],lA=[0,-2,0,0][fr],lB=[0,0,0,-2][fr],aw=p.atk?0:[0,1,0,-1][fr];
  const wd=p.wide?2:0,bx=12-wd/2,bw=8+wd,ra=p.atk?-6:-aw;
  if(p.wings){const wy=[-2,0,2,0][fr];R(bx-9,8+bob+wy,9,10,p.wings);R(bx+bw,8+bob+wy,9,10,p.wings);R(bx-11,6+bob+wy,3,6,p.wings);R(bx+bw+8,6+bob+wy,3,6,p.wings);}
  if(p.cape)R(bx-1,15+bob,bw+2,12,p.cape);
  R(bx+1,22,3,6+lA,p.legs||p.cloth2);R(bx+bw-4,22,3,6+lB,p.legs||p.cloth2);
  R(bx,15+bob,bw,8,p.cloth);R(bx,21+bob,bw,2,p.cloth2);
  if(p.belly)R(bx+2,17+bob,bw-4,5,p.belly);
  R(bx-3,15+bob+aw,3,3,p.cloth);R(bx-3,18+bob+aw,3,4,p.skin);
  const ry=18+bob+ra;
  R(bx+bw,15+bob+ra,3,3,p.cloth);R(bx+bw,18+bob+ra,3,4,p.skin);
  R(12,8+bob,8,7,p.skin);
  if(p.hair)R(12,7+bob,8,3,p.hair);
  if(p.ears){R(10,10+bob,2,3,p.skin);R(20,10+bob,2,3,p.skin);}
  if(p.skull){R(13,10+bob,2,3,'#111');R(17,10+bob,2,3,'#111');R(14,14+bob,4,1,'#111');R(15,13+bob,2,1,'#111');}
  else{R(13,11+bob,2,2,p.eye||'#111');R(17,11+bob,2,2,p.eye||'#111');R(14,13+bob,4,1,p.mouth||'#553');}
  if(p.beard)R(13,13+bob,6,3,p.beard);
  if(p.mask)R(12,12+bob,8,3,p.mask);
  if(p.horns){R(11,5+bob,2,4,p.horns);R(19,5+bob,2,4,p.horns);}
  if(p.hood){R(11,6+bob,10,4,p.hood);R(11,9+bob,2,7,p.hood);R(19,9+bob,2,7,p.hood);}
  if(p.helm){R(11,6+bob,10,3,p.helm);R(11,9+bob,2,5,p.helm);R(19,9+bob,2,5,p.helm);R(15,8+bob,2,1,p.helm);}
  if(p.plume)R(15,2+bob,3,5,p.plume);
  if(p.band){R(12,9+bob,8,2,p.band);R(20,10+bob,3,1,p.band);R(21,11+bob,2,2,p.band);}
  if(p.hat){R(10,6+bob,12,2,p.hat);R(12,3+bob,8,3,p.hat);R(14,0+bob,4,3,p.hat);R(12,5+bob,8,1,'#f2c230');}
  if(p.bandit){R(12,10+bob,8,3,p.bandit);R(13,11+bob,2,1,'#fff');R(17,11+bob,2,1,'#fff');R(12,13+bob,8,2,p.bandit);}
  if(p.cowboy){R(6,6+bob,20,2,p.cowboy);R(11,1+bob,10,6,p.cowboy);R(11,5+bob,10,1,p.cband||'#5c3516');R(15,6+bob,2,1,'#f2c230');}
  if(p.tricorn){R(7,5+bob,18,2,p.tricorn);R(10,1+bob,12,5,p.tricorn);R(14,2+bob,4,3,'#eee');R(15,3+bob,1,1,'#111');R(17,3+bob,1,1,'#111');R(7,4+bob,3,1,'#f2c230');R(22,4+bob,3,1,'#f2c230');}
  if(p.patch){R(12,9+bob,8,1,'#111');R(17,10+bob,3,3,'#111');}
  const hx=bx+bw+1,w=p.weapon;
  if(w==='club'){R(hx,ry-8,3,14,'#7a4a21');R(hx-1,ry-10,5,5,'#5c3516');}
  else if(w==='dagger'){R(hx,ry-6,2,8,'#dde');R(hx-1,ry+1,4,1,'#a73');}
  else if(w==='sword'){R(hx,ry-12,2,14,'#dde');R(hx-1,ry+1,4,2,'#c9a227');}
  else if(w==='staff'){R(hx,ry-14,2,22,'#7a4a21');R(hx-1,ry-18,4,4,p.orb||'#6cf');R(hx,ry-17,2,2,'#fff');}
  else if(w==='boom'){R(hx,ry-9,2,11,'#c8873a');R(hx,ry-9,8,2,'#c8873a');R(hx,ry-9,8,1,'#f0b868');}
  else if(w==='bow'){const lx=bx-6,ly=18+bob+aw,c='#8a5a2b';R(lx+1,ly-9,2,2,c);R(lx,ly-7,2,3,c);R(lx-1,ly-4,2,8,c);R(lx,ly+4,2,3,c);R(lx+1,ly+7,2,2,c);R(lx+3,ly-8,1,16,'#ddd');}
};
DRAW.beast=function(R,fr,p){
  const bob=[0,-1,0,-1][fr],L=i=>((fr+i)%4<2?-2:0),lc=p.leg||p.body;
  R(6,22+bob,3,6+L(0),lc);R(10,22+bob,3,6+L(2),lc);R(16,22+bob,3,6+L(1),lc);R(20,22+bob,3,6+L(3),lc);
  R(2,13+bob+(fr%2),5,3,p.tail||p.body);
  R(5,13+bob,16,10,p.body);
  if(p.belly)R(7,20+bob,12,3,p.belly);
  if(p.mane)R(16,8+bob,8,16,p.mane);
  R(20,11+bob,8,9,p.body);R(27,14+bob,4,5,p.snout||p.body);R(30,14+bob,1,2,'#111');
  R(21,8+bob,2,4,p.body);R(25,8+bob,2,4,p.body);
  R(24,13+bob,2,2,p.eye||'#fff');R(25,14+bob,1,1,'#111');
  if(p.tusk){R(27,19+bob,1,3,'#fff');R(30,18+bob,1,3,'#fff');}
};
DRAW.rat=function(R,fr,p){
  const bob=[0,-1,0,-1][fr],L=i=>((fr+i)%4<2?-1:0);
  R(11,25,2,3+L(0),p.body);R(14,25,2,3+L(2),p.body);R(18,25,2,3+L(1),p.body);
  R(5,22+bob+(fr%2),6,1,p.tail);R(3,21+bob+(fr%2),3,1,p.tail);
  R(10,20+bob,10,6,p.body);R(19,19+bob,5,5,p.body);R(23,21+bob,2,2,p.snout);R(24,21+bob,1,1,'#111');
  R(19,17+bob,3,3,p.ear);R(21,20+bob,2,1,p.eye);
};
DRAW.bat=function(R,fr,p){
  const wy=[-5,-2,2,-2][fr],by=[0,0,1,0][fr];
  R(13,14+by,6,7,p.body);R(13,11+by,6,5,p.body);R(13,9+by,2,3,p.body);R(17,9+by,2,3,p.body);
  R(14,13+by,1,1,p.eye);R(17,13+by,1,1,p.eye);R(15,16+by,2,1,'#fff');
  R(7,13+by+wy,6,4,p.wing);R(3,14+by+wy,5,3,p.wing);R(1,15+by+wy,3,2,p.wing);
  R(19,13+by+wy,6,4,p.wing);R(24,14+by+wy,5,3,p.wing);R(28,15+by+wy,3,2,p.wing);
};
DRAW.spider=function(R,fr,p){
  const bob=[0,-1,0,-1][fr];
  for(let i=0;i<4;i++){
    const ly=14+i*3+((fr+i)%2),c=p.leg;
    R(6,ly+bob,6,1,c);R(3,ly+1+bob,4,1,c);R(3,ly+2+bob,1,3,c);
    R(20,ly+bob,6,1,c);R(25,ly+1+bob,4,1,c);R(28,ly+2+bob,1,3,c);
  }
  R(11,17+bob,10,9,p.body);R(13,12+bob,6,6,p.body);
  R(14,13+bob,1,2,p.eye);R(17,13+bob,1,2,p.eye);R(14,20+bob,4,3,p.mark);R(14,17+bob,1,2,'#eee');R(17,17+bob,1,2,'#eee');
};
DRAW.snake=function(R,fr,p){
  const ph=fr*1.57;
  for(let i=0;i<10;i++){const y=18+Math.round(Math.sin(i*0.9+ph)*3);R(3+i*2,y,4,4,i%2?p.body:p.mark);}
  const hy=18+Math.round(Math.sin(9*0.9+ph)*3);
  R(21,hy-1,7,6,p.body);R(25,hy,1,1,'#ff0');R(25,hy+3,1,1,'#ff0');R(28,hy+2,3,1,'#f33');R(30,hy+1,1,1,'#f33');R(30,hy+3,1,1,'#f33');
};
DRAW.ghost=function(R,fr,p){
  const by=[0,-1,0,1][fr];
  R(10,9+by,12,15,p.body);R(12,7+by,8,2,p.body);
  for(let i=0;i<4;i++)R(10+i*3,24+by+((fr+i)%2),3,3,p.body);
  R(8,15+by+(fr%2),3,5,p.body);R(21,15+by-(fr%2),3,5,p.body);
  R(12,12+by,3,4,'#111');R(18,12+by,3,4,'#111');R(14,19+by,4,3,'#111');
  R(13,13+by,1,2,p.eye);R(19,13+by,1,2,p.eye);
};
DRAW.scorp=function(R,fr,p){
  const bob=[0,-1,0,-1][fr],cl=[0,-1,0,1][fr];
  for(let i=0;i<4;i++)R(10+i*3,24+bob,1,3-((fr+i)%2),p.leg);
  R(9,17+bob,13,7,p.body);R(21,18+bob,4,5,p.body);
  R(25,14+bob+cl,5,3,p.claw);R(28,12+bob+cl,3,3,p.claw);R(25,21+bob-cl,5,3,p.claw);R(28,23+bob-cl,3,3,p.claw);
  R(5,19+bob,5,3,p.body);R(3,14+bob,4,6,p.body);R(5,10+bob,5,5,p.body);R(9,10+bob,3,3,p.sting);
  R(22,19+bob,1,1,'#f33');R(23,21+bob,1,1,'#f33');
};
DRAW.pumpkin=function(R,fr,p){
  const bob=[0,-1,0,-1][fr];
  R(15,6+bob,3,6,p.stem);R(18,7+bob,3,2,p.stem);
  R(8,12+bob,16,13,p.body);R(6,14+bob,20,9,p.body);
  R(11,12+bob,1,13,p.dark);R(16,12+bob,1,13,p.dark);R(21,12+bob,1,13,p.dark);
  R(10,15+bob,4,4,p.glow);R(19,15+bob,4,4,p.glow);R(11,21+bob,10,2,p.glow);R(14,21+bob,2,2,p.dark);R(18,21+bob,2,2,p.dark);
  R(10,25,4,2+((fr%2)?1:0),p.dark);R(19,25,4,2+((fr%2)?0:1),p.dark);
};
DRAW.golem=function(R,fr,p){
  const bob=[0,-1,0,-1][fr],sw=[0,1,0,-1][fr];
  R(9,23,6,5-(fr===1?1:0),p.dark);R(17,23,6,5-(fr===3?1:0),p.dark);
  R(8,12+bob,16,12,p.body);R(10,14+bob,5,4,p.light);R(18,19+bob,5,3,p.dark);
  R(3,13+bob+sw,5,12,p.body);R(24,13+bob-sw,5,12,p.body);R(3,23+bob+sw,5,3,p.dark);R(24,23+bob-sw,5,3,p.dark);
  R(11,5+bob,10,8,p.body);R(12,6+bob,3,2,p.light);
  R(12,8+bob,3,2,p.eye);R(17,8+bob,3,2,p.eye);R(13,11+bob,6,1,p.dark);
  R(14,16+bob,1,5,p.dark);R(15,20+bob,3,1,p.dark);
  if(p.ice){R(10,3+bob,2,3,p.light);R(15,1+bob,2,5,p.light);R(20,3+bob,2,3,p.light);R(4,10+bob+sw,2,3,p.light);R(26,10+bob-sw,2,3,p.light);}
};
DRAW.dragon=function(R,fr,p){
  const bob=[0,-1,0,-1][fr],wy=[-4,-1,3,-1][fr],L=i=>((fr+i)%4<2?-1:0);
  R(6,7+bob+wy,3,6,p.wing);R(8,9+bob+wy,8,4,p.wing);R(10,13+bob+wy,5,2,p.wing);
  R(2,19+bob,6,3,p.body);R(0,17+bob+(fr%2),3,3,p.body);
  R(7,15+bob,14,8,p.body);R(9,20+bob,12,3,p.belly);
  R(9,23,3,5+L(0),p.body);R(17,23,3,5+L(2),p.body);
  R(19,11+bob,4,8,p.body);R(21,8+bob,8,7,p.body);R(28,11+bob,3,4,p.body);
  R(25,10+bob,2,2,p.eye);R(21,5+bob,2,4,p.horn);R(24,5+bob,2,3,p.horn);
};
DRAW.kraken=function(R,fr,p){
  const bob=[0,-1,0,-1][fr];
  R(11,2+bob,10,3,p.body);R(9,4+bob,14,13,p.body);R(7,7+bob,18,8,p.body);R(14,5+bob,4,2,p.light);
  R(10,9+bob,5,5,'#fff');R(18,9+bob,5,5,'#fff');R(12,10+bob,3,4,'#111');R(20,10+bob,3,4,'#111');
  for(let i=0;i<6;i++)for(let j=0;j<4;j++){const ox=Math.round(Math.sin(j*0.9+fr*1.57+i)*2);R(6+i*4+ox,16+bob+j*3,3,4,j%2?p.body:p.dark);}
};
DRAW.dino=function(R,fr,p){
  const bob=[0,-1,0,-1][fr],L=i=>((fr+i)%4<2?-2:0);
  R(1,15+bob,8,4,p.body);R(0,17+bob+(fr%2),4,3,p.body);
  R(7,13+bob,13,10,p.body);R(9,20+bob,9,3,p.belly);
  R(9,23,4,5+L(0),p.dark);R(15,23,4,5+L(2),p.dark);
  R(19,6+bob,11,8,p.body);R(21,14+bob,9,3,p.body);
  R(22,14+bob,1,2,'#fff');R(25,14+bob,1,2,'#fff');R(28,14+bob,1,2,'#fff');
  R(23,8+bob,2,2,p.eye);R(18,16+bob,3,2,p.body);
  R(8,11+bob,2,2,p.spike);R(12,11+bob,2,2,p.spike);R(16,11+bob,2,2,p.spike);
};
DRAW.bird=function(R,fr,p){
  const wy=[-6,-2,3,-2][fr],by=[0,-1,0,-1][fr];
  R(12,13+by,8,10,p.body);R(14,9+by,6,5,p.body);R(19,11+by,4,2,p.beak);
  R(16,10+by,2,2,'#fff');R(17,10+by,1,1,'#111');R(14,6+by,2,3,p.crest);R(17,5+by,2,4,p.crest);
  R(14,23+by,4,5,p.body);R(13,27+by,6,1,p.body);
  R(3,12+by+wy,9,5,p.wing);R(0,14+by+wy,4,3,p.wing);R(20,12+by+wy,9,5,p.wing);R(28,14+by+wy,4,3,p.wing);
  R(10,19+by,2,2,p.spark);R(21,20+by,2,2,p.spark);
};
DRAW.eye=function(R,fr,p){
  const bob=[0,-1,0,-1][fr],px=[0,1,0,-1][fr];
  for(let i=0;i<5;i++)for(let j=0;j<3;j++){const ox=Math.round(Math.sin(j*1.1+fr*1.57+i)*2);R(5+i*5+ox,22+bob+j*2,3,3,p.tent);}
  R(12,5+bob,8,20,'#f4f0e6');R(6,9+bob,20,12,'#f4f0e6');R(8,7+bob,16,16,'#f4f0e6');
  R(12+px,11+bob,8,8,p.iris);R(14+px,13+bob,4,4,'#111');R(13+px,12+bob,2,2,'#fff');
  R(8,12+bob,3,1,'#c33');R(21,17+bob,4,1,'#c33');R(11,8+bob,1,3,'#c33');R(20,8+bob,1,3,'#c33');
  R(12,2+bob,2,4,p.spike);R(15,1+bob,2,5,p.spike);R(18,2+bob,2,4,p.spike);
};

// ================= ICONS & WAFFEN =================
const ICONC={};
function iconCanvas(id){
  if(ICONC[id])return ICONC[id];
  const ic=ICONS[id],c=mkCanvas(10,10),x=c.getContext('2d');
  ic.p.forEach((row,y)=>{for(let xx=0;xx<8;xx++){const ch=row[xx];if(ch==='.')continue;x.fillStyle=ch==='#'?ic.c[0]:ic.c[1];x.fillRect(xx+1,y+1,1,1);}});
  outlineCanvas(c,[20,16,24]);ICONC[id]=c;return c;
}
const iconURL=id=>iconCanvas(id).toDataURL();
const OVC={};
function swordImg(col){
  const k='s'+col[0];if(OVC[k])return OVC[k];
  const c=mkCanvas(9,22),x=c.getContext('2d'),R=(a,b,w,h,cc)=>{x.fillStyle=cc;x.fillRect(a+1,b+1,w,h);};
  R(2,0,3,14,col[0]);R(3,0,1,14,col[1]);R(0,14,7,2,'#c9a227');R(2,16,3,3,'#6b3a1a');R(2,19,3,1,'#c9a227');
  outlineCanvas(c,[20,16,24]);OVC[k]=c;return c;
}
function bowImg(){
  if(OVC.bow)return OVC.bow;
  const c=mkCanvas(10,22),x=c.getContext('2d'),R=(a,b,w,h,cc)=>{x.fillStyle=cc;x.fillRect(a,b+1,w,h);},b='#8a5a2b';
  R(2,0,2,2,b);R(3,2,2,3,b);R(4,5,2,3,b);R(5,8,2,4,b);R(4,12,2,3,b);R(3,15,2,3,b);R(2,18,2,2,b);R(2,2,1,16,'#ddd');
  outlineCanvas(c,[20,16,24]);OVC.bow=c;return c;
}
