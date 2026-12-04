'use strict';
// ================= EXTRA: neue Modi, Charaktere, Bosse, Lauf speichern =================
// Wird nach allen anderen Skripten geladen und erweitert deren Daten (DIFF, CHARS, BOSS, STR ...).

// ---------- Schwierigkeit 4: ALBTRAUM (schwerer als Schwer) ----------
DIFF.push({hp:3.2,dm:2.6,cnt:2.0,sp:1.3,coin:3.2});

// ---------- 100-Wellen-Kampagne: Freischaltung ----------
// Voraussetzung: 50-Wellen-Kampagne auf LEICHT (0), NORMAL (1) und SCHWER (2) geschafft. (Albtraum = 3 ist NICHT nötig.)
const LONG_NEED=[0,1,2];
const campDone=d=>!!(save.wins&&save.wins[d])||save.hist.some(r=>r.win&&r.mode==='campaign'&&r.diff===d&&!r.long);
const longUnlocked=()=>!!save.cheat||LONG_NEED.every(campDone);
const longCount=()=>LONG_NEED.filter(campDone).length;
// Name des Modus (Endbildschirm, Verlauf)
const modeName=g=>{
  if(g.mode==='bossrush')return t('brName');
  if(g.unl)return t('unlName');
  if(g.mode==='campaign')return t('campaign')+(g.long?' 100':'');
  return t('infinity');
};

// ---------- Texte ----------
Object.assign(STR.de,{
 d3:'ALBTRAUM',buy:'KAUFEN',bCamp100:'KAMPAGNE (100 WELLEN)',bCamp100Lock:n=>`100 WELLEN · GESPERRT (${n}/3)`,bUnl:'UNLIMITED-MODUS',unlName:'Unlimited',
 longUnlocked:'NEU FREIGESCHALTET: Kampagne mit 100 Wellen!',
 extraHint:'100-Wellen-Kampagne: erst frei, wenn du die 50-Wellen-Kampagne auf LEICHT, NORMAL und SCHWER geschafft hast. Unlimited: Karten ohne Limit stapeln.',
 saveExit:'SPEICHERN & ZUM MENÜ',contRun:(c,w)=>`LAUF FORTSETZEN: ${c} · WELLE ${w}`,runBad:'Speichern nicht möglich (Browser-Speicher voll?).',
 have:n=>'Bereits '+n+((typeof G!=='undefined'&&G&&(G.unl||G.mode==='sandbox'))?'':'/5')+' vorhanden',pgLab:(a,b)=>`SEITE ${a} / ${b}`
});
Object.assign(STR.en,{
 d3:'NIGHTMARE',buy:'BUY',bCamp100:'CAMPAIGN (100 WAVES)',bCamp100Lock:n=>`100 WAVES · LOCKED (${n}/3)`,bUnl:'UNLIMITED MODE',unlName:'Unlimited',
 longUnlocked:'NEWLY UNLOCKED: 100-wave campaign!',
 extraHint:'100-wave campaign: unlocked once you have beaten the 50-wave campaign on EASY, NORMAL and HARD. Unlimited: stack cards without a limit.',
 saveExit:'SAVE & TO MENU',contRun:(c,w)=>`CONTINUE RUN: ${c} · WAVE ${w}`,runBad:'Could not save (browser storage full?).',
 have:n=>'You already have '+n+((typeof G!=='undefined'&&G&&(G.unl||G.mode==='sandbox'))?'':'/5'),pgLab:(a,b)=>`PAGE ${a} / ${b}`
});

// Cheat-Code "deviam"
Object.assign(STR.de,{cheatOn:'DEVIAM aktiv: alles freigeschaltet, unendlich Münzen! Mit "Upgrades zurücksetzen" wieder zurück.',cheatHave:'DEVIAM ist schon aktiv. Zum Beenden: "Upgrades zurücksetzen".',cheatOff:n=>`Cheat beendet: alter Stand wiederhergestellt (${n} Münzen).`});
Object.assign(STR.en,{cheatOn:'DEVIAM active: everything unlocked, infinite coins! Press "Reset upgrades" to go back.',cheatHave:'DEVIAM is already active. To end it: "Reset upgrades".',cheatOff:n=>`Cheat ended: previous state restored (${n} coins).`});

