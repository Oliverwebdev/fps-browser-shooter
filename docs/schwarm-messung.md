# Schleuse 1 · Prüfung des Schwarms auf 62645d8

**Keine Freigabe als nachgewiesene Lernwirkung. 25 Sekunden für die Teambildung behalten.** Das Urteil gilt für die beiden aktiven Taktiken in West. Wir verfehlen beide vorab gesetzten Hürden von je 15 Prozentpunkten. Keine höheren Laufgeschwindigkeiten, Zusatzspawns oder weitere Taktiken als Ausgleich.

## Ergebnis

100 gepaarte Seeds je Taktik, sechs Bedingungen je Seed. Ein Erfolg ist mindestens ein Kontakt einer zugeteilten Flankenkraft mit freier Sicht innerhalb 1,50 m. Alle Zahlen je 100, auch wenn der Plan nie anlief. Der gewöhnliche Jäger zählt separat.

| Taktik und Modus | Warnungen | Starts | Flankenkontakte | Jägerkontakt | Schüsse Ø | Schaden Ø | Tote Spieler |
|---|---:|---:|---:|---:|---:|---:|---:|
| Vorbesetzung gelernt | 89 | 67 | 16 | – | 27,02 | 104,20 | 64 |
| gelernt, Wechsel versucht | 89 | 66 | 12 | – | 25,85 | 101,46 | 69 |
| Zufall | 87 | 67 | 12 | – | 27,32 | 105,41 | 63 |
| Zufall, Wechsel versucht | 87 | 66 | 18 | – | 26,00 | 96,66 | 66 |
| Jagd | 89* | 67* | 51 | – | 25,28 | 106,79 | 66 |
| Jagd, Wechsel versucht | 89* | 66* | 57 | – | 23,22 | 103,07 | 76 |
| Gegenlauf gelernt | 43 | 27 | 6 | 12 | 26,36 | 103,71 | 61 |
| gelernt, Wechsel versucht | 43 | 26 | 5 | 9 | 25,72 | 103,80 | 65 |
| Zufall | 36 | 27 | 5 | 11 | 26,48 | 103,62 | 61 |
| Zufall, Wechsel versucht | 36 | 26 | 9 | 13 | 25,07 | 104,21 | 68 |
| Jagd | 43* | 27* | 21 | 8 | 25,28 | 106,79 | 66 |
| Jagd, Wechsel versucht | 43* | 26* | 23 | 7 | 23,22 | 103,08 | 69 |

\* In der Jagd nur Markierungen. Dieselben Inkarnationen und dasselbe Messfenster wie beim gelernten Plan, keine echte Ansage oder Umleitung. Das sind Vergleichskontakte, keine intelligenten Hinterhalte. Sie zeigen, wie viel unmittelbaren Druck die Umwege kosten. Schaden zählt HP-Verluste einschließlich erneuten Schadens nach Heilung.

| Gepaarte Differenz in Prozentpunkten, 95%-Bootstrap-Intervall | Vorbesetzung | Gegenlauf |
|---|---:|---:|
| gelernt minus Zufall, gleicher Weg | +4 [−4, +12] | +1 [−5, +7] |
| gelernt gleicher Weg minus Wechselversuch | +4 [−2, +10] | +1 [−3, +5] |
| gelernt minus markierte Jagd | −35 [−46, −24] | −15 [−23, −8] |

Der wichtigste Befund liegt vor dem Ziel. **13 der 16 Vorbesetzungserfolge und alle 6 Gegenlauferfolge kamen in Läufen ohne eine einzige gemeldete Endposition zustande.** Auch ein zufälliger Kontakt auf dem Anmarsch erfüllt unsere bisherige Regel. Diese Regel ist zu großzügig. Die Ergebnisse oben bleiben nach der ursprünglichen Definition stehen. Künftig getrennt zählen, ob der betreffende Abfänger schon auf seiner gelernten Spur angekommen war. Die Vorbesetzung muss erst ihren Posten erreichen, der Gegenlauf den Wendepunkt auf der Zielspur. Zusätzlich das tatsächliche Ausweichen messen.

## Frist und Team

- Die Frist gilt bis zur Warnung. Auf identischen Verläufen lässt sich die 15-s-Grenze durch Abschneiden späterer Warnungen bestimmen, da ein verstrichener Auftrag keinen Nachfolger bekommt. Bei 15 → 25 s steigen Starts und Kontakte der Vorbesetzung von 47/10 auf 67/16, beim Gegenlauf von 12/5 auf 27/6. Kein Rückschluss auf Schaden einer gesonderten 15-s-Partie.
- Vorbesetzung mit 25 s hat 20 explizit gestörte Warnungen. Zwei weitere Warnungen enden ohne Start oder expliziten Abbruch. Beim Gegenlauf 16 gestörte Warnungen und 20 Fristabläufe. Tod kann den Lauf vor einem Verwerfungsereignis beenden.
- Zusätzliche Schattenrechnung auf den 100 unveränderten Gegenlauf-Partien, gleicher Weg. Nur während der Bestellung dieselbe Suche ohne die Rolle Jäger ausführen. In 68 statt 43 Fällen wäre ein Paar für die Warnung verfügbar gewesen, in 25 zusätzlichen Partien erstmals und in 32 früher. Alle Originalergebnisse blieben identisch. Keine Aussage über die darauf folgenden 60 Ticks.
- **Nächster Versuch** mit genau zwei bestellten Gegenläufern. Der dritte jagt ohnehin normal. Ihn aus Teamgröße, Akte, Sicherheitsveto und Abbruchbedingung entfernen. 25 s beibehalten, kein Nachbestellen. Dies ist ein Vorschlag für den nächsten Vergleich, keine Änderung der gemessenen Spielversion.

