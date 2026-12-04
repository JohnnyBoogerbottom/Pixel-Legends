'use strict';
// ================= SOUND (8-Bit, im Code erzeugt) =================
let AC=null,MG=null,SG=null,MUG=null,noiseBuf=null;
const sfxLast={};
function audioInit(){
  if(AC){if(AC.state==='suspended')AC.resume();return;}
  try{
    AC=new (window.AudioContext||window.webkitAudioContext)();
    MG=AC.createGain();MG.connect(AC.destination);
    SG=AC.createGain();SG.gain.value=1;SG.connect(MG);
    MUG=AC.createGain();MUG.gain.value=0.22;MUG.connect(MG);
    noiseBuf=AC.createBuffer(1,AC.sampleRate*0.5,AC.sampleRate);
    const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    applyVol();startMusic();
  }catch(e){AC=null;}
}
function applyVol(){if(MG)MG.gain.value=Math.pow(save.opt.vol,1.6)*0.5;}
function tone(f0,f1,dur,type,vol,dest,delay){
  if(!AC)return;
  const t0=AC.currentTime+(delay||0),o=AC.createOscillator(),g=AC.createGain();
  o.type=type;o.frequency.setValueAtTime(f0,t0);if(f1!==f0)o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t0+dur);
  g.gain.setValueAtTime(vol,t0);g.gain.exponentialRampToValueAtTime(0.0001,t0+dur);
  o.connect(g);g.connect(dest||SG);o.start(t0);o.stop(t0+dur+0.02);
}
function noise(dur,vol,fq){
  if(!AC)return;
  const s=AC.createBufferSource(),g=AC.createGain(),f=AC.createBiquadFilter();
  s.buffer=noiseBuf;f.type='lowpass';f.frequency.value=fq||1200;
  g.gain.setValueAtTime(vol,AC.currentTime);g.gain.exponentialRampToValueAtTime(0.0001,AC.currentTime+dur);
  s.connect(f);f.connect(g);g.connect(SG);s.start();s.stop(AC.currentTime+dur);
}
const SFX={
 bolt:()=>tone(620,300,0.12,'triangle',0.16),
 fire:()=>{tone(300,120,0.16,'sawtooth',0.1);noise(0.1,0.08,2000);},
 arrow:()=>{tone(900,300,0.09,'square',0.07);},
 swing:()=>{noise(0.12,0.16,2500);tone(260,90,0.1,'sawtooth',0.07);},
 hit:()=>tone(200,90,0.05,'square',0.06),
 kill:()=>{tone(300,70,0.1,'square',0.07);},
 boom:()=>{noise(0.45,0.3,900);tone(120,35,0.4,'sawtooth',0.14);},
 coin:()=>{tone(988,988,0.05,'square',0.06);tone(1319,1319,0.09,'square',0.06,null,0.05);},
 xp:()=>tone(700,900,0.04,'triangle',0.04),
 hurt:()=>{tone(180,50,0.18,'sawtooth',0.16);},
 ult:()=>{tone(500,60,0.55,'sawtooth',0.14);noise(0.4,0.14,1800);},
 level:()=>{[523,659,784,1047].forEach((f,i)=>tone(f,f,0.14,'square',0.08,null,i*0.08));},
 win:()=>{[523,659,784,1047,1319].forEach((f,i)=>tone(f,f,0.2,'square',0.09,null,i*0.12));},
 lose:()=>{[392,330,262,196].forEach((f,i)=>tone(f,f*0.9,0.25,'triangle',0.14,null,i*0.18));},
 click:()=>tone(600,800,0.05,'square',0.06)
};
const SFX_GAP={hit:0.035,kill:0.05,xp:0.05,coin:0.06,bolt:0.05,arrow:0.05,fire:0.05,swing:0.05,hurt:0.1};
function sfx(n){
  if(!AC||save.opt.vol<=0)return;
  const now=AC.currentTime,g=SFX_GAP[n]||0;
  if(sfxLast[n]&&now-sfxLast[n]<g)return;
  sfxLast[n]=now;if(SFX[n])SFX[n]();
}
// ---- einfache Hintergrundmusik ----
const BASS=[110,110,131,131,98,98,123,123],LEAD=[440,0,523,0,587,523,0,392,440,0,523,659,587,0,523,0];
let musStep=0,musTimer=null;
function startMusic(){
  if(musTimer)return;
  musTimer=setInterval(()=>{
    if(!AC||save.opt.vol<=0||document.hidden)return;
    const i=musStep++;
    if(i%2===0)tone(BASS[(i>>1)%8],BASS[(i>>1)%8],0.36,'triangle',0.5,MUG);
    const l=LEAD[i%16];if(l)tone(l,l,0.2,'square',0.16,MUG);
  },230);
}
