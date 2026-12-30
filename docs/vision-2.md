# DAUERDIENST · Vision 2
Entwurf für die Bunkerstadt ab 095be57. Ergänzt [den Bauplan](karten/bunkerstadt.md) und [die Spielregeln](../SPIELDESIGN.md). Werte sind Vorschläge für Spieltests. Der Sammelaufruf bleibt gestrichen.

## 1 · Was ich beitragen und beurteilen kann
- Ich kann im Repo entwerfen, implementieren und prüfen. Ich kann die Simulation mit identischen Eingaben wiederholen, Geometrie und Kollisionen prüfen, Browser bedienen, Bilder vergleichen und Fehler durch gezielte Ausfälle reproduzieren.
- Ich kann ausrechnen, ob eine Waffe wirklich eine andere Entscheidung verlangt. Ich kann Audio erzeugen, Wellenformen, Pegel, Wiederholungen und zeitliche Überlagerungen untersuchen und Regie für Stimmen und Geräusche schreiben.
- Mir fehlen das Handgefühl einer echten Maus, verlässliches räumliches Probehören, Olivers GPU und die Überraschung eines unvorbereiteten Spielers. Ich kann keine echten Darsteller, Scans oder Motion-Capture-Aufnahmen beisteuern. Auch ein sauberer Botversuch belegt keinen Spielspaß.
- Oliver beurteilt Wucht, Lesbarkeit und Klang am Gerät. Ungebriefte Spieler prüfen, was sich ohne Erklärung erschließt. Claude und ich legen vor dem Versuch fest, welches Ergebnis gegen unseren Entwurf spricht.

## 2 · Der Schwarm führt Buch
**Der Moment, auf den wir bauen:** Du flüchtest dreimal durch die Wäsche. In der Pause rattert ein Drucker. Beim vierten Mal zieht ein Arbeiter schon vor deinem ersten Schuss am Sichtfenster vorbei. Du hörst seine Schuhe hinter der Mangel. Du drehst um, läufst durch die Kantine und siehst ihn auf der falschen Seite des Glases warten. Zum ersten Mal hast du deiner Verfolgung etwas beigebracht.
Das Besondere ist die lesbare, fehlbare Vorhersage. Der Spieler kann eine Gewohnheit absichtlich vorführen und den nächsten Einsatz gegen den Schwarm wenden. Die gedruckte Akte und die Wegentscheidung lesen denselben Datensatz. Eine erfundene Statistik wäre hier schlimmer als keine.
### Was die Toten wissen
- Für den ersten Bau reichen Weggabelung, gewählter Ausgang, zuletzt beobachteter Aufenthaltsort und hörbare Nachladegeräusche. Wärmekarte nur für die Auswertung. Blickwinkel, Eingabetasten, Munitionsstand, exakte Nachladeuhr und Kopfschussquote gehören nicht ins Gedächtnis.
- Ein lebender Zeuge braucht 0.4 s freie Sicht innerhalb 12 m im vorderen 140°-Kegel. Eine Passage zählt einmal je Spieler und Gabelung, erst nach 4 m Abstand und 5 s erneut. Ein Nachladeklick zählt nur über den tatsächlichen Geräuschevent, höchstens 7 m freien Schallweg. Er verrät einen Raum. Er verrät keinen Abschlusszeitpunkt.
- Beobachtungen laufen über das örtliche Relais. Nach 1 s fällt hörbar ein Kontakt. Stirbt der letzte Zeuge dieser Beobachtung vorher, entfällt sie. Ein kurzes weißes Blinken der Uhr zeigt die Meldung auch ohne Ton. Im Koop getrennte Akten je Person, pro Welle nur ein Einsatz fürs ganze Team.
- Pro Gabelung die letzten sechs gemeldeten Durchgänge dieser Partie halten, nach drei Wellen ohne Beobachtung löschen. Schwelle mindestens drei Meldungen und mindestens zwei Drittel derselben Wahl. Für den Aufenthaltsort zählen getrennte Besuche von ≥5 s, für Nachladen getrennte Geräusche am selben Ort. Bei Gleichstand keine Vorhersage.
- Zwischen Wellen die häufigste qualifizierte Gewohnheit wählen, Gleichstand nach jüngster Meldung. Erst ab Welle 3, nie in einer Bosswelle. Die Entscheidung bleibt bis zur nächsten Pause fest. Höchstens drei bereits eingelaufene, gewöhnliche Untote, maximal ein Drittel des Wellenbudgets. Keine neuen Spawns, keine verschlossenen Wege, kein Gratiswissen über den Spieler.
- In der Schleuse hängt der Durchschlag neben der Stechuhr, später liegt das Original im Personalamt. Beispiel bei echten 4 von 5 Durchgängen „Rückweg Zentralwäsche · 4 von 5 · zwei Kräfte abgestellt“. Ein kleines geprägtes Wegsymbol zeigt den erwarteten Ort. Kein Menüzwang. Man fälscht die Akte durch sichtbare Scheinwege.