// Sandbox: Karten unbegrenzt stapelbar (Shift+Klick = +10)
Object.assign(STR.de,{sbCardsInfo:n=>`Wähle oben eine Seltenheit, dann klicke eine Fähigkeit an, um die Karte zu bekommen (Shift + Klick = +10, unbegrenzt stapelbar). Du hast ${n} Karten.`});
Object.assign(STR.en,{sbCardsInfo:n=>`Pick a rarity above, then click an ability to get the card (Shift + click = +10, unlimited stacking). You have ${n} cards.`});

// ---------- Neue Icons & Sounds ----------
Object.assign(ICONS,{
 u_barrage:{c:['#ffd23f','#fff6b0'],p:['........','.####x#.','........','####x##.','........','.####x#.','........','........']},
 u_daggers:{c:['#cfd6e6','#c8a04a'],p:['...##...','...##...','...##...','..####..','...xx...','...xx...','...xx...','........']},
 u_boomer:{c:['#c8873a','#f0b868'],p:['#x......','#x......','#x......','#x......','#x......','########','xxxxxxxx','........']},
 u_broadside:{c:['#ff6a1c','#ffe34a'],p:['..#..#..','.#x##x#.','..####..','#x####x#','..####..','.#x##x#.','..#..#..','........']}
});
Object.assign(ULT_ICON,{barrage:'u_barrage',daggers:'u_daggers',boomstorm:'u_boomer',broadside:'u_broadside'});
Object.assign(SFX,{
 bullet:()=>{noise(0.06,0.12,3500);tone(900,200,0.07,'square',0.06);},
 cannon:()=>{noise(0.25,0.25,700);tone(150,40,0.25,'sawtooth',0.14);},
 boomerang:()=>{tone(500,320,0.14,'triangle',0.1);tone(420,560,0.1,'triangle',0.06,null,0.07);}
});
Object.assign(SFX_GAP,{bullet:0.03,cannon:0.08,boomerang:0.08});

// ---------- 4 neue Charaktere (mit Münzen kaufen) ----------
Object.assign(CHARS,{
 sheriff:{id:'sheriff',name:'Sheriff',rangeTxt:'Lange Reichweite',desc:'Schnelle Pistolenschüsse. Der Held mit dem schnellsten Feuer.',
  atk:'bullet',ult:'barrage',ultName:'Kugelhagel',ultDesc:'Dauerfeuer 1.3 Sek.',ov:'gun',price:600,
  hp:100,speed:205,dmg:10,interval:0.4,range:450,pspd:1000,aoe:0,pierce:0,armor:0,
  pal:{skin:'#f1c9a0',cloth:'#a8742e',cloth2:'#5c3b1b',cowboy:'#7a4a21',cband:'#2a1a0c',eye:'#111',hideAtk:true}},
 robber:{id:'robber',name:'Räuber',rangeTxt:'Kurze Reichweite',desc:'Blitzschnelle Dolchstiche, hohe Krit-Chance. Wenig Leben.',
  atk:'swing',ult:'daggers',ultName:'Dolchhagel',ultDesc:'24 Dolche in alle Richtungen',ov:'sword',swordCol:['#cfd6e6','#ffffff'],swScale:0.6,half:0.5,critB:0.15,price:900,
  hp:105,speed:235,dmg:12,interval:0.3,range:80,pspd:600,aoe:0,pierce:0,armor:0,
  pal:{skin:'#f1c9a0',cloth:'#3a3a48',cloth2:'#22222c',bandit:'#1a1a22',hair:'#2a2a33',eye:'#111',hideAtk:true}},
 boomer:{id:'boomer',name:'Bumerang-Werfer',rangeTxt:'Mittlere Reichweite',desc:'Der Bumerang fliegt hin UND zurück und trifft Gegner zweimal.',
  atk:'boomerang',ult:'boomstorm',ultName:'Bumerangsturm',ultDesc:'5 große Bumerangs',ov:null,price:1300,
  hp:110,speed:200,dmg:20,interval:0.9,range:340,pspd:560,aoe:0,pierce:0,armor:0,
  pal:{skin:'#d9a066',cloth:'#c9a45a',cloth2:'#7a5a2a',cowboy:'#8a6a3a',cband:'#c8402a',weapon:'boom',eye:'#111',hideAtk:true}},
 pirate:{id:'pirate',name:'Pirat',rangeTxt:'Mittlere Reichweite',desc:'Feuert Kanonenkugeln mit Flächenschaden. Langsam, aber zäh.',
  atk:'cannon',ult:'broadside',ultName:'Breitseite',ultDesc:'12 Explosionen in Zielrichtung',ov:'gun',price:1800,
  hp:150,speed:175,dmg:34,interval:1.1,range:340,pspd:420,aoe:70,pierce:0,armor:0.05,
  pal:{skin:'#f1c9a0',cloth:'#a8302a',cloth2:'#3a1a1a',tricorn:'#22222c',patch:true,beard:'#3a2a1a',wide:true,eye:'#111',hideAtk:true}}
});
Object.assign(CH_EN,{
 sheriff:{name:'Sheriff',rangeTxt:'Long range',desc:'Fast pistol shots. The hero with the fastest fire rate.',ultName:'Bullet Storm',ultDesc:'Rapid fire for 1.3 s'},
 robber:{name:'Robber',rangeTxt:'Short range',desc:'Lightning-fast dagger stabs, high crit chance. Low health.',ultName:'Dagger Rain',ultDesc:'24 daggers in all directions'},
 boomer:{name:'Boomerang Thrower',rangeTxt:'Mid range',desc:'The boomerang flies out AND back and hits enemies twice.',ultName:'Boomerang Storm',ultDesc:'5 big boomerangs'},
 pirate:{name:'Pirate',rangeTxt:'Mid range',desc:'Fires cannonballs with area damage. Slow but tough.',ultName:'Broadside',ultDesc:'12 explosions along your aim'}
});
for(const id of ['sheriff','robber','boomer','pirate']){
  const C=CHARS[id];CHAR_IDS.push(id);
  C.defs=[0,1].map(a=>({key:'h_'+id+a,dr:'human',pal:Object.assign({},C.pal,{atk:!!a,weapon:C.pal.weapon&&!(a&&C.pal.hideAtk)?C.pal.weapon:null})}));
}

