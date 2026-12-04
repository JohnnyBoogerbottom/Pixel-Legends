'use strict';
// ================= KONSTANTEN =================
// CAMP_WAVES = Länge der Kampagne. CAMPAIGN_WAVES = Welle, ab der Infinity zusätzlich gestärkt wird (Buff ab Welle 101), NICHT die Kampagnenlänge.
const W=1280,H=720,WW=3200,WH=2400,PR=12,CAMPAIGN_WAVES=100,CAMP_WAVES=50;
const $=id=>document.getElementById(id);
const cv=$('c'),ctx=cv.getContext('2d');
ctx.imageSmoothingEnabled=false;
const rnd=(a,b)=>a+Math.random()*(b-a);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const fmt=v=>Number.isInteger(v)?String(v):String(+v.toFixed(2));
const angDiff=(a,b)=>Math.abs(((a-b+Math.PI)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI);
const ROMAN=['I','II','III','IV','V','VI','VII','VIII'];
let FONT='"PxNum","Pixelify Sans","Courier New",monospace';

// ================= SPEICHERSTAND =================
const SAVE_KEY='pixellegends_v1';
function loadSave(){
  try{const s=JSON.parse(localStorage.getItem(SAVE_KEY));if(s&&s.up)return s;}catch(e){}
  let coins=0;try{const o=JSON.parse(localStorage.getItem('dumpling_arena_v1'));if(o&&o.coins)coins=o.coins;}catch(e){}
  return {coins,up:{},best:{},secret:false};
}
let save=loadSave();
save.opt=Object.assign({lang:'de',vol:0.6,diff:1,font:'pixel'},save.opt||{});
save.dex=Object.assign({kills:{},cards:{}},save.dex||{});
if(!Array.isArray(save.hist))save.hist=[];
if(!Array.isArray(save.own))save.own=[];            // gekaufte Shop-Charaktere
if(!save.wins||typeof save.wins!=='object')save.wins={}; // geschaffte Kampagnen (50 Wellen) pro Schwierigkeit
function persist(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(save));}catch(e){}}
const UPK=['hp','dmg','as','mv','crit','cd'];
function getUp(id){if(!save.up[id])save.up[id]={};const u=save.up[id];for(const k of UPK)if(!u[k])u[k]=0;return u;}

// ================= CHARAKTERE =================
// atk: swing | bolt | arrow | fire ; ov: Waffe die zum Cursor zeigt
const CHARS={
 mage:{id:'mage',name:'Magier',rangeTxt:'Mittlere Reichweite',desc:'Magische Geschosse mit kleiner Flaechenwirkung.',
  atk:'bolt',ult:'meteor',ultName:'Meteorschauer',ultDesc:'8 Meteore am Zielpunkt',ov:null,
  hp:90,speed:190,dmg:17,interval:0.8,range:300,pspd:480,aoe:40,pierce:0,armor:0,
  pal:{skin:'#f1c9a0',cloth:'#3b4fd8',cloth2:'#2a3699',hat:'#2b3aa8',beard:'#e6e6ee',eye:'#111',weapon:'staff',orb:'#8fe3ff'}},
 sword:{id:'sword',name:'Schwertkämpfer',rangeTxt:'Kurze Reichweite',desc:'Schwung trifft alle im Bogen. Robust.',
  atk:'swing',ult:'spin',ultName:'Wirbelsturm',ultDesc:'Rundumschlag 1.4 Sek.',ov:'sword',swordCol:['#e6eaf2','#fff'],
  hp:160,speed:200,dmg:24,interval:0.6,range:100,pspd:450,aoe:0,pierce:0,armor:0.1,
  pal:{skin:'#f1c9a0',cloth:'#9aa3b8',cloth2:'#5b6275',helm:'#b9c2d6',plume:'#c8262e',cape:'#b3262d',eye:'#111',hideAtk:true}},
 archer:{id:'archer',name:'Bogenschütze',rangeTxt:'Lange Reichweite',desc:'Schnelle, durchschlagende Pfeile.',
  atk:'arrow',ult:'volley',ultName:'Pfeilhagel',ultDesc:'18 durchschlagende Pfeile',ov:'bow',
  hp:85,speed:215,dmg:15,interval:0.65,range:520,pspd:850,aoe:0,pierce:1,armor:0,
  pal:{skin:'#f1c9a0',cloth:'#4d8a3a',cloth2:'#355f27',hood:'#2f6b2f',eye:'#111',hideAtk:true}},
 knight:{id:'knight',name:'Drachenritter',rangeTxt:'Mittel-Lang',desc:'GEHEIMER CHARAKTER: Feuerbälle. Etwas stärker als die anderen.',secret:true,
  atk:'fire',ult:'breath',ultName:'Drachenodem',ultDesc:'Feuerkegel 3.5 Sek.',ov:'sword',swordCol:['#ffb84a','#fff27a'],
  hp:125,speed:205,dmg:21,interval:0.65,range:380,pspd:560,aoe:28,pierce:1,armor:0.05,
  pal:{skin:'#f1c9a0',cloth:'#e2b53a',cloth2:'#a8791a',helm:'#f2cd5a',plume:'#ff5a1c',cape:'#d2420f',wide:true,eye:'#111',hideAtk:true}}
};
const CHAR_IDS=['mage','sword','archer','knight'];
for(const id of CHAR_IDS){const C=CHARS[id];C.defs=[0,1].map(a=>({key:'h_'+id+a,dr:'human',pal:Object.assign({},C.pal,{atk:!!a,weapon:C.pal.weapon&&!(a&&C.pal.hideAtk)?C.pal.weapon:null})}));}