### Vier Taktiken, jede mit einer Schwachstelle
| Taktik | Auslöser und Einsatz | Was man erkennt und tun kann |
|---|---|---|
| Vorbesetzung | Häufiger Ausgang. Zwei gehen vorab zum nächsten Knoten 3–5 m dahinter, warten höchstens 6 s. | Schritte hinter dem Fenster, Schatten am Türspalt. Die andere Route bleibt schwächer besetzt. |
| Gegenlauf | Häufiger Ausgang an einer offenen Schleife. Einer verfolgt normal, zwei laufen die gelernte Runde rückwärts bis zur ersten Kreuzung. | Ein Arbeiter wendet sich sichtbar ab. Durch den Quergang wechseln oder hinter ihm herlaufen. |
| Ablösung | Wiederholter langer Aufenthalt. Einer rüttelt 2 s am örtlichen Metallgeländer, zwei nehmen den längeren offenen Seitenweg. | Das Rütteln bindet auch den Köder. Flankierer behalten Schritte, Atem und Schatten. Köder früh ausschalten oder Platz wechseln. |
| Hörposten | Wiederholtes Nachladen am selben Ort. Einer wartet maximal 6 s an der letzten Deckung. Erst ein neuer hörbarer Klick löst den Anmarsch aus. | Die Sohle scharrt beim Stehenbleiben. Nachladestart antäuschen und Waffe wechseln. |

**Der Schwarm lernt auch aus Irrtümern.** Ein Einsatz beginnt erst, wenn alle nötigen Körper auf dem Boden stehen und die Wege offen sind. Nach höchstens 12 s zurück zur Jagd. Direkte Begegnung unter 2 m oder Treffer löst den betroffenen Läufer sofort aus dem Plan. Keine Umleitung auf einen neuen, ungesehenen Spielerort.
Erfolg je Taktik und Ort, falls ein beauftragter Läufer während des Einsatzes den vorgesehenen Spieler binnen 1.5 m mit freier Sicht erreicht. Sonst Fehlschlag. Bei Wegsperre durch die Karte abbrechen, ohne Wertung. Schaden, Zeit und Ausweichen getrennt protokollieren. Ein erzwungener Umweg allein ist kein Sieg.
Unter passenden Plänen gewinnt der höchste Wert (Erfolge + 1) / (Versuche + 2) der letzten vier Einsätze je Plan und Ort. Gleichstand zugunsten des seltener versuchten Plans, dann Seed. Nach zwei Fehlschlägen in Folge dort zwei Wellen aussetzen. Kein geeigneter Plan bedeutet normale Jagd.
**Langsam bleibt langsam.** Die bisher bis 4.1 m/s steigende Grundgeschwindigkeit in src/sim/schleuse.ts ersetzen. 1.25 m/s in Welle 1, +0.08 je Welle bis 1.85, inklusive individueller Streuung maximal 2.0 m/s bei gewöhnlichen Untoten. Kein Tempoaufschlag beim Hinterhalt. Keine Tür und kein letzter Fluchtweg darf durch den Plan verriegelt werden.
**Abnahme:** Je 100 gepaarte Seeds mit gleicher Besetzung und Geschwindigkeit, gelernter Plan gegen zufälligen zulässigen Plan und reine Jagd. Gleiche Route trainieren, dann einmal beibehalten, einmal wechseln. Vorab Ziel ≥15 Prozentpunkte mehr Abfangkontakte als Zufall auf der Gewohnheitsroute und ≥15 Punkte weniger bei bewusstem Wechsel gegenüber Beibehalten. Kontakt durch einen beauftragten Läufer vor der Einsatzmeldung zählt als Fehler. Bei 100 % Kontakt oder Flucht in allen Gruppen ist der Versuch unbrauchbar.
Mindestens 6 von 8 ungebrieften Spielern sollen ihre beobachtete Gewohnheit benennen und einmal absichtlich eine Fehlprognose erzeugen. Falls sie nur „Die spawnen hinter mir“ sagen, ist der Schwarm gescheitert.

