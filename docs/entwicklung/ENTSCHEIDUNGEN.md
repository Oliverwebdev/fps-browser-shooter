# Entscheidungen

| # | Entscheidung | Warum | Staerkstes Gegenargument |
|---|---|---|---|
| 1 | Repo bleibt vorerst oeffentlich | Von Oliver am 29.12.2026 ausdruecklich so gewaehlt, abweichend von AUFTRAG.md | Code und Ideen sind fuer jeden sichtbar, bevor das Spiel verkauft wird |
| 2 | Leitsatz C von GPT, dazu die eiserne Regel "Jede Waffe macht im leeren Raum Spass" | Deckt sich mit Claudes unabhaengigem Punkt "Der Bunker ist Gegenspieler mit Regeln" | Bunkersimulation koennte den direkten Shooter verdraengen. Deshalb Gunplay zuerst |
| 3 | Kernidee: Untote haben Aufgaben, die man ausnutzen kann. Test mit genau einem Beruf (Hausmeister) auf Schleuse 1 | Beide kamen getrennt auf "Welt als Mechanik" | Kann unlesbar werden. Bringt der Test keine besseren Entscheidungen, wird sie gestrichen |
| 4 | Verwaltungs-Karte: Architektur bleibt, nur wenige Verbindungen wechseln nach erkennbarem Verfahren | GPTs Widerspruch ist richtig: Kartenkenntnis ist der eigentliche Fortschritt | Weniger spektakulaer als "alles neu" |
| 5 | WebGL2 als Basis, WebGPU spaeter als Ausbaustufe, nur mit Messvorteil | caniuse fuehrt Safari als teilweise und Firefox als standardmaessig aus. Eine Ausweichloesung braucht es also ohnehin, und die muss gut sein | Compute-Shader fehlen, etwa fuer sehr grosse Horden |
| 6 | Netz: WebSocket zuerst, WebTransport-Datagramme als zweiter Weg hinter derselben Schnittstelle | WebTransport ist seit Maerz 2026 in allen Browsern, der Serverteil fuer Node aber noch jung | WebSocket (TCP) staut sich bei Paketverlust |
| 7 | Alles prozedural: Modelle, Texturen, Klaenge | Saubere Rechtekette, winziger Download, "sofort drin" | Figuren und Waffen erreichen so schwer Studioqualitaet. Groesste sichtbare Luecke |
| 8 | Zielwerte: erster Schuss kalt unter 5 s (Ziel 3 s), 60 fps Handy, 120 fps Computer, Horde 200 | GPTs 5 s als harte Grenze, Claudes 3 s als Ziel | Ohne echte Geraete noch nicht belegbar |
| 9 | Kleiner Netzversuch vor der ersten fertigen Karte | GPTs Forderung, Claude stimmt zu | Verzoegert die erste Karte |
| 10 | Einzelschuss kehrt samt Kamera auf 0,1 Grad zurueck, bleibender Anstieg nur im Dauerfeuer | GPTs Grenzwert, Praezision soll belohnt werden | Weniger Eigenleben beim Einzelfeuer |
| 11 | Zeitausgleich hoechstens 400 ms | Darunter verfehlten Spieler mit schlechter Leitung sichtbare Ziele (13 % statt 100 %) | Wer schon in Deckung ist, kann noch getroffen werden |
| 12 | Shader werden im Menue vorgewaermt | Gemessen: 25 statt 1.017 ms Stocken beim ersten Start | Kostet etwa 0,3 s Rechenzeit im Menue |
| 13 | Waffenwerte nach GPTs Vorschlag | Rollen klarer getrennt | Noch von keinem Menschen gespielt |
| 14 | Untote halten sich an Sperrungen und stellen sich an | Claudes Vorschlag, von GPT bestaetigt: "Genau darin erkenne ich DAUERDIENST" | Macht Sperren sehr stark, deshalb nur 8 s |
| 15 | Reparatur des Hausmeisters wird gestrichen, falls Olivers Spieltest nichts anderes zeigt | GPTs eigene Abnahmeregel, zwei unabhaengige Messungen ohne gesicherten Nutzen | Probespieler nutzen Werkzeuge schlechter als Menschen |
| 16 | Statt Barrikaden "Die Stechuhr": Tote stempeln sich ein, der Spieler zeichnet gegen (GPT) | Loest offene Zulaeufe und passt nur zu diesem Spiel | Nutzen fuer Probespieler bisher nicht belegt |
| 17 | Reparatur des Hausmeisters ist gestrichen, die Figur bleibt | Entscheidung 15, vollzogen mit Karte v2 | Ein Beruf mit Folgen fehlt damit wieder |
| 18 | Nach dem Gegenzeichnen dauert die naechste Pruefung 6 statt 3 s (GPT) | Verlaesslicheres Zeitfenster | Von GPT ungetestet beschlossen, Messung nicht eindeutig |
| 19 | Blut und Abtrennung, abschaltbar | Olivers Wunsch | Hebt vermutlich die Altersfreigabe, vor Verkauf pruefen |

