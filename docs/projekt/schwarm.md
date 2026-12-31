# Die Übergabe · Fahlsteg

Am Hotel nimmt der Spieler zweimal die Hintertreppe. Ein Kellner dreht sich zum Rohr und schlägt zweimal dagegen. Im verschlossenen Zimmer über dem Eingang antwortet jemand mit demselben Rhythmus. Der Spieler erschießt den Kellner. Eine Schicht später geht die Zimmertür auf. Die Frau von oben wartet bereits am Treppenabsatz, während unten einer ruft.

Das ist das Zielbild für den Anschluss. Der Kern erzeugt pro Körper einen Auftrag und Signale. Bewegung, Sinnesprüfung, Kammerbewohner, Zeichnung und Klang bleiben beim Spiel. Die bisherige Simulation läuft unverändert.

## Was der Spieler lernen kann

- Ein Schlagpaar heißt „ich gebe weiter“. Die Figur zeigt zum Partner oder legt das Ohr ans Rohr. Direktruf dauert 45 Ticks, Rückluft 90. Am Empfänger dasselbe Schlagpaar beantworten. Bei Abbruch bleibt die Antwort aus. Für schwerhörige Spieler wackelt am richtigen Ventil eine Blechlasche.
- Das Empfangszeichen bleibt körperlich sichtbar. Der Empfänger führt den eben gehörten Rhythmus mit zwei Fingern am Oberschenkel fort. Bei Tod endet die Bewegung. Kein allgemeines Alarmsymbol. Am Standort aus dem Zeichen spielen, keine über Wände verfolgenden Markierungen.
- Vor jedem Manöver 60 Ticks Vorwarnung. Der Vorarbeiter deutet mit dem Kinn auf die erste Wegmarke. Helfer drehen sich ein. Bei der Warnung den Vorarbeiter töten oder den Rufweg trennen löst ihre Aufträge auf. Danach handeln sie selbständig weiter.
- Wer zweimal den falschen Ausgang vorführt, kann eine Lücke provozieren. Zwei erfolglose Einsätze auf dieselbe letzte Beobachtung sperren die Spur bis zum nächsten Besuch. Wer den Empfänger hinter Glas erschießt, vernichtet dessen Kopie. Lebende dritte Zeugen behalten ihre.
- Nur tatsächlich hörbare Klänge wiedergeben. Das Zeichen pfiff ist eine einzelne Auslösung. laerm bleibt 30 Ticks für die Körperpose wahr. Auch ein leiser Körper hat Schritte und Atem.

## Vertrag mit der Simulation

Ein Kollektiv pro Partie mit eigener ganzzahliger Saat. Bei 60 Hz genau einmal nach Todesfällen und vor Bewegung aufrufen. In Pausen ohne Simulation ruht die Uhr. Keine neue Instanz beim Schichtwechsel. Gleiches Eingabeprotokoll einschließlich Reihenfolge liefert dieselben Entscheidungen. Keine Referenzen auf Player, Wegfeld oder Spielzufall.

~~~ts
const dienst = new Kollektiv(partieSaat)
const puffer: Auftrag[] = []
// Je Simulationsschritt
const {auftraege,zeichen} = dienst.tick({menschen,leitungen,sicht,kontakte},puffer)
~~~

1. menschen umfasst alle lebenden Träger mit eindeutiger, nichtnegativer Inkarnations-ID. Tote im selben Tick entfernen. Beim Entladen den Datensatz eines lebenden Bewohners behalten. Beim Wiederverwenden eines Modells neue ID. Wartende hinter Glas mit wartet=true führen keine Aufträge aus. Bei Austritt dieselbe ID übernehmen. Keine unverwundbare Reserve und keine Kopie in der Betriebsleitung. Sind alle tot, ist alles vergessen.
2. leitungen nur für derzeit mögliche gerichtete Schallwege. rohr=0 verlangt direkte Verständigung bis 6 m ohne Wand. Andernfalls stabile positive Rohr-ID, beide Personen höchstens 1,5 m vom jeweiligen Gitter und dasselbe offene Rohr. Keine automatische Verbindung innerhalb eines Bezirks. Leitung für die gesamte Dauer melden, frühestens alle 15 Ticks beginnt ein Ruf je Sender. Beide Enden währenddessen belegt. Pro Ruf reist ein zum Beginn eingefrorener Eintrag.
3. sicht enthält nur geprüfte Wahrnehmungen. Sichtkegel und freier Strahl im Spiel, bis 24 m. Ein Weg zählt erst beim bezeugten Übertritt vom Ort zum Ausgang. Pause nach 120 gesehenen Ticks in derselben Zone. Laden durch Sicht oder echten Magazinlaut bis 8 m Schallweg am gehörten Ort, nie mit Ausgang. Keine Tastendrücke, Blickdaten oder zukünftigen Ziele liefern. besuch ist pro Spieler fortlaufend, für alle Zeugen desselben Ereignisses identisch. Keine IDs pro Frame. Eintrag je Spieler, Art, Ort und Ausgang. Zwei Besuche erforderlich, lokaler Mindestabstand 90 Ticks.
4. wege enthält pro Körper erreichbare statische Ziel-IDs mit erster Abzweigung via und echter Weglänge. Routen an Türen, Treppenenden, Engstellen und Ausgängen aus Geometrie ableiten, Höhe in IDs codieren. Keine fest verdrahteten Taktikorte. Maximal 14 m beim Einteilen. Direktweg hat via=ziel. Stabile via-ID bis zum Erreichen behalten. Bei Ankunft innerhalb 1,5 m bei setzen. Nach dem Abzweig bleibt nur das Ziel. Geschlossene Wege sofort entfernen, kein Strafpunkt bei Abbruch.
5. kontakte nur bei bestätigtem Körperkontakt mit Spieler-ID aus der Physik. Ein fremder Spieler oder Kontakt abseits des Ziels liefert keinen Erfolg. Die Spieler-ID im Auftrag dient zur Zuordnung. Sie berechtigt zu keiner Positionsabfrage.
6. Ausgabe in Eingabereihenfolge. Optionalen Puffer sofort verbrauchen, für Replays kopieren. gruppe=0 lässt das Grundverhalten laufen. Sonst erst via und dann ziel anlaufen. warten in Ticks, tempo als Faktor der körperlich möglichen Geschwindigkeit. Im Ziel Stellung halten. Nahabwehr, Verletzungen und Sturz haben Vorrang. Geduckt nur mit passender Trefferpose. Keine zusätzliche Geschwindigkeit oder Durchlässigkeit. Bei Ausfall der Navigation freie normale Verfolgung.
7. Zeichen klopfen, antwort und abbruch verwenden von/an als Sender und Empfänger. Beim Muster ist von der Ausführende und an der Vorarbeiter. Die Zeichen gelernt und gestrichen nur im Prüfprotokoll zeigen. lesen(id) liefert eine lokale Kopie der Belege für F3, niemals an Gegner zurückfüttern.

