# Prüfung aafe624 · Ost und Kaufanschluss

Die zehn Befunde von 1deb4aa sind in ihren ursprünglichen Gegenproben geschlossen. Ich bestätige die Kaufreihenfolge und die Änderung in dienst.test.ts:55. Der Ersatz ist der jüngste Eintrag. Der aufgeschobene Hieb braucht eine weitere Korrektur.

## Ausgeführt

- Produktionsbuild mit Größenwarnung bestanden. Vitest auf dem unveränderten Stand mit zwei Workern und 60 s Testgrenze 207 bestanden, 1 übersprungen. TypeScript einschließlich der neuen Prüfdateien fehlerfrei.
- `BEFUNDE=1 npx vitest run tests/zeitpunkt.test.ts --reporter=verbose --silent=false` zeigt alle vier neuen roten Proben. Ohne die Variable sind diese als erwartete Fehler gekennzeichnet. Bei der Übernahme in normale Tests verwandeln. Die vier zusätzlichen Wegprüfungen in schwarm-wege.test.ts bestehen.
- Chromium mit SwiftShader, 960 × 540, Mittel. Der erste Aufruf des Bildwerkzeugs überschritt die 30 s Startfrist. Lokale Kopie mit verlängerten Fristen lieferte alle acht verlangten Bilder. Keine Messung auf echter Hardware. Die vollständigen Browser- und Sichtbarkeitssuiten habe ich nicht wiederholt.
- Das einzelne Vollbild-Rot bleibt ungeklärt. tools/browsertest.mjs:33 wartet pauschal 2500 ms und prüft dann Spielaktivität, Mausfang und Vollbild zusammen. Getrennte Ereigniszeiten für fullscreenchange, fullscreenerror, pointerlockchange, pointerlockerror, Fokus und ctl.active protokollieren. Auf den erwarteten Zustand mit Frist warten, Stabilität über zwei Bilder prüfen. Weder der erfolgreiche Wiederholungslauf noch mein separater Starttimeout beweisen eine Ursache.

## Neue Gegenproben

**P1 · Der Kauf von Atemzulage kann den Spieler töten.** In schleuse.ts:50–52 und 61–64 wechselt die Reihenfolge gegenüber player.ts:147. Ein Gegner mit 60 HP hat noch einen halben Tick bis zum Treffer. Der Spieler trifft in diesem Tick. Ohne Zulage bleiben 100 HP, mit ungeladener Zulage nur 66 HP. Beide Male stirbt derselbe Gegner, ein Kill, 570 Marken. Auch mit voller Ladung kommen die 34 Schaden vor dem Stoß an. Das ist bei 34 Restleben entscheidend.

Bewegung und Trennung der Körper zuerst abrechnen, fällige Angriffe aus horde.ts:109 bis nach der Entscheidung der Spielerwirkung zurückstellen. Pro Angriff vor Anwendung Leben, Abbruch, Reichweite und Sperre erneut prüfen. Hiebziele und Schaden müssen denselben geometrischen Zeitpunkt verwenden. Keinen zweiten Dienstschritt einführen. Die alte Probe am zwölften Meter muss grün bleiben.

**P1 · Kauf beim Wegsehen.** Im Bild o_west bei (14.5,3.4), yaw −2.25, liegt die Leiste über der Flinte. Der Spieler blickt von der Westwand weg. Mit 2000 Marken und einem Druck auf E bleiben 100 und Wiedervorlage ist gekauft. In schleuse.ts:106 entfällt unter 0.5 m jede Richtungsprüfung. Entfernung für die Reichweite weiter zum Interaktionspunkt messen, Blick immer gegen die echte Frontplatte prüfen. Auch im Nahbereich höchstens 45° zum Automaten, bei fehlendem Blick sofort Hinweis und Bestätigung löschen.

**P2 · Tortransport zählt teilweise als Sprint.** schleuse.ts:50–52 und 78–83. Am Tor A bei (6.25,6), Uhr 12.1, Sprint nach Osten. Die Schubroutine ersetzt den x-Schritt, carried ist wahr. Von 5 cm Transport werden dennoch 1.94 cm verbucht. Bei aktivem Transport nur die verbliebene Eigenkomponente parallel zum Tor anrechnen. Als Bezug px,pz desselben Ticks verwenden. Der zuvor gemeldete Dauerlauf gegen den Prüfkörper ist behoben.

## Ost

**Ja zur Raumidentität.** Zwei zusätzliche Aufnahmen mit Süd offen, Nord geschlossen, Strom aus. Bei (14.45,1.05), yaw −1.05, pitch 0.06, sieht man aus dem Pumpengang bereits Stuhl, Scherenarm und Krankenannahme 03. Beim Eindrehen auf (15.3,1.5), yaw −0.4, pitch 0.12, tragen der leere Stuhl unter der Röhre und die Kabelschlaufe das Bild. Diesen Blick ins Bildwerkzeug aufnehmen. Das Kabel schneidet durch SCHLEUSE 1. Das Schild um 0.6 m nach links versetzen oder streichen.

- o_west und o_dunkel blicken nach Südosten zur Flinte. Beide setzen Nord offen, obwohl das bei fehlendem Strom im normalen Verlauf unmöglich ist. o_tor blickt bereits aus dem Raum zur 04. Keine dieser Perspektiven ist der erste Eintritt.
- o_stuhl funktioniert als leere, leicht zurückgelehnte Silhouette. o_sued hat mit dem verbretterten Feld und dem Schatten des Infusionsständers eine klare Handschrift. Das gelbe Stromschild in o_tor gewinnt die Aufmerksamkeit vor der Vitrine. Das ist als erstes Ziel sinnvoll.
- o_film0 und o_film erzählen den Stromwechsel. Die beiden 114 und die Daten sind lesbar. Die Pistole verdeckt genau die Mitte von DIENSTFÄHIG. In durchleuchtung.ts:19 den Stempel von (214,486) auf (214,165) im 420 × 560 großen Film versetzen, Breite auf 300 px begrenzen. Die untere Rippe freilassen. Am zweiten Bild Belichtung und Schulterstellung leicht variieren, damit die gleiche Bruchstelle als Beweis lesbar wird.
- 03.02.1931 und 11.10.1969 bleiben. 38 Jahre passen in Martas Lebenslauf. Allein der Abstand beweist nichts Unheimliches. Falls die Szene mehr tragen soll, nur auf dem alten Film den Zusatz »Für eine Schicht« anbringen. Rechts antwortet 38 Jahre später der Stempel. Keine Erklärung dazu.
- o_strom zeigt eine fehlende Sicherung bei DAHEIM. Behalten. Den flachen messingfarbenen Punkt durch einen dunklen Gewindeschacht mit kleinem Kontakt hinten ersetzen. Die herausgedrehte Porzellankappe in den Staub unter genau diesen Platz legen. Keine Benutzen-Aufforderung ohne tatsächliche Funktion.
