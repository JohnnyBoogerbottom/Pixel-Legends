# PixelLegends - Projektnotizen (für neue Chats)

Browser-Spiel, mehrere Dateien, KEIN Build-Schritt. Start: PixelLegends.html im Browser öffnen.
Ordner: desktop/PixelLegends/ (echter Pfad: \\ss002207\TAAZBJO1$\Desktop\PixelLegends\)
Der Assistent kann das Spiel NICHT starten/testen. Alles Neue ist ungetestet, bei Fehlern F12-Konsole schicken.
Sprache im Chat: Deutsch. Spiel selbst: Deutsch + Englisch (lang.js).

## Arbeitsregeln für den Assistenten
- read_file geht nur bis ca. 20 KB pro Datei. Dateien klein halten, grosse Dateien aufteilen.
- Nie write_file über eine bestehende Datei ohne sie vorher gelesen zu haben (einmal wurde map.js versehentlich überschrieben).
- edit_file: "old" muss exakt im Text vorkommen und darf nicht gleich "new" sein.
- Mehrere edit_file-Aufrufe auf dieselbe Datei nacheinander machen (parallel gibt "Zugriff verweigert").
- Namen nicht doppelt vergeben. Reserviert: cv (Canvas), ctx, t (Sprachfunktion), G (Spielzustand), FONT, W, H, WW, WH, PR.
- Wenn der Nutzer sagt "ich habe nur eine Frage / setze es nicht um": nur antworten, nichts ändern.

## Script-Reihenfolge (PixelLegends.html)
data, lang, audio, sprites, enemies2, themes, objart, map, game, game2, render, ui, craft, sandbox, dex, hist, effects, howto, extra, mpgame, mpclient, mp

## Dateien
- PixelLegends.html: alle Overlays (title, options, menu, dex, hist, howto, levelup, craft, pause, over), CSS, Script-Tags.
- data.js: Konstanten (W=1280,H=720,WW=3200,WH=2400,PR=12, CAMP_WAVES=50), Speicherstand (save, persist, Key pixellegends_v1), CHARS, UPS/upCost, RAR (8 Seltenheiten), ABIL (30 Fähigkeiten, neu: water=Wasserstiefel, knock=Rückstoß, heartd=Herzsucher), ICONS, NORM (Gegner n0..n40), BOSS (b0..b9). let FONT (wechselt zwischen Pixel- und Normalschrift).
- lang.js: Texte de/en (STR), Funktion t(key,...). Englische Namen: EN_NAMES, AB_EN, CH_EN.
- audio.js: sfx(name), Lautstärke.
- sprites.js: Pixel-Sprites (getSpr, drawSpr, iconCanvas, mkCanvas, outlineCanvas).
- enemies2.js: NORM2 (neue Gegner n20..n40, Sprinter x0.88, Spürgeist n40 mit zielsuchenden Kugeln), MBOSS (Mini-Bosse m0..m9), EN_NAMES.
- themes.js / objart.js / map.js: 7 Map-Themes, Objekte, Weltgenerierung aus dem Seed (buildWorld, hitSolid, resolveCircle).
- game.js: startRun, computeStats, Level-Up, Tauschlogik (craftOdds, doCraft), Wellen (mults, startWave, pickNormal, waveDone), Spawns, killEnemy, hurt, damagePlayer, pshot, ebul.
- game2.js: playerAttack, applyOnHit, castUlt/updateUlt, update (Hauptlogik), bossAI, collect, logRun/endRun, losClear/canHit (Sichtlinie für Wände).
- render.js: Zeichnen (drawWorld, drawHUD, drawPickup, txt-Funktion nutzt FONT).
- ui.js: Overlays (showOv, OVS), Menü, Optionen (Sprache, Lautstärke, Schriftart, Reset), Eingabe, Hauptschleife.
- craft.js: Händler-Oberfläche "Karten tauschen" inkl. Mülleimer-Modus.
- sandbox.js: SANDBOX-MODUS (G.mode==='sandbox', Menü-Knopf bSand). Keine Wellen (update in game2.js überspringt die Wellenlogik), keine XP/Level-Ups (addXp/checkLevel), Münzen werden nicht gespeichert (collect), kein Index-Fortschritt (killEnemy, dexCard), kein Verlauf (logRun), Tod = sofortige Wiederbelebung, AUFGEBEN geht direkt ins Menü. Händler [E] öffnet Kartenwahl (Overlay sbcards: Seltenheit + Spezial wählen, Klick = Karte, Shift+Klick = bis Maximum 5; Knopf TAUSCHEN/MÜLLEIMER öffnet craft mit G.craftFrom='sand'; ALLE KARTEN LÖSCHEN). Taste [M] öffnet Monster-Spawner (Overlay sbmon: alle NORM/MBOSS/BOSS, Stärke = G.wave 1..300 wie ewv(), Anzahl, Elite Gold/Rot via makeElite(e,k), Unverwundbar G.sb.god, Voll heilen, Gegner entfernen). spawnBoss(ix)/spawnMiniBoss(ix) nehmen optional einen Index. Zustände G.state: 'sbcards', 'sbmon'. (Ungetestet.)
- dex.js: INDEX (Monster + Karten).
- hist.js: Verlauf der Runden.
- effects.js: Blut-Effekt (blood), Boss-/Mini-Boss-Todesanimation (drawDying), fxTick.
- howto.js: HOW TO PLAY Seite (Steuerung + Bilder). Bei neuen Features dort einen Eintrag in HOW_THINGS ergänzen.