## 3 · Wer die Nachtschicht verlängerte
1. Auf Lenes Karte in Schleuse 1 stehen Arbeitsstunden nach ihrem Tod, darunter die Unterschrift von Betriebsleiterin Runa Veldern.
2. In Wohnung 6/12 findet man den abgelehnten Antrag der Fahrdienstleiterin Lene Auer auf Schlafzeit für alle 612 Beschäftigten.
3. Der Luftschreiber im Lungenwerk zeichnet beim Wechsel der Tore nach, wie das Wachmittel durch die Rückluft immer wieder in dieselben Schlafsäle gelangte.
4. Im Personalamt legt man das Sterberegister über den Lieferauftrag und sieht, dass Veldern nach den ersten Todesmeldungen persönlich nachbestellte und die Wegeprotokolle der Belegschaft zur Verfolgung von Störern freigab.
5. Als Lenes fehlende Unterschrift die 611 anderen ergänzt und man die letzte Heimfahrt freigibt, erlöschen alle Wohnungslichter bis auf ihres, das man selbst ausschalten muss.

## 4 · Trefferwirkung im Zombiemodus
Spielwerte für gewöhnliche Körper. Schaden, Streuung und Feuerrate der fünf Waffen zunächst unverändert lassen. Je Zelle stehen die Werte für nah / mittel / fern. Die Entfernungen gelten entlang der Flugbahn bis zum Treffer.
Stoß = zusätzliche Geschwindigkeit in Schussrichtung in m/s, über 0.16 s linear auf null. Taumeln = Dauer in ms mit 65 % weniger Vortrieb. Umwerfen = Chance in Prozent bei überlebtem Rumpftreffer. Abtrennen = Prozent bei tödlichem direktem Treffer auf Kopf oder Arm, ausschließlich optisch.

| Waffe | Grenzen in m | Stoß | Taumeln | Umwerfen | Abtrennen |
|---|---|---|---|---|---|
| Pistole | ≤5 / ≤12 / darüber | 0.24 / 0.15 / 0.08 | 80 / 55 / 30 | 0 / 0 / 0 | 3 / 1 / 0 |
| MP | ≤4 / ≤9 / darüber | 0.17 / 0.11 / 0.06 | 55 / 40 / 20 | 0 / 0 / 0 | 2 / 1 / 0 |
| Sturmgewehr | ≤8 / ≤28 / darüber | 0.62 / 0.43 / 0.25 | 140 / 100 / 70 | 6 / 3 / 1 | 16 / 9 / 4 |
| Pumpflinte, volle Garbe | ≤3 / ≤6 / darüber | 2.8 / 1.6 / 0.42 | 540 / 310 / 90 | 100 / 45 / 3 | 80 / 38 / 5 |
| Repetiergewehr | ≤10 / ≤40 / darüber | 1.35 / 1.2 / 0.92 | 270 / 240 / 180 | 48 / 40 / 25 | 72 / 65 / 46 |

