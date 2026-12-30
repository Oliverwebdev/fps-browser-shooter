# Schleuse 1 · verbindlicher Anschluss des Schwarms

Basis aafe624 und Schwarm aus gpt/schwarm. Alle Punkte in Metern (x Ost, n Nord), im Spiel (x,0,−n). 60 Hz. Die vier Namen sind stabile Schlüssel. Die Akte nennt immer Ort **und** gelernte Handlung. Ein Spieler soll die leere falsche Seite sehen können, wenn er seine Route wechselt.

## Erstes spielbares Paket

**Ja zum langsamen Tempo mit dem ersten aktiven Plan.** Beim reinen Mitschreiben das heutige Tempo beibehalten. Dann für gewöhnliche Läufer ab Welle 1 Basis `min(1.85,1.25+.08*(welle-1))` m/s. Bestehende Streuung einmal anwenden, danach auf 2.0 begrenzen. Keine Taktik beschleunigt. Verletzungen, Landebremse und Boss bleiben separat. Schalter für Jagd, Zufall und Lernen bei identischem neuem Tempo. Erst Vorbesetzung und Gegenlauf, danach jede weitere Taktik einzeln freischalten.

## Knoten und Messung

| ID und Aktenname | Mittelpunkt K | Ausgänge L und R, Schnitt nach Norden ↑ oder Süden ↓ | zusätzlicher Schnitt zum Gang | Meldelampe |
|---|---|---|---|---|
| WS Spind Süd | (2.7,3.2) | (1,4.2) ↑ und (4.7,4.2) ↑ | S (6,1) → | 01 |
| WN Spind Nord | (2.7,8.8) | (1,7.8) ↓ und (4.7,7.8) ↓ | N (6,11) → | 02 |
| OS Stuhl | (17.2,3.2) | (15,5.2) ↑ und (19.2,5.2) ↑ | S (14,1) ← | 03 |
| ON Filme | (17.2,8.8) | (15,6.8) ↓ und (19.2,6.8) ↓ | N (14,11) ← | 04 |

- L und R meinen immer kleineres und größeres x. Im Spiel West »Patronenfach / Tor A«, Ost »Tor B / Außenwand«. L/R zählen auf der ganzen freien Schnittbreite der Halle, geteilt bei K.x. S bei n in [0,2], N bei [10,12]. Nur gerichteter Übergang des Spielermittelpunkts über die Linie, Weg im Tick schneiden. Kein Eintritt durch bloßes Drehen, Teleport, Torstoß oder Spawn. Pro Schnitt erst wieder scharf nach 0.3 m zurück auf der Startseite.
- Vorfeld für Sichtfolge und Klicks ist die ganze jeweilige Hallenhälfte, West x in [0,6], Ost [14,20], Süd n in [0,6), Nord [6,12]. Auf dem Übergangstick noch den abgehenden Knoten verwenden. Standzone um K ±0.85 x und ±0.55 n, nur dort standzone=true. Fünf Sekunden ununterbrochen gesehen. Durchqueren allein zählt nicht als Aufenthalt. Keine Zonen im Gang, in der Druckkammer oder hinter den Uhren.
- Pro Inkarnation (id,gen) eine fortlaufende numerische Zeugen-ID. Nur lebende, gelandete, sehfähige Körper. Ein sichtbarer Spieler je Zeuge und Knoten pro Tick, ≥24 Ticks durchgehend, ≤12 m und ±70°. Echte Augenhöhe, Sichtlinie durch aktuelle Geometrie, auch beim Kriechen. `abstand` zum früheren K nur bei tatsächlich beobachteten ≥4 m melden, auch wenn gerade ein anderes Vorfeld gilt. 5 s Sperrfrist im Kern belassen.
- Nachladen nur beim ersten tatsächlich erzeugten mechanischen Ladegeräusch eines Vorgangs. Wende-Drehung und weitere Patronen desselben Vorgangs zählen nicht. Pro hörendem Zeugen einmal im selben Tick, freier Schallweg ≤7 m um Hindernisse, geschlossene Türen und Glas sperren. Lautstärkeregler ändern keine Simulation.
- Ein Ereignispaket pro Tick ab Welle 1. Keine Geschichtsdaten aus dem Menü. Tod vor +60 löscht die Stimme dieses Zeugen, bei +60 gilt die Übertragung. Nur für `relais` einmal 0.18 s weißes Licht an der zugeordneten Uhr und ein trockener Kontaktschlag. Kein Signal für verworfene Beobachtungen.

## Freigabe und Wege

| Bauzustand beim Wellenwechsel | Zulässige Optionen |
|---|---|
| Start | WS und WN lokal, beide L/R. |
| Süd vollständig geöffnet | Zusätzlich OS und ON lokal. S zählt als Beobachtung. |
| Strom, Nord noch zu | Wie zuvor. Druckraum bietet keinen zweiten permanenten Fluchtweg. |
| Süd, Strom und Nord vollständig offen | Zusätzlich Vorbesetzung für S und N in beiden Richtungen. |

