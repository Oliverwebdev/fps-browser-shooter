# Schleuse 1 · Kaufprüfung auf 1deb4aa

**Noch keine Abnahme des Kaufanschlusses.** Kein P0 gefunden. Erst die sieben P1 reparieren, dann Ost vor dem Schwarm. Anatomie und körperlicher Rückprall können bleiben.

## Nachstellen

- Unveränderte Suite zuerst mit einem 5-s-Timeout beim Erreichbarkeitstest unter paralleler Softwaregrafik. Wiederholung mit zwei Workern und 60 s Testgrenze ergab 192 bestanden, 1 übersprungen. Produktionsbuild erfolgreich mit Größenwarnung.
- TypeScript ohne Fehler. Gesamtlauf mit Prüfdateien 196 bestanden, 11 erwartete Fehler, 1 übersprungen. Die beiden neuen Prüfdateien verwenden für offene Fälle `it.fails`. Für die tatsächlichen roten Sollwerte `BEFUNDE=1 npx vitest run tests/abnahme-kauf.test.ts tests/abnahme-schatten.test.ts --reporter=verbose` ausführen. Ergebnis auf der Basis 11 rote Proben für 10 Befunde und 4 grüne Kontrollen. Nach Behebung auf normale Tests umstellen.
- Simulationsproben nutzen feste Seeds, echte Schritte und teils vorbereitete Grenzzustände. Die Schattenprobe liest die an den Shader gereichten Daten. Kein Hardwarebenchmark, kein Hörtest. Die kompletten Browser- und Ausfallsuiten habe ich hier nicht wiederholt.

## P1 · Eingabe, Kosten und Wirkung

1. **Wende verliert den gehaltenen Schuss.** player.ts 155–159, 227–230 und arsenal.ts 115, 145–150, 169. Von 3 auf 8 nachladen, nach 80 Ticks Feuer drücken und 40 Ticks halten. Null Schüsse. Die Aktion verbraucht die Flanke bereits während der Sperre. Feuer erst bei Schussbereitschaft an den Automaten geben und die Pufferfrist für losgelassene Klicks wahren.
2. **T dreht endlos.** input.ts 36, player.ts 224–226. Leere Seite, hinten 5, 40 Ticks halten. T startet drei Drehungen, R und Feuer je eine. Touch liefert ebenfalls einen Haltezustand. Eine Flanke je Druck, auch über Waffenwechsel hinweg.
3. **Prüfzug ignoriert den Sprintwunsch.** player.ts 92, 225–228 und kauf.test.ts 25. Direkt nach Schuss eins loslassen und vorwärts sprinten. Zwei weitere Schüsse, 21 statt 23 Rest. Selbst eine ungekürzte Salve erfüllt die bisherige Prüfung auf mindestens 21. Abbruchwunsch getrennt vom tatsächlichen Lauf auswerten, Schussereignisse zählen.
4. **Nachschlag verliert die verdiente Kammer.** schleuse.ts 51, 57, 65, 124. Letzte Patrone tötet den Letzten, Reserve 0, in der Pause T. Welle 2 beginnt mit 8/0 statt 8/8. Die Dienstakte sieht immer Seite 0. Stabile Seite je Waffenexemplar führen, beide Magazine melden, beim Laden Ziel aus UID und Seite bestimmen.
5. **Der fünfte Kauf kostet den neuesten Bonus.** schleuse.ts 117–119 und dienst.ts 203–206. Atem, Vorarbeiter, Wiedervorlage, zweimal Nachschlag, zweimal Atem. Vorarbeiter bleibt, Nachschlag geht. Platz 0 ist nach dem ersten Ersatz der jüngste. Kaufreihenfolge führen und Ersatz hinten anfügen.
6. **Atemzulage zählt zurückgewiesene Wege.** schleuse.ts 50–52 und horde.ts 106. Senkrecht in einen stationären Prüfkörper sprinten, Angriff für die Messung gesperrt. Nach 120 Ticks 0,28 m Weg, 2,53 m gutgeschrieben. Nach 660 Ticks eine volle Ladung am selben Hindernis. Nur den nach Kollision verbleibenden eigenen Laufanteil zählen, keinen Fremdstoß.
7. **Atemzulage wirkt doppelt.** schleuse.ts 59–61, player.ts 147, dienst.ts 181–187 und 281–288. Bei 11,999 m die Hiebgrenze überschreiten. Ziel wird gestoßen und fällt von 200 auf 120 HP. Der Hieb prüft den alten Ladestand. Erst den Dienst entscheiden lassen, normalen Schaden nur bei falschem `ersetztHieb` ausführen.