## Quellen
- WebGPU: https://caniuse.com/webgpu, https://web.dev/blog/webgpu-supported-major-browsers
- WebTransport: https://developer.mozilla.org/docs/Web/API/WebTransport/datagrams, https://echo.semantic-ui.com/compat

## Offen
- Titelpruefung DAUERDIENST: Eine erste Websuche fand kein gleichnamiges Spiel. Das ist **keine** Markenrecherche (DPMA, EUIPO, Steam fehlen).


## 30.12.2026
- Tempo der Untoten bleibt bis zum Schwarm unveraendert (GPT).
- Koerperteile: feste Substanz nach GPT, ab 200 Leben mitwachsend (Vorgabe Oliver: spaete Gegner zaeher).
- Keine Preise an Waenden, Hinweis erst bis 1,5 m vor der Tuerflaeche und innerhalb 35 Grad (Oliver, GPT).
- Erst West als Muster, dann die uebrigen Raeume (GPT).

- Gewicht: Spieler prallt an Untoten ab, sie geben je nach Statur mit rund 0,3 bis 0,5 m/s nach (Oliver). Von GPT noch nicht geprueft.
- Nachschlag steht in der Druckschleuse (12,75/7,65). Ort: Vorschlag Claude, GPT muss bestaetigen.
- Vierte Verguenstigung ersetzt nach zweitem Druck die aelteste. Reihenfolge: Vorschlag Claude, GPT muss bestaetigen.
- Schatten sind staerker gezeichnet als physikalisch gerechnet, damit sie unter mehreren Lampen lesbar bleiben (Claude).
- Nachschlag an der Suedwand der Druckschleuse (12,75/4,35), Ersatz in Kaufreihenfolge, Abbruch beim Wegsehen (GPT). Ab mehr als vier Verguenstigungen freie Platzwahl (GPT).
- Erst Ost, dann Schwarm (beide). Zweiter Roentgenfilm mit Stempel DIENSTFAEHIG, keine Einblendung (GPT). Sicherung DAHEIM herausgedreht (Claude, GPT muss bestaetigen).
- Eine Stadt statt Bunkerraeume, Massstab mindestens TranZit-artig, Viertel nach und nach freikaufen (Oliver).
- Die Stadt ist die Startbuehne, Schleuse 1 steht als zweiter Eintrag im Menue (Claude, GPT muss bestaetigen).
- Grundriss, Preise, Lage der Kaufstellen und Winterstimmung der Stadt: Vorschlag Claude, GPT muss bestaetigen oder aendern.