// ---------- 10 neue Bosse (Wellen 55-100 der langen Kampagne / Infinity) ----------
BOSS.push(
 {n:'Skorpionkaiser',dr:'scorp',sc:6,r:72,hp:24000,pats:['charge','fan','ring'],pal:{body:'#8a2a1a',claw:'#e8a03c',leg:'#5a1a0a',sting:'#ffe34a'}},
 {n:'Geisterfürst',dr:'ghost',sc:7,r:75,hp:28000,alpha:0.85,pats:['spiral','summon','ring'],pal:{body:'#b9a8ff',eye:'#ff4dd8'}},
 {n:'Kürbiskönig',dr:'pumpkin',sc:7,r:72,hp:33000,crown:[16,4],pats:['ring','fan','summon'],pal:{body:'#d8601a',dark:'#7a2a08',stem:'#2f7a1f',glow:'#9aff4a'}},
 {n:'Eisdrache',dr:'dragon',sc:7,r:80,hp:38000,pats:['fan','spiral','charge'],pal:{body:'#7ab8e6',belly:'#e8f6ff',wing:'#3f78a8',horn:'#ffffff',eye:'#ff3b3b'}},
 {n:'Schlangengott',dr:'snake',sc:8,r:72,hp:44000,pats:['spiral','charge','summon','fan'],pal:{body:'#2a8a5a',mark:'#ffd23f'}},
 {n:'Magmakoloss',dr:'golem',sc:8,r:90,hp:50000,pats:['charge','ring','fan','spiral'],pal:{body:'#7a2a1a',light:'#ff8a3c',dark:'#3a0e08',eye:'#ffe34a'}},
 {n:'Vampirkaiser',dr:'human',sc:7,r:85,hp:58000,crown:[16,2],pats:['ring','summon','fan','spiral'],pal:{skin:'#e8dcea',cloth:'#2a0a33',cloth2:'#12051a',cape:'#a01830',wings:'#5a0f1c',hair:'#111',eye:'#ff2222',mouth:'#a01020',wide:true,weapon:'staff',orb:'#ff2a4a'}},
 {n:'Nachtdrache',dr:'dragon',sc:8,r:92,hp:66000,pats:['spiral','ring','charge','fan'],pal:{body:'#2a1a3a',belly:'#6a3a8a',wing:'#4a2a6a',horn:'#d8b0ff',eye:'#d84dff'}},
 {n:'Sternenverschlinger',dr:'kraken',sc:8,r:92,hp:76000,pats:['spiral','ring','summon','fan','charge'],pal:{body:'#2a4ab0',light:'#8ab8ff',dark:'#14246a'}},
 {n:'Chaosauge',dr:'eye',sc:9,r:100,hp:90000,pats:['spiral','ring','fan','summon','charge'],pal:{iris:'#3cffb0',tent:'#1a5a4a',spike:'#e8ff3c'}}
);
BOSS.forEach((d,i)=>{d.key='b'+i;});
Object.assign(EN_NAMES,{b10:'Scorpion Kaiser',b11:'Ghost Lord',b12:'Pumpkin King',b13:'Ice Dragon',b14:'Serpent God',b15:'Magma Colossus',b16:'Vampire Emperor',b17:'Night Dragon',b18:'Star Devourer',b19:'Chaos Eye'});

