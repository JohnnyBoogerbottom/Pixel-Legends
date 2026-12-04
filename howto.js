'use strict';
// ================= HOW TO PLAY: Steuerung + Dinge mit kleinen Pixel-Bildern =================
function hMouse(x,side){
  x.fillStyle='#000';x.fillRect(11,3,26,42);
  x.fillStyle='#d8d8e8';x.fillRect(13,5,22,38);
  x.fillStyle=side===0?'#ffd23f':'#9a9ab0';x.fillRect(13,5,10,15);
  x.fillStyle=side===1?'#ffd23f':'#9a9ab0';x.fillRect(25,5,10,15);
  x.fillStyle='#000';x.fillRect(23,5,2,15);x.fillRect(13,20,22,2);
}
function hBullet(x,cx,cy,c1,c2,c3){
  const sq=(s,c)=>{x.fillStyle=c;x.fillRect(Math.round(cx-s/2),Math.round(cy-s/2),s,s);};
  sq(24,'#000');sq(18,c1);sq(12,c2);sq(5,c3);
}
const HTD={
  heart:x=>{
    const P=['.##.##.','#######','#######','.#####.','..###..','...#...'];
    P.forEach((r,j)=>{for(let i=0;i<7;i++)if(r[i]==='#'){x.fillStyle='#000';x.fillRect(5+i*5-2,9+j*5-2,9,9);}});
    P.forEach((r,j)=>{for(let i=0;i<7;i++)if(r[i]==='#'){x.fillStyle='#e0243c';x.fillRect(5+i*5,9+j*5,5,5);}});
    x.fillStyle='#ff9aa8';x.fillRect(10,14,5,5);
  },
  coin:x=>x.drawImage(iconCanvas('coin'),0,0,48,48),
  gem:x=>{
    const F=(a,b,w,h,c)=>{x.fillStyle=c;x.fillRect(24+a*3,24+b*3,w*3,h*3);};
    F(-5,-2,10,4,'#000');F(-2,-5,4,10,'#000');F(-4,-4,8,8,'#000');F(-3,-3,6,6,'#1fa8e0');F(-2,-2,3,3,'#8be8ff');
  },
  cards:x=>{
    [[3,RAR[0].c,8],[18,RAR[2].c,4],[33,RAR[5].c,8]].forEach(([a,c,y])=>{
      x.fillStyle='#000';x.fillRect(a,y,13,30);x.fillStyle=c;x.fillRect(a+2,y+2,9,26);x.fillStyle='#fff';x.fillRect(a+4,y+5,4,4);
    });
  },
  shop:x=>{
    for(let i=0;i<6;i++){x.fillStyle=i%2?'#f2ecdc':'#d03a3a';x.fillRect(4+i*7,8,7,12);}
    x.fillStyle='#000';x.fillRect(4,20,42,2);x.fillStyle='#3a2a1c';x.fillRect(5,22,40,14);
    x.fillStyle='#8a5a2b';x.fillRect(3,34,44,8);x.fillStyle='#a8743a';x.fillRect(3,34,44,3);
    ['#4aa3ff','#d84dff','#ffb02e'].forEach((c,i)=>{x.fillStyle=c;x.fillRect(9+i*10,28,6,7);});
  },
  water:x=>{
    x.fillStyle='#000';x.fillRect(2,12,44,28);x.fillStyle='#2a5a7a';x.fillRect(4,14,40,24);
    x.fillStyle='#3f8fc0';x.fillRect(8,18,32,16);x.fillStyle='#8fd0f0';x.fillRect(12,22,10,3);x.fillRect(26,28,10,3);
  },
  bulR:x=>hBullet(x,24,24,'#8a1030','#ff4d6a','#fff'),
  bulP:x=>{
    [[6,38,6],[11,33,8],[17,28,10],[23,24,12]].forEach(([a,b,s])=>{x.globalAlpha=0.5;x.fillStyle='#b04dff';x.fillRect(a-s/2,b-s/2,s,s);});
    x.globalAlpha=1;hBullet(x,34,20,'#5a1a8a','#d86bff','#fff');
  },
  mouseL:x=>hMouse(x,0),
  mouseR:x=>hMouse(x,1),
  mode:x=>x.drawImage(iconCanvas('boss'),0,0,48,48),
  seed:x=>{
    x.fillStyle='#000';x.fillRect(2,4,44,40);x.fillStyle='#3a7a3a';x.fillRect(4,6,40,36);
    x.fillStyle='#2a5a2a';x.fillRect(8,10,8,8);x.fillRect(30,28,8,8);x.fillRect(22,12,6,6);
    x.fillStyle='#3a6ab0';x.fillRect(10,28,14,8);x.fillStyle='#8a8a98';x.fillRect(32,12,6,6);
    x.fillStyle='#ffd23f';x.fillRect(22,22,4,4);
  }
};
const hkb=s=>`<span class="kb">${s}</span>`;
const hcv=d=>`<canvas data-d="${d}" width="48" height="48"></canvas>`;
const HOW_CTRL=[
  {k:hkb('W')+hkb('A')+hkb('S')+hkb('D'),
    de:['Bewegen','Laufe mit WASD oder den Pfeiltasten.'],en:['Move','Walk with WASD or the arrow keys.']},
  {k:hcv('mouseL'),
    de:['Angreifen','Ziele mit dem Mauszeiger. Linksklick halten = dauerhaft angreifen.'],en:['Attack','Aim with the mouse. Hold the left button to keep attacking.']},
  {k:hcv('mouseR')+hkb('SPACE'),
    de:['Ultimate','Rechtsklick oder Leertaste. Die Abklingzeit siehst du unten rechts.'],en:['Ultimate','Right click or Space. The cooldown is shown at the bottom.']},
  {k:hkb('E'),
    de:['Händler','Stell dich zum Händler in der Mitte der Karte und drücke E.'],en:['Trader','Stand next to the trader in the middle of the map and press E.']},
  {k:hkb('1')+hkb('2')+hkb('3'),
    de:['Karte wählen','Beim Level-Up eine Karte per Taste oder Klick wählen.'],en:['Pick a card','On level-up pick a card with the key or a click.']},
  {k:hkb('ESC')+hkb('P'),
    de:['Pause','Pausiert das Spiel. Dort kannst du auch den Seed kopieren.'],en:['Pause','Pauses the game. You can also copy the seed there.']}
];
const HOW_THINGS=[
  {d:'heart',de:['Rotes Herz','+5 Leben. Jeder besiegte Gegner lässt mit 5 % Chance eins fallen. Leben füllt sich nach einer Welle nicht von selbst auf!'],
    en:['Red heart','+5 health. Every defeated enemy has a 5% chance to drop one. Health does not refill by itself after a wave!']},
  {d:'coin',de:['Münze','Bleibt auch nach dem Tod erhalten. Im Heldenmenü kaufst du damit Upgrades.'],
    en:['Coin','Kept after you die. Spend them on upgrades in the hero menu.']},
  {d:'gem',de:['XP-Kristall','Sammle XP für ein Level-Up. Dann wählst du 1 von 3 Karten.'],
    en:['XP crystal','Collect XP to level up. Then you pick 1 of 3 cards.']},
  {d:'cards',de:['Karten','Fähigkeiten in 8 Seltenheiten (I bis VIII). Auf jeder Karte steht ihre Chance. Max. 5 gleiche Karten.'],
    en:['Cards','Abilities in 8 rarities (I to VIII). Each card shows its chance. Max. 5 of the same card.']},
  {d:'shop',de:['Händler','In der Mitte der Karte (E). Setze 2 beliebige Karten ein und erhalte 1 neue: 20 % Aufstieg, 52 % gleiche Seltenheit, 28 % Abstieg. Mit dem Mülleimer löschst du Karten, die du nicht willst.'],
    en:['Trader','In the middle of the map (E). Stake 2 cards of any kind and get 1 new one: 20% upgrade, 52% same rarity, 28% downgrade. Use the trash can to delete cards you do not want.']},
  {d:'water',de:['Wasser','Teiche und Lava-Seen sind für dich und Bodengegner tabu. Geschosse fliegen darüber, Geister, Fledermäuse, Vögel und Drachen schweben darüber. Mit den Wasserstiefeln kannst du selbst darüber laufen.'],
    en:['Water','Ponds and lava lakes are off limits for you and ground enemies. Shots fly over them, ghosts, bats, birds and dragons float over them. With the Water Boots you can walk over them too.']},
  {d:'spr:n0',de:['Nahkämpfer','Rennt auf dich zu. Halte Abstand und schieße.'],en:['Melee enemy','Runs at you. Keep your distance and shoot.']},
  {d:'spr:n20',de:['Schütze','Bleibt auf Abstand und schießt.'],en:['Shooter','Keeps its distance and shoots.']},
  {d:'bulR',de:['Rote Kugel','Schadet dir. Weiche aus, Mauern und Felsen halten sie auf.'],en:['Red bullet','Hurts you. Dodge it, walls and rocks block it.']},
  {d:'spr:n21',de:['Sprinter','Sehr schnell, aber wenig Leben.'],en:['Sprinter','Very fast, but low health.']},
  {d:'spr:n40',de:['Spürgeist','Seine violetten Kugeln folgen dir. Immer in Bewegung bleiben!'],en:['Seeker ghost','Its purple bullets follow you. Keep moving!']},
  {d:'bulP',de:['Violette Kugel','Verfolgt dich langsam, verschwindet nach 6 Sekunden.'],en:['Purple bullet','Slowly follows you, disappears after 6 seconds.']},
  {d:'spr:m3',de:['Mini-Boss','Ab Welle 3, dann alle 5 Wellen (Kampagne und Infinity). Gibt eine Fähigkeit ab Uncommon.'],
    en:['Mini boss','From wave 3, then every 5 waves (campaign and Infinity). Drops an ability, Uncommon or better.']},
  {d:'spr:b4',de:['Boss','Alle 5 Wellen (Kampagne und Infinity). Löst sich beim Besiegen in Licht auf und gibt eine seltene Fähigkeit.'],
    en:['Boss','Every 5 waves (campaign and Infinity). Dissolves into light when defeated and gives a rare ability.']},
  {d:'mode',de:['Kampagne und Infinity','Kampagne: 50 Wellen. Infinity: endlos, die Gegner werden immer stärker.'],
    en:['Campaign and Infinity','Campaign: 50 waves. Infinity: endless, enemies keep getting stronger.']},
  {d:'spr:m7',de:['Sandbox-Modus','Im Heldenmenü auf SANDBOX. Keine Wellen: Beim Händler (E) wählst du jede Karte frei (Seltenheit und Spezial inklusive), mit M rufst du beliebige Monster, Mini-Bosse und Bosse in beliebiger Stärke. Es gibt dort keine Münzen, keinen Index-Fortschritt und keinen Verlauf.'],
    en:['Sandbox mode','Click SANDBOX in the hero menu. No waves: at the trader (E) you pick any card freely (rarity and special included), with M you call any monster, mini boss or boss at any strength. There are no coins, no index progress and no history.']},
  {d:'seed',de:['Map-Seed','Der Seed bestimmt die Welt (Theme, Objekte) und die Gegner der Wellen. Gleicher Seed = gleiche Map. Teile ihn mit Freunden!'],
    en:['Map seed','The seed decides the world (theme, objects) and the enemy waves. Same seed = same map. Share it with friends!']}
];
function renderHow(){
  const L=LANG==='en'?'en':'de',T=L==='en'?['CONTROLS','GOOD TO KNOW']:['STEUERUNG','DAS SOLLTEST DU WISSEN'];
  let h=`<h3>${T[0]}</h3><div class="hgrid">`;
  for(const c of HOW_CTRL)h+=`<div class="hrow"><div class="hk">${c.k}</div><div><b>${c[L][0]}</b><br>${c[L][1]}</div></div>`;
  h+=`</div><h3>${T[1]}</h3><div class="hgrid">`;
  for(const c of HOW_THINGS)h+=`<div class="hrow"><canvas data-d="${c.d}" width="48" height="48"></canvas><div><b>${c[L][0]}</b><br>${c[L][1]}</div></div>`;
  h+='</div>';
  $('howBody').innerHTML=h;
  const ALL=[].concat(NORM,MBOSS,BOSS);
  $('howBody').querySelectorAll('canvas[data-d]').forEach(c=>{
    const x=c.getContext('2d'),d=c.dataset.d;x.imageSmoothingEnabled=false;
    if(d.startsWith('spr:')){const def=ALL.find(q=>q.key===d.slice(4));if(def)x.drawImage(getSpr(def,0,false),0,0,48,48);}
    else if(HTD[d])HTD[d](x);
  });
}
$('bHow').onclick=()=>{renderHow();showOv('howto');$('howBody').scrollTop=0;};
$('bHowBack').onclick=()=>showOv('title');