## Spielregeln / Systeme (aktueller Stand)
- Helden: Magier, Schwertkämpfer, Bogenschütze + geheimer Drachenritter (Kampagne auf Schwer schaffen).
- Modi: Kampagne = 50 Wellen (Stärke zählt doppelt, ewv()=Welle*2). Infinity = endlos.
- Boss alle 5 Wellen (Kampagne UND Infinity), Mini-Boss in Welle 3, 8, 13, ... Boss-Index (n/5-1)%10, danach wiederholt.
- Schwierigkeiten: Leicht/Normal/Schwer (DIFF in lang.js).
- Seed: bestimmt Theme, Map und Wellenzusammensetzung. Gleicher Seed = gleiche Welt.
- Heilung: kein Heilen pro Sekunde mehr. Karte Regeneration (regen) heilt nur einmal am Wellenende (waveDone): +5 (Common) bis +56 (Prismatic) Leben. Vampirbiss: Heilung pro Treffer maximal 2% Max-Leben. Rotes Herz: 5% Drop pro normalem Gegner (+Herzsucher), +5 Leben.
- Elite-Gegner (makeElite in game.js): ab Welle 3, Chance 3% + ewv*0.15% (max 15%), nur bei normalen Spawns (nicht bei Boss-Beschwörung). el=1 gold: 3.5x Leben, +25% Schaden. el=2 rot: 2.2x Leben, +30% Tempo, +40% Schaden. Beide 4x XP, 3x Münzwert, Drop: 3 Münzen + 35% Herz. Aura + Stern über der Leiste, grösserer Punkt auf der Minimap.
- XP-Sog: am Wellenende (waveDone) bekommen alle liegenden XP-Kugeln k.vac=true und fliegen zum Spieler (game2.js, Aufsammeln).
- Alle hohen Objekte (Baum, Tanne, Busch, Pilz, Schneemann, Eis, Kaktus, Grabstein, Säule, toter Baum, Fels) laufen über treeSpr; nur Mauer, Kiste, Fass, Stumpf, Händler sind im BG.
- Münzen: Dropchance 30% (x(1+Goldnase)), Bosse 8 Münzen. Upgrades teuer: upCost = 50*1.26^Level.
- Tauschen (Händler, Taste E): genau 2 beliebige Karten einsetzen (CRAFT_MIN=CRAFT_MAX=2). Basis = gerundete Durchschnitts-Seltenheit. Aufstieg 20%, Rest 65% gleich (52%) / 35% Abstieg (28%). Neue Fähigkeit zufällig, nie eine der eingesetzten. Im Händler gibt es einen Mülleimer-Modus (craft.js, Knopf MÜLLEIMER): beliebig viele Karten wählen und mit LÖSCHEN (2 Klicks) endgültig entfernen. Maximum 5 gleiche Karten bleibt (CARD_MAX).
- Max 5 gleiche Karten pro Fähigkeit (CARD_MAX).
- Phönixfeder (phoenix): Beim Auslösen (damagePlayer in game.js) wird die schwächste Phönix-Karte aus G.picks entfernt (Wiederbelebung mit deren Wert) und computeStats neu aufgerufen. Mehrere Federn = mehrere Wiederbelebungen, jede verbraucht eine Karte. (Ungetestet.)
- Angriffe gehen nicht durch Wände (Projektile, Explosionen, Odem, Schwertschlag, Wirbelsturm).
- Wasser (Teiche + Lavaseen, POOLS in map.js): Spieler und Bodengegner können nicht hinein (pondPush in resolveCircle, spawnPos meidet Wasser). Schwebende Gegner (dr ghost/bat/bird/dragon/eye/kraken, isFlyer) und Projektile fliegen darüber. Wasserstiefel (s.water>0) erlauben dem Spieler das Betreten + Tempo-Bonus auf Wasser. Bosse ignorieren Wasser (wie Wände). Wasser steht NICHT in hitSolid.
- Bäume/Tannen: werden nicht mehr in BG gezeichnet, sondern als eigene Bilder (treeSpr -> TREES) und in render.js nach Tiefe (tr.b = Fusslinie) einsortiert. Alle Geschosse (G.pr, G.eb) liegen ebenfalls in der Tiefenliste, so gehen Figuren und Schüsse UNTER der Baumkrone durch. Steht der Spieler unter einer Krone, wird sie halbtransparent (drawTree).
- Rückstoß (knockEnemy in game2.js): Bosse und angreifende Charger werden nicht zurückgestossen. Herz-Drop = 5% + Herzsucher.
- Abgebrochene Runden erscheinen im Verlauf als ABGEBROCHEN.
- Mehrfachschüsse (Karte Salve/multi): fliegen hintereinander in dieselbe Richtung statt als Fächer. playerAttack legt Schüsse 2..n in G.shotQ (Abstand SHOT_GAP=0.09s), fireQ in game2.js feuert sie. Gilt auch für Schwert-Wellen.
- HD-Sprites (sprites.js): Die Figuren waren schon 32x32 (2x gezoomt). getSpr baut jetzt über hdOf() ein 64x64-Bild: Scale2x-Glättung, Licht oben/links + Schatten unten/rechts, feine Textur, 1px-Outline (getönt). Schalter SPR_HD (true/false) ganz oben bei hdOf; false = altes Aussehen. drawSpr zeichnet unverändert 32*sc Pixel gross. drawDying (effects.js) liest die Quelle über Z=src.width/32. Icons/Schwert/Bogen/Items sind NICHT HD.
- Schrift: Pixelify Sans jetzt Gewicht 400 (pixelgenau statt 600), kein synthetisches Fett, font-smooth aus, Press Start 2P in Vielfachen von 8 (h1 64, h2 24, Buttons 16). Canvas-Text (txt in render.js): ohne 'bold' (nur noch in Normalschrift), ganzzahlige Grösse und Position, fontKerning none. Bekannt: Canvas wird per CSS-Transform skaliert, daher bleibt Canvas-Text bei krummen Fenstergrössen leicht unscharf.
- Optionen: Sprache, Lautstärke, Schriftart (Pixel/Normal), Fortschritt zurücksetzen (2 Klicks).
- Hauptmenü: SPIELEN, HOW TO PLAY, OPTIONEN, INDEX, VERLAUF (untereinander).