// ---------- Bumerang ----------
// Phase 0: fliegt nach draussen, Phase 1: kehrt zum Spieler zurück (trifft Gegner dann erneut)
function initBoom(pj,life){
  pj.ph=0;pj.t0=life*0.87;pj.age=0;pj.life=999;pj.pierce=999;pj.spd0=Math.hypot(pj.vx,pj.vy)||1;pj.rot=0;
}
function updBoomerang(b,dt){
  const p=G.p;b.age+=dt;b.rot=(b.rot||0)+dt*18;
  if(b.ph===0){
    const ox=b.x,oy=b.y;
    b.x+=b.vx*dt;b.y+=b.vy*dt;
    const wall=hitSolid(b.x,b.y,3)||!losClear(ox,oy,b.x,b.y);
    if(wall){b.x=ox;b.y=oy;}
    if(wall||b.age>=b.t0){b.ph=1;b.hit.clear();}
  }else{
    const dx=p.x-b.x,dy=p.y-b.y,d=Math.hypot(dx,dy)||1,sp=b.spd0*1.15;
    if(d<22||b.age>b.t0+6){b.life=0;return;}
    b.vx=dx/d*sp;b.vy=dy/d*sp;b.x+=b.vx*dt;b.y+=b.vy*dt;
  }
  for(const e of G.en){
    if(e.dead||b.hit.has(e.id))continue;
    if(Math.hypot(e.x-b.x,e.y-b.y)<e.r+b.r){
      b.hit.add(e.id);const d=hurt(e,b.dmg);applyOnHit(e,d||b.dmg,b.burn,b.aoe,false);spark(b.x,b.y,'#f0b868',3);
    }
  }
}

// ---------- Lauf speichern / fortsetzen ----------
const RUN_KEY='pixellegends_run';
function runDefs(){
  const m={};
  for(const d of NORM)m[d.key]=d;
  for(const d of BOSS)m[d.key]=d;
  if(typeof MBOSS!=='undefined')for(const d of MBOSS)m[d.key]=d;
  return m;
}
function serializeRun(){
  const g=G,P=g.p,pp=Object.assign({},P);delete pp.s;delete pp.swing;pp.shCap=P.s?P.s.shield:0;
  return {v:1,ts:Date.now(),mode:g.mode,seed:g.seed,diff:g.diff,ch:g.ch.id,long:!!g.long,unl:!!g.unl,cont:!!g.cont,
    t:g.t,wave:g.wave,active:!!g.active,level:g.level,xp:g.xp,xpNeed:g.xpNeed,kills:g.kills,runCoins:g.runCoins,dmgDone:g.dmgDone,
    breakT:g.breakT,spawnT:g.spawnT,id:g.id,pend:g.pend.slice(),q:g.q.slice(),cam:{x:g.cam.x,y:g.cam.y},
    picks:g.picks.map(o=>({a:o.a.id,t:o.t,special:!!o.special,v:o.v,p:o.p})),
    p:pp,
    en:g.en.filter(e=>!e.dead&&e.def&&e.def.key).map(e=>{const r=Object.assign({},e);delete r.def;delete r.sh;delete r.pats;r.dk=e.def.key;return r;}),
    pr:g.pr.map(b=>Object.assign({},b,{hit:Array.from(b.hit)})),
    eb:g.eb.map(b=>Object.assign({},b)),pk:g.pk.filter(k=>!k.got).map(k=>Object.assign({},k)),
    sched:g.sched.map(m=>Object.assign({},m)),late:g.late.map(l=>Object.assign({},l)),shotQ:(g.shotQ||[]).map(q=>Object.assign({},q))};
}
function storeRun(){
  try{localStorage.setItem(RUN_KEY,JSON.stringify(serializeRun()));return true;}catch(e){console.error(e);return false;}
}
function loadRunData(){
  try{const s=JSON.parse(localStorage.getItem(RUN_KEY));if(s&&s.v===1&&CHARS[s.ch]&&owned(s.ch))return s;}catch(e){}
  return null;
}
function restoreRun(sn){
  const C=CHARS[sn.ch],defs=runDefs();
  sel=sn.ch;
  buildWorld(sn.seed);
  const picks=[];
  for(const o of sn.picks){const a=ABIL.find(x=>x.id===o.a);if(a)picks.push({a,t:o.t,special:o.special,v:o.v,p:o.p});}
  const en=[];
  for(const r of sn.en){
    const d=defs[r.dk];if(!d)continue;
    const e=Object.assign({},r);delete e.dk;e.def=d;e.sh=d.sh;if(e.boss)e.pats=d.pats;
    en.push(e);
  }
  const p=Object.assign({swing:null,barrage:0,barT:0},sn.p);p.s={shield:sn.p.shCap||0};delete p.shCap;
  G={mode:sn.mode,seed:sn.seed,diff:sn.diff,ch:C,state:'pause',t:sn.t,wave:sn.wave,active:sn.active,en,
    pr:sn.pr.map(b=>Object.assign({},b,{hit:new Set(b.hit||[])})),eb:sn.eb||[],pk:sn.pk||[],fx:[],sched:sn.sched||[],dying:[],late:sn.late||[],picks,agg:[],
    level:sn.level,xp:sn.xp,xpNeed:sn.xpNeed,pend:sn.pend||[],kills:sn.kills,runCoins:sn.runCoins,dmgDone:sn.dmgDone,shake:0,q:sn.q||[],
    breakT:sn.breakT,spawnT:sn.spawnT,id:sn.id,banner:null,saveT:0,cam:sn.cam,p,shotQ:sn.shotQ||[],
    long:!!sn.long,unl:!!sn.unl,cont:!!sn.cont};
  computeStats();
  G.p.hp=Math.min(G.p.hp,G.p.maxhp);
  mouse.l=false;mouse.r=false;
  $('pSeed').textContent=t('stSeed')+': '+sn.seed+' · '+thName();
  try{localStorage.removeItem(RUN_KEY);}catch(e){}
  showOv('pause');
}

