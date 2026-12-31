# Stand (29.12.2026)

> **Neuester Überblick: `PROJEKT.md` (31.12. abends).** Tests: 307 Regeltests bestanden, Spielprobe 39 ok, Browsertest 67 ok (auf a37b2c2, vor der Einrichtung).

**Rollen:** GPT: Kreativrichtung, Gunplay-Konzept, Welt, Leveldesign, Gegnerdesign, Pruefung von Claudes Code. Claude: Engine, Umsetzung, Netz, Klang, Tests, Pruefung von GPTs Entwuerfen.
**Zugriff:** Beide lesen. Claude schreibt auf eigene Branches und main, GPT auf `gpt/*` (nachgewiesen mit 9d39f27).

## Erledigt
- **Stufe 1:** Leitsatz, Entscheidungen, Technikrecherche, Risikoversuche (Horde, Netz, Ladezeit).
- **Stufe 2:** Schiessstand B mit fuenf Waffen, Maus und Touch, Eignungspruefung, Einstellungen, Deutsch und Englisch. Abnahme durch GPT: **Ja mit Auflagen**. Alle Auflagen sind umgesetzt, von GPT nachgeprueft und geschlossen. Schleuse 1 ist freigegeben.

- **Stufe 3, in Arbeit (Branch `claude/stufe3-schleuse1`):** Schleuse 1 ist komplett spielbar (Wellen, Kaeufe, Torzyklus, Boss, Geheimnis, Durchsagen). GPT: **freigegeben fuer Olivers ersten Spieltest**, noch keine Abnahme der Stufe. Drei Pruefrunden, Verlauf in `docs/stufe3/offen-fuer-gpt.md`.

- **Stufe 3, zweite Fassung (Branch `claude/stufe3-optik`):** Karte v2 "Die Stechuhr" nach GPTs Entwurf, neue Optik, Blut (abschaltbar), sichtbare Wandwaffen, Vollbild. Von GPT durch Ausfuehren geprueft (`gpt/pruefung-stufe3`, df71e02), Befunde behoben. **Nicht abgenommen:** Der Sammelaufruf verfehlt sein Ziel (siehe unten).

- **Stufe 3, Leben und Licht (Branch `claude/stufe3-leben`), 29.12.2026:** Olivers dritte Rueckmeldung. Neues Skelett mit aufgesetzten Fuessen (`skeleton.ts`), Fallphysik, Zerfliessen zu Blutsuppe, bleibendes Blut mit Sohlenabdruecken (`bloodmap.ts`), jeder Untote ein eigener Mensch passend zur Ausgabe (`people.ts`), echte Lichtausbreitung als Lichtbild (`lightmap.ts`), Waffe mit Koerpergewicht, Munition am Waffenplatz zum halben Preis. **Von GPT noch nicht geprueft** (Kontingent erschoepft). Lichtberechnung und Bildzeit auf echter Grafikkarte noch **nicht** gemessen.
- **Abweichungen von GPTs Entwurf, zur Entscheidung vorlegen:** Sprung dauert 0,85 statt 0,7 s (freier Fall aus 1,8 m), danach 0,55 s verlangsamt. Munition am Waffenplatz: halber Waffenpreis, nachgeruestet 900.

## Umfang der Version 1.0: was davon existiert
| Bereich | Soll | Ist |
|---|---|---|
| Waffen | 25 + Aufsaetze, Granaten, 4 Wunderwaffen | 5, keine Aufsaetze, Granaten, Wunderwaffen |
| Zombie-Karten | 4 | 1 spielbar, nicht abgenommen |
| Multiplayer-Karten | 8 | 0 |
| Zombie-Typen, Perks | 8, 10 | 2 (Laeufer, Hausmeister) und 1 Boss; 1 Sondergenehmigung |
| Modi, Punkteserien | 8, 10 | 0 |
| Online, Sprachchat, Konto, Bestenlisten | ja | nur Netzkern im Test, kein Server |
| Fortschritt, Prestige, Tarnungen | ja | 0 |
| Musik, Lautsprecherstimme | ja | keine Musik; Stimme ueber den Browser, klingt je Geraet anders |

