'use strict';
// ================= OBJEKT-GRAFIKEN (Pixel-Art, nur MR() fuer Zufall) =================
const PX=(x,c,a,b,w,h)=>{x.fillStyle=c;x.fillRect(Math.round(a),Math.round(b),Math.round(w),Math.round(h));};
function disc(x,cx,cy,r,c){x.fillStyle=c;for(let j=-r;j<=r;j+=4)for(let i=-r;i<=r;i+=4)if(i*i+j*j<=r*r)x.fillRect(Math.round(cx+i-2),Math.round(cy+j-2),4,4);}
function shadow(x,cx,cy,rw,rh){x.fillStyle='rgba(0,0,0,0.26)';for(let j=-rh;j<=rh;j+=4){const w=Math.round(rw*Math.sqrt(Math.max(0,1-(j*j)/(rh*rh+1))));x.fillRect(cx-w,cy+j,w*2,4);}}

function artWall(x,o){
  const c=TH.wc,s=TH.ws,hor=o.w>=o.h;
  PX(x,c[0],o.x,o.y,o.w,o.h);
  if(s==='wood'){
    const n=hor?o.w:o.h;
    for(let i=0;i<n;i+=8){
      const sh=MR()<0.4;
      if(hor){PX(x,sh?c[1]:c[0],o.x+i,o.y,8,o.h);PX(x,c[2],o.x+i,o.y,1,o.h);}
      else{PX(x,sh?c[1]:c[0],o.x,o.y+i,o.w,8);PX(x,c[2],o.x,o.y+i,o.w,1);}
    }
    if(o.h<=40&&o.w<=40||o.w>=o.h){PX(x,c[2],o.x,o.y+Math.round(o.h*0.35),o.w,3);PX(x,c[2],o.x,o.y+Math.round(o.h*0.7),o.w,3);}
    else{PX(x,c[2],o.x+Math.round(o.w*0.35),o.y,3,o.h);PX(x,c[2],o.x+Math.round(o.w*0.7),o.y,3,o.h);}
  }else{
    let row=0;
    for(let yy=o.y;yy<o.y+o.h;yy+=8,row++){
      PX(x,c[2],o.x,yy,o.w,1);
      for(let xx=o.x+((row&1)?8:0);xx<o.x+o.w;xx+=16){PX(x,c[2],xx,yy,1,8);if(MR()<0.3)PX(x,c[1],xx+2,yy+2,12,4);}
    }
    if(s==='ice')for(let i=0;i<o.w*o.h/300;i++)PX(x,'#fff',o.x+MR()*o.w,o.y+MR()*o.h,3,3);
    if(s==='lava')for(let i=0;i<o.w*o.h/500;i++){const a=o.x+MR()*o.w,b=o.y+MR()*o.h;PX(x,'#ff6a1c',a,b,6,2);PX(x,'#ffb02e',a+1,b,3,1);}
  }
  PX(x,s==='ice'?'#fff':c[1],o.x,o.y,o.w,3);
  PX(x,'rgba(0,0,0,0.3)',o.x,o.y+o.h-4,o.w,4);
  if(TH.snow&&s!=='ice')PX(x,'#f4faff',o.x,o.y,o.w,4);
  x.strokeStyle='#000';x.lineWidth=2;x.strokeRect(o.x+1,o.y+1,o.w-2,o.h-2);
}
function artCrate(x,o){
  PX(x,'#2a1808',o.x,o.y,o.w,o.h);PX(x,'#a8743a',o.x+2,o.y+2,o.w-4,o.h-4);
  PX(x,'#8a5a2b',o.x+2,o.y+o.h/2-1,o.w-4,3);PX(x,'#8a5a2b',o.x+o.w/2-1,o.y+2,3,o.h-4);
  PX(x,'#c28a4a',o.x+2,o.y+2,o.w-4,3);PX(x,'#5e3a18',o.x+2,o.y+o.h-5,o.w-4,3);
  for(const [a,b] of [[4,4],[o.w-8,4],[4,o.h-8],[o.w-8,o.h-8]])PX(x,'#4a4a52',o.x+a,o.y+b,4,4);
  if(TH.snow)PX(x,'#f4faff',o.x+2,o.y+2,o.w-4,5);
}
function artBarrel(x,o){
  shadow(x,o.x+o.w/2,o.y+o.h-3,14,4);
  PX(x,'#2a1808',o.x,o.y+2,o.w,o.h-2);PX(x,'#8a5a2b',o.x+2,o.y+4,o.w-4,o.h-6);PX(x,'#a8743a',o.x+4,o.y+4,6,o.h-6);
  PX(x,'#4a4a52',o.x+2,o.y+8,o.w-4,3);PX(x,'#4a4a52',o.x+2,o.y+o.h-9,o.w-4,3);
  PX(x,'#c28a4a',o.x+4,o.y,o.w-8,4);PX(x,'#2a1808',o.x+2,o.y+1,o.w-4,1);
  if(TH.snow)PX(x,'#f4faff',o.x+3,o.y,o.w-6,4);
}
function artRock(x,o,glow){
  const k=TH.rk,cx=o.x+o.w/2,b=o.y+o.h;
  shadow(x,cx,b-3,o.w*0.55,5);
  disc(x,cx-8,b-12,14,'#000');disc(x,cx+8,b-12,14,'#000');
  disc(x,cx-8,b-12,12,k[0]);disc(x,cx+8,b-12,12,k[0]);disc(x,cx,b-15,15,k[1]);
  disc(x,cx-6,b-20,7,k[2]);
  PX(x,k[0],cx-20,b-8,40,6);
  if(glow)for(let i=0;i<4;i++){const a=cx-14+MR()*28,c=b-26+MR()*16;PX(x,'#ff6a1c',a,c,8,2);PX(x,'#ffb02e',a+1,c,4,1);}
  if(TH.snow){disc(x,cx-2,b-26,8,'#f4faff');PX(x,'#fff',cx-8,b-24,12,3);}
}
function artTree(x,o){
  const c=TH.tc,cx=o.x+o.w/2,b=o.y+o.h,s=0.85+MR()*0.35;
  shadow(x,cx,b-3,28,7);
  PX(x,'#000',cx-8,b-26,16,26);PX(x,TH.tr,cx-6,b-26,12,26);PX(x,'rgba(255,255,255,0.15)',cx-6,b-26,3,26);PX(x,'rgba(0,0,0,0.25)',cx+2,b-26,4,26);
  const cy=b-54;
  disc(x,cx,cy,Math.round(34*s),'#000');
  disc(x,cx,cy,Math.round(32*s),c[0]);disc(x,cx-3,cy-4,Math.round(27*s),c[1]);disc(x,cx-8,cy-9,Math.round(15*s),c[2]);
  for(let i=0;i<9;i++){const a=cx-26+MR()*52,d=cy-24+MR()*44;PX(x,MR()<0.5?c[2]:c[0],a,d,4,4);}
  if(TH.id==='swamp')for(let i=0;i<4;i++)PX(x,'#7a9a4a',cx-20+i*12,cy+20+MR()*10,3,12);
}
function artPine(x,o){
  const c=TH.tc,cx=o.x+o.w/2,b=o.y+o.h;
  shadow(x,cx,b-3,24,6);
  PX(x,TH.tr,cx-4,b-16,8,16);
  const tiers=[[b-10,32,32],[b-30,26,30],[b-48,20,28],[b-64,13,26]];
  for(const [yb,hw,h] of tiers){
    for(let r=0;r<=h;r+=4){
      const w=Math.max(2,Math.round(hw*(r/h))),y=yb-h+r,top=TH.snow&&r<h*0.5;
      PX(x,'#000',cx-w-2,y-1,w*2+4,6);
      PX(x,top?'#e8f2fa':c[0],cx-w,y,w,4);PX(x,top?'#fff':c[1],cx,y,w,4);
    }
    PX(x,c[0],cx-hw,yb,hw*2,3);
  }
}
function artBush(x,o){
  const c=TH.tc,cx=o.x+o.w/2,b=o.y+o.h;
  shadow(x,cx,b-2,22,5);
  disc(x,cx-10,b-12,14,'#000');disc(x,cx+10,b-12,14,'#000');disc(x,cx,b-16,16,'#000');
  disc(x,cx-10,b-12,12,c[0]);disc(x,cx+10,b-12,12,c[0]);disc(x,cx,b-16,14,c[1]);disc(x,cx-4,b-20,6,c[2]);
  if(TH.id==='desert'){PX(x,'#a8843e',cx-8,b-22,3,10);PX(x,'#c8a458',cx+2,b-24,3,12);}
  else if(MR()<0.6)for(let i=0;i<3;i++)PX(x,TH.snow?'#fff':'#e03a3a',cx-10+MR()*20,b-22+MR()*10,4,4);
  if(TH.snow)disc(x,cx,b-20,8,'#f4faff');
}
function artStump(x,o){
  shadow(x,o.x+o.w/2,o.y+o.h-2,16,4);
  PX(x,'#000',o.x,o.y+4,o.w,o.h-4);PX(x,TH.tr,o.x+2,o.y+8,o.w-4,o.h-8);PX(x,'rgba(255,255,255,0.15)',o.x+3,o.y+8,4,o.h-8);
  PX(x,'#000',o.x,o.y,o.w,12);PX(x,'#c9a070',o.x+2,o.y+2,o.w-4,8);PX(x,'#a07840',o.x+6,o.y+4,o.w-12,4);
  if(TH.snow)PX(x,'#f4faff',o.x+2,o.y,o.w-4,5);
}
function artMush(x,o){
  const cx=o.x+o.w/2,b=o.y+o.h,cols=['#c8302a','#8a4ac8','#d89a2a','#2aa8c8'],cc=cols[Math.floor(MR()*cols.length)];
  shadow(x,cx,b-2,16,4);
  PX(x,'#000',cx-7,b-20,14,20);PX(x,'#efe6d0',cx-5,b-20,10,20);PX(x,'#c8c0a8',cx+2,b-20,3,20);
  disc(x,cx,b-24,18,'#000');disc(x,cx,b-24,16,cc);disc(x,cx-4,b-28,8,'rgba(255,255,255,0.22)');
  for(const [a,d] of [[-8,-26],[4,-30],[8,-22],[-2,-20]])PX(x,'#fff',cx+a,b+d,4,4);
  PX(x,'rgba(0,0,0,0.3)',cx-16,b-18,32,4);
}
function artSnowman(x,o){
  const cx=o.x+o.w/2,b=o.y+o.h;
  shadow(x,cx,b-2,16,4);
  PX(x,'#6a4a2a',cx-26,b-30,14,3);PX(x,'#6a4a2a',cx+12,b-34,14,3);
  disc(x,cx,b-12,14,'#000');disc(x,cx,b-12,12,'#f4faff');disc(x,cx+4,b-8,7,'#d6e4f0');
  disc(x,cx,b-30,10,'#000');disc(x,cx,b-30,8,'#fff');
  PX(x,'#111',cx-5,b-34,3,3);PX(x,'#111',cx+3,b-34,3,3);PX(x,'#ff8a1c',cx-1,b-30,10,3);
  PX(x,'#111',cx-2,b-16,4,4);PX(x,'#111',cx-2,b-8,4,4);
  PX(x,'#2a2a38',cx-9,b-42,18,6);PX(x,'#2a2a38',cx-6,b-50,12,10);PX(x,'#c0182a',cx-6,b-44,12,2);
}
function artIce(x,o){
  const cx=o.x+o.w/2,b=o.y+o.h;
  shadow(x,cx,b-2,o.w*0.5,5);
  PX(x,'#000',cx-4-6,b-60,18,60);PX(x,'#d8f2ff',cx-6,b-58,14,56);PX(x,'#fff',cx-6,b-58,4,40);
  PX(x,'#000',o.x,o.y+6,o.w-10,o.h-6);PX(x,'#7ab8e0',o.x+2,o.y+8,o.w-14,o.h-10);PX(x,'#a8dcf4',o.x+4,o.y+8,12,o.h-12);PX(x,'#fff',o.x+6,o.y+10,4,12);
  PX(x,'#000',o.x+o.w-18,o.y+14,16,o.h-14);PX(x,'#5a9cc0',o.x+o.w-16,o.y+16,12,o.h-18);PX(x,'#a8dcf4',o.x+o.w-14,o.y+16,4,10);
}
function artCactus(x,o){
  const c=TH.tc,cx=o.x+o.w/2,b=o.y+o.h;
  shadow(x,cx,b-2,18,4);
  const g=(a,d,w,h)=>{PX(x,'#000',a-2,d-2,w+4,h+4);PX(x,c[1],a,d,w,h);PX(x,c[2],a+2,d,3,h);PX(x,c[0],a+w-4,d,4,h);};
  g(cx-20,b-38,8,24);g(cx-20,b-18,28,8);g(cx+12,b-48,8,30);g(cx-4,b-18,28,8);
  g(cx-7,b-56,14,56);
  for(let i=0;i<8;i++)PX(x,'#f4f0c0',cx-9+MR()*18,b-50+MR()*44,2,2);
  if(MR()<0.6)PX(x,'#ff7aa8',cx-3,b-62,6,6);
}
function artTomb(x,o){
  const k=TH.rk,cx=o.x+o.w/2,b=o.y+o.h;
  shadow(x,cx,b-2,20,5);
  PX(x,'#3a2c20',cx-18,b-8,36,8);PX(x,'#4e3c2c',cx-16,b-8,32,3);
  if(MR()<0.5){
    PX(x,'#000',cx-14,b-44,28,38);PX(x,k[1],cx-12,b-42,24,34);PX(x,k[2],cx-12,b-42,5,34);PX(x,k[0],cx+6,b-42,6,34);
    PX(x,'#000',cx-12,b-48,24,8);PX(x,k[1],cx-10,b-46,20,6);
    PX(x,k[0],cx-2,b-38,4,14);PX(x,k[0],cx-6,b-34,12,4);
  }else{
    PX(x,'#000',cx-6,b-52,12,50);PX(x,'#000',cx-16,b-42,32,12);
    PX(x,k[1],cx-4,b-50,8,46);PX(x,k[1],cx-14,b-40,28,8);PX(x,k[2],cx-4,b-50,3,46);PX(x,k[0],cx+2,b-50,2,46);
  }
  if(MR()<0.6)PX(x,'#4a7a3a',cx-12+MR()*14,b-20+MR()*10,6,4);
  if(TH.snow)PX(x,'#f4faff',cx-12,b-46,24,4);
}
function artPillar(x,o){
  const k=TH.rk,cx=o.x+o.w/2,b=o.y+o.h,h=34+Math.floor(MR()*3)*10;
  shadow(x,cx,b-2,20,5);
  PX(x,'#000',cx-18,b-12,36,12);PX(x,k[1],cx-16,b-10,32,8);PX(x,k[2],cx-16,b-10,32,2);
  PX(x,'#000',cx-12,b-12-h,24,h);PX(x,k[1],cx-10,b-12-h,20,h);PX(x,k[2],cx-10,b-12-h,5,h);PX(x,k[0],cx+4,b-12-h,6,h);
  for(let i=cx-6;i<cx+6;i+=6)PX(x,k[0],i,b-12-h,1,h);
  PX(x,'#000',cx-14,b-16-h,28,6);PX(x,k[2],cx-12,b-14-h,24,3);
  if(h<50){PX(x,k[0],cx-10,b-12-h,6,4);PX(x,k[0],cx+2,b-12-h,8,3);}
  if(TH.snow)PX(x,'#f4faff',cx-12,b-16-h,24,4);
}
function artDead(x,o){
  const cx=o.x+o.w/2,b=o.y+o.h,t=TH.id==='snow'?'#4a3a2e':TH.id==='lava'?'#1c1414':'#4a3a2e';
  shadow(x,cx,b-2,16,4);
  const br=(a,d,w,h)=>{PX(x,'#000',a-1,d-1,w+2,h+2);PX(x,t,a,d,w,h);};
  br(cx-6,b-56,12,56);br(cx-24,b-44,20,6);br(cx-26,b-56,6,16);br(cx+4,b-36,22,6);br(cx+22,b-50,6,18);br(cx-3,b-68,6,14);br(cx-14,b-64,4,14);
  PX(x,'rgba(255,255,255,0.15)',cx-6,b-56,3,56);
  if(TH.snow){PX(x,'#f4faff',cx-24,b-46,20,3);PX(x,'#f4faff',cx+4,b-38,22,3);}
}