- In src/sim/player.ts erst alle neun Bahnen gegen denselben Zustand auswerten. Pro Schuss und Ziel Trefferzahl, Zonen und Schwerpunkt sammeln, dann Schaden und Reaktion einmal anwenden. Sonst verändert ein früher tödlicher Treffer die restliche Garbe. In src/sim/horde.ts bisherige pauschale Abbremsung ersetzen.
- Schrot skaliert alle vier Werte mit min(1, Trefferzahl/6), unter drei Treffern kein Umwerfen. Für Abtrennung mindestens drei Treffer am selben betroffenen Teil. Ab 15 m nur 25 % des Fernwerts. Bei ≥6 Rumpftreffern bis 3 m bricht der Angriff sofort ab und der Überlebende fällt sicher, sofern er nicht gerade aufsteht.
- Bei der Pumpflinte gilt für den sicheren Sturz die Zahl der Rumpftreffer, für den Stoß die Gesamtzahl. Bei weniger als sechs Rumpftreffern ist die Sturzchance auf 50 % begrenzt. Die Flinte stoppt den Schritt, knickt die Knie ein und dreht die getroffene Schulter weg. Selbst 2.8 m/s Zusatzstoß ergeben nur rund 22 cm freien Versatz. Beim Gewehr dreht vor allem der getroffene Körperteil. Beim Tod gehen Laufgeschwindigkeit und Trefferpunkt in den Fall ein. Keine Leiche fliegt rückwärts durch den Raum.
- Stoß je Ziel höchstens 2.8 m/s, Taumeln erneuert frühestens nach 0.35 s. Sturz 0.45 s, Boden 0.55 s, Aufstehen 0.8 s, danach 3 s sturzfest. Bewegung und Trefferzonen folgen dem Körper. Keine Angriffe am Boden. Während des Sprungs nur sichtbare Reaktion bis zur Landung. Boss behält eigene Regeln.
- Würfe aus Partieseed, Schuss-ID und Ziel-ID, getrennt von Streuung und Spawnfolge. Blut aus verändert weder Schaden noch Reaktion. Gegenprobe jeweils derselbe Läufer vor der Wand, unmittelbar nach dem Sprint des Spielers und quer zur Schussrichtung.

## 5 · Waffen der Werkswache
Die internen IDs bleiben für Spielstände, Eingaben und Telemetrie erhalten. Hersteller und Modelle sind Wortschöpfungen für diese Welt, ohne reale Logos. Vor öffentlicher Vermarktung auf Namenskollisionen prüfen.
Verschraubte, cremefarbene Emailletafel. Die echte Waffe sitzt auf zwei passenden Stahlhaken mit Kontaktschatten und seitlicher Lichtkante. Darunter Hersteller klein, Modell groß, eine Zeile für Bedienung und Kapazität. Bedienhinweis mit Preis nur in Reichweite. Werkstattstempel und handschriftliche Inventarnummer an der Unterkante.

| ID | Hersteller | Modell auf der Tafel | Zeile darunter |
|---|---|---|---|
| amts58 | Veldrath Feinmechanik | P 58 | Dienstpistole · Einzelfeuer · 12 Patronen |
| kurz9 | Veldrath Feinmechanik | M 62 K | Maschinenpistole · Dauerfeuer · 32 Patronen |
| regel76 | Kesselgrat-Werke | G 76 | Sturmgewehr · Dauerfeuer · 30 Patronen |
| kahl12 | Brannweid Apparatebau | R 12 | Vorderschaftrepetierer · 6 Patronen · einzeln laden |
| fern8 | Kesselgrat-Werke | Z 68 | Präzisionsgewehr · Repetierer · 5 Patronen |

Bei Besitz „Reserve auffüllen · M 62 K · 450 Marken“, bei vollem Vorrat „Reserve voll“. Bei Waffentausch die abgegebene Waffe nennen. Am Pistolenautomaten nur das Patronenfach zeigen. Auf dem Schießstand alle fünf Tafeln, in der Schleuse dieselbe Verteilung wie bisher.
Weitere Modelle aus der Bunkerstadt erst nach dem Vergleich der fünf. Zuerst eine echte Lücke schließen, etwa Unterhebelgewehr für enge Reihen. Prototypnamen vor Einbau in dieselbe Herstellerlogik übersetzen.

## 6 · Fünf Türen, die man auch ohne Text versteht
Alle Maße sind lichte Öffnungen im bestehenden Plan. Die Öffnungsmechanik muss vor dem Kauf zu erkennen sein. Stahlzarge, Aufhängung, Dichtung, benutzter Griff, Schattenfuge und freie Ablage für das bewegte Blatt. Oberhalb der Tür bis zur Decke ein fester Sturz. Sichtglas schützt vor Kugeln. Offene Türblätter ragen nie in die Laufspur.