Lokal bedeutet Vorbesetzung und Gegenlauf je L/R, Ablösung und Hörposten je einmal ohne Ausgang. Nur endgültige Flags nach Ende der Animation. Eine Gangvorbesetzung braucht beide offenen Gänge, damit man wirklich ausweichen kann. Nie beide Ausgänge zustellen. Keine Taktik durch die Druckkammer. Die Tore öffnen versetzt, und das Ersatzfeld der normalen Jagd ignoriert sie. Auch im Zulauf dorthin keine Abkürzung durch die Kammer zulassen. Pläne kennen ausschließlich das tatsächlich begehbare Netz.

- Je Halle zwei Querlinien bei n=3.2 und 8.8 von L.x bis R.x, beide Seitenspuren verbinden sie. Süd verbindet (4.7,3.2) über (4.7,1), (8.7,1), (8.7,−0.75), (11.3,−0.75), (11.3,1), (15,1) mit (15,3.2). Nord von (4.7,8.8) über (4.7,11), (15,11) nach (15,8.8). Keine Diagonale durch Pumpe, Kabine oder Spind. Eigene Wegfelder pro Pflichtpunkt, keine Änderung am gemeinsamen Jagdfeld.
- Bei Wellenbeginn alle zulässigen Optionen melden. `ziel` ist der unveränderliche Routenschlüssel `Knoten/Taktik/Ausgang`, ohne Ausgang am Ende ein Minuszeichen. `ausgang` im Objekt bei Ablösung und Hörposten ganz weglassen. Nur das Modul wählt, Schwelle 3 Beobachtungen und mindestens ⅔ Übereinstimmung. Eine Entscheidung ab Welle 3, keine in jeder achten Welle. Budget = gesamte reguläre Wellenbesetzung vor Abzug der ersten Spawns.
- Vorbesetzung und Gegenlauf nur bei vollständiger lokaler Umrundung. Bei den Gangzielen nur über den benannten Gang zulaufen. Erst nach der Entscheidung Kräfte aus vorhandenen gewöhnlichen Läufern wählen. Lebend, Landebremse vorbei, aufrecht, unverletzt beweglich, frei von anderem Auftrag, kein laufender Angriff. Keine Sonder-Spawns oder geänderten Ausgaben. Frühestes vollständiges Team nach kürzester Summe der Laufzeiten zum jeweiligen ersten Ziel, Gleichstand nach Rollenfolge und Inkarnations-ID. Zulauf über offene Wege, alle Pflichtstrecken je Rolle in ≤10 s bei eigener Geschwindigkeit erreichbar, bei Warteposten Ankunft binnen 6 s. Normale Jagd bis dahin. Fehlt 15 s nach Wellenbeginn das Team, Plan mit sperre verwerfen, keinen Ersatz wählen.

## Zielpunkte und Warnzeichen

K=(x,n), d=+1 für Süd und −1 für Nord. F=(x,12−n) ist der Gegenknoten derselben Halle. a ist die x-Koordinate der gelernten Spur, b die der anderen. Pflichtpunkte in angegebener Reihenfolge, Ankunft im Radius 0.30 m mit freier Sicht zum Punkt. Eine Wartezeit beginnt bei Ankunft und endet spätestens mit dem Auftrag.

**Vorbesetzung · zwei.** Endpunkte auf der gelernten Spur (a,6+0.3d) und (a,6+1.1d). Bei S nach Osten stattdessen (8.7,1) und (8.7,−0.75), nach Westen (11.3,1) und (11.3,−0.75). Bei N nach Osten (9,11) und (9.8,11), nach Westen (11,11) und (10.2,11). In Laufrichtung zuerst den ferneren Punkt besetzen, höchstens 6 s warten. Kein Festhalten oder Verriegeln. Am Knoten klappt die gelernte Richtungszunge nach unten, zwei schwere Tritte aus Richtung der tatsächlich ankommenden Körper. Die andere Seite bleibt frei von Abgestellten.

**Gegenlauf · drei.** Nur L/R. Einer bleibt in normaler Jagd. Die anderen laufen von der K-Seite über (b,n), (b,12−n) zur gegenüberliegenden Kreuzung. Endpunkte (x−0.45,12−n) und (x+0.45,12−n), vorderer Läufer an den weiter entfernten. Von dort auf der gelernten Spur bis (a,12−n), dann (a,6+0.3d) und (a,6+1.1d) entgegenkommen. Kein Überspringen der Gegenseite durch den kürzesten Weg. Bereits zwischen K und F auf der b-Spur befindliche Kräfte ab ihrem tatsächlichen Fortschritt einordnen. Die letzten beiden Ziele in Ankunftsfolge vergeben, zuerst das weiter von F entfernte. Der erste dreht Kopf und Schultern ab, ein Doppelschlag läuft von K nach F, die Zunge zeigt die Rückrichtung. Wer umkehrt, lässt sie ins Leere gehen. Den normalen Jäger separat in der Auswertung kennzeichnen.