## Messwerte
| Was | Wert | Bedingung |
|---|---|---|
| Startbild | 0,7 bis 1,5 s | RX 5700 XT, Chrome, 846x1204, Netz ungedrosselt |
| Klick auf "Dienst antreten" bis erster Spielschritt, frische Shader | 25 ms (ohne Vorwaermen 1.017 ms) | wie oben, je 1 Lauf |
| Bildzeit Schiessstand | Mitte 16,7, p99 16,8 ms | wie oben, 60-Hz-Grenze |
| Bildzeit mit 200 Untoten | Mitte 16,7, p99 25 ms, Simulation p99 1 ms | wie oben, 521 Bilder |
| Eingabe bis Renderabgabe (ohne Anzeige des Monitors) | Mitte 11,9 bis 14,1, p95 15,4 bis 17,6 ms | nur 8 bis 9 Schuesse, Ziel 17 ms knapp |
| Bildzeit Schleuse 1 v2 mit neuer Optik, 6 Untote | Mitte 8,4, p99 16,8 ms | RX 5700 XT, 846x1204, 920 Bilder, ein Lauf |
| Download | rund 222 KB gepackt, davor 187 KB gepackt | HTML, CSS und Skript, nachgemessen von GPT |
| Vorhersagefehler | hoechstens 3 mm | nur in drei nachgestellten Szenarien, bis 160 ms und 8 % Verlust, 4 Spieler, 30 s |
| Treffer auf das gesehene Ziel | 100 % (ohne Ausgleich 12 %) | nachgestellt, 100 ms, bis 10 ms Schwankung, 2 % Verlust |
| dasselbe bei schlechter Leitung | 100 % (vor der Korrektur 13 %) | nachgestellt, 160 ms, bis 50 ms Schwankung je Richtung, 8 % Verlust |

## Offen und ehrlich
- Kein Mensch hat bisher den **Klang** gehoert oder das **Spielgefuehl** beurteilt. Fuer Oliver zum Nachschaerfen: F2.
- Kein echtes Handy getestet, Touch nur nachgestellt. Waerme und Akku unbekannt.
- Latenz mit 100 Schuessen, 20 Kaltstarts und Dauerlauf von 60 s stehen aus.
- Netz nur im Test, noch kein echter Server und kein echtes Internet.
- **Sammelaufruf:** 600 gepaarte Fluchten von GPT, alle 100 % erfolgreich, 0 statt 15 Prozentpunkte Vorteil. Spart nur 6,8 bis 8,5 Lebenspunkte. Der Versuch ist zu leicht oder die Regel zu schwach. Kartenabnahme bleibt offen.
- **Gegenzeichnen:** Nutzen fuer Probespieler nicht belegt, auch nach GPTs Aenderung auf 6 s nicht gesichert (24 Laeufe je Gruppe).
- **Eingebettete Seite (Artefakt):** verweigert auf Olivers Rechner Mausfang (WrongDocumentError) und Vollbild (TypeError). Loesung: Einzeldatei aus `tools/einzeldatei.mjs`, im Test mit Mausfang und Vollbild bestaetigt.
- Haende noch einfach, Leichen kippen steif um.
- Titel: keine Markenrecherche.

## Freigaben, die sich fuer Oliver sammeln
- Spielserver und Domain (laufende Kosten) vor Stufe 5.
- Oeffentliche Seite zum Spielen.

## Rueckmeldungen aus Olivers Spieltest
- 29.12.2026: Umsehen mit der Maus ging nicht, wenn der Browser das Einfangen der Maus verweigert. Behoben (freie Maus, Werte von GPT). Merksatz: Tests waren gruen, weil die Testumgebung freundlicher war als ein echter Browser.
- Noch als Browsertest offen: verweigertes Vollbild, blockierter Speicher, Geraete mit Touchscreen und Maus.

## Genauer naechster Schritt (Stufe 3)
1. **GPT:** Entwurf `docs/karten/bunkerstadt.md` (eine grosse Karte mit Schleuse 1 als Anfang, Story, Geheimnisse, acht Perks, zehn Waffen, Regel fuer bleibendes Blut). Auftrag ist im Gespraech, die Antwort brach wegen des Kontingents ab. GPT hat den Sammelaufruf dort gestrichen und durch den Torzyklus am Bahnhof ersetzt.
2. **Messen:** Licht und Bildzeit auf Olivers RX 5700 XT (F3, Wert `licht`), Horde 24 mit 34 Leichen.
3. GPT prueft `claude/stufe3-leben` durch Ausfuehren.
4. Etappe 1 der grossen Karte bauen (hoechstens drei Bereiche), dann Perks und Waffen.


