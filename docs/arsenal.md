# Die Werkswache · zehn reguläre Ergänzungen und ein Unikat

Ersetzt die beiden Listen in bunkerstadt.md. Werte für den ersten Test ohne Nachrüstung. Die ersten beiden Käufe verändern den Rückweg durch A. Die Falz rettet einen verpatzten Magazinwechsel, die Spule erlaubt den Seitwärtsschritt vor der Mangel. Beide erst nach der Raumabnahme. Bestehende fünf Modelle bleiben. Die P 58 verliert damit den Titel „schnellster Wechsel“.

| ID und Schild | Ort · Marken | Eingriff in die Spielregeln und Preis dafür |
|---|---|---|
| falz11 · Falz 11 | B Geschirrrückgabe · 800 | Ziehen in 0.14 s, ab 9 m halbe Wirkung. |
| spule40 · Spule 40 | C Mangel · 1250 | Sehr enges Hüftfeuer im Seitwärtsschritt. Trommelwechsel 3.4 s. |
| pruef3 · Prüfzug 3 | D Stellwerk · 1450 | Pro Druck drei Schüsse alle 4 Ticks, danach 20 Ticks gesperrt. Kein Nachziehen nach Abbruch durch Wechsel oder Sprint. |
| ufer2 · Ufer 2 | E Bademeister · 1550 | Zwei getrennte Abzüge, Abstand 11 Ticks, beim zweiten steigt Hüftstreuung auf 6°. Laden bricht den Anschlag. |
| kammer5 · Kammer 5 | F Hauswart · 1700 | Offenes Visier, bis zu zwei Ziele mit 100/75 %, einzeln laden, 0.72 s Hebelweg. |
| rad80 · Schwungrad 80 | G Verdichter · 2250 | Nach acht Schüssen im Stand halber Streuradius. Bewegung oder 0.3 s Pause setzt zurück. 5.2 s offen beim Laden. |
| locher6 · Aktenlocher 6 | H Pförtner · 1800 | Bricht einen begonnenen Schlag sofort ab, je Ziel 6 s Sperre. Starker Hochschlag. |
| grat1 · Grat 1 | I Wettersteg · 2400 | Vier Ziele in Linie, je 75 % des vorigen Schadens. Enges Glas und nach jedem Schuss 1.9 s Ladezeit. |
| schere · Kleiderschere | C Flickerei · 900 | Belegt Waffenplatz. Nach 0.95 s die nächsten drei Ziele im 100°-Bogen bis 1.6 m mit freier Sicht prüfen, nur ein Treffer je Ziel, keine Munition. |
| wende16 · Wende 16 | B Küchenschleuse · 1350 | Zwei unabhängige Acht-Schuss-Magazine. Wechsel in 0.28 s dreht die Waffe zum anderen Magazin. Nachladen füllt nur die aktive Seite. Zwei Sichtfenster zeigen Restbestände. |
| durch · Durchschlag | H Paternoster · nur Heimfahrt Schritt 5 | Zwei Stempel geben zwei Läufern dieselbe Personalnummer. Regel unten. |

Durchschüsse enden an der ersten festen Fläche, Glas oder Boss. Weitere Ziele nur einmal und ohne weitere Durchschüsse aus Kopien. Wandmunition für reguläre Schusswaffen zum halben Preis, nachgerüstet 900. Boss immun gegen Kontrolle. Kein Verkauf an ungeöffneten Orten.

## Daten für weapons.ts und impact.ts

Der folgende TypeScript-Block erzeugt vollständige Objekte mit den bestehenden Feldnamen. Erst die ID-Union erweitern. Der Grundtyp vererbt unter anderem das benannte Rückstoßmuster, die Bildbewegung, FOV und Bewegung. Sonderregeln oben brauchen eigene Logik. Bei Schere und Stempel bezeichnet semi den Auslöser, deren eigener Ablauf überspringt normalen Kugelschaden und Magazinlogik. Bei Prüfzug wird nur die erste Kugel per semi ausgelöst. Wende startet mit 8+8 und 64 Reserve.