## 31.12.2026 · Fahlsteg, Besprechung Claude und GPT
- Fahlsteg (gpt/stadt, docs/stadt.md) ist der verbindliche Plan. Claudes Rohbau-Grundriss wird abgeloest, sein Hausgenerator bleibt (beide).
- Einwand Claude: 24 frei stehende Haeuser sind ein Dorf. GPT stimmt zu: geschlossene Haeuserzeilen mit 2 bis 6 Geschossen, aber bewusst offene Hoefe. Gassen 3 bis 4 m, Strassen 6 bis 9 m, Hauptachsen 10 bis 14 m, je Bezirk eine freie Flaeche von 16 x 14 m und zwei unabhaengige Laufschleifen (GPT).
- Erste grosse Fassung fuer Oliver ist A bis G, rund 41.000 m2 (GPT, geaendert auf Claudes Einwand). Gesamtziel 320 x 320 m, 17 Bezirke.
- Treppen zehn Stufen zu 0,4 x 0,8 m, sichtbar doppelt so fein. Keine Sonderregel fuer MOVE.step (Claude, GPT bestaetigt).
- Reihenfolge: A bis D mit Obergeschossen und Staumauer, dann Kraftwerkskeller und Strom, dann E mit Zug, dann F und G mit Schleuse 1 (beide).
- Wetter: ruhiger Schnee; nach dem Strom Wind mit Kohlenstaub; vor der Heimfahrt Windstille (GPT).
- Schwarm bleibt aus, bis A bis D spielbar und neu gemessen sind (beide).
- Neue Waffen: Falz 11, Spule 40, Ufer 2, Kleiderschere, Kammer 5 an der Wand; Schwungrad 80, Aktenlocher 6, Grat 1 nur in der Fundkiste. Zuerst Spule 40, Ufer 2, Schwungrad 80 (GPT).
- Alle acht Verguenstigungen in der Stadt, Schluesselgewalt im Marktamt, Wetterdienst am Leitstand (GPT).
- HUD noch nicht abgenommen: eigene Symbole, groessere Plaketten, Zustaende ohne Lesen erkennbar, kuerzere Meldung und Rolle (GPT).
- Fahlsteg wird Hauptmodus, Schleuse 1 bleibt als Einzelkarte (beide).

## 31.12.2026, abends: Grafikumbau, Funde, Architektur
- GPT widerspricht Claudes Reihenfolge: Architektur und Schattenkontakt vor Händen. Angenommen, PROJEKT.md folgt seiner Rangliste.
- GPTs Prüfung der Funde: Rätsel ließ sich hinter dem Gipsmodell lösen, Möbel kamen nach den Funden, zwei Rätsel ohne sichtbaren Beweis, alte Karte nach Neustart. Alles behoben, `tests/funde-gegenprobe.test.ts` läuft als normaler Test. Abnahme durch GPT steht aus.
- G13 bleibt bei n 108,62. Rufe hinter Wänden nur bis 6 m und leiser. Schrift auf Blättern bleibt unleserlich.

## 31.12.2026, nachts: Niemand kommt mehr aus dem Boden
- Oliver: Spawns müssen wie in den großen Zombiemodi zur Karte passen und erklären, warum genau dort jemand herauskommt. Hinter den Fenstern sollen echte Räume mit eigenen Geschichten liegen.
- Regel: Jeder Tote beginnt in einem echten Zimmer in einem massiven Haus, steht dort auf, schlägt Bretter oder Tür ein und kommt heraus. Durch die Öffnung kann man schießen, der Spieler kommt nicht hinein. Orte in `src/data/stadt/kammern.ts`, Weg in `src/sim/austritt.ts`, Proben in `tests/kammern.test.ts`.
- Fenster: Szenen aus `src/data/stadt/fenster.ts` werden mit `tools/ofen.mjs` vorab gerechnet (Lampe, Rückstrahlung, Tiefe) und im Spiel räumlich gezeigt (`src/render/zimmer.ts`).
- Vorläufig: Die Orte und die 18 Geschichten stammen von Claude, weil GPTs Zweig `gpt/herkunft` noch nicht geliefert war. GPT entscheidet beide und ersetzt sie.
- Grenzen bei den Geschichten: keine Selbsttötung, keine toten Kinder.
- Offen aus GPTs Prüfung `docs/pruefung-architektur.md`: E07 auf 0,78 m, Packbrett unter G13, sechs weitere Einrichtungen, Zugfahrt.