// Boss Rush: 20 Bosse nacheinander (einer pro "Welle"), Heilung dazwischen, 2 Start-Karten
Object.assign(STR.de,{brName:'Boss Rush',brWin:'BOSS RUSH GESCHAFFT!',bBossRush:'BOSS RUSH',brWave:(n,m)=>`BOSS ${n} / ${m}`,
 brHint:'Boss Rush: alle 20 Bosse nacheinander, dazwischen 35% Heilung.'});
Object.assign(STR.en,{brName:'Boss Rush',brWin:'BOSS RUSH COMPLETE!',bBossRush:'BOSS RUSH',brWave:(n,m)=>`BOSS ${n} / ${m}`,
 brHint:'Boss Rush: all 20 bosses in a row, 35% heal in between.'});
{
  const _startWave=startWave;
  startWave=function(n){
    if(G.mode!=='bossrush')return _startWave(n);
    G.wave=n;G.active=true;G.q=[];G.spawnT=1;
    const idx=(n-1)%BOSS.length;
    spawnBoss(idx);
    setBanner(t('bBoss')+enName(BOSS[idx]),t('brWave',n,BOSS.length));
  };
  const _waveDone=waveDone;
  waveDone=function(){
    if(G.mode==='bossrush'){
      if(G.wave>=BOSS.length){G.active=false;endRun(true);$('overTitle').textContent=t('brWin');return;}
      const h0=G.p.hp;G.p.hp=Math.min(G.p.maxhp,G.p.hp+G.p.maxhp*0.35);
      const gh=Math.round(G.p.hp-h0);if(gh>0)floaty(G.p.x,G.p.y-30,'+'+gh,'#6bff8a');
    }
    _waveDone();
  };
  const _startRun=startRun;
  startRun=function(mode,seedOv,opts){
    const before=G;
    _startRun(mode,seedOv,opts);
    if(mode==='bossrush'&&G&&G!==before&&G.mode==='bossrush')G.pend.push(0,0);
  };
}

