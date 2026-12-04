'use strict';
// ================= MAP-THEMES (vom Seed bestimmt) =================
// g: Bodenfarben, pl: Platz-Steine, bl: Flecken, ws: Mauerstil, wc: Mauerfarben,
// tc: Laub/Pflanzen, tr: Stamm, rk: Felsen, det: Bodendetails [Art,Anzahl,Farben], pool: Teiche
const THEMES=[
 {id:'meadow',n:{de:'Wiese',en:'Meadow'},g:['#4e9a3a','#55a340','#4a9236','#5cae45','#44882f'],pl:['#9a9488','#aba598','#7a746a'],bl:['#3f8530','#6cba52'],
  ws:'wood',wc:['#8a5a2b','#a8743a','#5e3a18'],tc:['#2e7a2c','#3f9a38','#6cc455'],tr:'#6b4423',rk:['#6a6e78','#8e939e','#b4b9c4'],snow:false,
  det:[['tuft',700,['#3a7a2a','#68b84a']],['flower',170,['#ffe34a','#ff7aa8','#ffffff','#a58aff']],['stone',50,['#8e939e','#6a6e78']]],
  pool:{n:3,c:['#2a5a7a','#3f8fc0','#8fd0f0']},walls:8,crates:6,
  objs:[['tree',40],['bush',34],['rock',26],['stump',10],['barrel',12]]},
 {id:'forest',n:{de:'Wald',en:'Forest'},g:['#2f6a2f','#357434','#2b602b','#3b7e3a','#275a28'],pl:['#6e6a5a','#827e6c','#524e40'],bl:['#244f24','#4a8a3a'],
  ws:'wood',wc:['#6a4422','#865a2e','#46290f'],tc:['#1f5a2a','#2f7a3a','#4a9a50'],tr:'#4a2f18',rk:['#5a6068','#7a828c','#a0a8b2'],snow:false,
  det:[['tuft',900,['#245a24','#4a8a3a']],['flower',60,['#ffffff','#ff4a4a']],['dot',120,['#8a5a2b','#c98a3a']],['stone',40,['#7a828c','#5a6068']]],
  pool:{n:2,c:['#1f4a4a','#2f6f6a','#6fb0a0']},walls:5,crates:4,
  objs:[['tree',70],['pine',50],['bush',30],['stump',16],['mush',16],['rock',16],['barrel',4]]},
 {id:'snow',n:{de:'Schnee',en:'Snow'},g:['#e6eef5','#dce8f2','#eef4fa','#d2e0ee','#f6fafd'],pl:['#9aa8ba','#b0bccb','#7e8c9e'],bl:['#c5d6e8','#ffffff'],
  ws:'ice',wc:['#9ad0ec','#d8f2ff','#5a9cc0'],tc:['#2a5f48','#3d7a5c','#5a9a78'],tr:'#5a3a22',rk:['#6a7a8e','#8e9eb2','#c0cede'],snow:true,
  det:[['drift',140,['#cfdeee','#ffffff']],['dot',260,['#ffffff','#b8cce0']],['stone',30,['#8e9eb2','#6a7a8e']]],
  pool:{n:3,c:['#6aa8d0','#a8dcf4','#e8faff']},walls:8,crates:6,
  objs:[['pine',70],['snowman',12],['ice',22],['rock',20],['dead',10],['barrel',6]]},
 {id:'desert',n:{de:'Wüste',en:'Desert'},g:['#dcb872','#d4af68','#e3c27c','#cba35c','#e8cc88'],pl:['#b08a58','#c49c64','#8a6a3e'],bl:['#c49a54','#efd498'],
  ws:'brick',wc:['#c49a5a','#e0b878','#8e6a36'],tc:['#3f8a3a','#5aa84a','#86c866'],tr:'#6a4a2a',rk:['#9a7a52','#bd9a68','#dcba88'],snow:false,
  det:[['tuft',300,['#a8843e','#c8a458']],['stone',60,['#bd9a68','#9a7a52']],['bone',30,['#f0ead8']],['dune',120,['#c49a54','#efd498']]],
  pool:{n:2,c:['#2a7a6a','#3fb0a8','#9aeee0']},walls:8,crates:6,
  objs:[['cactus',50],['rock',40],['dead',16],['barrel',10],['pillar',10],['bush',14]]},
 {id:'swamp',n:{de:'Sumpf',en:'Swamp'},g:['#4a5a34','#445430','#506238','#3e4e2c','#5a6c3e'],pl:['#6a6a58','#7a7a66','#4e4e40'],bl:['#36442a','#6a7a40'],
  ws:'wood',wc:['#5a4a30','#76603e','#3a2e1c'],tc:['#2a4a28','#3a6034','#587a46'],tr:'#3a2a1a',rk:['#5a5e52','#7a7e70','#9a9e8c'],snow:false,
  det:[['tuft',600,['#2e4224','#6a8a3a']],['dot',90,['#d8f070','#a8d048']],['flower',40,['#e0a0e0','#ffffff']],['stone',30,['#7a7e70','#5a5e52']]],
  pool:{n:6,c:['#2a3a20','#4a6a3a','#8aaa5a']},walls:5,crates:4,
  objs:[['tree',40],['dead',24],['mush',24],['bush',24],['rock',14],['stump',14],['barrel',6]]},
 {id:'lava',n:{de:'Vulkan',en:'Volcano'},g:['#2e2428','#352a2e','#28201f','#3d3034','#241c20'],pl:['#5a4a4e','#6e5c60','#3e3236'],bl:['#1c1518','#4a2a22'],
  ws:'lava',wc:['#3a2e36','#5a4852','#1c1418'],tc:['#2a2024','#3a2e32','#5a4a50'],tr:'#2a1e1e',rk:['#1c1620','#3a2e4a','#6a5a8a'],snow:false,
  det:[['ember',170,['#ff6a1c','#ffb02e']],['stone',60,['#4a3c44','#2a2026']],['dot',80,['#6a5a62']]],
  pool:{n:6,c:['#a8300a','#ff6a1c','#ffe34a'],glow:true},walls:8,crates:5,
  objs:[['lrock',50],['rock',24],['dead',22],['pillar',14],['barrel',6]]},
 {id:'grave',n:{de:'Friedhof',en:'Graveyard'},g:['#4a5248','#4f584c','#444c42','#555e52','#3e463c'],pl:['#78788a','#8a8a9c','#585868'],bl:['#3a4238','#5e6a5a'],
  ws:'brick',wc:['#4a4658','#6a6680','#2c2a38'],tc:['#2a3a30','#3a4e3e','#586e5a'],tr:'#2e2418',rk:['#6a6e78','#8e939e','#b4b9c4'],snow:false,
  det:[['tuft',500,['#3a4838','#6a7a60']],['bone',40,['#efe8d4']],['dot',60,['#c8d0ff','#8a90d0']],['stone',30,['#6a6e78','#4a4e58']]],
  pool:{n:2,c:['#2a3040','#44506a','#8a9ab8']},walls:8,crates:5,
  objs:[['tomb',60],['dead',26],['pillar',14],['rock',20],['barrel',8],['bush',10]]}
];
// Kollisions-Groesse [w,h,Abstand] je Objekttyp (Zeichnung darf groesser sein, z.B. Baumkronen)
const OBJSZ={tree:[30,26,56],pine:[28,24,52],bush:[42,26,40],rock:[46,34,40],barrel:[28,28,40],stump:[30,24,40],mush:[30,24,44],
  snowman:[32,30,50],ice:[48,40,40],cactus:[26,30,50],tomb:[34,30,50],pillar:[30,30,60],dead:[24,24,50],lrock:[46,36,40]};
function themeOf(seed){const R=mulberry32(seedHash(normSeed(seed)||'PIXEL'));return THEMES[Math.floor(R()*THEMES.length)];}
function thName(th){th=th||TH;return th?(th.n[LANG]||th.n.de):'';}
