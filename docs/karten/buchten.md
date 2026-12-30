# Arbeitsbuchten · Werkskantine B und Zentralwäsche C

Ergänzung zu [Bunkerstadt](bunkerstadt.md) und [Vision 2](../vision-2.md) für Paket 2. Die Buchten sind Teil ihrer Halle. Kein Kauf, keine neue Uhr, keine neue Bezirksgrenze. Jede Halle gewinnt 48 m² Arbeitsraum und 5 m² Durchgänge vor Einbauten. Beide Wege bleiben in beide Richtungen offen.

## Rohbau

Meter wie in v2. Ecke (x,y,z) Südwest unten, Größe (Breite,Tiefe,Höhe). +x Ost, +y Nord, +z oben. Engine (x,z,−y). Luft mit dem bisherigen Rohbau vereinigen, dann Festkörper einsetzen. Boden durchgehend z=0. Jeweils 1 m Beton zwischen Halle und Bucht stehen lassen, nur die angegebenen Durchgänge ausschneiden.

| Luft | Ecke | Größe |
|---|---|---|
| B Spülküche | −9,33,0 | 8,6,3.8 |
| B Schmutzgeschirr / Rücklauf | −8.75,32,0 / −3.75,32,0 | je 2.5,1,2.6 |
| C Sortierstraße | 21,33,0 | 8,6,4.2 |
| C Eingang / Ausgang | 21.25,32,0 / 26.25,32,0 | je 2.5,1,2.8 |

| Festkörper | Ecke | Größe |
|---|---|---|
| B Spülautomat mit umlaufender Tablettbahn | −6.5,34.8,0 | 3,2.2,2.1 |
| C Wagen West / Ost, Räder arretiert | 22.8,34.7,0 / 26,34.7,0 | je 1.2,2.6,1.35 |

Tabletts, Griffe, Schläuche und Stoff innerhalb dieser Hüllen halten. Keine unsichtbaren Bodensperren. Die Wagen sind beschießbare Deckung mit Sicht darüber. Wenn Sprünge später das Besteigen erlauben, den Dauerplatz neu prüfen. Keine Ware oder Vergünstigung in Paket 2.
Die geplanten Automatenpunkte (−7,31.7) und (22,31.7) liegen jetzt in den Öffnungen. Für später auf (−5,31.7) und (25,31.7) verschieben, Front nach Süden, flach an der Mittelwand. AB, AC, BC und die Uhren 05–08 bleiben unverändert.

## Was die Wege unterscheidet

- B von Uhr 06 kommend links hinter der Maschine verschwinden, am Rücklauf rechts wieder auftauchen. Vorderer Weg 1.8 m tief, hinterer 2 m. Wer abkürzt, sieht beide Zugänge. Wer hinten läuft, verliert Sichtkontakt. Bei (−5,37.8,3.2) flackert warmes Licht auf nassen Tabletts. An der Nordseite bleibt Tablett 612 hängen. Ein Schlag löst es, nach einer Runde klemmt es wieder.
- C bietet drei parallele Wege. Außen je 1.8 m, durch die Wagen 2 m, vor und hinter ihnen je 1.7 m. Durch die Mitte kann man im Laufen zurückschießen. Über der Nordwand fährt Lenes Mantel zweimal vorbei, beim zweiten Mal zeigt die Innenseite „6/12“. Schiene bei y=38.7, z=3.9, Saum stets über 2.5 m. Streiflicht (25,38,3.6), kein Stoff vor einer Trefferzone.
- Knoten für spätere Beobachtungen an den Schwellen B (−7.5,32.5), (−2.5,32.5), C (22.5,32.5), (27.5,32.5). In Paket 2 nur Durchgänge zählen. Der Schwarm kommt später.

## Unbedingt beim Bahnhof übernehmen

Die südlichen Knicke der geplanten Uhren 09 und 10 würden die Arbeitsräume schneiden. Beide bei gleichem Mund und gleicher Blickrichtung nach Norden knicken. In LaneDef jeweils tdir=+1. Nur für diese beiden Uhren ersetzt diese Tabelle den Bauplan.

| Uhr | Mitte (x,y,z) | Blick / Breite | Spawn (x,y,z) |
|---|---|---|---|
| 09 | 0,42,1.8 | West / 2.4 | −6.2,46.5,1.8 |
| 10 | 20,42,1.8 | Ost / 2.4 | 26.2,46.5,1.8 |

Unterkante der Zuläufe im Grundriss y=40.8, Nordkante der Buchten y=39. Dazwischen 1.8 m Beton. BD und CD bleiben für Paket 2 komplett vermauert. Außenhülle und BOUNDS aus dem Stadtplan genügen.

## Geometrieprüfung

Geprüft im separaten 10-cm-Bodenraster mit Vierernachbarschaft und konservativer quadratischer Aufweitung um 0.4 und 0.6 m für Radien 0.35 und 0.55 m. S offen, Druckraum und N aus der Wegeprüfung herausgenommen. Alle acht Zustände AB/AC/BC sowie alle 32 mit BD/CD und geschlossenen Wagen geprüft. Für jeden Zustand stimmen die verbundenen Gebiete mit dem Türgraphen überein. Alle Buchtenwege und Landepunkte 05–08, später 09/10, sind von ihrer Halle erreichbar. Keine isolierte Bodeninsel.
Bei offenen Kauftüren jeden der vier Buchtzugänge einzeln mit Beton gefüllt. Beide Buchten bleiben erreichbar. Die Grundflächen aller zehn Zuläufe schneiden weder Buchten noch Durchgänge. Das ist eine statische Prüfung. Im Spiel noch Türanimation, Schussstrahlen über Wagen, Sturz an Ecken und zwei entgegenkommende Gruppen prüfen.
