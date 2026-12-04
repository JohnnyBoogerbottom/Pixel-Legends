'use strict';
// ================= SPRACHE & SCHWIERIGKEIT =================
let LANG=save.opt.lang;
const DIFF=[
 {hp:1,dm:1,cnt:1,sp:1,coin:1},
 {hp:1.5,dm:1.4,cnt:1.3,sp:1.1,coin:1.5},
 {hp:2.2,dm:1.9,cnt:1.6,sp:1.2,coin:2.2}
];
const STR={
de:{
 play:'SPIELEN',options:'OPTIONEN',back:'ZURÜCK',chooseHero:'WÄHLE DEINEN HELDEN',coins:'MÜNZEN: ',difficulty:'SCHWIERIGKEIT',
 d0:'LEICHT',d1:'NORMAL',d2:'SCHWER',bCamp:'KAMPAGNE (50 WELLEN)',bEnd:'INFINITY-MODUS',
 hint1:'WASD = Bewegen · Maus = Zielen · Linksklick = Angriff · Rechtsklick / Leertaste = Ultimate · ESC = Pause',
 hint2:'Münzen bleiben nach dem Tod erhalten. XP und Fähigkeiten gehen verloren. Höhere Schwierigkeit: mehr Münzen.',
 secretName:'???',secretKind:'Geheimer Charakter',lockedDesc:'Schließe die Kampagne auf Schwer ab, um diesen Charakter freizuschalten.',lockedStat:'Etwas stärker als die anderen Helden.',
 stLine:(h,d,r)=>`LEBEN ${h} · SCHADEN ${d} · REICHW. ${r}`,rmb:'RECHTSKLICK',best:(a,b)=>`Beste Welle: Kampagne ${a} · Infinity ${b}`,
 optTitle:'OPTIONEN',language:'SPRACHE',volume:'LAUTSTÄRKE',
 pause:'PAUSE',resume:'WEITER',quit:'AUFGEBEN (Münzen bleiben)',again:'NOCHMAL',menu:'MENÜ / UPGRADES',
 overWin:'KAMPAGNE GESCHAFFT!',overLose:'BESIEGT',campaign:'Kampagne',infinity:'Infinity',
 stWave:'Welle',stLevel:'Level',stKills:'Besiegt',stDmg:'Schaden',stTime:'Zeit',stCoinsRun:'Münzen diesen Lauf',stTotal:'Gesamt',
 unlocked:'NEUER CHARAKTER FREIGESCHALTET: Drachenritter!',lostNote:'XP und Fähigkeiten sind weg - deine Münzen bleiben!',
 lvl:n=>'LEVEL '+n+'!',bossReward:'BOSS-BELOHNUNG!',special:'SPEZIAL: +20% Wirkung',have:n=>'Bereits '+n+'/5 vorhanden',
 hp:'LEBEN',lv:'LV',xp:'XP',hudCoins:'MÜNZEN',hudKills:'BESIEGT',
 sDmg:'SCHADEN',sSpd:'TEMPO',sRun:'LAUF',sCrit:'KRIT',sCritD:'KRIT-DMG',sArmor:'RÜSTUNG',sRegen:'REGEN',sRange:'REICHW.',sDodge:'AUSWEICH',
 ultKey:'RECHTSKLICK / LEERTASTE',ready:'BEREIT',charging:'LÄDT...',cooldown:'Abklingzeit',
 waveOf:(w,m)=>`WELLE ${w} / ${m}`,waveEnd:w=>`WELLE ${w}  INFINITY`,waveBuff:w=>`WELLE ${w}  (GESTÄRKT)`,enemies:'Gegner: ',
 bReady:'Bereit?',bSoon:'Welle 1 beginnt gleich...',bBoss:'BOSS: ',bWave:'Welle ',bOf:m=>'von '+m,bInf:'Infinity',bBuff:'Die Gegner wurden gestärkt!',
 bDone:w=>'Welle '+w+' geschafft!',bBossDown:'Boss besiegt!',bBossRew:'Belohnung: seltene Fähigkeit',dodged:'AUSGEWICHEN',phoenix:'Phönixfeder!',revived:'Wiederbelebt',
 upLabel:'M',
 bSand:'SANDBOX',sbBan:'SANDBOX',sbBanSub:'Karten beim Händler [E] · Monster mit [M]',sbRevive:'Wiederbelebt',waveSb:w=>`SANDBOX · STÄRKE ${w}`,sbHint:'[E] Händler: Karten · [M] Monster',sbShop:'[E] Karten wählen',
 sbCardsTitle:'SANDBOX: KARTEN WÄHLEN',sbSpecial:'SPEZIAL +20%',sbCardsInfo:n=>`Wähle oben eine Seltenheit und klicke dann auf eine Fähigkeit, um die Karte zu bekommen (Shift + Klick = bis zum Maximum von 5). Du hast ${n} Karten.`,sbClear:'ALLE KARTEN LÖSCHEN',sbTrashBtn:'TAUSCHEN / MÜLLEIMER',
 sbMonTitle:'SANDBOX: MONSTER',sbStr:'STÄRKE (WELLE)',sbCnt:'ANZAHL',sbElite:'ELITE',sbGold:'GOLD',sbRed:'ROT',sbNone:'AUS',sbGod:'UNVERWUNDBAR',sbOn:'AN',sbOff:'AUS',sbHeal:'VOLL HEILEN',sbClearEn:'ALLE GEGNER ENTFERNEN',
 sbMonHint:'Klicke auf ein Monster, um es in deiner Nähe zu rufen. Stärke = Leben und Schaden wie in dieser Welle. Elite gilt nur für normale Gegner.',sbSpawned:(n,m)=>`${n}x ${m} gerufen`,sbFull:'Zu viele Gegner (max. 150)!',sbHealed:'Voll geheilt!',sbCleared:'Alle Gegner entfernt!',
 craftTitle:'KARTEN TAUSCHEN',craftInfo:'Setze genau 2 beliebige Karten ein und erhalte 1 neue Karte. Risiko: Sie kann auch schlechter werden! Basis ist die durchschnittliche Seltenheit.',
 craftDo:'TAUSCHEN!',craftBtn:'KARTEN TAUSCHEN [E]',craftHint:'Händler in der Mitte: Karten tauschen',shopName:'HÄNDLER',shopPrompt:'[E] Karten tauschen',craftPick:n=>`Wähle unten genau 2 Karten aus (${n}/2).`,craftStat:(n,r,u,s,d)=>`Einsatz ${n}/2 · Basis: ${r} · Aufstieg ${u}% · Gleich ${s}% · Abstieg ${d}%`,trashBtn:'MÜLLEIMER',trashBack:'ZURÜCK ZUM TAUSCHEN',trashInfo:'MÜLLEIMER: Wähle beliebig viele Karten aus, die du nicht willst, und lösche sie. Das kann man nicht rückgängig machen!',trashPick:'Noch keine Karten ausgewählt.',trashSel:n=>`${n} Karte(n) zum Löschen ausgewählt.`,trashDel:n=>`LÖSCHEN (${n})`,trashSure:'SICHER? NOCHMAL KLICKEN',craftUp:'AUFSTIEG!',craftSame:'GLEICHE SELTENHEIT',craftDown:'ABSTIEG...', craftNew:'NEUE KARTE:',craftOwned:'DEINE KARTEN',chance:'Chance',chanceN:n=>'1 / '+n,
 dexBtn:'INDEX',dexTitle:'INDEX',dexMon:'MONSTER',dexCards:'KARTEN',dexNorm:'GEGNER',dexBoss:'BOSSE',dexHp:'Leben',dexDmg:'Schaden',dexWave:'Ab Welle',dexKills:'Besiegt',dexType:'Typ',
 dexM:'Nahkampf',dexR:'Fernkampf',dexC:'Sturmangriff',dexB:'BOSS',dexFound:(a,b)=>a+' / '+b+' entdeckt',
 dexHint:'I-VIII = Seltenheit (Common bis Prismatic). Die Zahl darunter ist die Grundchance pro Kartenziehung.',home:'Startbildschirm',bMini:'MINI-BOSS: ',bMiniDown:'Mini-Boss besiegt!',bMiniRew:'Belohnung: Fähigkeit (ab Uncommon)',miniReward:'MINI-BOSS-BELOHNUNG!',dexMini:'MINI-BOSSE',dexMiniT:'Mini-Boss',dexS:'Sprinter',
 seedLabel:'MAP-SEED',seedPh:'leer = zufällig',stSeed:'Map-Seed',sameMap:'GLEICHE MAP',copySeed:'SEED KOPIEREN',copied:'KOPIERT!',
 histBtn:'VERLAUF',histTitle:'VERLAUF',histEmpty:'Noch keine Runden gespielt.',histSum:(r,tm,k,w)=>`${r} Runden · ${tm} gespielt · ${k} Gegner besiegt · beste Welle ${w}`,
 hDate:'Datum',hHero:'Held',hMode:'Modus',hDiff:'Stufe',hCoins:'Münzen',hRes:'Ergebnis',hWin:'GESCHAFFT',hLose:'BESIEGT',hQuit:'ABGEBROCHEN',dexWaveHint:'Welle: Kampagne / Infinity',thLabel:'Welt',howBtn:'HOW TO PLAY',howTitle:'HOW TO PLAY',resetLab:'FORTSCHRITT',resetBtn:'FORTSCHRITT ZURÜCKSETZEN',resetSure:'SICHER? NOCHMAL KLICKEN',resetDone:'ZURÜCKGESETZT!',fontLab:'SCHRIFTART',fontPix:'PIXEL',fontNorm:'NORMAL',hUse:'NUTZEN',hCopy:'KOPIE',codeLab:'CODE EINGEBEN',codePh:'Code...',codeBtn:'EINLÖSEN',codeOk:'CODE ANGENOMMEN: Drachenritter freigeschaltet!',codeBad:'Ungültiger Code.',codeHave:'Dieser Code wurde schon eingelöst.',upResetBtn:'UPGRADES ZURÜCKSETZEN',upResetSure:'SICHER? NOCHMAL KLICKEN',upResetDone:n=>`Upgrades zurückgesetzt: +${n} Münzen zurück`,upResetNone:'Du hast noch keine Upgrades gekauft.',contAsk:'Kampagne geschafft! Möchtest du im Infinity-Modus weiterspielen? Gleiche Welle, gleiche Fähigkeiten, gleiche Map.',contBtn:'INFINITY WEITERSPIELEN',bContinue:'INFINITY-MODUS',saveLab:'SPEICHERCODE',upLab:'UPGRADES',savePh:'Speichercode...',saveExp:'CODE ERSTELLEN',saveImp:'CODE LADEN',saveSure:'ÜBERSCHREIBT FORTSCHRITT! NOCHMAL KLICKEN',saveCopied:'Code erstellt und kopiert! Auf dem anderen Gerät hier einfügen und CODE LADEN klicken.',saveBad:'Ungültiger Code.',saveEmpty:'Füge zuerst einen Speichercode ein.',saveOk:'Fortschritt geladen!'
},
en:{
 play:'PLAY',options:'OPTIONS',back:'BACK',chooseHero:'CHOOSE YOUR HERO',coins:'COINS: ',difficulty:'DIFFICULTY',
 d0:'EASY',d1:'NORMAL',d2:'HARD',bCamp:'CAMPAIGN (50 WAVES)',bEnd:'INFINITY MODE',
 hint1:'WASD = Move · Mouse = Aim · Left click = Attack · Right click / Space = Ultimate · ESC = Pause',
 hint2:'Coins are kept after death. XP and abilities are lost. Higher difficulty: more coins.',
 secretName:'???',secretKind:'Secret character',lockedDesc:'Beat the campaign on Hard to unlock this character.',lockedStat:'Slightly stronger than the other heroes.',
 stLine:(h,d,r)=>`HEALTH ${h} · DAMAGE ${d} · RANGE ${r}`,rmb:'RIGHT CLICK',best:(a,b)=>`Best wave: Campaign ${a} · Infinity ${b}`,
 optTitle:'OPTIONS',language:'LANGUAGE',volume:'VOLUME',
 pause:'PAUSE',resume:'RESUME',quit:'GIVE UP (coins are kept)',again:'AGAIN',menu:'MENU / UPGRADES',
 overWin:'CAMPAIGN COMPLETE!',overLose:'DEFEATED',campaign:'Campaign',infinity:'Infinity',
 stWave:'Wave',stLevel:'Level',stKills:'Defeated',stDmg:'Damage',stTime:'Time',stCoinsRun:'Coins this run',stTotal:'Total',
 unlocked:'NEW CHARACTER UNLOCKED: Dragon Knight!',lostNote:'XP and abilities are gone - your coins stay!',
 lvl:n=>'LEVEL '+n+'!',bossReward:'BOSS REWARD!',special:'SPECIAL: +20% effect',have:n=>'You already have '+n+'/5',
 hp:'HEALTH',lv:'LV',xp:'XP',hudCoins:'COINS',hudKills:'DEFEATED',
 sDmg:'DAMAGE',sSpd:'SPEED',sRun:'MOVE',sCrit:'CRIT',sCritD:'CRIT DMG',sArmor:'ARMOR',sRegen:'REGEN',sRange:'RANGE',sDodge:'DODGE',
 ultKey:'RIGHT CLICK / SPACE',ready:'READY',charging:'CHARGING...',cooldown:'Cooldown',
 waveOf:(w,m)=>`WAVE ${w} / ${m}`,waveEnd:w=>`WAVE ${w}  INFINITY`,waveBuff:w=>`WAVE ${w}  (BUFFED)`,enemies:'Enemies: ',
 bReady:'Ready?',bSoon:'Wave 1 starts soon...',bBoss:'BOSS: ',bWave:'Wave ',bOf:m=>'of '+m,bInf:'Infinity',bBuff:'Enemies have been buffed!',
 bDone:w=>'Wave '+w+' cleared!',bBossDown:'Boss defeated!',bBossRew:'Reward: rare ability',dodged:'DODGED',phoenix:'Phoenix Feather!',revived:'Revived',
 upLabel:'C',
 bSand:'SANDBOX',sbBan:'SANDBOX',sbBanSub:'Cards at the trader [E] · Monsters with [M]',sbRevive:'Revived',waveSb:w=>`SANDBOX · STRENGTH ${w}`,sbHint:'[E] Trader: cards · [M] Monsters',sbShop:'[E] Pick cards',
 sbCardsTitle:'SANDBOX: PICK CARDS',sbSpecial:'SPECIAL +20%',sbCardsInfo:n=>`Pick a rarity above, then click an ability to get the card (Shift + click = up to the maximum of 5). You have ${n} cards.`,sbClear:'DELETE ALL CARDS',sbTrashBtn:'TRADE / TRASH CAN',
 sbMonTitle:'SANDBOX: MONSTERS',sbStr:'STRENGTH (WAVE)',sbCnt:'AMOUNT',sbElite:'ELITE',sbGold:'GOLD',sbRed:'RED',sbNone:'OFF',sbGod:'INVINCIBLE',sbOn:'ON',sbOff:'OFF',sbHeal:'HEAL FULLY',sbClearEn:'REMOVE ALL ENEMIES',
 sbMonHint:'Click a monster to call it near you. Strength = health and damage like in that wave. Elite only applies to normal enemies.',sbSpawned:(n,m)=>`${n}x ${m} called`,sbFull:'Too many enemies (max. 150)!',sbHealed:'Fully healed!',sbCleared:'All enemies removed!',
 craftTitle:'TRADE CARDS',craftInfo:'Stake exactly 2 cards of any kind and get 1 new card. Risk: it can also get worse! The base is the average rarity of your cards.',
 craftDo:'TRADE!',craftBtn:'TRADE CARDS [E]',craftHint:'Trader in the middle: trade cards',shopName:'TRADER',shopPrompt:'[E] Trade cards',craftPick:n=>`Pick exactly 2 cards below (${n}/2).`,craftStat:(n,r,u,s,d)=>`Stake ${n}/2 · Base: ${r} · Upgrade ${u}% · Same ${s}% · Downgrade ${d}%`,trashBtn:'TRASH CAN',trashBack:'BACK TO TRADING',trashInfo:'TRASH CAN: Pick as many unwanted cards as you like and delete them. This cannot be undone!',trashPick:'No cards selected yet.',trashSel:n=>`${n} card(s) selected for deletion.`,trashDel:n=>`DELETE (${n})`,trashSure:'SURE? CLICK AGAIN',craftUp:'UPGRADE!',craftSame:'SAME RARITY',craftDown:'DOWNGRADE...', craftNew:'NEW CARD:',craftOwned:'YOUR CARDS',chance:'Chance',chanceN:n=>'1 / '+n,
 dexBtn:'INDEX',dexTitle:'INDEX',dexMon:'MONSTERS',dexCards:'CARDS',dexNorm:'ENEMIES',dexBoss:'BOSSES',dexHp:'Health',dexDmg:'Damage',dexWave:'From wave',dexKills:'Defeated',dexType:'Type',
 dexM:'Melee',dexR:'Ranged',dexC:'Charger',dexB:'BOSS',dexFound:(a,b)=>a+' / '+b+' discovered',
 dexHint:'I-VIII = rarity (Common to Prismatic). The number below is the base chance per card draw.',home:'Home screen',bMini:'MINI BOSS: ',bMiniDown:'Mini boss defeated!',bMiniRew:'Reward: ability (Uncommon or better)',miniReward:'MINI BOSS REWARD!',dexMini:'MINI BOSSES',dexMiniT:'Mini boss',dexS:'Sprinter',
 seedLabel:'MAP SEED',seedPh:'empty = random',stSeed:'Map seed',sameMap:'SAME MAP',copySeed:'COPY SEED',copied:'COPIED!',
 histBtn:'HISTORY',histTitle:'HISTORY',histEmpty:'No runs played yet.',histSum:(r,tm,k,w)=>`${r} runs · ${tm} played · ${k} enemies defeated · best wave ${w}`,
 hDate:'Date',hHero:'Hero',hMode:'Mode',hDiff:'Level',hCoins:'Coins',hRes:'Result',hWin:'COMPLETE',hLose:'DEFEATED',hQuit:'ABORTED',dexWaveHint:'Wave: campaign / infinity',thLabel:'World',howBtn:'HOW TO PLAY',howTitle:'HOW TO PLAY',resetLab:'PROGRESS',resetBtn:'RESET PROGRESS',resetSure:'SURE? CLICK AGAIN',resetDone:'RESET DONE!',fontLab:'FONT',fontPix:'PIXEL',fontNorm:'NORMAL',hUse:'USE',hCopy:'COPY',codeLab:'ENTER CODE',codePh:'Code...',codeBtn:'REDEEM',codeOk:'CODE ACCEPTED: Dragon Knight unlocked!',codeBad:'Invalid code.',codeHave:'This code has already been redeemed.',upResetBtn:'RESET UPGRADES',upResetSure:'SURE? CLICK AGAIN',upResetDone:n=>`Upgrades reset: ${n} coins refunded`,upResetNone:'You have not bought any upgrades yet.',contAsk:'Campaign complete! Do you want to keep playing in Infinity mode? Same wave, same abilities, same map.',contBtn:'CONTINUE IN INFINITY',bContinue:'INFINITY MODE',saveLab:'SAVE CODE',upLab:'UPGRADES',savePh:'Save code...',saveExp:'CREATE CODE',saveImp:'LOAD CODE',saveSure:'OVERWRITES PROGRESS! CLICK AGAIN',saveCopied:'Code created and copied! Paste it here on the other device and click LOAD CODE.',saveBad:'Invalid code.',saveEmpty:'Paste a save code first.',saveOk:'Progress loaded!'
}};
function t(k,...a){
  let s=STR[LANG][k];if(s===undefined)s=STR.de[k];if(s===undefined)return k;
  return typeof s==='function'?s(...a):s;
}
function setLang(l){LANG=l;save.opt.lang=l;persist();}

