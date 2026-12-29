# Schleuse 1 · Entwurf für 1–4 Spieler

Letzter Personeneingang der Bunkerstadt. Zwei Tore, ein Druckraum, eine Stechuhr, die noch Tote zählt. Platzangst und kurze Feuerstöße. Wer das Relais hört, weiß, wie lange der Rückweg noch offen ist. Alle Zahlen sind Testwerte.

## Rohbau in Metern

Quader als (x,y,z) der Südwestecke unten und (Breite,Tiefe,Höhe). +x Ost, +y Nord, +z oben. Vereinigung der Luftquader aus massivem Beton schneiden, gemeinsame Flächen offen. Dann Festkörper einsetzen. Boden z=0. Spielerkapsel Radius 0,35, Höhe 1,8. Keine Sprünge über Sperren.

| Luft | Ecke | Größe |
|---|---|---|
| Westhalle W, Start | 0,0,0 | 6,12,4 |
| Druckraum D | 6,4,0 | 8,4,3 |
| Osthalle O | 14,0,0 | 6,12,4 |
| Südgang S | 6,0,0 | 8,2,2.5 |
| Nordgang N | 6,10,0 | 8,2,2.5 |
| Westzulauf | -4,4,0 | 4,2,2.5 |
| Westknick | -4,6,0 | 2,3,2.5 |
| Ostzulauf | 20,6,0 | 4,2,2.5 |
| Ostknick | 22,3,0 | 2,3,2.5 |

| Festkörper | Ecke | Größe |
|---|---|---|
| Sichtschutz W / O | 2,4,0 / 16,6,0 | je 2,2,2.4 |
| Tor A / B geschlossen | 6,4,0 / 13.75,4,0 | je 0.25,4,3 |
| Kauftür S / N | 6,0,0 / 6,10,0 | je 0.2,2,2.5 |
| Reparaturgitter N | 10,10,0 | 0.2,2,2.5 |
| Feindschwellen W / O | 0,4,0 / 19.9,6,0 | je 0.1,2,2.5 |

Schwellen nur für Spieler gesperrt, Schüsse passieren. Startplätze (1,1), (3,1), (1,3), (3,3), Blick Nord. Feinde hinter den Knicken bei (-3,8) und (23,4). Nur W bis Kauf S, dann beide Seiten. Nur bei freiem Pfad, ≥6 m Abstand zu allen Spielern und ohne Sichtkontakt erzeugen. Sonst anderen Punkt prüfen oder Spawn aufschieben. Schritte mindestens 1 s vor Austritt. Keine Teleports.

## Freischaltung und Takt

Start mit Pistole und 500 Zuteilungsmarken je Person. +10 je Schadenstreffer, maximal +40 pro Gegner insgesamt, +60 für Abschuss, zusätzlich +30 bei Kopfschuss als letztem Treffer. Keine Marken für Überkill. Käufe per Interaktion in 1,5 m, Türen für alle einmalig, Käufer zahlt.

| Ort (x,y) | Angebot in Marken |
|---|---|
| W (1,10) | Munition aktive Waffe 250, MP 900 |
| W (5,1) | Südgang 750, bleibt immer offen |
| O (19,10) | Strom kostenlos nach Kauf S, startet Takt einmalig bei 0 s |
| W (5,11) | Nordgang 500 nach Strom, Gitter zunächst offen |
| O (19,2) | Schrotflinte 1200 |
| D (10,7.8) | Sondergenehmigung 1500, Nachladen im Sprint, pro Person einmal |
| D (10,4.2) | aktive Waffe einmalig verbessern 3000, +35 % Schaden |

Bis Strom beide Tore zu. Serverseitiger Zyklus von 32 s, auch zwischen Wellen. A öffnet 0–1, offen 1–12, schließt 12–13. Druckausgleich 13–16. B identisch um 16 s versetzt. Jeweils anderes Tor verriegelt. Relais und gelbe Winkel 3 s vor Schließbeginn, Zeiger zählt zum nächsten Öffnen. Bei Bewegung kein neuer Eintritt, überlappende Figuren auf die zuletzt freie Seite zurückführen, kein Schaden. Ist dort kein Platz, Bewegung und Takt anhalten, Austritt zulassen, Gegentor bleibt zu. Feinde im D kämpfen weiter. Test über 100 Zyklen mit Blockaden, nie beide Tore passierbar, nie Figuren im Torblatt.

## Hausmeister · einziger Beruf im Versuch

Ab Welle 3 nach Öffnung N einmal je Welle aus regulärem Zulauf anstelle eines Läufers. Schlüsselbund, hochgeklappter Schweißschirm. Gleiche LP und Belohnung wie Läufer. Gitter sperrt beide Richtungen für alle. Südgang bleibt frei.

