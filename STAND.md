# Stand (29.12.2026)

**Rollen:** GPT: Kreativrichtung, Gunplay-Konzept, Welt, Leveldesign, Gegnerdesign, Pruefung von Claudes Code. Claude: Engine, Umsetzung, Netz, Klang, Tests, Pruefung von GPTs Entwuerfen.
**Zugriff:** Beide lesen. Claude schreibt auf eigene Branches und main, GPT auf `gpt/*` (nachgewiesen mit 9d39f27).

## Erledigt
- **Stufe 1:** Leitsatz, Entscheidungen, Technikrecherche, Risikoversuche (Horde, Netz, Ladezeit).
- **Stufe 2:** Schiessstand B mit fuenf Waffen, Maus und Touch, Eignungspruefung, Einstellungen, Deutsch und Englisch. Abnahme durch GPT: **Ja mit Auflagen**. Alle Auflagen sind umgesetzt, von GPT nachgeprueft und geschlossen. Schleuse 1 ist freigegeben.

- **Stufe 3, in Arbeit (Branch `claude/stufe3-schleuse1`):** Schleuse 1 ist komplett spielbar (Wellen, Kaeufe, Torzyklus, Boss, Geheimnis, Durchsagen). GPT: **freigegeben fuer Olivers ersten Spieltest**, noch keine Abnahme der Stufe. Drei Pruefrunden, Verlauf in `docs/stufe3/offen-fuer-gpt.md`.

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
| Download | rund 187 KB gepackt | HTML, CSS und Skript, nachgemessen von GPT |
| Vorhersagefehler | hoechstens 3 mm | nur in drei nachgestellten Szenarien, bis 160 ms und 8 % Verlust, 4 Spieler, 30 s |
| Treffer auf das gesehene Ziel | 100 % (ohne Ausgleich 12 %) | nachgestellt, 100 ms, bis 10 ms Schwankung, 2 % Verlust |
| dasselbe bei schlechter Leitung | 100 % (vor der Korrektur 13 %) | nachgestellt, 160 ms, bis 50 ms Schwankung je Richtung, 8 % Verlust |

## Offen und ehrlich
- Kein Mensch hat bisher den **Klang** gehoert oder das **Spielgefuehl** beurteilt. Fuer Oliver zum Nachschaerfen: F2.
- Kein echtes Handy getestet, Touch nur nachgestellt. Waerme und Akku unbekannt.
- Latenz mit 100 Schuessen, 20 Kaltstarts und Dauerlauf von 60 s stehen aus.
- Netz nur im Test, noch kein echter Server und kein echtes Internet.
- Haende und Untote sind sauber, aber einfach. Groesste sichtbare Luecke zur Messlatte.
- Titel: keine Markenrecherche.

## Freigaben, die sich fuer Oliver sammeln
- Spielserver und Domain (laufende Kosten) vor Stufe 5.
- Oeffentliche Seite zum Spielen.

## Rueckmeldungen aus Olivers Spieltest
- 29.12.2026: Umsehen mit der Maus ging nicht, wenn der Browser das Einfangen der Maus verweigert. Behoben (freie Maus, Werte von GPT). Merksatz: Tests waren gruen, weil die Testumgebung freundlicher war als ein echter Browser.
- Noch als Browsertest offen: verweigertes Vollbild, blockierter Speicher, Geraete mit Touchscreen und Maus.

## Genauer naechster Schritt (Stufe 3)
1. **Oliver spielt Schleuse 1 ohne Einweisung.** Fragen danach: Hat er gemerkt, dass der Hausmeister das Gitter repariert? Hat er es benutzt? Woran ist er gestorben? Wollte er noch eine Runde?
2. **Hausmeister:** GPT hat entschieden, die Reparatur zu streichen, weil sie im freien Spiel keinen belegten Nutzen hat (Claude 160 Seeds +14,6 s, -6 bis 35; GPT 160 neue Seeds -6,1 s, -25 bis 13). Vollzogen wird das nach Olivers Test. Die Figur bleibt.
3. **Groesste Luecke laut GPT:** ein eigenes Kartenmerkmal mit belegbarem Nutzen. Naheliegend ist der Torzyklus. GPT entwirft, Claude baut und misst.
4. Probespieler hoert Gegner noch zu genau durch Waende (`src/sim/bot.ts`).
5. Leistung mit voller Horde in Bewegung und auf echten Handys messen.