## Methode und Grenzen

- In West mit geschlossenen Türen, Welle 3, P 58. Vorher drei getrennte gültige Sichtfolgen über das echte Gedächtnis zu WS/L oder WS/R. Der Test setzt diese Vorgeschichte, spielt die ersten zwei Wellen nicht aus und misst keine natürliche Erkennungsquote. Jeweils nur eine Taktik freigeschaltet. Zufall wählt pro Taktik 25-mal jeden der vier zulässigen Wege, davon 24-mal genau die gelernte Option.
- Der Läufer benutzt normale Eingaben, reale Spawns, Streuung, Kollision, Schaden, Heilung und Tod. Sichtprüfung, 120° Blickfeld, begrenzte Drehung, 10–18 Ticks Reaktion, 13–20 Ticks Schusspause, 2,6–4,4 m Schussradius. Bremsen, Rückzug, seitliches Ausweichen und Kolbenhieb. Kein Wissen über Rollen für die Zielauswahl. Beobachtung bis Tod, Wellenende oder 38 s. Der Bot ersetzt keinen menschlichen Test.
- Wechsel nach Warnung an der nächsten Gabelung. 66 bzw. 26 von 100 Lernläufen querten wirklich die andere Spur, davon 51 bzw. 19 mit gestartetem Einsatz. Unter allen tatsächlichen Wechslern lagen die gepaarten Kontaktzahlen bei 12 gegen 9 und 4 gegen 3. Diese Teilmenge ist selektiert. Die Haupttabelle zählt alle Versuche.
- Gleiches Seedpaar, Spawnregeln, Anfangszustand und Tempo, Warnzeit immer 60 Ticks. Der Zufallsplan hat eigene Laufkosten, kann also zu einem anderen Zeitpunkt mit anderen Körpern beginnen. Der Test vergleicht die gesamte Regel im Spiel. Er isoliert keine reine Richtungswirkung bei künstlich fixierter Teamwahl. Die 10.000 Bootstrap-Ziehungen resampeln ganze Seed-Differenzen.
- Reproduktion im Projektverzeichnis mit `N=100 npx vitest run -c tools/messung.config.ts`, dann `node tools/messung-auswertung.mjs`. Die zweite Prüfung läuft mit `DUO=1 N=100 npx vitest run -c tools/messung.config.ts`. Die Ausgaben stehen in tmp/messung.jsonl, tmp/messung.csv und tmp/duo.jsonl. [Einzelläufe](schwarm-laeufe.csv) und [Paarprüfung](schwarm-duo.csv) enthalten Ticks ab Wellenstart, −1 bedeutet ausgeblieben, 0/1 bei Wahrheitswerten. quer zählt die andere Spur nach der Warnung, auch vor einem etwaigen Start. posten zählt Endpositionsmeldungen.

## Anschlussprüfung

Build und TypeScript bestanden. Gesamtsuite mit zwei Workern und 60 s Frist je Test 242 bestanden, drei erwartete Fehler, einer übersprungen. Darin sind die vier korrigierten Zeitpunkt-Proben und fünf neue positive Kontrollen. Die drei offenen Fälle mit `BEFUNDE=1 npx vitest run tests/schwarm-anschluss.test.ts` rot anzeigen. Die Browser- und Ausfallsuiten habe ich nicht erneut ausgeführt.

