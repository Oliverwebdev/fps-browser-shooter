# Schleuse 1 v2 · Die Stechuhr
Die letzte Schicht ist seit Jahrzehnten überfällig. Über vier erhöhten Personalausgaben hängt dieselbe Emailletafel „DIENSTENDE NUR MIT GEGENZEICHNUNG“. Beim Start schlägt links eine Uhr. Hinter Drahtglas hebt ein Toter seine Karte. Der Spieler sieht, was den nächsten Schlag auslöst.
Ersetzt Grundriss, Zuläufe und Hausmeisterversuch aus v1. Waffen, Wellen, Schaden, Prüfkörper und Geheimnis wie im Spiel, außer den Änderungen unten. Alle Zeiten in Simulationssekunden, Werte für den ersten Spieltest.

## Rohbau in Metern
Ecke (x,y,z) Südwest unten, Größe (Breite,Tiefe,Höhe). +x Ost, +y Nord, +z oben. Engine (x,z,−y). Luft aus Beton schneiden, gemeinsame Flächen offen, dann Festkörper einsetzen. Boden z=0. Außenhülle x=−9…29, y=−4…16, z=−0.5…6. Keine alten Zuläufe, Feindschwellen oder Gitter übernehmen.

| Luft | Ecke | Größe |
|---|---|---|
| Westhalle W · Garderobe | 0,0,0 | 6,12,5.4 |
| Druckraum D · gelbe Bodenwaage | 6,4,0 | 8,4,3 |
| Osthalle O · ärztliche Abnahme | 14,0,0 | 6,12,5.4 |
| S · niedriger Rohrgang | 6,0,0 | 8,2,2.5 |
| S · abgesenkte Decke endet am Pumpensumpf | 8,−1.5,0 | 4,1.5,3.5 |
| N · verglaste Leitwarte | 6,10,0 | 8,2,3 |
| N · Ausweichbucht | 8,12,0 | 4,1.5,3 |

| Festkörper | Ecke | Größe |
|---|---|---|
| Spindinsel W mit nummerierten Schlüsselhaken | 2,4.2,0 | 1.4,3.6,2.25 |
| Abnahmekabine O mit beleuchtetem Röntgenbild | 16,5.2,0 | 2.4,1.6,2.4 |
| Pumpenblock S, erzwingt südlichen Haken | 9.5,0.3,0 | 1,1.7,2.5 |
| Leitpult N, Schüsse darüber möglich | 9.5,11.6,0 | 1,0.55,1.25 |
| Tor A / B geschlossen | 6,4,0 / 13.75,4,0 | je 0.25,4,3 |
| Kauftür S / N | 6,0,0 / 6,10,0 | je 0.2,2,2.5 |

Start (4.8,1.2), (3.4,1.2), (4.8,2.6), (3.4,2.6), Blick auf Uhr 01 bei (0,3,2.9). Erste Ankunft immer 01. Spinde lassen außen 2 m, innen 2.6 m. In O ist der äußere Weg hinter der Kabine nur 1.6 m breit.
S ist der blinde Rückweg mit Rohrschatten und Wasser am Boden. N ist die lange Schusslinie. Beidseits des Pults vorbeilaufen. In die Südwand von N zwei feste Sichtfenster nach D schneiden (x=7…9 und 11…13, y=8…10, z=1…2.3), beidseitig bündiges Panzerglas, Sicht ja, Schüsse, Interaktion und Wege gesperrt. In D sieht man die Verfolger vorbeilaufen.

## Personalausgaben
Blick vom Spielfeld hinein. M ist die Mitte der Vorderkante auf z=1.8. d läuft ab M in Blickrichtung, t parallel zur Wand nach Süd bei 01/03 und Nord bei 02/04. Alle vier benutzen denselben lokalen Bausatz.

| Uhr | M | Breite / Blick | Spawn hinter Knick | Was hinter der Scheibe arbeitet |
|---|---|---|---|---|
| 01 Garderobe | 0,3,1.8 | 2.4 / West | −6.2,−1.5,1.8 | Leere Mäntel hängen an einer langsam laufenden Kette, einer tropft. |
| 02 Waschraum | 0,9,1.8 | 2.4 / West | −6.2,13.5,1.8 | Weiße Fliesen, Duschköpfe, ein Wasserstrahl im Gegenlicht. |
| 03 Krankenannahme | 20,3,1.8 | 2.4 / Ost | 26.2,−1.5,1.8 | Hinter Milchglas schiebt sich der Schatten einer Trage vorbei. |
| 04 Zeitbüro | 20,9,1.8 | 2.4 / Ost | 26.2,13.5,1.8 | Ein Endlosdrucker füllt einen Drahtkorb mit roten Fehlzeiten. |

