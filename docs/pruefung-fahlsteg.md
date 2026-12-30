# Fahlsteg · Gegenprobe auf cadebe7

**Für weitere interne Erkundung ja. Als verlässliche Kauf- und Kampffassung noch nein.** Die Bestandsprüfungen der Treppen und Freigaben bleiben sinnvoll. Sie decken mehrere Fehler nach der Ankunft nicht ab.

[Postplatz bei der tatsächlichen Neigung 0,02 und Markt mit Strom](bilder/fahlsteg-pruefung.jpg) · [Gegenproben](../tests/fahlsteg-pruefung.test.ts) · [Raumprüfung](../tests/spuren.test.ts)

## Fehler in Reihenfolge der Wirkung

| Rang | Gegenprobe und Beleg | Korrektur |
|---|---|---|
| P0 | G 76 und Z 68 kosten 1250 und 1800. Nach dem Kauf steht nur die P 58 im Inventar. Beide IDs sind in src/data/maps/schleuse1.ts:35 eingetragen, in src/sim/schleuse.ts:130–132 fehlen regel und fern bei give. Die anderen vier Waffenkäufe liefern. | Alle Einträge aus GUN_SHOP über denselben Übergabepfad führen. Abbuchen und Erfolg erst bei gesicherter Übergabe. |
| P1 | In der Post stößt ein geladener Hieb auf +4 m den Untoten bei (55,11.4) im EG durch die massive Decke. Nach zehn Ticks noch 0,67 s Taumeln. Der Kontrolltreffer im OG wirkt ebenfalls. src/sim/schleuse.ts:67 setzt den Ursprung auf absolut 1,2 und fragt das Feld ohne Höhe ab. | Reichweite und Sichtstrahl zwischen den Körpern dreidimensional rechnen, freien Stoßweg auf Zielhöhe abfragen. |
| P1 | Aus einem Abstand von 91 m verschwindet ein sichtbarer Läufer auf der Bahnhofstraße nach vier Sekunden. Bei x 12 und x 103, beide n 82, ist der Sichtstrahl frei. Danach lebt er nicht mehr und toSpawn steigt um eins. src/sim/stadt.ts:41 überspringt ab 60 m die Sichtprüfung. | Sicht und Sichtfeld auch dort prüfen. Beim Umsetzen Identität, Verletzungen und bereits bezahlte Treffer erhalten. |
| P1 | Sprint lässt sich im dunklen Kino für 1500 kaufen. src/data/stadt/fahlsteg.ts:50 verwirft die Stromspalte, src/sim/stadt.ts:27 prüft nur Tore und Sicherung. | Das Stromflag auf alle Angebote übertragen, im gemeinsamen Kaufpfad auswerten. |
| P1 | Am Paketbahnhof wird die Waffe schon heute für 3000 aufgerüstet. Die Entwertung fehlt. src/data/stadt/fahlsteg.ts:44 schaltet ausbau frei, src/sim/schleuse.ts:132 liefert direkt. | Bis zur Entwertung deaktivieren. Die Station darf sichtbar bleiben und auf den Westschalter verweisen. |
| P1 | Quelle A1 erscheint bei freiem Blick aus (55,17.1) bereits in 11,09 m Abstand. src/sim/stadt.ts:35 senkt lediglich die Wahrscheinlichkeit. | Echte Distanz zum Spieler zusätzlich zum Laufweg prüfen. 9 m stets und 14 m bei Sicht. |
| P2 | Nach Ende des Aufstiegs wird land noch 0,7 s lang erneut auf 0,6 gesetzt, ebenso atk auf 0,5 und y auf die alte Einstiegshöhe. Nach 0,61 s bleibt land bei 0,57. src/sim/stadt.ts:39. | Einmalig beim Übertritt freigeben. Die Quellenpause darf den inzwischen laufenden Körper nicht mehr schreiben. |
| P2 | Vier Plätze plus Sprint und Austausch nach zweitem Druck funktionieren in der Simulation. Der Dienstkern akzeptiert aber eine beliebige vorhandene Berechtigung als Opfer. tests/dienst.test.ts:45–55 verlangt mit Anschluss sogar den dritten Eintrag. | src/sim/dienst.ts:205 auf den ältesten Eintrag festlegen. Im Test zuerst den falschen Ersatz ablehnen, dann Wiedervorlage ersetzen. Den veralteten Kommentar in src/sim/schleuse.ts:136 ändern. |