- **P1 · Einstieg veraltet.** einsatz.ts 14–20, 29–30. Die Auswahl speichert den Wegindex vor der Warnung. Auf WS/L bewegt sich ein Läufer während der 60 Ticks von (4.7,3) auf (4.7,4.5). Der erste Auftrag weist ihn zurück nach (4.7,3.2) statt weiter nach (4.7,8.8). Den Index für jede unverändert zugeteilte Rolle unmittelbar vor start neu aus der aktuellen Position berechnen.
- **P1 · Start trotz Sperre.** In derselben Warnung passiert ein Läufer Tor A von (5.4,6) nach (6.9,6). Der Auftrag meldet laeuft im ausgeschlossenen Druckraum. Erst die Nachprüfung am Folgetick kann ihn abbrechen. Alle Restwege, 10/6-s-Grenzen, Eignung und Sperren vor dem Stempel mit dem aktualisierten Index prüfen. Bei Scheitern einmal sperre, kein Ersatzteam und kein UNTERWEGS.
- **P2 · Hörweite.** beobachtung.ts 31–32, horde.ts 22–24. Von (0.7,0.8) nach (4.7,4.8) sind es direkt 5,66 m bei freier Sicht. Das Vierernetz zählt 8 m und verwirft den hörbaren Klick. Bei freiem Schallstrahl euklidisch messen, bei Hindernissen kürzesten freien Weg mit diagonalen Kosten ohne Eckenschnitt prüfen. Vor Freigabe des Hörpostens korrigieren.
- **Bestanden.** Kürzeste geeignete Besetzung, kein Ersatzteam beim Sicherheitsveto, bereits vor der Auswahl auf der Gegenspur befindliche Läufer, getrennte Jägerwertung, Schaden in der Warnung und Auflösen bei versperrtem Restweg. Bei 1,51 m bleiben die Bindungen, bei 1,50 m kommen kontakt vor ausstieg und die Freigabe von hold, auftrag, goal und look.
- **Messhinweis.** In schleuse.ts:90 bleibt im Zufallsmodus die gelernte Akte sichtbar, obwohl der Einsatz ein anderes Ziel hat. Der Bot liest das Papier nicht. Vor einem menschlichen Blindvergleich die angezeigte und gespielte Route angleichen oder alle Hinweise in allen Gruppen verdecken. Eine erfundene Beobachtung darf dabei nicht gedruckt werden.

## Bildurteil und nächste Räume

Chromium mit SwiftShader, 960 × 540, Mittel, tools/schleuse.mjs mit lokal verlängerten Fristen. Die vier Ansichten stellen Aktenzustände. Sie belegen weder den zeitlichen Ablauf noch die Verständlichkeit unter Beschuss.

- **a_uhr1** ist die stärkste Ansicht. »4 VON 5« und »2 BESTELLT« erklären an einem konkreten Ort die Vorhersage. UNTERWEGS sitzt über dem Beginn der Wegskizze. Den Stempel oben rechts neben DURCHSCHLAG verkleinert anbringen.
- **a_ws und a_os** zeigen klare Richtungen. Der rote Pfeil zum Patronenfach liest sich allerdings wie eine Kaufempfehlung. Zwei dunkle Figurenköpfe über dem Ortsnamen und »ABFANGEN« in der kurzen HUD-Kopie ergänzen. Beim Gegenlauf statt eines identischen Pfeils einen Rückpfeil mit Knick verwenden. Die Prognose ist die eigentliche Information.
- **a_uhr3** hat ein gut erkennbares rotes Kreuz. Die Pistole verdeckt die untere Skizze. Die Akte 0,15 m höher hängen und das Kreuz auf den Bestellteil setzen, die beobachtete Häufigkeit bleibt wahr. Das Werkzeug setzt hier gleichzeitig verworfen und warnung. Für einen echten Abbruch stand des Einsatzes auf aus setzen.

**Süd.** Pumpengehäuse und bedienbare Atemzulage bleiben. Im Rost die Durchfahrt von (8.7,−0.75) bis (11.3,−0.75) frei lassen. Automatenfront bündig bei (10,−1.49). Keine zusätzlichen Füße, keine Rutschwirkung. Wasserreflexe führen um die Pumpe. Von beiden Seiten sollen Schuhe eines wartenden Abfängers unter dem Schutzblech am Rand des Umgangs sichtbar werden, ohne durch die massive Pumpe sehen zu können.

**Nord.** Der neue Vorarbeiter steht genau vor dem geplanten Zähler. Modell auf (8.65,13.49), Interaktion (8.65,13.0), Blick nach Norden. Zähler 2,50 m breit, Mitte (10.55,13.5,1.78), damit 0,19 m Abstand zur Automatenkante bleiben. Pult beibehalten, Linie n=11 und Fenster frei. Das hörbare Zurückfallen der letzten Walze auf 000 DAHEIM beantwortet die fehlende Sicherung in Ost. Kein zusätzlicher Text.

**Druckraum.** Nachschlag bei (12.75,4.35) behalten. Das Nachrüstschild bei Höhe 1,75 konkurriert mit dem geplanten Instrument. Als 1,2 × 0,18 m breites Beschriftungsband unter dem Instrument bei 1,35 m integrieren, Doppelzeiger bei 2,05 m. Der Spieler sieht die Restzeit vor dem Kauf. Bei blockiertem Tor hält der Zeiger im selben Tick an. Die Kammer bleibt frei von geplanten Hinterhalten.

Lokale Gegenprobe mit versetztem Nordpunkt. Die fünf Standorte (8.65,12.3), (10,−0.75), (12.75,5.05), (10,7), (10,5) sind frei und liefern Vorarbeiter, Atemzulage, Nachschlag, Sondergenehmigung und Nachrüstung. Die neuen Modelle wurden noch nicht gebaut.