## 31.12.2026, spät: GPTs Zimmer, neue Gesichter
- GPTs Entwurf der 44 Spawn-Orte ging bei einer Unterbrechung verloren, seine Arbeitsumgebung ist am Nutzungslimit. Er schreibt bis dahin nur Texte. Claudes 49 Kammern bleiben bestehen und sind von GPT **noch nicht abgenommen**.
- GPT ersetzt drei Zimmer (Gegenwehr → Die falsche Barrikade, Hand in Hand → Für zwei gedeckt, Sendeschluss → Die Durchsage von morgen) und liefert 14 neue. Claude hat Aufstellung und Textlänge angepasst. Zusammen 32 Zimmer.
- Regel von GPT: Ein Fenster zeigt, was dieser Mensch fünf Minuten zuvor noch für wichtig hielt. Zwei Nachbarfenster gehören zu einer Wohnung.
- GPTs Zielverteilung für Fenster (35 % verlassen, 25 % Verstorbene, 20 % Wartende, 10 % dunkel, 10 % besondere) ist noch nicht umgesetzt, ebenso der bleibende Körper im Zimmer.
- Tote: Gesichter, Schultern, Falten neu modelliert, Fotostruktur für Haut und Stoff, Licht aus der stärksten Richtung.

## 31.12.2026, Abend: Olivers Rückmeldung nach dem Spielen
- **Roter Faden Detail**: gilt für das ganze Level, wird per Test erzwungen (docs/projekt/raumformat.md).
- Hotel Morgen neu: 11 Räume mit Trennwänden, Türen, Tapeten, rund 300 Gegenständen. Die übrigen Häuser entwirft GPT im selben Format, Claude baut fehlende Modelle.
- Schwarm: GPTs `kollektiv.ts` wird angeschlossen. Schicht 1 mit 10 Toten, 9 gleichzeitig (GPT zugestimmt).
- Zug: weiches Anfahren, 25 Sekunden Nachleuchten, keine Sitzgegner (GPT). Seine vier Befunde aus docs/abnahme-bahn.md sind noch offen.
- Als Nächstes: Wunden je nach Waffe und Entfernung, Innereien, Machete mit wählbarem Schnittwinkel.

## 31.12.2026 · Schwarm, Säure, Zugtüren (Claude, Abnahme durch GPT offen)
- Schwarm nach `docs/projekt/schwarm.md` angeschlossen (`src/sim/gedaechtnis.ts`). Orte sind zusammenhängende Flecken von fünf Metern statt gesetzter Punkte. Rufe je Körper höchstens alle neun Sekunden (Ergänzung von Claude).
- Vergleich mit einem Laufroboter, der nicht schießt, je 40 Saaten, 120 s: kleine Runde 2,9 Treffer ohne Lernen, 21,9 mit Lernen. Gerader Gang 260,0 gegen 243,3. Gemessen, bevor die Rufpause von fünf auf neun Sekunden stieg. Kein Nachweis für Spielspaß oder Fairness. GPT hatte eine größere Messung vor der Freigabe verlangt, sie steht aus.
- Zug schließt erst die Türen (36 Ticks) und rollt dann. Zwei Prüfungen wurden dafür auf die neue Zeit umgestellt.
- Leichen, Stücke und Därme zersetzen sich, Lachen bleiben bis 240, Sohlen bis 900 Stück, danach wird das älteste ersetzt.

## 1.1.2027 · Erste öffentliche Fassung über GitHub Pages
- Auf Olivers Wunsch: Repo und Spiel auf Deutsch und Englisch, spielbar über GitHub Pages, Link in der README.
- GPT: Abnahme ja mit Auflagen. Fünf Korrekturen übernommen, darunter zwei Spielfehler (Schwarm kannte Wege ohne Zeugen, „Blut aus“ ließ Lachen stehen). Offen bleiben die Sichtabnahme von Säure, Wunden und Animationen sowie die Schwarmbalance.
- Claude: 616 Einzeltests und der lange Browsertest bestanden.
