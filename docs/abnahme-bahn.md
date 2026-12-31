# Fahlsteg · Gegenprobe zu f9851c2

Geprüft mit Stadt.step bei 60 Hz. Startposition, Torstand, Strom und Guthaben als Testaufbau gesetzt. Keine Bild- oder Hörprobe. Die vier it.fails markieren offene Erwartungen. Nach der jeweiligen Korrektur das Suffix entfernen.

## P1 · Eine Welle kann im Tunnel gar nicht beginnen

In tests/abnahme-zugang.test.ts sind alle Bezirke und Tore frei. Bei x 64, n 98, Höhe −4 bleiben nach 3600 Schritten sechs ausstehend und null Gegner im Feld. Der nächste Einstieg liegt bei 65,875 m nach der internen Gewichtung. In src/sim/stadt.ts:47 endet die Auswahl bei 60 m, auch der Versetzungsversuch in Zeile 55 braucht diese Auswahl. Solange man stehen bleibt, geht die Schicht nicht weiter. Das ist keine Messung gegen bereits anwesende Verfolger.
Erstwahl beibehalten, bei leerer Liste den nächsten verdeckten, freigeschalteten und erreichbaren Raum jenseits der Grenze nehmen. Unterirdisch besser zwei Personalzugänge am Quergang bauen. Gegenprobe zusätzlich mit verschlossenen Nachbarbezirken durchführen.

## P2 · Bewohner erscheint im Blick

In A7 aus 12 m frontal bei offenem Fenster ist die Linie vom Auge bis 1,20 m über der tatsächlichen Startposition frei. Alle Einstiege stehen im Pool. src/sim/stadt.ts:47 überspringt gerade für Fenster über 7 m die Prüfung. Erst Saat und damit die Seite im Zimmer bestimmen, dann Kopf und Rumpf gegen die wirkliche Sicht prüfen. Alternativ einen bereits sichtbaren Körper aufstehen lassen. Das Verwaisen in Zeile 38 kennzeichnet den ersten Bewohner, es sperrt den Raum nicht.

## P2 · Glas und Bild widersprechen sich

src/sim/bahn.ts:23 und src/render/bahnview.ts:37. Beim zweiten Öffnungsschritt im Westen ist der Türwert 2/36. Ein Schuss von (16,−2.8,−103) nach −z geht bereits vier Meter frei. Beim Anfahren im Osten trifft er nach einem Bewegungsschritt bei 1,5 m auf Glas, obwohl die Tür noch fast ganz offen aussieht. Die beiden Glasflügel mit der sichtbaren Kante führen. Wegfeld erst bei ausreichender Körperbreite freigeben. Die 36 Schließschritte vor dem Rollen mit Sensorprüfung abschließen.

## P2 · Bestand

src/data/stadt/kammern.ts:20 liefert 7/7/6/7/7/7. Alle 48 haben eine Szene und einen Weg zum Postplatz. Die frühere Mindestforderung ist erfüllt. Falls 49 gewollt sind, C7 von Hand setzen und die Abstände erhalten.

## Entscheidungen

- Weiches Anfahren und Bremsen über neun Sekunden behalten. Beide Halte verursachen binnen einer Minute Schaden durch die erste Welle. Ein unmittelbar vor der Abfahrt eingesetzter Verfolger senkt während der Fahrt in drei Sekunden 100 auf 32 Leben. Keine zusätzlichen Sitzgegner. 99 Marken reichen auch nach einem zunächst bezahlbaren Ruf nicht, 100 werden genau einmal abgezogen.
- Die 25 Sekunden behalten. src/render/fahlstegview.ts:145–146 nimmt die Zusatzbeleuchtung zurück, das normale Stadtlicht bleibt. Das dreifache Zeichen von 114 bei der ersten freien Sicht auf die Mauer einmal spiegeln, falls es unter Tage verpasst wurde.
- Keine Freigabe für die Wellenlogik im Tunnel. Die Tests belegen keine allgemeine Freiheit von Kollisionen oder Kostenfehlern.

## Anschluss von Marta

src/data/stadt/marta.ts liefert Modellmaße und Bewegungen, keine laufende Szene. Kellerwand und Schussgeometrie bei 01 ausschneiden, Schwelle für Spieler sperren. Spind als optische Nische. Kette oben einziehen. Den generischen F13-Brettkörper durch die drei Fäden ersetzen. F14 zeigt das Zweitblatt, das Original liegt unter den Stiefeln. G02 bleibt auf dem Zuschnitt.
Zuggriff einmalig über Reichweite, Blick und freie Sicht bestätigen. src/sim/stadt.ts:34 muss dann uhr01 an schritt geben. Ohne Strom, Fahrt oder Abschuss zulassen. Keine zweite Marta beim erneuten Betreten. Spind öffnet automatisch, lesbar erst nach F13. Für den Tagebuchumfang nach Anschluss fundumfang(true,true) verwenden. tests/marta.test.ts prüft die freigeschalteten Wege, vorhandene Kollisionsgeometrie und echte Fundaufnahme mit eingespeistem Ereignis. Neue Modelle und Freigabe im laufenden Spiel separat prüfen.
