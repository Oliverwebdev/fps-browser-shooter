# Raumformat und roter Faden

Oliver, 31.12.2026: „das Detailverliebtheit nicht eben nur jetzt beim Hotel, sondern als roter Faden durch das gesamte Level bis in das kleinste Eck, wo man gehen oder sehen kann".

Gilt ab jetzt für jedes Haus, jede Gasse, jeden Tunnel. `tests/raeume.test.ts` prüft es: keine Wand länger als 2,4 m leer, an jeder begehbaren Stelle mindestens drei Dinge im Umkreis von 2,2 m, nichts steckt in der Wand, jeder Raum erreichbar, jeder Raum hat eine Geschichte.

## Aufbau
- Typen: `src/data/stadt/raeume/format.ts`. Vorbild: `hotel.ts`. Anmelden in `index.ts` (PLAENE).
- Raumkanten liegen auf Trennwandmitten bzw. 0,5 m innerhalb der Hauskante. Türmitten auf halben Metern, 1,2 m breit.
- Grad ist die Vorderseite: 0 Süd, 90 Ost, 180 Nord, 270 West. Was an der Nordwand hängt, schaut nach Süden: 0.
- Wandsachen mit dem Rücken genau auf die Wandfläche (Trennwand: Mitte ± 0,08), y ist ihre Mitte.
- Laufwege: Türen frei, mindestens 1,2 m neben Möbeln mit Körper (`KOERPER`). Treppen, Fund- und Kaufstellen nicht zustellen.
- `ersetzt` nennt die alten groben Körper aus plan.ts, die entfallen. Funde und Spuren dieses Hauses müssen danach noch auf echter Auflage liegen (Tests zeigen es).
- Modelle: `src/render/requisiten.ts` und `requisiten2.ts`. Fehlende Modelle in `neu` als Liste [Name, Maße, Beschreibung] mitliefern, Claude baut sie.
- Bodenstoffe: dielen, parkett, linol, asphalt, concrete, pflaster. Sockel: wood, glasur, lack, ziegel, concrete.

## Haltung
Erst die Funktion des Hauses, dann der Mensch, dann das Unglück. Was kennt man aus so einem Raum? Was steht dort immer? Was hat jemand liegen lassen, weil er nur kurz wegwollte?