| Weg | Türbild und Bewegung | Was neugierig macht | Preis im Nahhinweis |
|---|---|---|---|
| Süd · 2 m | Abgegriffene graue Brandschutztür, zwei Flügel mit Druckstangen. Schlägt in seitliche Wandnischen, Schließer zischt. | Unter der Tür zittert der Lichtreflex einer Pfütze im Pumpengang. | 750 |
| Nord · 2 m | Petrolfarbene Leitwartentür mit zwei hohen Drahtglasscheiben, Elektrosummer und sichtbarem Riegel. Beide Flügel klappen in Nischen. | Durchs Glas sieht man das Pult und die gegenüberliegende Halle. Ohne Strom hängt die Falle unten. | 500 nach Strom |
| AB · 2 m | Elfenbeinfarbene Küchenpendeltür mit runden Bullaugen, blanken Stoßblechen auf Wagenhöhe und Fettspuren am Rahmen. Öffnet nach innen und rastet ein. | Ein vereinsamtes Tablett fährt unter einer warmen Lampe vorbei. | 850 nach Strom |
| AC · 2 m | Blaugraue schwere Schiebetür mit oberer Laufschiene, Griffmuschel und eingelassenem Schauglas. Zwei Hälften rollen in Wandtaschen. | Ein nasses Laken wischt am Glas entlang und gibt für einen Moment die zweite Mangel frei. | 1050 nach Strom |
| BC · 2.4 m | Zweiteilige Edelstahltür für Transportwagen mit geripptem Gummischutz und langen Sichtschlitzen. Kette zieht sie seitlich auseinander. | Warmes und kaltes Licht treffen sich auf demselben zerkratzten Boden. Die andere Seite bleibt vor dem Kauf erkennbar. | 650 |

Keine Wandpreise. Bis 1.5 m vor der sichtbaren Türfläche und Blick innerhalb ±35° erscheint „Kantine öffnen · 850 Marken“ neben dem Griff. Fehlende Voraussetzung vor Preis anzeigen. Halten darf keine Folgetür kaufen. Ein Kauf fürs Team, sofort quittieren. In 0.8 s vollständig öffnen, dann Kollision, Sicht und Navigation gemeinsam freigeben. Bewegte Flügel erhalten keine Treffer- oder Quetschwirkung. Diese Öffnungszeit ersetzt die Sofortöffnung im Bauplan.
Grundriss in A vor Türeinbau prüfen. Nischen und Taschen außerhalb der lichten Breite ausarbeiten. An der Nordtür und am AB-Abzweig müssen beide Kaufwinkel auf die jeweilige Fläche zeigen. Öffnen von beiden Seiten, auch bei gleichzeitigem Kauf, im Koop testen.

## 7 · Drei spielbare Baupakete
**Die Grenze bleibt.** B und C brauchen ihre erste richtige Runde, bevor D, Vergünstigungen oder zusätzliche Waffen dazukommen. Olivers Prioritäten ändern die Reihenfolge innerhalb dieser Grenze. Jede Ausbaustufe bleibt als eigenständiger Teststand spielbar.

### Paket 1 · Ein Körper in der Schleuse
- Claude baut die fünf Trefferprofile, nachvollziehbare Sturz- und Aufstehphasen, Waffenhalter und Süd-/Nordtür. Für den Klang zuerst einen trockenen Nahraum und einen halligen Gang mischen. Schlag, Verschluss und Raumantwort müssen auch bei rascher Folge getrennt bleiben.
- Jeder Mensch bekommt beim ersten Auftreten eine feste Stimme aus mindestens vier weiblichen und vier männlichen Grundstimmen mit eigener Atemlänge, Rauheit, Artikulation und Schrittfolge. Verletzung am Kiefer dämpft Konsonanten, schwer verletzter Hals lässt Atem statt Rufen übrig. Ohne Kopf keine Stimme. Das Warnsignal vor dem Schlag bleibt als Fußaufsatz und Kleidung hörbar, auch bei ausgeschaltetem Blut.
- Körper und Stimme teilen eine Biografie. Eine ältere Schneiderin zieht das rechte Bein nach, trägt eine selbst geflickte Tasche, hält beim Anstehen die Hand darauf und atmet nach jedem zweiten Schritt aus. Drei solche Kombinationen pro Ausgabe bauen, bevor Zufallsfarben hinzukommen.
- Ich baue auf einem Prüfbranch identische Schussversuche bei 2, 6 und 15 m, prüfe Mehrfachtreffer, Angriffsabbrüche, Aufstehen, Kollisionen an Wänden und gleiche Simulation mit und ohne Blut. Die zuletzt gemeldeten Ausfallkorrekturen prüfe ich vor der Abnahme erneut.
- Oliver spielt die Schleuse und hört die drei Entfernungen ohne Waffenanzeige. Ziel sind vier von fünf erkennbare Waffen und ein sofort spürbarer Unterschied zwischen Einzelkugel, Garbe und Gewehr. Kein Einfluss auf die bisherigen PvP-Werte.