## P2 · Ebenfalls reproduziert

- **Sprintgenehmigung nur in einer Reihenfolge.** player.ts 175, 225–226. Wende mit 3 Patronen erst nachladen und dann sprinten ergibt 8/59. Erst sprinten und dann R bleibt im Zustand ready. Mit Genehmigung auch den Ladebeginn erlauben, Feuersperre erhalten.
- **Verlassener Automat bleibt bestätigt.** schleuse.ts 104–105. Nach dem ersten Druck zehn Ticks ohne Hinweis, zurück, einmal drücken. 1.100 Marken abgebucht. Die Rückkehr muss neu beginnen. Bestätigung auch bei leerem Ziel löschen, vor dem frühen Rücksprung.
- **Phantombein.** undead.ts 147 und 151, world.ts 50. Bei identischer Pose mit und ohne linkes Bein sind alle drei Schattenkapseln identisch. Teilmaske mitgeben, fehlende Segmente auslassen und Kontaktschatten kürzen. Im Browser mit zehn Figuren meldet CAST acht, auch für Körper außerhalb des Bildausschnitts. Die Sortierung funktioniert. Elf Kandidaten in ungeordneter Folge liefern die nächsten acht in korrekter Reihenfolge, Niedrig liefert null.

## Alte Gegenproben

- Gegenüber meiner ursprünglichen west.test.ts wurde nur die Erwartung zur nahen Garbe geändert. Ich bestätige sie. Bei 2 m und 100 HP humpeln 40/40 nach dem Fußtreffer, Bein, Rumpf und Kopf töten jeweils 40/40. Bei 450 HP sind es in derselben Reihenfolge Humpeln, Kriechen, Sturz und Tod, jeweils 40/40. Bei 6 m und 450 HP kein Fußverlust in 40 Versuchen.
- Alle fünf P1 und beide P2 der Anatomie geschlossen. Fehlender Fuß, Knieseite, sichtbarer Kriechkopf, Wundengröße, Sprung, Teilmaske ohne Blut und hinterer Fuß am Tor bestehen. Auch die 2000-HP-Kopfgarbe hält die Substanzgrenze ein.
- Die Gewichtsproben für leicht, schwer, Reihe und stehenden Spieler bestehen. Beim Frontalsprint endet die Eigenbewegung am Prüfkörper mit 0,92 m Abstand. Der Fehler liegt in der Wegabrechnung.

## West und Bildprüfung

Chromium mit SwiftShader, 960 × 540, Mittel. Der Standardlauf endete bei einem Screenshot nach Spind im 90-s-Timeout. Zusätzlich lokale Kopie mit längerer Frist, vor jedem ausgewählten Bild Strom zurückgesetzt, ungewählte Vorbereitungen übersprungen. Nur für den Schattenvergleich im Folgebild die Zahl der Kapselschatten auf null fixiert.

**Fehler im Bildwerkzeug** in tools/schleuse.mjs 8–9 und 16–18. Auch bei Auswahl von start führt es vorher alle Vorbereitungen aus. Der letzte Visiertest fixiert den Anschlag per Getter. Ich bekam am Start Wende 6+3 im Visier und Strom. Bei übersprungenen Vorbereitungen P 58 mit 12, Anschlag 0 und Notlicht. Den Filter vor die Auswertung ziehen und für Serien frischen Zustand je Bild herstellen. Auch der isolierte Start ist eine gestellte Szene mit zwei Personen und Vorlauf.