Luft lokal (d,t,z absolut) ab (0,−1.2,1.8) Größe (7.4,2.4,3.4), dazu (5,1.2,1.8) Größe (2.4,4.5,3.4). Kulisse an Rückwand d=7.4, freie Spur mittig. Stahlbrüstung bis z=1.8 bleibt massiver Beton mit Blechhaut. Kein Aufstieg, Sprunghöhe 1.04 m. Drahtglasrolltor (0,−1.2,1.8) Größe (0.12,2.4,3.4), fährt in Wickelkasten. Einbeulungen, drei beleuchtete Lochmarken und Uhrnummer auch unten auf Augenhöhe.
Vor Kauf S nur 01/02, danach alle vier. Nächsten freien Zulauf mit kleinster Schlange wählen, Gleichstand per Seed. Maximal drei je Spur inklusive Anmarsch. Abstand ≥6 m zu jedem Spieler und keine Sicht beim Erzeugen, sonst verschieben. Welle zählt alle Wartenden als lebend.
Spur separat vom Bodenfeld führen. Ab Spawn mit 2 m/s über (6.2,0) zu Warteplätzen d=3.8,2.4,1.0 bei t=0, vorn zuerst. Nachrücken ohne Überholen. Schritte und Kettenrasseln räumlich ab Knick. Geschlossen blockiert Glas Schüsse, offen sind Wartende treffbar. Kein Nahkampf über die Kante.
Beim Austritt über 0.7 s in einem Bogen auf z=0, 1.2 m hallenwärts landen. Bei besetztem Ziel t=±0.7 probieren, sonst Spieler und Läufer weich hallenwärts schieben, nie den Austritt sperren. Ab Absprung verwundbar, Angriff frühestens 0.45 s nach Landung. Für den Boss beim Wellenstart eine leere Spur reservieren. Er benutzt dieselbe Spur, allein, schlägt Tor nach 1 s auf, keine Gegenzeichnung bis zur Landung.

## Gegenzeichnen
- GESPERRT (0 Löcher) → PRÜFUNG sobald der Erste am Leser steht. Er steckt seine Karte ein. Nach 1, 2 und 3 s je ein trockener Stempelschlag, je ein Licht erlischt. Dahinter Wartende beschleunigen nichts.
- Beim dritten Schlag klingelt die Stechuhr, ÖFFNEN 0.6 s → OFFEN. Erste Person springt ab, weitere frühestens alle 1.1 s. Offen bleibt offen, auch über Wellen hinweg. Nachschub kann ohne Stempeln durch.
- Nur OFFEN nach mindestens einer Landung seit Öffnung. Direkt unter der Uhr am roten Hebel (0.35 m hallenwärts, t=0, z=1.15) 1.2 s Benutzen halten. Reichweite 1.5 m, freie Sicht. Loslassen, Schaden, Schuss oder Weggehen bricht ohne Teilfortschritt ab. Ausgaben laufen dabei weiter.
- Abschluss stoppt neue Absprünge sofort, laufende landen noch. SCHLIESSEN 0.5 s mit Ratsche → GESPERRT, Lochzähler null. Gleichzeitige Eingaben serverseitig einmal werten. Nächste Prüfung darf sofort beginnen.
- Pro Uhr und Welle höchstens eine Schließung, nur bei laufender Welle und Landung in dieser Welle, +30 Marken an den Ausführenden, maximal 120 fürs Team. Kein Lohn für Schließen nach erzwungener Öffnung (Boss oder Sammelaufruf), Abbruch oder Pause. Beim letzten Tod alle laufenden Bedienungen abbrechen. Verbrauchte Hebel zeigen „ABGERECHNET“.