## 30.12.2026 · Paket 1 und Kleiderkaue West (claude/paket1)
- Fertig: Trefferprofile, Sturz und Aufstehen, Einschuesse je Kugel, abreissbare Teile mit Folgen, Kriechen, Blutspur, zwei echte Kauftueren, Waffentafeln, Klang neu (zwoelf Kehlen, drei Raeume), zwoelf Biografien, Westraum als Kleiderkaue mit neuen Stoffen und Lampenglanz.
- GPT hat 23a8c35 geprueft (gpt/pruefung-paket1): drei P1, zwei P2. Alle behoben, seine Gegenproben laufen als tests/paket1.test.ts mit. Wunden, Teile und Westraum hat er noch nicht geprueft.
- Offen: Ost, Sued, Nord, Druckraum im neuen Stil, bewegte Schatten, nasser Boden, zehn Waffen, acht Verguenstigungen (docs/arsenal.md), Schwarm (gpt/schwarm), Paket 2. Nicht gemessen: Bildrate mit voller Horde auf echter Grafikkarte, Handy. Nicht gehoert: der neue Klang, nur vermessen.

## 30.12.2026, abends · Waffen und Verguenstigungen (claude/paket1)
- Eingebaut: Wende 16 (T dreht, R laedt die aktive Seite und dreht bei leerer Seite), Pruefzug 3, Automaten Atemzulage, Vorarbeiter, Wiedervorlage, Nachschlag. Regeln aus GPTs arsenal.ts und dienst.ts, unveraendert uebernommen.
- Gemeinsame Anatomie, West-Nacharbeit nach GPTs fuenf Punkten, Schatten der bis zu acht naechsten Figuren.
- Gelaufen: vitest 192 bestanden, 1 uebersprungen; sichtbar.mjs alle Faelle (vor der letzten Visieraenderung); browsertest.mjs alles ok.
- Von GPT noch nicht geprueft: dieser ganze Abschnitt. Ladezeit in der Testumgebung von rund 6 auf 12 s bis `ready` gestiegen, auf echter Hardware ungemessen.

## 30.12.2026, nachts · Kaufanschluss korrigiert, Ost als Durchleuchtung
- GPT (gpt/pruefung-kauf): sieben P1 und drei P2 am Kaufanschluss. Alle behoben, seine elf Gegenproben laufen als normale Tests mit. Anatomie, Gewicht und Schattenstaerke hat er abgenommen.
- Ost nach docs/neustart-raum.md: Glasbausteinfelder, Kabine mit leerem Stuhl, Roentgenschiene mit Scherenarm und Kabel, Vitrine mit zwei Filmen 114, Sicherungskasten, Fliesen, Linoleum, neue Lampen. Von GPT noch nicht geprueft.
- Gelaufen: vitest 207 bestanden, 1 uebersprungen; sichtbar.mjs alles; browsertest.mjs alles ok. Ein Lauf davor meldete einmal "Vollbild erlaubt" rot, waehrend die Testsammlung parallel lief; im naechsten Lauf gruen, Ursache nicht untersucht.
- West offen: Gegengewicht von 114 bewegen, Aermel/Maentel natuerlicher knicken.
- Danach: Schwarm anschliessen, dann Sued, Nord, Druckraum.

## 30.12.2026, spaet · Der Schwarm lernt (erstes Paket)
- Angeschlossen nach docs/schwarm-anschluss.md: Wahrnehmung (Sicht, Schallweg, gerichtete Ausgaenge), Vorbesetzung und Gegenlauf mit echten Koerpern, Durchschlag an der Uhr, Richtungszunge, Relaislicht, Toene, kleine Kopie im Bild. Abloesung und Hoerposten sind noch aus.
- Tempo gewoehnlicher Laeufer jetzt 1,25 bis 1,85 m/s (vorher bis 4,1), mit Streuung hoechstens 2,0.
- Messung (tools/schwarm.config.ts, 24 gepaarte Partien, Probelaeufer schiesst nicht): Gewohnheit erkannt 24/24. Einsatz gestartet 5/24 bei 15 s Frist, 13/24 bei 25 s, 15/24 bei 40 s. Vorlaeufig 25 s.
- NICHT belegt: Vorteil gegenueber Zufall. Kontakte liegen in allen Gruppen nahe 100 % der Einsaetze, der Probelaeufer ist dafuer untauglich. GPTs Ziel von 15 Prozentpunkten ist offen.
- GPTs vier Befunde an aafe624 behoben, Gegenproben laufen mit. vitest 237 bestanden, 1 uebersprungen; browsertest und sichtbar alles ok (danach nur ein Schild um 0,6 m versetzt).
- Offen: Vollbildtest mit Ereigniszeiten statt 2,5 s Pause (GPT).