Neun bekannte Abweichungen sind als **it.fails** markiert, zwei davon betreffen denselben Waffenfehler. Ein unerwartet bestandener Test meldet die Korrektur. Dann die Markierung entfernen. Die beiden HUD-Resetwerte in src/ui/anzeige.ts:29 sind im Code korrigiert. Der vollständige Kaufablauf mit vier belegten Plätzen wurde mit vorbereitetem Inventar getestet. Die aktive Karte bietet aktuell nur drei reguläre Vergünstigungen an.

## Was der erste Blick leisten muss

Die Briefbrücke, der dunkle Straßenraum mit warmen Fenstern und die Kurpromenade lesen sich als Stadt. Im Schieferbruch fehlen der Einschnitt ins Gelände und Spuren der Arbeit. Ein schwarzer Haufen vor Mietfassaden wirkt wie ein abgeladener Gegenstand. Den Bruch mit gestaffelten abgesprengten Bänken, einer abgeschnittenen Förderbahn und hellem Gesteinsstaub an den Sockeln zusammenbinden. Im Näherviertel Stoff über die Gasse hängen und an drei Fenstern dieselbe Schablone unterschiedlich weit fertig zeigen.

Die Mauer ist 112 m hoch. Die oberste Fensterreihe liegt bei 100 m, Fenster 114 bei (42,294,88). Die Fenster messen 3,4 × 2,1 m. Der Brunnen steht sechs Meter weiter westlich. Im neuen Bild ist die Fernwirkung besser. Als Bauwerk wirkt die Mauer noch wie ein Wohnblock. Zwei dicke Fallrohre seitlich der Sichtachse, eine von unten beleuchtete Überlaufkante und ein dünner Wasserfächer am Fuß sollen den Zweck verraten. Das unmittelbar vor dem Spieler liegende Blindstück der Marktgrenze braucht ein Signal zu beiden Riegeln. Die Gleise enden sonst optisch in einer Ziegelwand.

Farbe bleibt das Leitsystem. Große Flächen am Kino um 25 %, an der Post um 20 %, am Bad um 15 % entsättigen. Reine Farbe an Eingängen, Fensterprofilen und Emaille. Putzschäden in den unteren 0,8 m, Ablaufspuren gezielt unter Gesimsen und Fallrohren. Die helle Post ist ein guter Orientierungspunkt für den Rückweg.

Die 41 Einträge in spuren.ts beschreiben Motive und ihre Anker. Sie sind noch keine Modelle. Pro Haus zuerst ein Motiv über Licht oder Bewegung lesbar machen. Zusatzlicht lokal auf das Motiv begrenzen. Vom Eingang sollen mindestens der nächste Ausgang und die wichtigste Handlung erkennbar sein.

## Baufolge

1. Kauf- und Kampffehler beheben, gleichzeitig Post, Hotel und Kino ausstatten. Den Weg vom Hotel zum Entwerter schon jetzt andeuten.
2. Fundkiste, Spule 40, Ufer 2 und Schwungrad 80 zusammen liefern. Die Kiste braucht beim ersten Kauf eine echte Überraschung.
3. Die erste Heimfahrt vorziehen. Fahrkarte, Entwerter, pendelnder Wagen, alle Fenster und Aufrüstung ergeben einen ersten abgeschlossenen Weg. Dann die Ausgaben samt Gegenzeichnung und den beiden davon abhängigen Automaten. Fallen zuletzt.
