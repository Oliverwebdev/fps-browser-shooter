# DAUERDIENST (Arbeitstitel)

> **Leitsatz:** Du lernst die Regeln eines Bunkers, der niemals aufhoert zu arbeiten, und benutzt sie gegen ihn.

**Eiserne Regeln**
1. Jede Waffe muss schon in einem leeren Raum Spass machen.
2. Die Verwaltung findet sich selbst niemals lustig. Umgebung und Bedrohung bleiben ernst.
3. Die Simulation (`src/sim`) kennt kein DOM, kein three.js und kein `Math.random`. Sie muss unveraendert auf einem Server laufen.
4. Inhalte sind Daten (`src/data`), nicht Code.
5. Keine erfundenen Messwerte. Simuliertes wird so genannt.
6. Niemand nimmt die eigene Arbeit allein ab.

**Starten:** `npm install`, `npm run dev`, dann die angezeigte Adresse oeffnen.
**Testen:** `npm test` (Simulation), `npm run build && npm run test:browser` (echter Browser, Maus und Touch, Screenshots in `tmp/`).
**Feinabstimmung:** im Spiel `F2` oeffnet die Regler fuer alle Spielgefuehl-Werte.

**Zuerst lesen:** STAND.md, dann ENTSCHEIDUNGEN.md, SPIELDESIGN.md, AUFTRAG.md.
