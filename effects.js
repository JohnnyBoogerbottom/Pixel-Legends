'use strict';
// ================= EFFEKTE: Blut-Spritzer, Boss-Aufloesung, verzoegerte Belohnung =================
// kleine, kurze rote Explosion beim Besiegen eines normalen Gegners
function blood(x,y,r){
  const n=Math.min(12,6+Math.floor(r/4));
  for(let i=0;i<n&&G.fx.length<300;i++){
    const a=Math.random()*6.283,sp=rnd(60,200);
    G.fx.push({t:'p',x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life:0.3,max:0.3,c:i%3?'#b0102a':'#e0283c',r:rnd(3,6)});
  }
  if(G.fx.length<300)G.fx.push({t:'ring',x,y,r:Math.min(36,r+14),life:0.18,max:0.18,c:'200,16,40'});
}
// jedes Frame: Belohnung (Level-Up-Karte) erst nach der Todes-Animation, Animationen aufraeumen
function fxTick(){
  if(!G.late)return;
  for(let i=G.late.length-1;i>=0;i--)if(G.t>=G.late[i].t){G.pend.push(G.late[i].k);G.late.splice(i,1);}
  if(G.dying.length)G.dying=G.dying.filter(d=>G.t-d.t0<d.max);
}
const DHASH=(i,j)=>{let h=Math.imul(i+1,73856093)^Math.imul(j+1,19349663);h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)%1000/1000;};
// Boss: loest sich in Pixelbloecke auf, Strahlen kommen heraus, dann verschwindet er in einem Blitz.
// Mini-Boss: gleiche Idee, kuerzer, kleiner, ohne Bildschirm-Blitz.
function drawDying(cx,cy){
  if(!G.dying||!G.dying.length)return;
  for(const d of G.dying){
    const u=clamp((G.t-d.t0)/d.max,0,1),big=!d.mini,split=big?0.72:0.7;
    const ox=d.x,oy=d.y-d.sc*3,S=d.sc;
    if(u<split){
      const k=u/split,shake=(1-k*0.3)*(big?4:2.5);
      const sx=Math.round(Math.sin(G.t*90)*shake),sy=Math.round(Math.cos(G.t*77)*shake*0.6);
      const dis=clamp((k-0.2)/0.75,0,1),flash=((G.t*18)|0)%2===0;
      const src=getSpr(d.def,0,flash),B=2,Z=src.width/32;
      // Strahlen (hinter dem Sprite)
      const n=big?14:8,len=(big?420:200)*Math.min(1,k*1.4)+20,w=big?10:6,cols=big?['#fff3a0','#ffffff']:['#ffb84a','#ffe0a0'];
      for(let r=0;r<n;r++){
        ctx.save();ctx.translate(Math.round(ox),Math.round(oy));ctx.rotate(r*Math.PI*2/n+G.t*0.8);
        ctx.globalAlpha=0.3+0.5*k;ctx.fillStyle=cols[r%2];ctx.fillRect(10,-w/2,len,w);
        ctx.globalAlpha=0.9*k;ctx.fillStyle='#ffffff';ctx.fillRect(10,-1,len*0.8,2);
        ctx.restore();
      }
      ctx.save();ctx.translate(Math.round(ox+sx),Math.round(oy+sy));if(d.face<0)ctx.scale(-1,1);
      for(let j=0;j<32;j+=B)for(let i=0;i<32;i+=B){
        const th=DHASH(i,j),bx=Math.round((i-16)*S),by=Math.round((j-16)*S);
        if(th<dis){
          const age=dis-th;
          if(age<0.2){ctx.globalAlpha=1-age/0.2;ctx.fillStyle=(i+j)%4?cols[0]:'#ffffff';ctx.fillRect(bx,by-Math.round(age*260),B*S,B*S);ctx.globalAlpha=1;}
          continue;
        }
        ctx.drawImage(src,i*Z,j*Z,B*Z,B*Z,bx,by-Math.round(dis*th*14*S*0.6),B*S,B*S);
      }
      ctx.restore();
    }else{
      const f=(u-split)/(1-split);
      if(!d.fl){d.fl=1;sfx(big?'boom':'kill');G.shake=Math.max(G.shake,big?12:6);}
      ctx.save();
      // Blitz-Saeule + gezackter Blitz
      const pw=Math.round((1-f)*(big?40:16)),ph=big?800:360;
      ctx.fillStyle='#ffffff';ctx.globalAlpha=Math.min(1,(1-f)*1.3);ctx.fillRect(Math.round(ox-pw/2),Math.round(oy-ph),pw,ph+80);
      ctx.fillStyle=big?'#bfe8ff':'#ffe0a0';ctx.fillRect(Math.round(ox-pw/4),Math.round(oy-ph),Math.max(1,Math.round(pw/2)),ph+80);
      ctx.globalAlpha=1;ctx.strokeStyle='#ffffff';ctx.lineWidth=big?6:4;
      for(let b=0;b<(big?2:1);b++){
        ctx.beginPath();ctx.moveTo(ox,oy-ph);
        for(let i=1;i<8;i++)ctx.lineTo(ox+rnd(-22,22)*(1-f),oy-ph+(ph+20)*i/8);
        ctx.lineTo(ox,oy+20);ctx.stroke();
      }
      // Lichtkreis
      ctx.globalAlpha=(1-f)*0.9;ctx.fillStyle='#ffffff';ctx.beginPath();ctx.arc(Math.round(ox),Math.round(oy),(big?260:110)*f+20,0,7);ctx.fill();
      // Bildschirm-Blitz (nur Boss)
      if(big){ctx.globalAlpha=(1-f)*0.7;ctx.fillRect(cx,cy,W,H);}
      ctx.restore();
    }
  }
  ctx.globalAlpha=1;
}