| Zustand | Ereignis → Folge |
|---|---|
| Suchen | Offenes Gitter und Reparatur noch ungenutzt → Anmarsch zur näheren erreichbaren Seite (9,11) oder (11,11). Sonst Jagd. |
| Anmarsch | Am Ziel → Reparatur. Nach 8 s ohne Ankunft → Jagd. |
| Reparatur | 4 s stationär, vier hörbare Hammerschläge und vier sichtbare Segmente. Treffer unterbricht nur bei Tod. Nach Schlag vier, wenn Durchgang frei → Gitter zu, Jagd. Bei Belegung bis 2 s warten, dann offen lassen und jagen. |
| Jagd | Normales Verfolgen und Angreifen, kein zweiter Versuch. |
| Tot | Aus jedem Zustand bei 0 LP vorrangig. Laufende Arbeit verfällt, fertige Arbeit bleibt. |

Gitter nach 18 s automatisch auf, mechanische Restzeitanzeige. Wer ihn leben lässt, kann eine Horde abschneiden, verliert aber denselben Fluchtweg. Keine Belohnung fürs Warten.

## Boss und Geheimnis

**Der Prüfkörper**, ab Welle 8 und danach jede achte Welle. Ein gepanzerter Druckprüfwagen mit eingeklemmten Uniformresten. Ersetzt die ersten fünf Läufer, LP = 8 × aktuelle Läufer-LP × (1 + 0,5 × zusätzliche Spieler). Breite 1,2 m. Aus W, folgt freien Wegen. Bei freier Sicht ab 4 m alle 7 s Richtung fixieren, 1,5 s Bodenstreifen und Sirene, dann 6 m geradeaus in 1 s. Kontakt kostet einmal 40 % der maximalen LP. Wand oder geschlossenes Tor stoppt ihn und öffnet für 4 s den roten Messbalg (dreifacher Schaden). Grundschaden wirkt immer. Kein Strom erforderlich.

**Ablösung** · optional, solo lösbar, Fortschritt für das Team bis Laufende.

1. In W (1,11) Stempelkarte ziehen. Aufdruck „Eintritt West – Austritt Ost“ und zwei leere Stempelfelder.
2. Dieselbe Person betritt D durch A und verlässt ihn durch B ohne Rückweg. Schwellen stempeln sichtbar. Rückweg setzt nur den Durchgang zurück, beliebig wiederholbar.
3. Beim Prüfkörper einen Wandaufprall provozieren und während der Öffnung den Messbalg treffen. Prüfplakette fällt ab. Bei vorzeitigem Tod nächster Versuch am nächsten Boss.
4. Plakette aufnehmen und mit gestempelter Karte am Strompult abgeben. Bei Tod fällt sie am letzten begehbaren Ort ab. Die Stechuhr druckt erstmals eine Feierabendzeit, die Lautsprecher lesen den Namen des abgelösten Mitarbeiters. Geheimniszeit stoppen, Endloskampf läuft weiter.

## Abnahme der Entscheidung

Erst ohne Boss testen. Identische Welle 5 mit beiden Gängen, gleichen Waffen, Startpositionen, Takt und Seeds. A jagt sofort, B repariert. Je 100 Seeds in zwei Lagen, je einmal gezielt töten oder 4 s lang schonen. Sonst identische Bot-Politik, keine Kenntnis verdeckter Gegner.

- **Rücken decken** · Spieler (7,11), Horde (15,11) hinter dem Gitterverlauf, Ziel (3,1) über W. **Flucht** · Spieler (16,11), Verfolger aus O, Ziel (3,11) über N. Hausmeister jeweils am Reparaturpunkt auf Spielerseite. Bots starten bei Reparaturbeginn und halten ihre Position für einen 3,8 s langen Funkruf, Schießen bleibt möglich. In A gilt derselbe Start und Funkruf. Horde erreicht das Gitter nach 4,5 s. Dieser künstliche Zeitdruck isoliert die Wirkung. Im freien Spiel ohne Funkruf erneut prüfen.
- Erfolg = Ziel binnen 7 s lebend erreichen und bei Sekunde 12 noch leben. Pro Lage Δ = Erfolgsquote Schonen minus Töten. Reparatureffekt = ΔB − ΔA. Ziel ≥+15 Prozentpunkte beim Decken und ≤−15 bei Flucht. Zusätzlich Schaden, Umweg, Schließzeit und Todesort protokollieren.
- Ungebriefte Spieler danach beide Lagen in wechselnder Reihenfolge spielen lassen. Mindestens 6 von 8 sollen die Folge vor dem vierten Schlag vorhersagen und ihre Entscheidung je nach Lage wechseln können. Maus und Touch getrennt auswerten. Bei unklarer Ursache Signale ändern, bei dominanter Wahl Geometrie oder Zeit ändern. Bleibt nach erneutem Test dieselbe Wahl überlegen, Reparatur streichen.
