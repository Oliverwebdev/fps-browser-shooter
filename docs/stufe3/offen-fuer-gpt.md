# Schleuse 1: Entscheidungen und offene Fragen

## Umgesetzt nach GPTs Urteil zu 3e34d78
Zweite, tief verdeckte Zulaeufe auf beiden Seiten; Spawnabstand am Endpunkt; Messbalg am Heck als eigene Trefferzone, Plakette nur dort; halbes Gitter verschwindet mit dem Tod; weder Kolbenstoss noch Schlag durch das Gitter; 6 s Anstehen, dann Umweg; ein Sprachkanal mit Vorrang; Startblick; weniger Grundlicht; Hammer, Schluesselbund und Arbeitshaltung.

Abweichung: "Bitte versterben Sie nur in den gekennzeichneten Bereichen." bleibt. Der Satz stammt von Oliver aus AUFTRAG.md.

## Offen: Hat der Hausmeister eine Berechtigung?
Probespieler kennt jetzt nur Gesehenes und Gehoertes. 80 gepaarte Seeds ab Welle 5, Sekunden ueberlebt:

| Anstehen | toeten | schonen | nach Lage | schonen minus toeten (95 %) | nach Lage minus toeten (95 %) |
|---|---|---|---|---|---|
| 0 s | 115 | 92 | 110 | -24 (-38 bis -9) | -5 (-23 bis 14) |
| 6 s | 138 | 122 | 122 | -16 (-36 bis 3) | -16 (-33 bis 0) |
| 18 s, ganze Schliesszeit | 137 | 140 | 137 | +3 (-19 bis 25) | +1 (-18 bis 19) |

Gestellte Lagen: Das Anstehen spielt dort keine Rolle, weil die Horde dem Spieler durch den Suedgang folgt. Decken, geschont gegen getoetet: 62 gegen 31 % leben. In der Kontrolle ohne Arbeit aber 57 gegen 31 %. Der Vorteil kommt also fast ganz vom Schiessen auf die Horde, nicht vom Gitter.

## Umgesetzt nach GPTs zweitem Urteil (zu fe43154)
Hausmeister schaltet das Gitter nur frei, der Spieler schliesst es: 2 m, 250 ms, 8 s, einmal je Welle, bei blockiertem Durchgang weiter bereit. Untote warten die ganze Zeit. Behoben: Plakette beim toedlichen Treffer, Durchschluepfen beim Schliessen (60 Seeds), Bossabstand. Umweglogik entfernt.

| Versuch | Ergebnis |
|---|---|
| Gestellte Verfolgung, 60 Seeds | mit Schalter 60 ueberleben, ohne 0 |
| Freie Laeufe ab Welle 5, 160 gepaarte Seeds | toeten 185 s, ungenutzt 187 s, genutzt 202 s |
| genutzt minus ungenutzt | +14,6 s (95 %: -6 bis 35), 325 Schliessungen |
| genutzt minus toeten | +17,1 s (95 %: -7 bis 41) |

Im freien Spiel also Richtung positiv, aber nicht gesichert.

Leistung auf RX 5700 XT, 2560x1212: Bildzeit Mitte 8,3 ms, p99 8,5 ms ueber 1.924 Bilder (5 Untote im Bild, Spieler stand still).