const UPS=[
 {k:'hp',n:'Leben',per:8,max:30,show:l=>`+${l*8}%`},
 {k:'dmg',n:'Schaden',per:6,max:30,show:l=>`+${l*6}%`},
 {k:'as',n:'Angriffstempo',per:4,max:30,show:l=>`+${l*4}%`},
 {k:'mv',n:'Lauftempo',per:2,max:30,show:l=>`+${l*2}%`},
 {k:'crit',n:'Krit-Chance',per:1.5,max:30,show:l=>`+${fmt(l*1.5)}%`},
 {k:'cd',n:'Ult-Abklingzeit',per:0.5,max:15,show:l=>`-${fmt(l*0.5)}s`}
];
const upCost=lv=>Math.round(50*Math.pow(1.26,lv));
const ultCooldownBase=up=>20-up.cd*0.5;

// ================= SELTENHEITEN =================
const RAR=[
 {n:'Common',c:'#b8c0cc',w:60,sp:0.06},
 {n:'Uncommon',c:'#5fd068',w:26,sp:0.05},
 {n:'Rare',c:'#4aa3ff',w:11,sp:0.04},
 {n:'Super Rare',c:'#9a6bff',w:4.5,sp:0.03},
 {n:'Epic',c:'#d84dff',w:1.8,sp:0.022},
 {n:'Legendary',c:'#ffb02e',w:0.7,sp:0.015},
 {n:'Mythic',c:'#ff4d5e',w:0.25,sp:0.01},
 {n:'Prismatic',c:'prism',w:0.08,sp:0.006}
];
const rc=t=>t===7?`hsl(${Math.floor(performance.now()/60)%12*30},90%,62%)`:RAR[t].c;
const M=[1,1.6,2.4,3.5,5,7,10,14];
const pct=b=>M.map(m=>Math.round(b*m));
const dec=b=>M.map(m=>+(b*m).toFixed(1));