## Wie neue Manöver entstehen

Pro Träger höchstens sechs Einträge mit je vier Besuchen und acht Versuchen. Nach 45 Sekunden ohne erneute Beobachtung kein neuer Auftrag. Nach 120 Sekunden verfällt der Beleg beim nächsten halben Sekundenlauf. Weiterreichen verlängert sein Alter nicht.

Alle drei Ticks kommt der nächste Körper an die Reihe. Ein Vorarbeiter kann zwei unmittelbar hörende Nachbarn mit eigenem Beleg und mindestens einem gemeinsamen Besuch gewinnen. Obergrenze für parallele Aufträge ist das größere von drei und einem abgerundeten Drittel der aktiven Körper. Bei Restgruppen bis drei dürfen alle beteiligt sein.

Die Rollen kombinieren beobachteten Ort oder Ausgang, tatsächlichen Abzweig, Tempo 76/88/100 Prozent, Haltung, 0/30/60/90 Ticks zusätzliches Warten und Ruf. Helfer bevorzugen komplementäre Wege und Lautstärken. Es gibt keine Liste fertiger Manöver. Nach der Wartezeit hat eine Rolle 14 Sekunden. Früher eigener Kontakt am Ziel bringt mehr Punkte, Fristablauf −1. Tod hinterlässt keinen Bericht.

Der beste erhaltene Erfolg wird bevorzugt. Bei der ersten Wahl wird mit 25 Prozent Wahrscheinlichkeit ein Merkmal vom zweiten Erfolg oder aus einer neuen Kombination eingesetzt. Das kann denselben Wert ergeben. Gescheiterte Varianten sind gesperrt, zuletzt erfolglose Wege werden zunächst gemieden. Vererbt werden lokale Rollenerfahrungen, kein allwissender Gruppenplan. Die Gruppe entsteht vor Ort erneut.

## Freigabe und Messung

- Schicht 1 mit 10 insgesamt und höchstens 9 gleichzeitig testen. Danach Gesamtzahl min(60, 10 + rund(1,8 × (Schicht − 1))), gleichzeitig min(24, 9 + Schicht − 1). Erste drei Bewohner aus verschiedenen Kammern bei 0,3 / 1,1 / 2,0 s beginnen lassen, danach normaler Abstand. Kein Erscheinen im Blick. Im alten Code erlaubt der Vergleich mit 6,6 tatsächlich sieben gleichzeitig, die erste Schicht hat nur sechs insgesamt. Die neue Kurve ist ein Vorschlag für Stadt, hier nicht angeschlossen.
- Gegenprobe in tests/kollektiv.test.ts mit 100 Saaten, pro Saat beide guten Seiten einer künstlichen Gabelung. Die erste Wahl ist identisch. Der Prüfstand belohnt nur den guten Gang, die Kontrolle verliert den Weg ohne Wertung. Zweite Wahl 197/200 gegenüber 100/200 richtig. Das misst Lernen aus Rückmeldung. Für Schadensvorteil, Fairness, Spielspaß oder Neuartigkeit im Markt ist das kein Nachweis.
- Separat ausführen mit KOLLEKTIV_BENCH=1 npx vitest run tests/kollektiv-zeit.test.ts --silent=false. 4.000 Warmlaufticks, dann 20.000 Messungen, 40 aktive Körper, je 16 Routen, 120 Leitungen, 40 Meldungen und synthetische Kontakte je Tick. Drei Durchläufe in Node mit Puffer ergaben Mittel 0,016–0,019 ms, p99 0,132–0,181 ms. 322 von 60.000 Ticks über 0,3 ms, Maximum 26,87 ms. Keine harte Zeitgarantie. Sensorik, Wegsuche, Audio und Bild fehlen in diesen Kosten.
- Vor Freigabe in Fahlsteg je 100 identische Starts mit Lernen, zufälliger Rollenwahl und normaler Verfolgung. Getrennt messen, ob ein Einsatz zustande kommt, ein tatsächlich schießender Spieler seinen Weg ändert und wer Schaden erhält. Zusätzlich den letzten Empfänger vor und nach seiner Antwort ausschalten. Ohne lesbare Gegenwehr bleibt der Anschluss im Testmodus.