const CH_EN={
 mage:{name:'Mage',rangeTxt:'Mid range',desc:'Magic bolts with a small area effect.',ultName:'Meteor Shower',ultDesc:'8 meteors at the aim point'},
 sword:{name:'Swordsman',rangeTxt:'Short range',desc:'Swings hit everything in the arc. Sturdy.',ultName:'Whirlwind',ultDesc:'Spin attack for 1.4 s'},
 archer:{name:'Archer',rangeTxt:'Long range',desc:'Fast, piercing arrows.',ultName:'Arrow Rain',ultDesc:'18 piercing arrows'},
 knight:{name:'Dragon Knight',rangeTxt:'Mid-long range',desc:'SECRET CHARACTER: Fireballs. Slightly stronger than the others.',ultName:'Dragon Breath',ultDesc:'Fire cone for 3.5 s'}
};
const chT=(C,k)=>LANG==='en'?CH_EN[C.id][k]:C[k];
const EN_NAMES={n0:'Rat',n1:'Bat',n2:'Spider',n3:'Snake',n4:'Goblin',n5:'Wolf',n6:'Skeleton Archer',n7:'Zombie',n8:'Scorpion',n9:'Ghost',
 n10:'Wild Boar',n11:'Pumpkin Spirit',n12:'Vampire',n13:'Bear',n14:'Troll',n15:'Fire Imp',n16:'Ice Golem',n17:'Ogre',n18:'Drake Whelp',n19:'Shadow Ninja',
 b0:'Rat King',b1:'Spider Queen',b2:'Lion King',b3:'Necromancer',b4:'Stone Golem',b5:'Kraken',b6:'Tyrannus Rex',b7:'Thunderbird',b8:'Demon Lord',b9:'World Devourer'};