```ts
import { WEAPONS, type WeaponDef, type WeaponId } from '../src/data/weapons'
import type { ImpactProfile } from '../src/data/impact'
type Def = Omit<WeaponDef,'id'> & { id:string }
const w:Record<string,Def> = {}, p:Record<string,ImpactProfile> = {}
type T = [number,number,number]
function add(id:string, name:string, base:WeaponId, de:string, en:string,
  mode:WeaponDef['mode'], rpm:number, pellets:number, mag:number, reserve:number,
  dmg:[number,number,number,number], head:number, load:T, raise:number, adsTime:number,
  spread:[number,number,number], recoil:number,
  near:number, mid:number, push:T, stagger:T, fall:T, sever:T) {
  const b=WEAPONS[base], [time,emptyTime,insert]=load, [hip,move,ads]=spread
  const cls:Record<string,[string,string]> = {
    ufer2:['Doppelflinte','Double barrel'], kammer5:['Unterhebelgewehr','Lever action'],
    pruef3:['Salvengewehr','Burst rifle'], rad80:['Maschinengewehr','Machine gun'],
    locher6:['Revolver','Revolver'], grat1:['Einzellader','Single shot'],
    schere:['Schere','Shears'], durch:['Stempel','Stamp'], wende16:['Wendepistole','Twin magazine pistol']
  }
  const [a,c]=cls[id] ?? [b.klasse.de,b.klasse.en]
  w[id]={...b,id,name,maker:id==='durch'?'Personalamt 612':b.maker,
    klasse:{de:a,en:c},line:{de:name+' · '+a+' · '+mag,en:name+' · '+c+' · '+mag},
    grund:{de,en},mode,rpm,pellets,mag,reserve,
    damage:{near:dmg[0],far:dmg[1],nearM:dmg[2],farM:dmg[3]},
    zone:{head,torso:1,limb:pellets>1?.9:.85},raise,adsTime,
    reload:id==='kammer5'?{kind:'shell',time,emptyTime,insert,start:.28,end:.31}:{kind:'mag',time,emptyTime,insert},
    spread:{...b.spread,hip,move,ads,max:Math.max(hip,b.spread.max)},
    recoil:{...b.recoil,pattern:b.recoil.pattern.map(([x,y]):[number,number]=>[x*recoil,y*recoil])}}
  p[id]={near,mid,push,stagger,fall,sever,shot:pellets>1}
}
add('falz11','Falz 11','amts58','Sofort zur Hand, kurze Reichweite','Fast draw, short reach','semi',420,1,11,66,[42,21,4,9],1.45,[1.22,1.52,.79],.14,.12,[1.9,1,.2],1.12,
  4,9,[.27,.14,.06],[85,45,20],[0,0,0],[3,1,0])
add('spule40','Spule 40','kurz9','Seitwärts präzise, langsame Trommel','Strafe accurately, slow reload','auto',960,1,40,200,[17,10,7,17],1.5,[3.4,3.4,2.85],.32,.19,[1.25,.12,.28],.82,
  4,9,[.13,.09,.04],[45,30,15],[0,0,0],[1,0,0])
add('pruef3','Prüfzug 3','regel76','Drei präzise Schüsse, Zwangspause','Tight burst, forced pause','semi',900,1,24,120,[38,26,13,35],1.55,[1.9,2.4,1.42],.38,.21,[2,.8,.09],.74,
  8,25,[.51,.39,.2],[120,90,55],[4,2,1],[12,7,3])
add('ufer2','Ufer 2','kahl12','Schnelles Paar, lange offen','Rapid pair, exposed reload','semi',334,12,2,30,[19,3,4,13],1.2,[2.2,2.2,1.85],.39,.2,[4.6,.6,3.5],1.25,
  3,6,[2.8,1.4,.32],[510,260,70],[100,35,2],[82,32,4])
w.ufer2!.spread.perShot=1.4
w.ufer2!.spread.max=6
w.ufer2!.spread.recover=0.1
add('kammer5','Kammer 5','fern8','Zwei in Reihe, einzeln laden','Two in line, load singly','bolt',84,1,5,45,[135,82,16,38],1.65,[.48,.48,.29],.39,.22,[2.9,1,.11],.78,
  8,26,[1.08,.87,.61],[220,180,125],[31,22,12],[48,36,19])
w.kammer5!.adsFov=.81
add('rad80','Schwungrad 80','regel76','Stabil im Stand, schwerer Gurt','Steady planted, slow belt','auto',660,1,80,240,[32,22,17,40],1.5,[5.2,5.2,4.6],.63,.37,[3.4,1.5,.36],1.2,
  9,30,[.56,.42,.27],[115,90,55],[4,3,1],[10,7,4])
w.rad80!.moveMul=.84
add('locher6','Aktenlocher 6','amts58','Unterbricht Schläge, steigt stark','Interrupts attacks, kicks hard','semi',240,1,6,48,[92,51,9,24],1.8,[2.45,2.7,2],.28,.2,[2.1,1,.15],2.25,
  6,16,[.86,.6,.35],[180,135,90],[13,7,3],[25,15,7])
add('grat1','Grat 1','fern8','Vier in Reihe, enger Blick','Four in line, tunnel vision','semi',60,1,1,20,[360,240,30,65],1.8,[1.9,1.9,1.66],.57,.45,[6,2,.02],1.38,
  12,40,[1.65,1.43,1.1],[320,270,220],[62,50,35],[85,76,58])
w.grat1!.adsFov=.28
add('schere','Kleiderschere','kahl12','Drei Ziele, langes Ausholen','Wide arc, long windup','semi',48,1,1,0,[85,85,0,1.6],1,[0,0,0],.28,0,[0,0,0],0,
  .8,1.6,[.45,.29,0],[150,95,0],[0,0,0],[30,15,0])
add('wende16','Wende 16','amts58','Zwei Magazine, getrennt laden','Twin magazines, reload separately','semi',510,1,8,64,[33,22,10,22],1.7,[1.55,1.85,1.22],.22,.15,[1.5,.7,.14],.92,
  5,11,[.21,.13,.07],[70,48,25],[0,0,0],[2,1,0])
add('durch','Durchschlag','amts58','Ein Paar, sechs Stempel','One pair, six stamps','semi',150,1,6,0,[0,0,0,18],1,[0,0,0],.25,.14,[0,0,0],0,
  6,18,[0,0,0],[0,0,0],[0,0,0],[0,0,0])
export {w,p}
```