## MULTIPLAYER / KOOP (2 bis 6 Spieler, UNGETESTET)
- Dateien: mpgame.js (Gastgeber: Hooks, Gäste-Tick, Schnappschuss senden), mpclient.js (Gast: Start, Update, Schnappschuss anwenden, Koop-HUD, drawP2Extras) und mp.js (WebRTC, Codes, Lobby mit bis zu 5 Plätzen, Menü-Knopf bCoop, Hooks). Alle nach extra.js geladen, Reihenfolge mpgame, mpclient, mp.
- Haken in bestehenden Dateien: game.js (Helfer asP/asOwn/nearP/hitP/spawnBase, own-Tag = Spielerindex in pshot, mpDown in damagePlayer, mpWaveEnd in waveDone), game2.js (Client-Zeile am Anfang von update, mpGuestsTick/mpGuestsPickup/mpHitGuests, nearP-Ziele), render.js (alle Helden, p.aim, drawP2Extras, drawMpHud), ui.js (Blur pausiert nicht im Koop, KeyE nicht beim Gast).
- Prinzip (Stern): Gastgeber (Host) simuliert alles und hat bis zu 5 Gäste = max. 6 Spieler. G.pl = Liste aller Spieler (Index 0 = Gastgeber = G.p). Jeder Spieler hat p.idx, p.ch (Held); Gäste zusätzlich p.up (Upgrades, geprüft 0-60), p.peer, p.coinAcc, p.gone (getrennt, bleibt in der Liste damit Indizes stabil sind). asP(p,fn) führt fn aus, als wäre p der Spieler G.p (tauscht G.p, G.ch und save.up[Held] gegen p.up). Der Gast schickt nur Eingaben (t:'in', ~30/s) und zeichnet die Schnappschüsse (t:'s', 20/s, ein gemeinsamer Inhalt, pp = Liste aller Spieler). Auf dem Gast-PC ist G.pl[you] = G.p, die anderen werden nur gezeichnet. Werte aller Spieler + Karten kommen separat als t:'ss' (nur bei Änderung, pro Gast Flag needS). Statische Gegnerdaten (ne) werden pro Gast einmal gesendet (P.known).
- Verbindung: pro Freund eine eigene WebRTC-Verbindung (MP.peers[], Gast: MP.link) mit eigenem Einladungs-/Antwortcode von Hand (Base64, deflate-raw), STUN stun.l.google.com. Kein Server. Lobby: Plätze mit "+ Weiteren Freund einladen", Start mit allen verbundenen (mind. 1).
- Balance: Gegner-Leben +45% pro zusätzlichem Spieler (MPG.hpPer in mpgame.js, 0 = aus; Hook auf mults).
- Regeln: Karten, XP, Level-Ups und Händler gehören dem Gastgeber (Gast sieht "Gastgeber wählt eine Karte"). Münzen jedes Gastes gehen als t:'coin' in SEINEN Spielstand. Am Boden (down) = am Wellenende mit 50% Leben neben einem lebenden Spieler wiederbelebt, alle am Boden = verloren. Esc pausiert im Koop NICHT (G.mpMenu = Menü offen, Spiel läuft). Ein Gast getrennt: er fällt raus, der Rest spielt weiter; alle Gäste weg: Gastgeber spielt allein (G.pl=null, G.mp=null). Gastgeber weg: Gast sieht Ende-Bildschirm.
- Bekannte Lücken: Partner nicht auf der Minimap, Mitspieler-Liste oben links (max. 5 Zeilen), Schaden des Gastes zählt nicht in G.dmgDone-Anzeige des Gastes, nur Kampagne (50) und Infinity, kein Sandbox/Bossrush/Run-Speichern im Koop. Hinter strengen NATs kann ein TURN-Server nötig sein.

## Bekannte Punkte / offen
- Alles aus den letzten Änderungen ist ungetestet (Herz-Drop, Todesanimationen, Tausch mit Risiko, Schriftart, Wand-Blockade, Infinity-Bosse alle 5 Wellen, weniger Münzen).
- Alte Seeds ergeben nach dem Map-Umbau andere Maps als früher.
- Falls ein Bildschirm zu voll aussieht (Hauptmenü mit 5 Buttons, Tausch-Fenster): CSS in PixelLegends.html anpassen.