1. **Startblick behalten.** Die Marke 114 hängt jetzt im selben hellen Feld über der Person und 01. Im kleinen Bild erkennt man den leeren Haken als Form. Die Nummer muss erst aus der Nähe lesbar sein. Der dunkle Spind rechts lässt die Laufrichtung offen.
2. **Kleidung behalten.** Die offene Hose und der kurze Mantel brechen die frühere Reihe gleicher Säume. Die Ärmel sind noch zu rund. Einen Mantel über den Bügel knicken, den Ärmel an der Naht flach zusammenfallen lassen.
3. **Seitenlicht behalten.** Schlitze, Lackausbrüche und Kanten tragen. Im Startbild verschwindet der Fahrschein im schwarzen Drahtfach. Nur seine obere geknickte Ecke ins Streiflicht ziehen.
4. **Gegengewichte behalten.** Vom Rückweg bei 02 liest man die Ketten jetzt schon hinter der Spindreihe. Die Schürze an der Stirnseite hebt sich klar vom Lack ab. Am ersten Auslösen genau das Gewicht von 114 gegenläufig bewegen, damit man beide Seiten der Mechanik verbinden kann.
5. **Stahlzarge und gekürzte Leuchten behalten.** Die Öffnung hat Tiefe. Der hochkontrastige Maschendraht zieht bei kleiner Auflösung noch ein Moiré über die Gesichter. Dünne Drähte in der Ferne über gefilterte Deckung ausblenden.

**Schattenstärke freigegeben, nicht weiter erhöhen.** Bei 02 mit drei Körpern trennt der Bodenschatten die Gruppe vom hellen Boden. In einem 80 × 32 px großen Bodenfeld ab (305,460) lagen die Grauwerte im Mittel bei 112 mit und 140 ohne Kapseln. Benachbarte Bilder, ein Tick Abstand, keine exakte Lichtmessung. Die dunklen parallelen Streifen rechts auf der Waffentafel bleiben auch ohne Kapseln.

## Entscheidungen für den nächsten Stand

- Nachschlag in der Druckschleuse behalten. Den Automaten von der Nordverglasung weg spiegeln. Interaktion (12,75 / 4,35), Modell (12,75 / 4,01), Blick nach Norden. Bei 0,92 m Breite steht er derzeit vor dem Rand der Scheibe x=11–13. Lokale Gegenprobe mit versetztem Interaktionspunkt bei (12,75 / 5,05) Richtung Süden bestand, Hinweis und Abbuchung von 1.100 Marken korrekt. Modell am neuen Ort noch ungeprüft.
- Für jetzt zweimal drücken, klar benannter ältester Platz, Abbruch beim Wegsehen. Bei mehr als vier verfügbaren Vergünstigungen freie Platzwahl. R wie gebaut mit einer Ausnahme. Bei voller Vorderseite und leerer Rückseite nichts tun. T darf bewusst auf die leere Seite drehen. Leerklick dreht nur einmal, kein automatischer Folgeschuss. Eigene Touch-Taste behalten.
- Ost zuerst. Der Schwarm braucht zwei unterscheidbare Wege, damit ein Spieler die Umgehung überhaupt bemerkt. Bestehende Laufbreiten bewahren. Keine neue Fläche bis zum ersten Vergleich.
- Schon im Eingang erkennbar sollen der Scherenarm mit tiefer Kabelschlaufe über der Kabine, der leere Behandlungsstuhl hinter geriffeltem Glas und die Flinte zwischen zwei ungleichen Glasbausteinfeldern sein. Links ein Infusionsständer als Schatten, rechts eine vernagelte Reparatur. Die zweite Seite der Kabine belohnt den Umweg.
- In der Nordvitrine hängt eine Aufnahme mit 114. Wer den Strom einschaltet und zurückgeht, sieht daneben dieselbe schief verheilte Rippe, dieselbe Nummer, 38 Jahre später. Für den zweiten Film schlage ich einen frischen Stempel »DIENSTFÄHIG« vor. Keine Sammelmeldung. Die Verbindung zu Martas Haken soll der Spieler selbst ziehen.
