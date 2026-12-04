'use strict';
// ================= NEUE GEGNER: 20 normale (Schuetzen, Sprinter, Tanks) + 10 Mini-Bosse =================
DRAW.slime=function(R,fr,p){
  const s=[0,1,0,-1][fr],w=14+s*2,h=11-s,x=16-w/2,y=26-h;
  R(x,y,w,h,p.body);R(x+1,y-1,w-2,1,p.body);R(x+2,y-2,w-4,1,p.body);
  R(x+2,y+1,3,2,p.light);R(x+4,y+h-2,w-8,1,p.dark);
  R(x+3,y+4,2,3,'#111');R(x+w-5,y+4,2,3,'#111');R(x+3,y+4,1,1,'#fff');R(x+w-5,y+4,1,1,'#fff');
};
DRAW.mush=function(R,fr,p){
  const b=[0,-1,0,-1][fr];
  R(13,16+b,6,9,p.stem);R(11,24,3,2+(fr%2),p.stem);R(18,24,3,2+((fr+1)%2),p.stem);
  R(6,9+b,20,8,p.cap);R(9,6+b,14,4,p.cap);R(11,4+b,10,3,p.cap);
  R(9,10+b,3,3,p.dot);R(16,8+b,4,3,p.dot);R(22,12+b,3,3,p.dot);R(12,5+b,2,1,p.dot);
  R(14,18+b,1,2,'#111');R(17,18+b,1,2,'#111');R(15,21+b,2,1,'#411');
};