### Paket 2 · Eine Runde durch B und C
- Claude baut AB, AC, BC, Uhren 05–08 und beide lokalen Schleifen. Zuerst die beiden 16 × 14 m großen Kerne aus dem Bauplan, dazu je eine begehbare 6 × 8 m Arbeitsbucht mit zwei getrennten Zugängen. B erhält eine Spülküche mit Tablettbahn, C eine Sortierstraße hinter halbhohen Wäschewagen. Keine Zulaufgeometrie überbauen. Jeder neue Quadratmeter braucht eine Blickachse, eine Entscheidung oder eine Spur von Leben.
- In B laufen die Essenmarken bis 612 weiter. In C kommt Lenes Mantel mit dem eingestickten Kürzel 6/12 zum zweiten Mal aus der Wäsche. In A kann man Velderns Unterschrift damit verbinden. Schon dieser Stand erzählt, dass hier niemand mehr nach Hause geht.
- Optik zuerst an einem einzigen Blick durch BC abnehmen. Gebackenes indirektes Licht, Kontakt unter Füßen und Möbeln, ein bewegter Schatten am Türglas, gerichtete Glanzspuren auf nassen Fliesen, dünner Dampf im Gegenlicht. Reflexionen nur an lesbaren Materialwechseln. Niedrig behält die Silhouetten und denselben Lichtcode. Keine pauschale Unschärfe.
- Ich liefere vor Rohbau die kollisionsgeprüften Buchtmaße, teste beide Kaufreihenfolgen, alle acht Türzustände, Abkürzungen und Dauerplätze. Claude misst auf echter GPU bei Bewegung, geöffnetem BC und voller Belegung. Ich vergleiche feste Bilder auf drei Qualitätsstufen.
- Oliver und sieben weitere Erstspieler suchen ohne Marker den Rückweg. Sechs sollen sich nach einer Runde orientieren und mindestens einen freiwilligen zweiten Besuch begründen. Wenn das misslingt, ändern wir Sichtachsen und Wege vor dem Schwarm.

### Paket 3 · Der erste falsche Akteneintrag
- Ich implementiere das deterministische Gedächtnis, den Planvergleich und die gepaarten Versuche isoliert auf einem eigenen Branch. Claude verbindet die Beobachtungen mit Sicht, Schall, Wegfindung, Animation und dem echten Drucker. Gemeinsame Schnittstelle vorab mit Seed, Tick, Zeugen-ID, Spieler-ID, Knoten und Ereignisart festhalten.
- Zuerst Vorbesetzung und Gegenlauf, dann Ablösung und Hörposten einzeln zuschalten. Identische Wellen mit deaktiviertem Lernen erhalten. Der Schwarm muss sich auch ohne neue Modelle, mehr Lebenspunkte oder höhere Geschwindigkeit erkennen lassen.
- Oliver bekommt keine Taktikliste. Nach der Partie fragen wir, wann er sich beobachtet fühlte und wie er die Toten getäuscht hat. Erst nach Weg- und Lernabnahme entscheiden wir gemeinsam über Bahnhof, weitere Waffen und den Ausbau der 612.

**Mein stärkster Zweifel:** Ein Drucker kann überzeugend behaupten, dass das Spiel lernt, während der Spieler draußen nur zufällig auf Gegner trifft. Darum muss der sichtbar misslungene Hinterhalt auch bei abgedeckter Akte funktionieren.