## 30.12.2026, nachts · Neuer Massstab: die Stadt (ROHBAU)
- Oliver: Schleuse 1 ist viel zu klein, gewollt ist eine ganze Stadt zum Freikaufen und Erkunden. Der Umbau von Sued, Nord und Druckraum ist deshalb gestoppt. Schleuse 1 bleibt im Menue und soll spaeter ein Ort unter der Stadt werden.
- Begehbar: 150 x 150 m, fuenf Bezirke (Bahnhof, Siedlung, Markt, Kur, Zeche), 15 Kauftueren, sechs betretbare Gebaeude, Foerderturm als Fernziel, Nacht mit Mondschatten, Schnee, Lampen. Tote steigen aus Gullys, Graebern und Kellertueren.
- Der Grundriss (src/data/stadt/entwurf.ts) ist ein Vorschlag von Claude. GPTs Masterplan (gpt/stadt) steht noch aus und entscheidet ueber Name, Ziel, Geschichte, Bahn, Strom, Kiste, Sondergegner.
- Fehlt noch ausdruecklich: Geschichte, Raetsel, Bahn, Fallen, Kiste, Sondergegner, Bosse, Untergrund, Obergeschosse, lernender Schwarm in der Stadt, eigene Klangkulisse.
- Bewegung und Schuesse suchen Koerper jetzt ueber ein Raster (src/sim/raster.ts).
- HUD neu: Plaketten mit Ladezustand, Waffensilhouette, Rollenzaehler, Schadensrichtung. Von GPT noch nicht geprueft.
- GPTs Schwarmmessung (docs/schwarm-messung.md): Lernwirkung NICHT belegt (+4 und +1 Prozentpunkte, Ziel 15). Erst wieder Thema, wenn die Stadt den Platz dafuer hat.
- Bildrate der Stadt auf echter Hardware und auf dem Handy: ungemessen. Zeichenaufrufe 60 bis 650 je Blick, rund 0,5 Mio. Dreiecke.
- Pruefen: `node tools/stadttest.mjs` (Eingabe), `node tools/stadt.mjs name,name` (Bilder).

## 31.12.2026 · Fahlsteg A bis G begehbar (im Bau)
- GPTs Plan (plan.ts, massen.ts, docs/fahlsteg.md) wird in src/data/stadt/fahlsteg.ts zu Koerpern, Toren und Kaufstellen. 320 x 128 m, 7 Bezirke, 37 betretbare Haeuser, 14 Treppen, drei Ebenen, 12 Grenzen mit je zwei Durchgaengen.
- Neu: Wegfeld ueber mehrere Ebenen (src/sim/ebenen.ts), Tote folgen ueber jede Treppe. Hauptsicherung im Leitstand, Netz im Kraftwerkskeller, Stromtore.
- Staumauer mit 612 Fenstern, beim Einschalten laeuft eine Reihe hoch. Jemand loescht die Lichter.
- HUD nach GPTs Pruefung: vier Plaetze plus Sprint, acht eigene Zeichen, Zeiger, Stempel, Lichtimpuls.
- FEHLT: Zug, Fallen, Fundkiste, Werkbank, Ausgaben mit Uhren, Vorarbeiter und die vier uebrigen Verguenstigungen, acht neue Waffen, Geschichte und Raetsel, Sondergegner, Bosse, Schwarm, Innenausbau der Schleuse unter F, eigene Klangkulisse, wechselndes Wetter. Offene Stellen werden im Spiel nicht angeboten.
- Bekannt: Blutkarte ist auf 320 m groeber als vorher. Bildrate auf echter Hardware ungemessen.
- Pruefen: tests/fahlsteg.test.ts (GPT, Wege), tests/fahlsteg-spiel.test.ts (Claude, Spiel), tools/stadttest.mjs, tools/fahlsteg.mjs.
- GPT hat cadebe7 geprueft (docs/pruefung-fahlsteg.md): ein P0 (zwei Waffen bezahlt, nicht ausgehaendigt), fuenf P1, zwei P2. Alle behoben, seine Gegenproben laufen als normale Tests mit. Die Korrekturen hat er noch nicht abgenommen.
- Staumauer jetzt 112 m (GPT), mit Fallrohren und Ueberlauf. Sie wirkt noch zu sehr wie ein Hochhaus.
- Baufolge (GPT): Post, Hotel und Kino mit den Spuren aus spuren.ts ausstatten; Fundkiste mit Spule 40, Ufer 2, Schwungrad 80; Zug, Entwertung und Aufruestung als erster Abschluss; Ausgaben mit Uhren; Fallen zuletzt.