// k: m=Nahkampf, r=Fernkampf (sh = Schussmuster), spr=Sprinter (schneller als die Helden)
// sh: n=Anzahl Geschosse, sp2=Faecherabstand, sp=Geschosstempo, iv=[min,max] Sekunden, dm=Schadensfaktor
const NORM2=[
 {n:'Schleimspucker',dr:'slime',sc:2,r:14,hp:15,dmg:5,spd:55,k:'r',mw:2,tr:0.5,sh:{sp:190,iv:[2.4,3.4]},pal:{body:'#4cc860',light:'#a8f0b0',dark:'#2a8a3a'}},
 {n:'Flinke Ratte',dr:'rat',sc:2,r:12,hp:8,dmg:4,spd:235,k:'m',spr:true,mw:3,tr:1,pal:{body:'#c9a070',snout:'#e0b8a0',ear:'#e8b0b0',tail:'#e0b8a0',eye:'#ff3b3b'}},
 {n:'Goblinschütze',dr:'human',sc:2,r:14,hp:26,dmg:7,spd:75,k:'r',mw:5,tr:1.5,sh:{sp:240,iv:[2,2.8]},pal:{skin:'#78b84a',cloth:'#5a7a2a',cloth2:'#3a5a1a',ears:true,eye:'#ffee33',weapon:'bow'}},
 {n:'Hyäne',dr:'beast',sc:2,r:16,hp:22,dmg:7,spd:245,k:'m',spr:true,mw:9,tr:3,pal:{body:'#b08a4a',belly:'#e0c890',snout:'#6a4a2a',tail:'#6a4a2a',eye:'#ff4a1c'}},
 {n:'Pilzwerfer',dr:'mush',sc:2,r:14,hp:42,dmg:9,spd:60,k:'r',mw:11,tr:4,sh:{n:3,sp2:0.35,sp:200,iv:[2.4,3.2],dm:0.7},pal:{cap:'#c0302a',dot:'#ffffff',stem:'#e8dcc0'}},
 {n:'Gelatine-Klotz',dr:'slime',sc:3,r:24,hp:95,dmg:11,spd:55,k:'m',mw:14,tr:5,pal:{body:'#4a8ae0',light:'#a8d0ff',dark:'#2a4a9a'}},
 {n:'Springspinne',dr:'spider',sc:2,r:13,hp:28,dmg:9,spd:255,k:'m',spr:true,mw:18,tr:6,pal:{body:'#3a2a1a',leg:'#6a4a2a',eye:'#ffe34a',mark:'#ff8a1c'}},
 {n:'Kultist',dr:'human',sc:2,r:14,hp:90,dmg:14,spd:70,k:'r',mw:24,tr:8,sh:{sp:260,iv:[1.6,2.2]},pal:{skin:'#e0c0a0',cloth:'#4a2a78',cloth2:'#2a1048',hood:'#3a1a58',eye:'#ff5aff',weapon:'staff',orb:'#c86bff'}},
 {n:'Blitzfledermaus',dr:'bat',sc:2,r:12,hp:30,dmg:12,spd:265,k:'m',spr:true,mw:28,tr:9,pal:{body:'#3a4aa8',wing:'#6a85e8',eye:'#fff27a'}},
 {n:'Mumie',dr:'human',sc:2,r:15,hp:190,dmg:21,spd:60,k:'m',mw:33,tr:10,pal:{skin:'#d8d0a8',cloth:'#c8bf98',cloth2:'#9a9070',eye:'#ff3b3b',mouth:'#422'}},
 {n:'Dunkelmagier',dr:'human',sc:2,r:14,hp:150,dmg:18,spd:70,k:'r',mw:36,tr:11,sh:{n:3,sp2:0.28,sp:250,iv:[2.2,3],dm:0.75},pal:{skin:'#e8d8c8',cloth:'#1a1a3a',cloth2:'#0e0e24',hat:'#2a2a5a',beard:'#c8c8d8',eye:'#6a5aff',weapon:'staff',orb:'#6a5aff'}},
 {n:'Raptor',dr:'dino',sc:2,r:20,hp:60,dmg:17,spd:260,k:'m',spr:true,mw:42,tr:13,pal:{body:'#d0803a',belly:'#f0d8a0',dark:'#8a4a1a',eye:'#ffffff',spike:'#4a2a0a'}},
 {n:'Armbrustschütze',dr:'human',sc:2,r:14,hp:190,dmg:24,spd:65,k:'r',mw:50,tr:14,sh:{sp:420,iv:[2.8,3.6],rng:640,far:380,near:260},pal:{skin:'#f1c9a0',cloth:'#6a5a3a',cloth2:'#4a3d28',helm:'#8a8a95',eye:'#111',weapon:'bow'}},
 {n:'Windklinge',dr:'human',sc:2,r:14,hp:80,dmg:22,spd:275,k:'m',spr:true,mw:58,tr:15,pal:{skin:'#f1c9a0',cloth:'#e8e8f0',cloth2:'#9aa0b0',mask:'#e8e8f0',band:'#2a8ae0',eye:'#111',weapon:'dagger'}},
 {n:'Flammenhexer',dr:'human',sc:2,r:14,hp:260,dmg:26,spd:70,k:'r',mw:66,tr:16,sh:{n:5,sp2:0.22,sp:230,iv:[2.4,3.2],dm:0.6},pal:{skin:'#f1c9a0',cloth:'#8a1c1c',cloth2:'#5a0e0e',hat:'#c0301c',beard:'#e6a020',eye:'#111',weapon:'staff',orb:'#ff8a1c'}},
 {n:'Schattenpanther',dr:'beast',sc:2,r:18,hp:110,dmg:28,spd:285,k:'m',spr:true,mw:74,tr:17,pal:{body:'#2a2438',belly:'#4a3a5a',snout:'#2a2438',tail:'#2a2438',eye:'#c86bff'}},
 {n:'Frostmagier',dr:'human',sc:2,r:14,hp:300,dmg:28,spd:70,k:'r',mw:78,tr:18,sh:{n:3,sp2:0.3,sp:300,iv:[1.8,2.4],dm:0.8},pal:{skin:'#e8f0ff',cloth:'#3a6a9a',cloth2:'#264a70',hood:'#9ad0f0',beard:'#ffffff',eye:'#4de1ff',weapon:'staff',orb:'#bfe8ff'}},
 {n:'Sturmfalke',dr:'bird',sc:2,r:16,hp:130,dmg:34,spd:295,k:'m',spr:true,mw:88,tr:19,pal:{body:'#5a5a70',wing:'#8a8aa8',beak:'#ffcc33',crest:'#ffffff',spark:'#fff27a'}},
 {n:'Geisterschütze',dr:'ghost',sc:2,r:15,hp:360,dmg:34,spd:75,k:'r',mw:90,tr:19.5,alpha:0.75,sh:{n:7,sp2:0.2,sp:240,iv:[2.8,3.6],dm:0.5},pal:{body:'#9ad8c0',eye:'#ffffff'}},
 {n:'Obsidianwächter',dr:'golem',sc:3,r:28,hp:620,dmg:40,spd:65,k:'m',mw:96,tr:20,pal:{body:'#2a2a3a',light:'#6a5a8a',dark:'#14141e',eye:'#ff4a8a'}},
 // Verfolger: Geschosse lenken auf dich ein (hm = Drehtempo in rad/s), langsam damit man ausweichen kann. Kommt ab Welle 5 (Kampagne 5 / Infinity 5)
 {n:'Spürgeist',dr:'ghost',sc:2,r:15,hp:40,dmg:8,spd:70,k:'r',mw:5,mwc:5,tr:2,alpha:0.8,sh:{sp:150,iv:[2.8,3.6],hm:1.6,near:240,far:360},pal:{body:'#e0a8ff',eye:'#ff4aa0'}}
];
NORM2.forEach(d=>{if(d.spr)d.spd=Math.round(d.spd*0.88);d.key='n'+NORM.length;NORM.push(d);});

