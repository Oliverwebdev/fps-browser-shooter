# DAUERDIENST · Spielregeln

> Du lernst die Regeln eines Bunkers, der niemals aufhört zu arbeiten, und benutzt sie gegen ihn.

**Jede Waffe muss schon in einem leeren Raum Spaß machen.** Erst den Schießstand abnehmen, dann [Schleuse 1](docs/karten/schleuse1.md) bauen.

## Was hier passiert ist

Im Kalten Krieg zog eine ganze Stadt unter die Alpen. Die Verwaltung ließ ein Wachmittel in die Lüftung dosieren. Als die ersten Toten weiterarbeiteten, unterschrieb die Leitung die nächste Lieferung. Seither läuft dieselbe Schicht. Die Beschäftigten verfolgen Eindringlinge und erledigen weiter ihre Aufgaben. Die Wehrübungen wählen noch immer eine Ablösung aus.

Der Spieler entdeckt den Zusammenhang selbst. In der Schleuse hängt eine Stempelkarte mit Arbeitszeiten **nach** dem aufgedruckten Sterbedatum. Pro Ort eine Spur privaten Lebens, etwa ein mit Bleistift gemessener Kinderwuchs am Türrahmen. Keine erklärende Kamerafahrt.

## Ton und Bild

- Die Verwaltung findet sich selbst niemals lustig. Freundliche, sachliche Stimme, normale Lautstärke. „Der Antrag auf Ablösung wurde an Ihren Nachfolger weitergeleitet.“ Keine Sprüche auf Waffen, keine kommentierten Kills.
- Höchstens eine ironische Ansage pro 180 s, keine Wiederholung im Lauf. Bei Gefahr verwerfen. Funktionssignale wiederholen sich verlässlich, mit eigenem Klang und sichtbarem Gegenstück. Ansagen in DE/EN untertiteln.
- Warmer Sichtbeton #817E72, Emaille #E9E1C9, Tiefschwarz #191E20. Handbreites Band auf 1,4 m Höhe führt durch jeden Trakt. Schleuse petrol #176463, Bad türkis #43BEB3, Bahn ocker #D59435, Verwaltung pflaume #70465F. Schablonenziffern, verschraubte Tafeln und mechanische Zeiger.
- Offener Weg = durchgehender weißer Pfeil, Bewegung = blinkende gelbe Winkel #FFCA45, gesperrt = rotes Kreuz #FF5848. In Graustufen prüfen. Im Dunkeln helle Wandflächen hinter Gegnern halten. Silhouette und Werkzeug müssen auf 12 m ohne HUD erkennbar sein.

## Schießstand B · Abnahmeziele, noch keine Ergebnisse

Werte als Daten, Varianten über F2. Je Waffe, Gerät und Eingabe getrennt messen. Fester Simulationsschritt, identische Eingaben und Seeds bei 30/60/120 Render-fps. Reales Handy und Emulation getrennt ausweisen.

| Prüfung | Bestehensgrenze |
|---|---|
| Kaltstart | 20 Starts ohne Cache je Profil, p95 vom Seitenaufruf bis zum ersten per Testeingabe ausgelösten sichtbaren Schuss <5 s, Ziel 3 s. Gerät, Browser, Netz und Auflösung protokollieren. |
| Reaktion | Je 100 Schüsse, p95 Eingabeereignis bis Abgabe des ersten Frames mit Rückstoß ≤17 ms am PC, ≤34 ms am Handy. Keine Aussage über Displaylatenz. 60 s Dauerlauf, Ziel 120/60 fps, p99 Framezeit ≤16,7/33,4 ms. |
| Bewegung | Gehen 4,5 m/s, Sprint 6,5 m/s, diagonal höchstens +1 %. Aus vollem Gehen nach Loslassen ≤0,20 m Nachlauf. Richtungswechsel auch während Nachladen. |
| Anschlag | Eingabe bis 95 % Zoomweg. Pistole/MP 120–180 ms, Sturmgewehr 190–230 ms, Schrot 200–245 ms, schwere oder Zielfernrohrwaffen 280–380 ms. Aus Sprint bis Schuss ≤200 ms für leichte Waffen. |
| Präzision | Ruhend, voll angelegt, ohne Hilfe. 30 erste Einzelschüsse auf 25 m jeweils ≤2 cm vom Zielpunkt, bei Schrot gilt die Kegelachse. Nach 450 ms Feuerpause Restversatz ≤0,1°. |
| Rückstoß | Zehn identische Feuerfolgen ohne Gegenlenken. Bei gleicher Simulationszeit Trefferpositionen je Seed über alle Bildraten ≤1 cm Abweichung auf 25 m. Bei Automatik muss erlerntes Gegenlenken die mittlere Abweichung der ersten 10 Treffer um ≥30 % senken. |
| Treffer | Lokal im ersten Frame nach Trefferentscheid Marker und Audio starten. Kopf, Körper und Abschuss auch einzeln mit Ton aus bzw. Bild aus unterscheidbar. Online Abschuss erst nach Serverbestätigung. |
| Nachladen | Munition genau beim sichtbaren Einsetzen übertragen, Abweichung ≤1 Simulationsschritt. Wechsel je einen Tick davor und danach sowie bei leerer Waffe prüfen. Keine doppelte oder verlorene Patrone. |
| Touch | Bei 360 CSS-px kurzer Seite mit zwei Daumen gleichzeitig laufen, zielen und feuern können, auch ohne Autofeuer. Tasten ≥48 CSS-px ab Werk, verschiebbar und skalierbar. Hilfe optional, nie durch Deckung. |

Für jede der fünf Waffen bei 5/15/30 m gegen 100 LP Körper- und Kopftreffer, Zeit ab erstem Schuss bis Abschuss und Fehlschusskosten erfassen. Jede braucht eine Situation, in der sie gewinnt, und eine, in der sie verliert. Anschließend zwei Varianten je Waffe blind in wechselnder Reihenfolge spielen lassen. Prüfer nennen ohne HUD Waffe, Trefferart und Grund ihrer Präferenz. Messwerte allein nehmen das Spielgefühl nicht ab.