Ufer beim zweiten Schuss binnen 0.25 s den Radius explizit auf 6° setzen, danach auf Grundwert zurück. Wende per kurzem Druck auf Feuermodus drehen, eigene Touchfläche. Spezialaktionen bei Waffenwechsel abbrechen, bereits verbrauchte Schüsse bleiben verbraucht.

## Durchschlag

Lenes Verfügung im Paternoster erzeugt den ersten Durchschlag. Auf bis zu 18 m mit Sicht den ersten regulären Körper stempeln, binnen 5 s einen zweiten anderen. Treffer auf dem ersten verlängern nichts. Ein leerer Schuss kostet einen Stempel. Ein fertiges Paar trägt 8 s dieselbe sichtbare Nummer, auch nach Waffenwechsel. Eine aktive Bindung blockiert neue Stempel. Pro Schuss den höheren der beiden direkten Kugelschäden einmal auf beide anwenden, jeweils nur fehlende Differenz ergänzen. Kopien lösen weder weitere Kopien, Teilverlust, Trefferprämien noch Perks aus. Tod eines Partners löst die Bindung nach gemeinsamer Auswertung. Sechs Stempel je Welle, keine Reserve, kein Nachkauf, kein Boss. Zwei Stempel auf weit voneinander entfernte Gegner retten einen Verbündeten am anderen Ende des Bahnsteigs.

## Acht Dienstvergünstigungen

Drei Plätze plus bestehende Sprintgenehmigung. Erst bei Strom. Tauschen mit Bestätigung ohne Rückgeld, keine Stapel. Zähler je Spieler über Ablegen, Rückkauf und Wiederbelebung hinweg halten. Keine Patronen für Schere oder Durchschlag. Magazinobergrenze einhalten.

| Name · Marken | Automat und Ort | Regel | Schwäche |
|---|---|---|---|
| Nachschlag · 1100 | B Suppenkelle (−5,31.7) | Letzten Schuss eines Magazins in den letzten lebenden Läufer setzen und ihn damit töten. Dasselbe Magazin füllt sich zum Wellenstart gratis. | Nur einmal, nur die aktive Kammer, Fehlschuss verschenkt die Chance. |
| Vorarbeiter · 1400 | C Doppellocher (25,31.7) | Erste gültige Gegenzeichnung je Welle schließt auch die nächste zulässige offene Uhr im Bezirk bis 18 m. | Verbraucht beide Limits, zweiter Hebel zahlt nichts. |
| Anschluss · 1250 | D Entwerter am westlichen Wagenzugang | Beide Schwellen eines Wagens binnen 6 s passieren, geholsterte Waffe aus Reserve laden. | Einmal je Wagen und Welle, Umkehr zählt nicht. |
| Badaufsicht · 1500 | E Peilglas am Sprungturm | Nach 1 s Stillstand im Anschlag markieren Treffer bis zu drei Gegner für alle 5 s durch Wände. | Bewegung beendet den Erwerb, vierte Marke löscht älteste. |
| Schlüsselgewalt · 1600 | F Schlüsselbrett im Erdgeschoss am Treppenauge | Eine gekaufte Verbindung hinter dir 4 s schließen, einmal je Welle. Schwelle frei, Alternativweg offen, mindestens 3 m Abstand zu Mitspielern. | Keine Pflichtwege oder Taktgitter. Bei Wegverlust sofort öffnen, Schwarmplan neutral abbrechen. |
| Atemzulage · 1700 | G Prüflunge am ersten Filter | Nach 12 m Sprint ohne Schuss schiebt der nächste Kolbenhieb binnen 3 s bis zu drei Läufer im 80°-Kegel auf 2 m um maximal 1.5 m weg. | Kein Schaden, keine Bosse, Wand stoppt, Fehlschlag verbraucht Ladung. |
| Wiedervorlage · 1900 | H Rohrpost neben der Registratur | Drei direkte Kopfschussabschüsse in 6 s speichern eine Patrone. Nächster Wechsel füllt einen freien Platz der gezogenen Waffe. | Maximal eine, volles Magazin verwirft sie, keine Kette durch Kopien. |
| Wetterdienst · 1350 | I Barograph unter dem Westfenster | 2 s stillstehen zeigt 4 s die Warteschlangenlänge der zwei nächsten belegten Uhren durch Wände. | Nur Ausgaben, keine laufenden Gegner, 12 s Pause nach Anzeige. |

