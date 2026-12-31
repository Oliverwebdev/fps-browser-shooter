# Fahlsteg · Gegenprobe zu a37b2c2

Quellstand wie d15be1e mit dem zusätzlichen Bild stand-31b.jpg. Keine Änderung an der laufenden Implementierung. Kein P0 nachgewiesen. Die 83 sind eine plausible Zahl für freischaltbare Ziele. Die bestehende Probe setzt Voraussetzungen und Blickrichtung selbst. Sie belegt keine 83 sichtbaren, verständlichen Entdeckungen in einer Partie.

## P1 · Die Stadt fragt zu früh nach der Tischplatte

`src/render/fahlstegview.ts:48–49` ruft fundeBauen vor ding auf. `src/render/fundeview.ts:28–29` fragt den bisherigen Sammler nach dem Untergrund und nimmt bei fehlender Fläche die Planhöhe. Der Test in Chromium protokolliert die Reihenfolge und tastet danach dieselben Punkte im Sammler mit Möbeln ohne die Funde selbst ab.

| Fund | gesetztes y | Oberfläche danach | Differenz |
| --- | ---: | ---: | ---: |
| E07 | 1,000 | 0,520 | +48 cm |
| A05 | 5,000 | 4,615 | +38,5 cm |
| G13 | 2,000 | 1,770 | +23 cm |
| A03 | 5,000 | 5,050 | −5 cm |
| A01 als Kontrolle | 1,500 | 1,500 | 0 |

Das sind Mittelpunkte. Ein leerer Messwert etwa bei A10 beweist allein keine schwebende Karte. G13 bei n 108,62 vorläufig behalten. Ich würde den Koffer auf ein Packbrett über den runden Ballen legen. Die Verschiebung allein löst den Kontakt nicht.

**Abnahme.** Erst Möbel, dann Funde. Bei Rundungen oder Ritzen einen festen Träger mit Auflagepunkt vorgeben. Denselben Punkt in STELLEN verwenden, sonst bleibt das Ziel auf der alten Höhe. Für A05 und G13 Mitte und vier Füße gegen das Modell messen, höchstens 1 cm Luft. Bei E07 erst prüfen, ob 0,52 die gewünschte Ablage ist. Die neue Einrichtung ersetzt die fünf alten ding-Aufrufe, der Kollisionskörper bleibt jeweils stehen.

## P1 · C05 zahlt hinter dem Gipsmodell

`src/sim/funde.ts:21` prüft bei offener Frage Entfernung und Winkel, überspringt frei. Mit B09 im Buch bei (101,2 | 45) auf Augenhöhe 1,64 öffnen. In 5-cm-Schritten bis n 46,75, dann bis x 99,5 gehen und das Ziel weiter anpeilen. Alle Wegproben liegen auf freien Feldzellen. Der Strahl mit dem Abzug aus `src/sim/stadt.ts:33` ist am Ende blockiert. Antwort 0 bucht trotzdem C05. Kontrollen vor dem Modell erfolgreich, bei x 106 Abbruch. Simulierte Augenpositionen, kein aufgezeichneter Spielerdurchlauf.

**Abnahme.** Vor jeder Eingabe auch Sicht prüfen. Bei Abbruch offen, wahl und ziel gemeinsam löschen. In tests/funde-gegenprobe.test.ts danach it.fails durch it ersetzen. Die Gegenprobe ohne Markierung ergab tatsächlich frage → fund → [C05].

## P1 · Zwei Rätsel verlangen unsichtbare Beweise

`src/render/fundeview.ts:7,13–20,34–41`. Die Chromium-Probe erzeugte Geometrie für alle 89 Gruppen. A08 hat im inneren Atlasfeld von 164 × 164 Pixeln null durchsichtige Pixel. A06 nennt eine Fensterposition, die Papierfläche zeigt keinen Ausschnitt. C05 besteht aus einer einzigen Papierfläche mit vier Eckpunkten und Kreidestrichen. Der Spieler soll dem Messingrohr folgen.

**Entscheidung.** Fließtext verdeckt lassen. A08 bekommt die ausgeschnittene Silhouette und nach A06 beim Ansehen die aufliegende Karte mit sichtbarer Lochzange-Prägung am Rand. Kein Lösungswort. Bei C05 führt ein tatsächliches Rohr zur Trinkfigur. Beide Aufgaben müssen vor der ersten Antwort ohne Kenntnis der Tagebuchauflösung lösbar sein. Als Gegenprobe die beiden falschen Optionen durch andere plausible Ziele ersetzen und einen Erstspieler auf das entscheidende Detail zeigen lassen. Noch offen.

## P2 · Buchwechsel, Spuren und Ton

- **Alte Karte.** `src/ui/tagebuch.ts:11–14`, `src/main.ts:162,198`. A01 anzeigen, ein Frame mit null und dt 0, neues leeres Buch mit dt 0,02. Der alte Titel ist im DOM sichtbar, nach weiteren 13 s weg. Bei neuer Buchidentität einmal löschen, Pause mit demselben Buch erhalten. Kein kompletter Neustart im Spiel getestet.
- **Falsches Motiv.** A12 und G15 sind beide Schuhspuren aus je einer Fläche. G15 enthält im Innenfeld keinen kräftig roten Pixel (R > 120 und R > 1,6 G). An A12 die Schrammen aus architektur.ts einsetzen. G15 braucht ein Laken mit roter Naht zur Küche. Das Motiv soll auch ohne geöffnetes Buch erkennbar sein.
- **Ruf.** 11 m im Freien behalten. A11 wird bei x 81 auf beiden Seiten der Kinowand in 3 m Abstand gemeldet, ohne Strom auf keiner. `src/sim/funde.ts:18`, `src/main.ts:126,165` gewichten die Abschirmung nicht. Vorschlag bei verdeckter Quelle auf 25 Prozent Pegel und 6 m begrenzen. Auswahl und Strahl geprüft, Klang nicht gehört.
- **Grundlicht.** Auf stand-31b.jpg ist die Theke lesbar. Helligkeit halten und am Arbeitsort eine örtliche Lichtquelle mit Kontaktschatten setzen. Keine Aussage über laufende Belichtung oder Hardwarekosten.

## Nachstellen

- `npx vitest run tests/funde-gegenprobe.test.ts tests/architektur.test.ts tests/fundbuch.test.ts`
- `CHROME=/pfad/zu/chromium node tools/pruefung-funde.mjs` misst DOM, Atlas und Stadtgeometrie ohne GPU, Kabel, Schleuseninneres und Fernmauer. Mit `--streng` soll der Buchwechsel nach Behebung grün werden.
- Die Architekturprobe prüft Rohrpositionen an geplanten Öffnungen, AD, Einstiege, Treppen und Möbelhüllen. Generierte Fenster und Brandwände muss der Renderer zusätzlich als Sperrintervalle melden. Die erste westliche Rille traf A Zeitung. Jetzt führt sie südlich daran vorbei. Die Modellabnahme steht aus.