**Ablösung · drei.** Nur Standzone. Köder bei (x,n+0.45d) am Spind bzw. (x,n+1.45d) am Kabinenrahmen. 2 s am Blech rütteln. Zwei weitere vom anderen Ende über (L.x,12−n) und (L.x,n) im Westen bzw. (R.x,12−n) und (R.x,n) im Osten zur Standzone (x−0.45,n) und (x+0.45,n). Einreihen auf dieser Außenspur wie beim Gegenlauf. Gegenseite zum Tor bleibt offen. Beim Start wackelt die örtliche Blechlasche, die Schritte bleiben hörbar. Köder fällt vor Ende des Rüttelns aus, beide Flankierer lösen sich. Keine künstlichen Geräusche an einem leeren Standort.

**Hörposten · einer.** Nur lokale Klicks. West (1,n+1.5d), Ost (19.2,n+1.1d). Beim Eintreffen sichtbares Innehalten und Scharren am echten Standort. Bis zu 6 s auf einen neuen vom Posten selbst gehörten Ladeklick des Akteninhabers im selben Knoten warten. Dann nur nach K gehen. Ohne Klick nach der Frist normal jagen. Kein Wissen über die Fertigstellung, keinen Blick durch die Deckung. Auch ein abgebrochenes Laden kann locken.

## Vertrag mit der Simulation

1. Beim Wellenwechsel den Durchschlag neben der zugeordneten Uhr aus genau der gewählten Akte erstellen. Ort, beobachtete Handlung, echte Häufigkeit und Kräfte als Klartext und Piktogramm, z.B. »SPIND SÜD · PATRONENFACH · 4 VON 5 · 2 BESTELLT«. Bei null kein Auftrag. Erst beim tatsächlichen Einsatz »UNTERWEGS« aufstempeln, bei Abbruch durchstreichen. Ohne Strom arbeitet die mechanische Uhr weiter.
2. Vor dem Start 60 Ticks die zugehörige Zunge sichtbar umlegen und am Knoten hörbar schalten. Zusätzlich eine Sekunde kleine Kopie mit Ort, Handlung und Richtung unter der Wellenzahl, auch ohne Ton verständlich. Noch normale Jagd. Team anhand der Routen wählen, dann ≥3.5 m Spielerabstand als Sicherheitsveto prüfen. Kein Wechsel auf ein günstigeres Team anhand aktueller Spielerkoordinaten. Vor dem einmaligen `start` erneut prüfen, bei Schaden, Blockade oder Annäherung unter 2 m während der Warnung abbrechen. Nie aus dem Nichts anhalten, um die Warnung abzuwarten. Die 12 s beginnen mit start, nie im Wellenpaket selbst.
3. Pro aktivem Körper erst `kontakt` bei ≤1.5 m mit freier Sicht zum richtigen Spieler, dann im selben Paket `ausstieg` bei dieser Begegnung oder eigenem Treffer. Auch bei Kontakt mit einem anderen Spieler lösen, ohne fremden Erfolg. Für den Köder gilt dieselbe Regel. Nach einem Abbruch des Köders beide übrigen per ausstieg lösen. **Achtung horde.ts 98** löscht goal bereits bei 2 m auch durch Wände. Für Schwarmkräfte diese Freigabe mit dem Kontakt synchronisieren. Bei Ausstieg, Tod, Ende oder Sperre immer goal und hold freigeben. Normale Angriffe bleiben möglich. Ein unpassierbarer Restweg erzeugt sperre vor Zeitablauf, keine Niederlage. Keine neuen Ziele nach der Wahl.
4. Eine Figur darf jederzeit scheitern. Nie aus dem aktuellen Spielerort eine bessere Abzweigung berechnen. Posen, Schatten und Geräusche kommen vom realen Körper. Kein stiller Teleport, keine beschleunigte Nachhut. Ein ganzer Einsatz endet nach 720 Ticks. Keine Wartezeit verlängert ihn.
5. Tests mit 100 gepaarten Seeds pro Taktik bei gleicher Geschwindigkeit, Besetzung und Ansagezeit. Gelernte, zufällig zulässige und normale Jagd gegen beibehaltene und absichtlich geänderte Route. Vorab ≥15 Prozentpunkte mehr Kontakte als Zufall auf der Gewohnheitsroute und ≥15 Punkte weniger nach Täuschung gegenüber Beibehalten. Startquote, Verwerfungsgrund, Jäger- und Flankenkontakte, Schaden, Wegwechsel und Überleben getrennt ausweisen. Keine Wertung allein aus gelungenen Starts. Bei beiden Kontrollgruppen dieselben Rollen vorab zur Messung markieren. Mit abgedeckter Akte sollen 6 von 8 Menschen eine Gewohnheit erkennen und eine Fehlprognose provozieren.

`tests/schwarm-wege.test.ts` prüft die statischen Strecken und Freigaben auf dem 25-cm-Feld. Bewegte Körper, Ausführbarkeit im Zeitbudget und Spielgefühl bleiben Aufgaben des angeschlossenen Spiels.
