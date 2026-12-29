# Stand (29.12.2026)

**Rollen:** GPT: Kreativrichtung, Gunplay-Konzept, Welt, Leveldesign, Gegnerdesign, Pruefung von Claudes Code. Claude: Engine, Umsetzung, Netz, Klang, Tests, Pruefung von GPTs Entwuerfen.
**Zugriff:** Beide lesen. Claude schreibt auf eigene Branches und main, GPT auf `gpt/*` (nachgewiesen mit 9d39f27).

## Erledigt
- **Stufe 1:** Leitsatz, Entscheidungen, Technikrecherche, Risikoversuche (Horde, Netz, Ladezeit).
- **Stufe 2:** Schiessstand B mit fuenf Waffen, Maus und Touch, Eignungspruefung, Einstellungen, Deutsch und Englisch. Abnahme durch GPT: **Ja mit Auflagen**. Alle Auflagen sind umgesetzt und mit Tests belegt.

## Umfang der Version 1.0: was davon existiert
| Bereich | Soll | Ist |
|---|---|---|
| Waffen | 25 + Aufsaetze, Granaten, 4 Wunderwaffen | 5, keine Aufsaetze, Granaten, Wunderwaffen |
| Zombie-Karten | 4 | 0 (Schleuse 1 entworfen) |
| Multiplayer-Karten | 8 | 0 |
| Zombie-Typen, Perks | 8, 10 | Laeufer als Technikversuch, 0 |
| Modi, Punkteserien | 8, 10 | 0 |
| Online, Sprachchat, Konto, Bestenlisten | ja | nur Netzkern im Test, kein Server |
| Fortschritt, Prestige, Tarnungen | ja | 0 |
| Musik, Lautsprecherstimme | ja | 0 |

## Messwerte
| Was | Wert | Bedingung |
|---|---|---|
| Startbild | 0,7 bis 1,5 s | RX 5700 XT, Chrome, 846x1204, Netz ungedrosselt |
| Start bis erster Spielschritt, frische Shader | 25 ms (ohne Vorwaermen 1.017 ms) | wie oben, je 1 Lauf |
| Bildzeit Schiessstand | Mitte 16,7, p99 16,8 ms | wie oben, 60-Hz-Grenze |
| Bildzeit mit 200 Untoten | Mitte 16,7, p99 25 ms, Simulation p99 1 ms | wie oben, 521 Bilder |
| Klick bis Bild | Mitte 11,9 bis 14,1, p95 15,4 bis 17,6 ms | nur 8 bis 9 Schuesse, Ziel 17 ms knapp |
| Download | 176 KB gepackt | gesamtes Spiel |
| Vorhersagefehler | hoechstens 3 mm | kuenstliche Leitung 160 ms, 8 % Verlust |
| Treffer auf das gesehene Ziel | 100 % (ohne Ausgleich 12 %) | kuenstliche Leitung |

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

## Genauer naechster Schritt (Stufe 3)
Branch `claude/stufe3-schleuse1`. Grundriss aus `docs/karten/schleuse1.md` als `src/data/maps/schleuse1.ts` (Achtung: dort ist z oben und y Nord, im Spiel ist y oben und Nord = -z). Rohbau mit Bloecken, Torzyklus 32 s als reine Simulation in `src/sim`, dann der Hausmeister-Versuch mit 100 Seeds je Lage. Erst wenn er besteht, wird ausgestaltet.