## Körper statt Trefferlotterie

Die bisherige sever-Spalte bleibt als kosmetischer Wert für Todesvarianten am tatsächlich getroffenen Teil. Lebende Läufer bekommen getrennte Zähler je Seite für Hand, Arm, Fuß und Bein sowie einen Kopfzähler. Direktschaden nach Zone vor Rest-HP-Begrenzung sammeln. Keine Übertragung zwischen Seiten. 50 Hand/Fuß, 80 Arm/Bein, 110 Kopf. Kopfverlust endet tödlich. Abtrennen eines übergeordneten Teils entfernt das zugehörige Ende genau einmal. Boss ausnehmen. Bei Schrot bis 3 m genügen vier Körner derselben Garbe am selben Teil, drei an Hand/Fuß. Schrot auf mehrere Teile nie addieren, außer für den einmaligen Gesamtschaden. 3 P-58-Treffer am selben Bein reichen nah, zwei am Fuß. Aufwertung erhöht auch den Teilschaden.

| Verlust | Tempo × Basis | Angriff und Gegenmittel |
|---|---|---|
| Eine Hand | 1 | Andere Seite schlägt zuerst. Ohne Hände Unterarmstoß bis 0.95 m, 22 Schaden. |
| Ein Arm | 1 | 1.05 m Reichweite, 0.52 s Vorlauf, 34 Schaden mit intakter Hand. Ohne nutzbare Hand Unterarmstoß. |
| Beide Arme | 1 | Biss, 0.82 m, Vorlauf 0.58 s, 34 Schaden. |
| Ein Fuß | .72 | Schweres Humpeln, Schlagreichweite bleibt. |
| Ein Bein oder beide Füße | .55 | 0.45 s kollabieren, dann Kriechen, hörbarer Kniebiss bei z=0.48 bis 0.85 m, 0.5 s Vorlauf, 24 Schaden. Kein automatisches Aufstehen. |
| Beide Beine | .35 | Gleicher Biss. Ohne Arme zusätzlich höchstens .25, Vortrieb durch Rumpfbewegung. |

Beinregel vor Armregel, Faktor nie multiplizieren. Vorlauf ab Reichweite minus 0.10 m, Laufstopp erst bei Reichweite minus 0.20 m. Auch die Trennung in horde.ts Zeile 82 anpassen. Mindestabstand der Zentren für verkürzte Angriffe auf min(0.92, Reichweite − 0.15) setzen, sonst schiebt die bisherige 0.92-m-Grenze Beißer außer Reichweite. Prüfe beim Kontakt erneut freie Strecke zum passenden Höhenpunkt. Je Angriff 1.1 s Erholung. Bei Verlust des angreifenden Teils Windup löschen. In der Ausgabe beschädigbar, erst nach Landung Haltung ändern. Keine Zusatzmarken für Teile, kein neuer Spawn, kein blockierter Wellenschluss. Auch ohne Blut gleicher Zustand, neutrale abgedeckte Enden, gleiche verkürzte Silhouette und Trefferform.

**Wunden.** Pro Projektil Eintritt in lokalen Knochenkoordinaten plus Normale speichern. Austritt nur mit zweitem Schnitt desselben Körpers und wirklichem Durchgang. Keine Wandspur durch Glas. Bis 14 aktive Stellen, innerhalb 4 cm am selben Teil vereinigen. Älteste in eine einfache Stoffmaske übernehmen. Das Rumpfzentrum einer Garbe ist kein Eintrittspunkt. Bei naher Garbe Stoffkanten und eine zusammenhängende Vertiefung nur dort, wo die Treffer dicht liegen. Kleidung in 3–8 s nachdunkeln, an nackter Haut schmale Laufspur nach aktueller Schwerkraft. Maximal vier abnehmende Tropfen über 5 s pro schwerer Verletzung, neue Treffer verlängern höchstens auf 8 s. Im Liegen Austritt zur Auflagefläche, kein Dauersprühen. Diese Effekte dürfen weder Simulationszufall noch Schaden verändern.

Prüfen bei 100 und 450 HP. Wenn ein einziger Fußtreffer zur optimalen Massenkontrolle wird oder niedrige Gegner ohne lesbaren Biss treffen, zuerst Vorwarnung und Schwellen testen. Erst danach Geschwindigkeit ändern.