// ================= FÄHIGKEITEN (30 pro Seltenheit) =================
const ABIL=[
 {id:'hp',n:'Vitalität',v:pct(8),d:v=>`+${fmt(v)}% Max-Leben`,f:(s,v)=>s.hpMul+=v/100},
 {id:'regen',n:'Regeneration',v:[5,7,10,14,20,28,40,56],d:v=>`+${fmt(v)} Leben nach jeder Welle`,f:(s,v)=>s.regen+=v},
 {id:'dmg',n:'Kampfkraft',v:pct(8),d:v=>`+${fmt(v)}% Schaden`,f:(s,v)=>s.dmgMul+=v/100},
 {id:'aspd',n:'Schnellladung',v:pct(7),d:v=>`Bessere Reload-Zeit: +${fmt(v)}% Angriffstempo`,f:(s,v)=>s.asMul+=v/100},
 {id:'move',n:'Windläufer',v:pct(4),d:v=>`+${fmt(v)}% Lauftempo`,f:(s,v)=>s.mvMul+=v/100},
 {id:'multi',n:'Salvenschuss',w:0.8,v:[0.25,0.35,0.5,0.8,1.2,1.7,2.5,3.5],d:v=>`+${fmt(v)} Projektile (Schwert: Schwertwellen)`,f:(s,v)=>s.multi+=v},
 {id:'crit',n:'Adlerauge',v:pct(3),d:v=>`+${fmt(v)}% Krit-Chance`,f:(s,v)=>s.crit+=v/100},
 {id:'critd',n:'Wuchtschlag',v:pct(10),d:v=>`+${fmt(v)}% Krit-Schaden`,f:(s,v)=>s.critd+=v/100},
 {id:'burn',n:'Flammenspitze',v:pct(15),d:v=>`Jedes 4. Projektil verbrennt: ${fmt(v)}% Schaden/Sek. für 3 Sek.`,f:(s,v)=>s.burnDmg+=v/100},
 {id:'pierce',n:'Durchschlag',v:[0.5,0.7,1,1.5,2,3,4,5],d:v=>`+${fmt(v)} Durchschlag der Projektile`,f:(s,v)=>s.pierce+=v},
 {id:'life',n:'Vampirbiss',v:[0.8,1.3,1.9,2.8,4,5.6,8,11.2],d:v=>`${fmt(v)}% des Schadens als Leben`,f:(s,v)=>s.life+=v/100},
 {id:'magnet',n:'Magnet',v:pct(15),d:v=>`+${fmt(v)}% Einsammelradius`,f:(s,v)=>s.magnet+=v/100},
 {id:'xp',n:'Weisheit',v:pct(8),d:v=>`+${fmt(v)}% XP`,f:(s,v)=>s.xp+=v/100},
 {id:'coin',n:'Goldnase',v:pct(8),d:v=>`+${fmt(v)}% Münz-Dropchance`,f:(s,v)=>s.coin+=v/100},
 {id:'range',n:'Fernblick',v:pct(6),d:v=>`+${fmt(v)}% Reichweite`,f:(s,v)=>s.range+=v/100},
 {id:'armor',n:'Eisenhaut',v:pct(2),d:v=>`-${fmt(v)}% erlittener Schaden`,f:(s,v)=>s.armor+=v/100},
 {id:'dodge',n:'Katzenreflex',v:pct(2),d:v=>`+${fmt(v)}% Ausweichchance`,f:(s,v)=>s.dodge+=v/100},
 {id:'frost',n:'Frostspitze',v:pct(5),d:v=>`${fmt(v)}% Chance, Gegner zu verlangsamen`,f:(s,v)=>s.frost+=v/100},
 {id:'chain',n:'Kettenblitz',v:pct(4),d:v=>`${fmt(v)}% Chance auf Blitzsprung (50% Schaden)`,f:(s,v)=>s.chain+=v/100},
 {id:'boom',n:'Sprenggeschosse',v:[20,28,38,50,64,80,100,125],d:v=>`Treffer explodieren (+${fmt(v)} Radius)`,f:(s,v)=>s.boom+=v},
 {id:'thorns',n:'Dornenpanzer',v:pct(25),d:v=>`Angreifer erleiden ${fmt(v)}% deines Schadens`,f:(s,v)=>s.thorns+=v/100},
 {id:'shield',n:'Schutzschild',v:[15,25,38,55,80,110,160,230],d:v=>`+${fmt(v)} Schild, lädt alle 8 Sek. neu`,f:(s,v)=>s.shield+=v},
 {id:'phoenix',n:'Phönixfeder',w:0.5,v:[30,40,50,60,70,80,90,100],d:v=>`Einmalige Wiederbelebung mit ${fmt(Math.min(100,v))}% Leben`,f:(s,v)=>{s.phoenix+=1;s.phx=Math.max(s.phx,Math.min(1,v/100));}},
 {id:'exec',n:'Henker',v:pct(15),d:v=>`+${fmt(v)}% Schaden gegen Gegner unter 30% Leben`,f:(s,v)=>s.exec+=v/100},
 {id:'boss',n:'Bossjäger',v:pct(10),d:v=>`+${fmt(v)}% Schaden gegen Bosse`,f:(s,v)=>s.boss+=v/100},
 {id:'orbit',n:'Klingenwirbel',w:0.7,v:[0.5,0.7,1,1.5,2,3,4,5],d:v=>`+${fmt(v)} kreisende Klingen`,f:(s,v)=>s.orbit+=v},
 {id:'cdr',n:'Zeitmeister',v:pct(4),d:v=>`-${fmt(v)}% Ult-Abklingzeit`,f:(s,v)=>s.cdr+=v/100},
 {id:'water',n:'Wasserstiefel',v:pct(6),d:v=>`Du kannst über Wasser laufen und bist dort +${fmt(v)}% schneller`,f:(s,v)=>{s.water+=1;s.waterSpd+=v/100;}},
 {id:'knock',n:'Rückstoß',v:[6,9,13,19,27,38,54,76],d:v=>`Treffer stoßen Gegner ${fmt(v)} Pixel zurück (Bosse nicht)`,f:(s,v)=>s.knock+=v},
 {id:'heartd',n:'Herzsucher',v:dec(1),d:v=>`+${fmt(v)}% Chance auf ein Herz pro Gegner`,f:(s,v)=>s.heartd+=v/100}
];
// 8x8 Pixel-Icons: # = Hauptfarbe, x = Zweitfarbe
const ICONS={
 hp:{c:['#e5384f','#ffb0b8'],p:['.##.##..','########','########','########','.######.','..####..','...##...','........']},
 regen:{c:['#4cd964','#c8ffd0'],p:['..####..','..####..','########','########','########','########','..####..','..####..']},
 dmg:{c:['#d8dde8','#a0662a'],p:['......##','.....###','....###.','#..###..','.####...','..##....','.x.##...','x....#..']},
 aspd:{c:['#ffd23f','#fff'],p:['....###.','...###..','..###...','.######.','...###..','..###...','.##.....','.#......']},
 move:{c:['#c98a4a','#6b4220'],p:['..###...','..###...','..###...','..###...','..#####.','.#######','.#######','xxxxxxxx']},
 multi:{c:['#f2e2b0','#8a5a2b'],p:['.#..#..#','###.#.##','.#..#..#','.#..#..#','.x..x..x','.x..x..x','........','........']},
 crit:{c:['#ff4d5e','#fff'],p:['..####..','.#....#.','#..##..#','#.#xx#.#','#.#xx#.#','#..##..#','.#....#.','..####..']},
 critd:{c:['#ff9a3c','#ffe34a'],p:['...##...','...##...','#.####.#','.#xxxx#.','########','.#xxxx#.','#.####.#','...##...']},
 burn:{c:['#ff6a1c','#ffe34a'],p:['...#....','..##....','..###.#.','.#####.#','.##x###.','.#xxx##.','..xxx#..','...##...']},
 pierce:{c:['#cfd6e6','#8a5a2b'],p:['........','...#....','...##...','xxxxxx#.','xxxxxx#.','...##...','...#....','........']},
 life:{c:['#c0182a','#ff8a96'],p:['...##...','...##...','..####..','.######.','########','###x####','.######.','..####..']},
 magnet:{c:['#4a7aff','#ff4a4a'],p:['xx....xx','xx....xx','##....##','##....##','###..###','.######.','.######.','..####..']},
 xp:{c:['#4de1ff','#1a3a8a'],p:['########','#xxxxxx#','#x####x#','#xxxxxx#','#x####x#','#xxxxxx#','########','........']},
 coin:{c:['#ffd23f','#a87b00'],p:['..####..','.######.','###xx###','##x##x##','##x##x##','###xx###','.######.','..####..']},
 range:{c:['#ffffff','#4de1ff'],p:['........','..####..','.#....#.','#..xx..#','#..xx..#','.#....#.','..####..','........']},
 armor:{c:['#9aa3b8','#5b6275'],p:['########','########','####xxxx','####xxxx','.###xxx.','.######.','..####..','...##...']},
 dodge:{c:['#bfe8ff','#6ab0d8'],p:['..####..','........','.#####..','......#.','#######.','........','..#####.','......#.']},
 frost:{c:['#9fe3ff','#fff'],p:['...##...','#..##..#','.#.xx.#.','..####..','########','..####..','.#.xx.#.','#..##..#']},
 chain:{c:['#fff27a','#ffb02e'],p:['..####..','..###...','.###....','######..','..###...','.##.##..','##..##..','#...#...']},
 boom:{c:['#444','#ffd23f'],p:['.....x..','....x...','..####..','.######.','########','########','.######.','..####..']},
 thorns:{c:['#4cd964','#2a8a3a'],p:['#..#..#.','#..#..#.','##.##.##','.######.','.######.','.xxxxxx.','..xxxx..','..xxxx..']},
 shield:{c:['#4de1ff','#fff'],p:['..####..','.######.','########','###xx###','###xx###','########','.######.','..####..']},
 phoenix:{c:['#ff8a1c','#ffe34a'],p:['......##','.....###','....###.','...###..','..###...','.###....','##x#....','#x......']},
 exec:{c:['#e8e4d0','#111'],p:['.######.','########','#xx##xx#','#xx##xx#','########','.######.','.#.##.#.','.######.']},
 boss:{c:['#ffd23f','#ff4d5e'],p:['#..##..#','##.##.##','########','#xxxxxx#','########','........','........','........']},
 orbit:{c:['#cfd6e6','#4de1ff'],p:['..####..','.##..##.','##....##','#..xx..#','#..xx..#','##....##','.##..##.','..####..']},
 cdr:{c:['#e8d8a0','#ffd23f'],p:['########','.######.','..####..','...##...','...##...','..#xx#..','.#xxxx#.','########']},
 water:{c:['#4aa3ff','#bfe8ff'],p:['..##....','..##....','..##....','..###...','..####..','.######.','########','x.xx.xx.']},
 knock:{c:['#ff9a3c','#ffffff'],p:['...#....','...##...','x..###..','xx#####.','xx#####.','x..###..','...##...','...#....']},
 heartd:{c:['#e5384f','#ffd0d6'],p:['.##.##..','########','###x####','##xxx###','.###x##.','..####..','...##...','........']},
 u_meteor:{c:['#ff6a1c','#ffe34a'],p:['......##','.....###','....###.','..xxx##.','.xxxx#..','.xxxx...','..xx....','........']},
 u_spin:{c:['#cfd6e6','#4de1ff'],p:['..####..','.#....#.','#..##..#','#.#x...#','#...x#.#','#..##..#','.#....#.','..####..']},
 u_volley:{c:['#f2e2b0','#8a5a2b'],p:['..#..#..','.###.###','..#..#..','..#..#..','..x..x..','..x..x..','........','........']},
 u_breath:{c:['#ff6a1c','#ffe34a'],p:['...#....','..##....','..###.#.','.#####.#','.##x###.','.#xxx##.','..xxx#..','...##...']}
};
const ULT_ICON={meteor:'u_meteor',spin:'u_spin',volley:'u_volley',breath:'u_breath'};