// ---------- Oberfläche ----------
(function(){
  const st=document.createElement('style');
  st.textContent='#diffRow .dbtn[data-d="3"].sel{background:#8a2fd0!important;color:#fff!important}'
    +'.ch.shop{border-style:dashed;opacity:.95}'
    +'.ch .buyrow{margin-top:auto;padding-top:12px;text-align:center}'
    +'.ch .buy{min-width:190px}'
    +'.ch .buy:disabled{opacity:.5}'
    +'#pgNav{display:flex;justify-content:center;align-items:center;gap:16px;margin:6px 0}'
    +'#pgNav button{min-width:56px}'
    +'#extraHint{font-size:12px;color:#8a8aa8;text-align:center;margin:6px 0 0}';
  document.head.appendChild(st);
  // 4. Schwierigkeits-Knopf
  const d2=document.querySelector('.dbtn[data-d="2"]');
  if(d2&&!document.querySelector('.dbtn[data-d="3"]')){
    const d3=d2.cloneNode(false);d3.dataset.d='3';d3.classList.remove('sel');d3.removeAttribute('id');d3.removeAttribute('data-i18n');
    d2.parentNode.insertBefore(d3,d2.nextSibling);
    d3.addEventListener('click',()=>{save.opt.diff=3;persist();applyLang();});
  }
  // Seiten-Navigation für die Charakterkarten
  const ch=$('chars');
  if(ch&&!$('pgNav')){
    const nav=document.createElement('div');nav.id='pgNav';
    nav.innerHTML='<button class="lbtn" id="pgPrev">&lt;</button><span id="pgLab"></span><button class="lbtn" id="pgNext">&gt;</button>';
    ch.parentNode.insertBefore(nav,ch);
    $('pgPrev').onclick=()=>{menuPage=(menuPage-1+pageCount())%pageCount();renderMenu();};
    $('pgNext').onclick=()=>{menuPage=(menuPage+1)%pageCount();renderMenu();};
  }
  // Menü-Knöpfe: 100-Wellen-Kampagne, Unlimited, Lauf fortsetzen
  const bc=$('bCamp');
  if(bc&&!$('bCamp100')){
    const row=bc.parentNode,row2=row.cloneNode(false);row2.id='extraRow';
    const mk=(id,fn)=>{const b=bc.cloneNode(false);b.id=id;b.removeAttribute('data-i18n');b.onclick=fn;row2.appendChild(b);return b;};
    mk('bCamp100',()=>startRun('campaign',undefined,{long:true}));
    mk('bUnl',()=>startRun('endless',undefined,{unl:true}));
    mk('bBossRush',()=>startRun('bossrush'));
    mk('bRunCont',()=>{const sn=loadRunData();if(sn)restoreRun(sn);else renderMenu();});
    row.parentNode.insertBefore(row2,row.nextSibling);
    const hint=document.createElement('div');hint.id='extraHint';row2.parentNode.insertBefore(hint,row2.nextSibling);
  }
  // Pause: SPEICHERN & ZUM MENÜ
  const br=$('bResume');
  if(br&&!$('bSaveExit')){
    const b=br.cloneNode(false);b.id='bSaveExit';b.removeAttribute('data-i18n');
    b.onclick=()=>{
      if(!G||G.state!=='pause'||G.mode==='sandbox')return;
      persist();
      if(!storeRun()){alert(t('runBad'));return;}
      G=null;renderMenu();showOv('menu');
    };
    br.parentNode.insertBefore(b,br.nextSibling);
  }
})();
function refreshExtra(){
  const pc=pageCount(),nav=$('pgNav');
  if(nav){nav.style.display=pc>1?'flex':'none';$('pgLab').textContent=t('pgLab',menuPage+1,pc);}
  const b100=$('bCamp100'),bu=$('bUnl'),br=$('bRunCont'),hint=$('extraHint');
  if(b100){
    const lu=longUnlocked();
    b100.textContent=lu?t('bCamp100'):t('bCamp100Lock',longCount());
    b100.disabled=!lu;b100.style.opacity=lu?'':'0.55';
  }
  if(bu)bu.textContent=t('bUnl');
  const bbr=$('bBossRush');if(bbr)bbr.textContent=t('bBossRush');
  if(br){
    const sn=loadRunData();
    br.style.display=sn?'':'none';
    if(sn)br.textContent=t('contRun',chT(CHARS[sn.ch],'name'),sn.wave);
  }
  if(hint)hint.textContent=t('extraHint')+' '+t('brHint');
  const sv=$('bSaveExit');if(sv)sv.textContent=t('saveExit');
  const d3=document.querySelector('.dbtn[data-d="3"]');if(d3){d3.textContent=t('d3');d3.classList.toggle('sel',save.opt.diff===3);}
}
// Pause-Menü: Speichern-Knopf nicht im Sandbox-Modus
{
  const _showOv=showOv;
  showOv=function(id){
    _showOv(id);
    if(id==='pause'){const sv=$('bSaveExit');if(sv){sv.textContent=t('saveExit');sv.style.display=(G&&G.mode==='sandbox')?'none':'';}}
  };
}
// "Nochmal" / "Gleiche Map" behalten den Modus (100 Wellen / Unlimited)
{
  const opts=()=>G?{long:G.mode==='campaign'&&!!G.long,unl:!!G.unl}:undefined;
  $('bAgain').onclick=()=>{if(G)startRun(G.mode,undefined,opts());};
  $('bSame').onclick=()=>{if(G)startRun(G.mode,G.seed,opts());};
}
// Upgrades-Reset in den Optionen setzt jetzt auch gekaufte Charaktere zurück (Münzen kommen zurück)
Object.assign(STR.de,{
 upLab:'Upgrades & Käufe',upResetBtn:'UPGRADES & CHARAKTERE ZURÜCKSETZEN',upResetSure:'SICHER? NOCHMAL KLICKEN',
 upResetNone:'Es gibt nichts zurückzusetzen.',upResetDone:n=>`Zurückgesetzt! +${n} Münzen zurück.`
});
Object.assign(STR.en,{
 upLab:'Upgrades & purchases',upResetBtn:'RESET UPGRADES & HEROES',upResetSure:'SURE? CLICK AGAIN',
   upResetNone:'Nothing to reset.',upResetDone:n=>`Reset! +${n} coins refunded.`
});
applyLang();
// ---------- Design-Politur: übersichtliches Heldenmenü (alles muss in 1280x720 passen) ----------
(function(){
  const m=$('menu');if(!m||$('menuHead'))return;
  // Kopfzeile: Münzen | Titel | Seitenwahl
  const head=document.createElement('div');head.id='menuHead';
  const h2=m.querySelector('h2'),coins=$('coinsTop'),nav=$('pgNav');
  if(h2){m.insertBefore(head,h2);head.appendChild(coins);head.appendChild(h2);if(nav)head.appendChild(nav);}
  // Unterer Bereich: Schwierigkeit/Seed/Zurück, Modus-Knöpfe in einem Raster, Hinweise
  const oldRow=$('bCamp')?$('bCamp').parentNode:null,diff=$('diffRow'),back=$('bMenuBack'),extraRow=$('extraRow');
  const bot=document.createElement('div');bot.id='menuBot';
  m.insertBefore(bot,diff||null);
  if(diff){bot.appendChild(diff);if(back)diff.appendChild(back);}
  const runc=$('bRunCont');if(runc)bot.appendChild(runc);
  const grid=document.createElement('div');grid.id='modeGrid';bot.appendChild(grid);
  for(const id of ['bCamp','bEnd','bSand','bCamp100','bUnl','bBossRush']){const b=$(id);if(b)grid.appendChild(b);}
  if(oldRow)oldRow.style.display='none';
  if(extraRow)extraRow.style.display='none';
  const h1=$('extraHint'),h0=m.querySelector(':scope > .hint');
  if(h0)bot.appendChild(h0);
  if(h1)bot.appendChild(h1);
  const st=document.createElement('style');
  st.textContent=`
#menu{justify-content:flex-start!important;padding:12px 20px 10px!important}
#menuHead{display:flex;align-items:center;justify-content:space-between;width:100%;padding-right:76px;gap:12px;min-height:46px}
#menuHead h2{margin:0;font-size:22px;flex:1;text-align:center;letter-spacing:1px}
#menuHead #coinsTop{margin:0;font-size:20px;min-width:170px;text-align:left}
#menuHead #pgNav{margin:0;min-width:210px;justify-content:flex-end;gap:10px}
#menuHead #pgNav span{font-size:14px;color:#9fb0ff}
#menuHead #pgNav button{padding:3px 10px;font-size:14px;min-width:44px}
#bHome{top:8px!important;right:14px!important}
#chars{margin:8px 0 0!important;gap:12px!important;align-items:stretch}
#chars .ch{width:296px!important;flex:0 0 296px;padding:10px 12px;position:relative;display:flex;flex-direction:column;background:#17152b;transition:border-color .1s,background .1s}
#chars .ch:hover{border-color:#6a62b0}
#chars .ch{min-height:402px}
#chars .ch.sel{border-color:#ffd23f;background:#241f40;box-shadow:0 0 0 2px rgba(255,210,63,.35),0 0 16px rgba(255,210,63,.3)}
#chars .ch.sel::after{content:'\\2714';position:absolute;top:8px;right:12px;color:#ffd23f;font-size:18px;font-family:'Segoe UI',Arial,sans-serif}
#chars .ch.lock{opacity:.75;filter:saturate(.5)}
#chars .chh{gap:10px;margin-bottom:2px}
#chars .chh canvas{width:56px;height:56px;flex:0 0 56px}
#chars .chh b{font-size:19px}
#chars .chh small{font-size:13px;color:#8fa0e8}
#chars .cd{margin:6px 0 6px;font-size:13px;min-height:34px;color:#c3c9f0;line-height:1.2}
#chars .stats{font-size:12px;background:#0e0c1a;border-left:3px solid #6a62b0;padding:4px 7px;margin:0 0 5px;color:#e8e8ff}
#chars .ult{font-size:12px;margin:0 0 5px;line-height:1.2;min-height:30px}
#chars .hint{font-size:12px;margin:0 0 5px!important;padding-bottom:5px;border-bottom:2px solid #35305f;color:#9aa0d0}
#chars .up{font-size:13px;margin-top:0;padding:2px 0;border-bottom:1px solid #26234a}
#chars .up button{padding:1px 7px;font-size:12px;min-width:66px}
#diffRow{width:100%;margin:0!important;gap:6px!important;justify-content:flex-start!important}
#diffRow>span{font-size:14px;color:#c8c8e8;margin-right:4px}
#diffRow>span:nth-of-type(2){margin-left:auto}
#diffRow .dbtn{min-width:104px;padding:6px 8px;font-size:14px}
#seedIn{width:150px;font-size:14px;padding:5px 8px}
#menuBot{margin-top:auto;width:100%;display:flex;flex-direction:column;gap:8px;background:rgba(23,21,43,.8);border:3px solid #35305f;padding:8px 12px}
#modeGrid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
#modeGrid .gbtn{min-width:0;width:100%;margin:0;padding:9px 6px;font-size:14px}
#bMenuBack{min-width:0;margin:0 0 0 14px;padding:6px 18px;font-size:14px}
#bRunCont{min-width:0;width:100%;margin:0;padding:8px 6px;font-size:14px;background:#2f7fd0}
#bBossRush{background:#c8403a;border-color:#2c0d0d;box-shadow:-3px -3px 0 inset #7a2420,3px 3px 0 inset #f07f78}
#bUnl{background:#8a4fd0;border-color:#1c0d2c;box-shadow:-3px -3px 0 inset #52308a,3px 3px 0 inset #c08ff0}
#bCamp100{background:#d89a2a;border-color:#2c200d;box-shadow:-3px -3px 0 inset #8a5f18,3px 3px 0 inset #f0c870}
#bEnd{background:#3f7fd8;border-color:#0d1a2c;box-shadow:-3px -3px 0 inset #264b82,3px 3px 0 inset #7fb0f0}
#menuBot .hint,#menuBot #extraHint{font-size:12px;margin:0;line-height:1.25;color:#8a8aa8;text-align:center;text-shadow:none}
`;
  document.head.appendChild(st);
  if(typeof refreshExtra==='function')refreshExtra();
})();
// ---------- Design-Politur: Optionen aufgeräumt ----------
(function(){
  const st=document.createElement('style');
  st.textContent=`
#optBox .orow{min-height:44px;margin:6px 0!important;align-items:center}
#optBox .lab{text-transform:uppercase;font-size:15px;letter-spacing:.5px;color:#ffd23f}
#optBox .orow:nth-child(4),#codeBox,#saveBox{border-top:2px solid #35305f;margin-top:10px;padding-top:8px}
#codeBox{margin-top:10px}
#codeBox>div:nth-child(3){border-top:2px solid #35305f;margin-top:10px!important;padding-top:8px}
#optBox .lbtn{min-width:128px}
.oin{border-color:#4a4580!important;background:#0e0c1a}
#codeIn{width:190px!important}
#saveIn{width:300px!important}
#saveBox .orow:nth-of-type(2){justify-content:flex-end;min-height:0}
#saveBox .orow:nth-of-type(2)>span:first-child{display:none}
#saveBox .lbtn{min-width:140px}
#bUpReset,#bReset{min-width:280px!important}
#bOptBack{min-width:200px;margin-top:12px;padding:12px 24px;font-size:16px}
`;
  document.head.appendChild(st);
})();