const enName=d=>LANG==='en'?EN_NAMES[d.key]:d.n;
const UP_EN={hp:'Health',dmg:'Damage',as:'Attack speed',mv:'Move speed',crit:'Crit chance',cd:'Ult cooldown'};
const upName=u=>LANG==='en'?UP_EN[u.k]:u.n;
const AB_EN={
 hp:['Vitality',v=>`+${fmt(v)}% max health`],
 regen:['Regeneration',v=>`+${fmt(v)} health after every wave`],
 dmg:['Battle Power',v=>`+${fmt(v)}% damage`],
 aspd:['Quick Reload',v=>`Faster reload: +${fmt(v)}% attack speed`],
 move:['Wind Walker',v=>`+${fmt(v)}% move speed`],
 multi:['Salvo',v=>`+${fmt(v)} projectiles (Sword: sword waves)`],
 crit:['Eagle Eye',v=>`+${fmt(v)}% crit chance`],
 critd:['Heavy Blow',v=>`+${fmt(v)}% crit damage`],
 burn:['Flame Tip',v=>`Every 4th projectile burns: ${fmt(v)}% damage/sec for 3 sec`],
 pierce:['Piercing',v=>`+${fmt(v)} projectile pierce`],
 life:['Vampire Bite',v=>`${fmt(v)}% of damage as health`],
 magnet:['Magnet',v=>`+${fmt(v)}% pickup radius`],
 xp:['Wisdom',v=>`+${fmt(v)}% XP`],
 coin:['Gold Nose',v=>`+${fmt(v)}% coin drop chance`],
 range:['Far Sight',v=>`+${fmt(v)}% range`],
 armor:['Iron Skin',v=>`-${fmt(v)}% damage taken`],
 dodge:['Cat Reflexes',v=>`+${fmt(v)}% dodge chance`],
 frost:['Frost Tip',v=>`${fmt(v)}% chance to slow enemies`],
 chain:['Chain Lightning',v=>`${fmt(v)}% chance of a lightning jump (50% damage)`],
 boom:['Explosive Shots',v=>`Hits explode (+${fmt(v)} radius)`],
 thorns:['Thorn Armor',v=>`Attackers take ${fmt(v)}% of your damage`],
 shield:['Guard Shield',v=>`+${fmt(v)} shield, recharges every 8 sec`],
 phoenix:['Phoenix Feather',v=>`One-time revive with ${fmt(Math.min(100,v))}% health`],
 exec:['Executioner',v=>`+${fmt(v)}% damage to enemies below 30% health`],
 boss:['Boss Hunter',v=>`+${fmt(v)}% damage to bosses`],
 orbit:['Blade Whirl',v=>`+${fmt(v)} orbiting blades`],
 cdr:['Time Master',v=>`-${fmt(v)}% ult cooldown`],
 water:['Water Boots',v=>`You can walk over water and move +${fmt(v)}% faster there`],
 knock:['Knockback',v=>`Hits knock enemies back ${fmt(v)} pixels (not bosses)`],
 heartd:['Heart Seeker',v=>`+${fmt(v)}% chance of a heart per enemy`]
};
const abName=a=>LANG==='en'?AB_EN[a.id][0]:a.n;
const abDesc=(a,v)=>LANG==='en'?AB_EN[a.id][1](v):a.d(v);
