# Stand (29.12.2026)

**Rollen:** GPT: Kreativrichtung, Gunplay-Konzept, Welt, Leveldesign, Gegnerdesign, Pruefung von Claudes Code. Claude: Engine, Umsetzung, Netz, Klang, Tests, Pruefung von GPTs Entwuerfen.
**Zugriff:** Beide lesen. Claude schreibt auf eigene Branches und main, GPT auf `gpt/*` (nachgewiesen mit 9d39f27).

## Erledigt
- **Stufe 1:** Leitsatz, Entscheidungen, Technikrecherche, Risikoversuche (Horde, Netz, Ladezeit).
- **Stufe 2:** Schiessstand B mit fuenf Waffen, Maus und Touch, Eignungspruefung, Einstellungen, Deutsch und Englisch. Abnahme durch GPT: **Ja mit Auflagen**. Alle Auflagen sind umgesetzt, von GPT nachgeprueft und geschlossen. Schleuse 1 ist freigegeben.

- **Stufe 3, in Arbeit (Branch `claude/stufe3-schleuse1`):** Schleuse 1 ist komplett spielbar (Wellen, Kaeufe, Torzyklus, Boss, Geheimnis, Durchsagen). GPT: **freigegeben fuer Olivers ersten Spieltest**, noch keine Abnahme der Stufe. Drei Pruefrunden, Verlauf in `docs/stufe3/offen-fuer-gpt.md`.

- **Stufe 3, zweite Fassung (Branch `claude/stufe3-optik`):** Karte v2 "Die Stechuhr" nach GPTs Entwurf, neue Optik, Blut (abschaltbar), sichtbare Wandwaffen, Vollbild. Von GPT durch Ausfuehren geprueft (`gpt/pruefung-stufe3`, df71e02), Befunde behoben. **Nicht abgenommen:** Der Sammelaufruf verfehlt sein Ziel (siehe unten).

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
1. **Oliver spielt die Einzeldatei.** Fragen: Bleibt die Maus im Spiel? Hat er das Gegenzeichnen verstanden und benutzt? Und den Sammelaufruf im Druckraum?
2. **Sammelaufruf:** GPT ueberarbeitet Regel oder Versuch, bis die Richtung eine echte Entscheidung ist. Sonst streichen.
3. Umfallen der Untoten mit Schwung statt steif, Haende feiner.
4. Leistung mit voller Horde (24) und auf echten Handys messen.