// Mini-Bosse: Welle 3, 8, 13, 18 ... (alle 5 Wellen, Index = floor((Welle-3)/5)%10), langsam, viel Leben und Schaden, aber schwaecher als die grossen Bosse
const MBOSS=[
 {n:'Gruftwächter',dr:'human',sc:4,r:38,hp:300,spd:50,pats:['charge'],pal:{skin:'#e8e4d0',skull:true,cloth:'#8a8a78',cloth2:'#5a5a4a',wide:true,weapon:'club'}},
 {n:'Blutfledermaus',dr:'bat',sc:4,r:40,hp:480,spd:70,pats:['fan','charge'],pal:{body:'#8a1830',wing:'#5a0f20',eye:'#ffe34a'}},
 {n:'Sumpfhexe',dr:'human',sc:4,r:38,hp:720,spd:55,pats:['fan','summon'],pal:{skin:'#6aa05a',cloth:'#3a4a2a',cloth2:'#26331a',hat:'#2a3a1a',ears:true,eye:'#ffee33',weapon:'staff',orb:'#9aff5a'}},
 {n:'Moosgolem',dr:'golem',sc:4,r:44,hp:1050,spd:45,pats:['ring','charge'],pal:{body:'#5a7a4a',light:'#8aaa6a',dark:'#3a5a2e',eye:'#ffee33'}},
 {n:'Höllenhund',dr:'beast',sc:4,r:46,hp:1550,spd:80,pats:['charge','fan'],pal:{body:'#7a1c14',belly:'#c0401c',snout:'#5a1010',tail:'#7a1c14',eye:'#ffe34a'}},
 {n:'Sandwurm',dr:'snake',sc:4,r:42,hp:2200,spd:65,pats:['ring','fan'],pal:{body:'#c9a24a',mark:'#8a6a22'}},
 {n:'Frostriese',dr:'human',sc:4,r:42,hp:3200,spd:55,pats:['charge','ring'],pal:{skin:'#cfe8ff',cloth:'#4a6a9a',cloth2:'#2a3f66',belly:'#8ab0d8',wide:true,hair:'#ffffff',beard:'#ffffff',eye:'#4de1ff',weapon:'club'}},
 {n:'Lavagolem',dr:'golem',sc:5,r:50,hp:4600,spd:45,pats:['ring','fan','charge'],pal:{body:'#7a2a14',light:'#ff8a1c',dark:'#3a1008',eye:'#ffe34a'}},
 {n:'Schattendrache',dr:'dragon',sc:5,r:50,hp:6600,spd:70,pats:['fan','spiral','charge'],pal:{body:'#3a2a5a',belly:'#7a5ab0',wing:'#2a1a4a',horn:'#f2e2b0',eye:'#ff3b3b'}},
 {n:'Alptraumweberin',dr:'spider',sc:5,r:52,hp:9400,spd:60,pats:['ring','summon','fan'],pal:{body:'#1a1a2e',leg:'#3a2a5a',eye:'#ff2a2a',mark:'#9a2ab0'}}
];
MBOSS.forEach((d,i)=>{d.key='m'+i;d.dmg=+(8+i*4.2).toFixed(1);d.mini=true;});

Object.assign(EN_NAMES,{
 n20:'Slime Spitter',n21:'Quick Rat',n22:'Goblin Archer',n23:'Hyena',n24:'Mushroom Thrower',n25:'Jelly Block',n26:'Jumping Spider',n27:'Cultist',
 n28:'Lightning Bat',n29:'Mummy',n30:'Dark Mage',n31:'Raptor',n32:'Crossbowman',n33:'Wind Blade',n34:'Flame Warlock',n35:'Shadow Panther',
 n36:'Frost Mage',n37:'Storm Falcon',n38:'Ghost Shooter',n39:'Obsidian Guardian',n40:'Seeker Ghost',
 m0:'Crypt Guard',m1:'Blood Bat',m2:'Swamp Witch',m3:'Moss Golem',m4:'Hellhound',m5:'Sand Worm',m6:'Frost Giant',m7:'Lava Golem',m8:'Shadow Dragon',m9:'Nightmare Weaver'
});

function spawnMiniBoss(ix){
  const idx=ix===undefined?miniIdx(G.wave):ix,d=MBOSS[idx],m=mults(G.wave),hp=d.hp*m.hb,pos=spawnPos(d.r);
  G.en.push({id:G.id++,x:pos.x,y:pos.y,def:d,r:d.r,sc:d.sc,k:'b',hp,maxhp:hp,dmg:d.dmg*m.dm,spd:d.spd*m.sp,
    xp:60*(idx+1)*(1+ewv()*0.05),coin:Math.max(1,Math.round((4+idx*2)*(1+ewv()*0.05)*DIFF[G.diff].coin)),
    cd:1,st:0,stT:0,flash:0,slowT:0,burnT:0,burnD:0,orbCd:0,blk:0,sideT:0,side:1,face:1,boss:true,mini:true,tier:Math.floor(idx*0.6),pats:d.pats,pi:0,pt:2.5,spT:0,spA:0,spC:0,dx:0,dy:0});
}