// ================= GEGNER: 20 normale + 10 Bosse = 30 =================
// k: m=Nahkampf, r=Fernkampf, c=Sturmangriff
const NORM=[
 {n:'Ratte',dr:'rat',sc:2,r:13,hp:14,dmg:5,spd:70,k:'m',mw:1,pal:{body:'#8d8d93',snout:'#c9a8a8',ear:'#d7a0a8',tail:'#c9a8a8',eye:'#ff3b3b'}},
 {n:'Fledermaus',dr:'bat',sc:2,r:13,hp:12,dmg:5,spd:115,k:'m',mw:1,pal:{body:'#5b3a82',wing:'#3e2760',eye:'#ff4040'}},
 {n:'Spinne',dr:'spider',sc:2,r:15,hp:22,dmg:7,spd:85,k:'m',mw:3,pal:{body:'#2b2233',leg:'#463a55',eye:'#ff2a2a',mark:'#c8202a'}},
 {n:'Schlange',dr:'snake',sc:2,r:14,hp:26,dmg:8,spd:95,k:'m',mw:6,pal:{body:'#3f9a3f',mark:'#7ad24a'}},
 {n:'Goblin',dr:'human',sc:2,r:14,hp:34,dmg:9,spd:90,k:'m',mw:9,pal:{skin:'#78b84a',cloth:'#8a5a2b',cloth2:'#5c3b1b',ears:true,eye:'#ffee33',weapon:'dagger'}},
 {n:'Wolf',dr:'beast',sc:2,r:18,hp:40,dmg:10,spd:135,k:'m',mw:12,pal:{body:'#6f7580',belly:'#b3b8c0',snout:'#5a5f69',tail:'#5a5f69',eye:'#ffcc00'}},
 {n:'Skelettschütze',dr:'human',sc:2,r:14,hp:36,dmg:10,spd:70,k:'r',mw:16,pal:{skin:'#e8e4d0',cloth:'#cfcab4',cloth2:'#9d9884',skull:true,weapon:'bow'}},
 {n:'Zombie',dr:'human',sc:2,r:15,hp:85,dmg:12,spd:60,k:'m',mw:20,pal:{skin:'#7ca068',cloth:'#4a5d7a',cloth2:'#33405a',eye:'#ee3333',mouth:'#411',hair:'#2b3a22'}},
 {n:'Skorpion',dr:'scorp',sc:2,r:17,hp:55,dmg:13,spd:100,k:'c',mw:25,pal:{body:'#b0572a',claw:'#d47a3c',leg:'#7a3a1a',sting:'#e8d040'}},
 {n:'Geist',dr:'ghost',sc:2,r:15,hp:60,dmg:14,spd:100,k:'m',mw:30,alpha:0.8,pal:{body:'#cfe4ff',eye:'#4de1ff'}},
 {n:'Wildeber',dr:'beast',sc:2,r:19,hp:115,dmg:16,spd:105,k:'c',mw:35,pal:{body:'#7a4f3a',belly:'#a88060',snout:'#a88060',tail:'#7a4f3a',tusk:true,eye:'#ff3333'}},
 {n:'Kürbisgeist',dr:'pumpkin',sc:2,r:15,hp:85,dmg:17,spd:75,k:'r',mw:40,pal:{body:'#e8761c',dark:'#a8470e',stem:'#3f8a2a',glow:'#ffe34a'}},
 {n:'Vampir',dr:'human',sc:2,r:15,hp:125,dmg:19,spd:120,k:'m',mw:46,pal:{skin:'#e8dcea',cloth:'#2a1a33',cloth2:'#1a1022',cape:'#a01830',hair:'#111',eye:'#ff2222',mouth:'#a01020'}},
 {n:'Bär',dr:'beast',sc:3,r:26,hp:230,dmg:22,spd:85,k:'m',mw:52,pal:{body:'#6b4528',belly:'#8a6038',snout:'#a07a50',tail:'#6b4528',eye:'#fff'}},
 {n:'Troll',dr:'human',sc:3,r:24,hp:290,dmg:25,spd:80,k:'m',mw:58,pal:{skin:'#5d8a5a',cloth:'#6b5a3a',cloth2:'#4a3d28',wide:true,belly:'#8a7a50',weapon:'club',eye:'#ffee33',ears:true,hair:'#2a3a24'}},
 {n:'Feuerteufel',dr:'human',sc:2,r:15,hp:175,dmg:26,spd:100,k:'r',mw:65,pal:{skin:'#d6402a',cloth:'#7a1c1c',cloth2:'#4a0e0e',horns:'#f2e2b0',eye:'#ffe34a',mouth:'#300',weapon:'staff',orb:'#ff8a1c'}},
 {n:'Eisgolem',dr:'golem',sc:3,r:28,hp:390,dmg:28,spd:70,k:'m',mw:72,pal:{body:'#7ab8e6',light:'#d7f0ff',dark:'#3f78a8',eye:'#ffffff',ice:true}},
 {n:'Oger',dr:'human',sc:3,r:26,hp:460,dmg:32,spd:95,k:'c',mw:80,pal:{skin:'#c9a35a',cloth:'#7a3a2a',cloth2:'#4a221a',wide:true,belly:'#e0c880',horns:'#eeeeee',weapon:'club',eye:'#cc0000'}},
 {n:'Drachenwelpe',dr:'dragon',sc:2,r:20,hp:340,dmg:34,spd:110,k:'r',mw:88,pal:{body:'#3a9a6a',belly:'#d8d38a',wing:'#2a7a52',horn:'#f2e2b0',eye:'#ffcc00'}},
 {n:'Schattenninja',dr:'human',sc:2,r:14,hp:420,dmg:38,spd:140,k:'m',mw:95,pal:{skin:'#2b2a38',cloth:'#1c1c28',cloth2:'#111119',mask:'#1c1c28',band:'#c01818',eye:'#ffffff',weapon:'dagger'}}
];
NORM.forEach((d,i)=>{d.key='n'+i;});
const BOSS=[
 {n:'Rattenkönig',dr:'rat',sc:6,r:50,hp:500,crown:[21,17],pats:['fan','summon'],pal:{body:'#6f6f75',snout:'#c9a8a8',ear:'#d7a0a8',tail:'#c9a8a8',eye:'#ff3b3b'}},
 {n:'Spinnenkönigin',dr:'spider',sc:5,r:55,hp:900,crown:[16,11],pats:['fan','summon','ring'],pal:{body:'#4a1f4f',leg:'#7a3a80',eye:'#ffe34a',mark:'#ff4ac8'}},
 {n:'Löwenkönig',dr:'beast',sc:5,r:60,hp:1400,crown:[24,7],pats:['charge','fan'],pal:{body:'#d9a441',belly:'#f0d896',snout:'#e8c070',mane:'#8a4a14',tail:'#8a4a14',eye:'#fff'}},
 {n:'Totenbeschwörer',dr:'human',sc:6,r:55,hp:2100,pats:['ring','summon','fan'],pal:{skin:'#e8e4d0',skull:true,cloth:'#3a2a58',cloth2:'#22183a',hood:'#2b1d44',weapon:'staff',orb:'#6bff9a',cape:'#1a1030',wide:true}},
 {n:'Steingolem',dr:'golem',sc:6,r:70,hp:3200,pats:['charge','ring','fan'],pal:{body:'#8b8f96',light:'#c0c4cc',dark:'#555a62',eye:'#ff7a1c'}},
 {n:'Kraken',dr:'kraken',sc:6,r:70,hp:4500,pats:['spiral','summon','fan'],pal:{body:'#7a3ab0',light:'#b98ae0',dark:'#4a2478'}},
 {n:'Tyrannus Rex',dr:'dino',sc:6,r:78,hp:6500,pats:['charge','fan','ring'],pal:{body:'#4f8a3a',belly:'#c9d68a',dark:'#33631f',eye:'#ffcc00',spike:'#c8a020'}},
 {n:'Donnervogel',dr:'bird',sc:6,r:80,hp:9000,pats:['spiral','fan','charge'],pal:{body:'#3a4fb0',wing:'#6a85e8',beak:'#ffcc33',crest:'#ffe34a',spark:'#fff27a'}},
 {n:'Dämonenfürst',dr:'human',sc:7,r:85,hp:13000,pats:['ring','spiral','summon','charge'],pal:{skin:'#b01c2c',cloth:'#3a0a14',cloth2:'#240810',wings:'#5a0f1c',horns:'#f2e2b0',eye:'#ffe34a',wide:true,weapon:'sword'}},
 {n:'Weltenverschlinger',dr:'eye',sc:8,r:95,hp:20000,pats:['spiral','ring','fan','summon','charge'],pal:{iris:'#d01c3c',tent:'#4a1a5a',spike:'#9a2ab0'}}
];
BOSS.forEach((d,i)=>{d.key='b'+i;});