## Sammelaufruf im Druckraum
Ab Strom Zyklus 32 s. A öffnet 0–1, offen 1–12, schließt 12–13, Ausgleich 13–16. B gleich mit +16 s. Warnung 3 s vor Schluss, Räumung und gegenseitige Verriegelung wie v1. Während Ausgleich zeigt die Waage Zielhalle, beide Uhrnummern und echte Wartendenzahlen auf Klapptafeln.
Im D während dieser 3 s einmal je Torwechsel Nord (10,6.9) oder Süd (10,5.1) antippen, kostenlos. 1.2 m Reichweite, erstes gültiges Signal gilt fürs Team. Nord ruft 02 in W bzw. 04 in O auf, Süd 01 bzw. 03. Ohne Wahl normaler Betrieb.
Beim Öffnungsbeginn des Ausgangstors ertönt an der gewählten Uhr ein Doppelgong. Sie öffnet über die üblichen 0.6 s, auch wenn frisch gesichert. OFFEN bleibt offen. Bedienungen beider Zieluhren abbrechen, laufendes SCHLIESSEN an der gerufenen Uhr umkehren. Gegenzeichnung an beiden Zieluhren für 6 s gesperrt. Die andere Uhr hält ihre Spur 6 s an, danach unverändert fortsetzen. Bereits Springende landen. Boss ignoriert beide Befehle.
Bis zu vier normale Untote am Boden der Zielhalle, der Uhr am nächsten und >2 m von allen Spielern entfernt, gehen ab Gong 5 s zum Landepunkt der aufgerufenen Uhr. Bei Treffer, Spielerabstand ≤2 m oder Ankunft sofort wieder Jagd. Niemand teleportiert. Rote Lauflichter am Boden zeigen den Weg.
Beispiel A→B bei 16 s. Ruf 04, um unten die Flinte zu holen. Ruf 03, um oben zum Strompult zu gelangen. Schweigen schützt einen bereits gesicherten Ausgang. Wer in der falschen Hälfte steht, bekommt die Schlange vor die Füße. Keine Bonusmarken.
Hausmeister bleibt ab Welle 3 als regulärer Läufer mit Hammer und Schlüsselbund, höchstens einer je Welle. Beim Einstempeln schlägt er mit dem Hammer auf den Leser, gleiche Zeiten. Reparatur, Gitter, Sondernavigation und Schalter entfallen.

## Käufe und Abnahme
500 Marken zum Start. Kauf per Benutzen, 1.5 m, Sicht und nächster gültiger Punkt. D hat zwei bündige Fußtaster. Im Ausgleich bei gültigem Taster ausschließlich den näheren anbieten, bei Gleichstand nach Blickrichtung. Nur neue Tastendrücke werten. Käufe in D erfordern Blick auf das jeweilige Wandgerät (≤25°). Waffen sichtbar in Haltern. Ansonsten Preise und Treffervergütung wie v1.
- W · Munition (0.5,6) 250, Kurz 9 (2.5,11.6) 900, S (5.5,1) 750, N (5.5,11) 500 nach Strom, Stempelkarte (0.6,11.5) gratis.
- O · Kahlschlag 12 (17,0.4) 1200, Strom (19.5,11.4) gratis nach S, Abgabe (19.5,6) gratis. D · Sprintladen (10,7.7) 1500, Aufrüstung (10,4.3) 3000. Geheimnis in Reihenfolge Karte → A→B → Messbalgtreffer → Plakette → Abgabe.
- Kollision mit Radius 0.35 und Bossradius 0.55 prüfen. Alle vier Kanten je 60 s besetzen, keine dauerhafte Sicherheit. Gleiche Uhr mit vier Spielern gleichzeitig bedienen, genau ein Lohn. Schließung im Absprung und zum Wellenende testen.
- 100 gepaarte Starts je Ziel N/S ab D, identische Gegner, drei Varianten Ruf oben/unten/stumm. Erfolg = Zielgang in 6 s ab Torfreigabe lebend erreicht. Passender Ruf soll ≥15 Prozentpunkte gegen Schweigen gewinnen, bei Zielwechsel muss der bessere Ruf wechseln. Danach freies Spiel ohne Vorgabe. Mindestens 6 von 8 Neulingen sollen den Zusammenhang erklären und beide Richtungen bewusst nutzen. Sonst Sammelaufruf überarbeiten, keine Kartenabnahme.
