<div align="center">

# DAUERDIENST

**Die Schicht endet nie. Ein Zombie-Shooter direkt im Browser.**

[![Build and deploy](https://github.com/Oliverwebdev/fps-browser-shooter/actions/workflows/pages.yml/badge.svg)](https://github.com/Oliverwebdev/fps-browser-shooter/actions/workflows/pages.yml)

### [▶ Jetzt spielen](https://oliverwebdev.github.io/fps-browser-shooter/?lang=de)

[English](README.md) · **Deutsch**

<a href="https://oliverwebdev.github.io/fps-browser-shooter/?lang=de"><img src="docs/bilder/street.jpg" alt="Gestalten kommen durch eine verschneite Straße in Fahlsteg, dahinter die erleuchtete Staumauer" width="100%"></a>

</div>

Schnee hat die Bergbaustadt Fahlsteg von der Außenwelt abgeschnitten. Ihre Bewohner starben bei der Arbeit. Niemand hat sie je ausgestempelt.

Überlebe eine Schicht nach der anderen, verdiene Marken und schalte neue Viertel frei. Finde heraus, was mit Nummer 114 geschah.

Spiele mit Maus und Tastatur oder per Touch, ohne Installation oder Konto. Oben rechts im Hauptmenü wechselst du zwischen Deutsch und Englisch.

> **Für Erwachsene (18+).** Das Spiel zeigt drastische Gewalt. Blut und Gore lassen sich in den Einstellungen abschalten.

## In Fahlsteg

- **Sieben Viertel** mit 37 eingerichteten Gebäuden, unterirdischen Gängen und einem Zug, mit dem du fahren kannst.
- **Eine Horde, die deine Wege lernt.** Zeugen können ihre Beobachtungen weitergeben. Nimmst du immer dieselbe Abkürzung, wartet dort vielleicht schon jemand.
- **Sichtbare Trefferfolgen.** Waffe und Entfernung beeinflussen die Wunden. Bei der Machete bestimmst du den Schnittwinkel.
- **89 Spuren** in Akten, Tonaufnahmen, Gegenständen und anderen Funden. Alle Einträge gibt es auf Deutsch und Englisch.
- **Sieben Schusswaffen und eine Machete.** Du kannst zwei Schusswaffen gleichzeitig tragen. Für Marken bekommst du drei Dienstvergünstigungen und eine Genehmigung zum Nachladen im Sprint.

| | |
|---|---|
| ![Lichtspielhaus mit roten Sitzreihen](docs/bilder/cinema.jpg) | ![Nähstube mit kariertem Boden und Ofen](docs/bilder/workshop.jpg) |
| ![Eine sitzende Gestalt hinter dem Gitter von Ausgabe 01](docs/bilder/hatch-01.jpg) | ![Hauptmenü auf Deutsch](docs/bilder/menu-de.jpg) |

## Steuerung

| Aktion | Taste | Aktion | Taste |
|---|---|---|---|
| Bewegen | `W` `A` `S` `D` | Sprinten | `Umschalt` |
| Feuern | Maus links | Zielen | Maus rechts |
| Nachladen | `R` | Waffe wechseln | Mausrad oder `1` / `2` |
| Benutzen, kaufen | `E` | Hieb | `V` |
| Schnittwinkel wählen | `V` halten und Maus bewegen | Magazin drehen (Wende 16) | `T` |
| Springen | `Leertaste` | Ducken | `C` |
| Tagebuch | `J` | Leistungsanzeige | `F3` |

Am Schießstand kannst du mit `1` bis `7` alle sieben Waffen ausprobieren.

Auf Handy und Tablet das Gerät quer halten. Die Tasten auf dem Bildschirm lassen sich in den Einstellungen verschieben.

## Stand

Diese frühe Fassung ist für Einzelspieler. Wir haben die Bildrate bisher nur auf wenigen Geräten gemessen. Wenn es ruckelt, stelle die Grafik in den Einstellungen niedriger und [schreib uns](https://github.com/Oliverwebdev/fps-browser-shooter/issues), was `F3` zeigt. Einige Schilder auf älteren Karten sind bisher nur auf Deutsch verfügbar.

Wir planen Online-Bestenlisten, Koop per Einladung und einen Sprachchat mit begrenzter Reichweite.

## Selbst starten

Du brauchst Node.js ab 22.12.

```bash
git clone https://github.com/Oliverwebdev/fps-browser-shooter.git
cd fps-browser-shooter
npm ci
npm run dev
```

| Befehl | Wirkung |
|---|---|
| `npm run dev` | Entwicklungsserver |
| `npm test` | Tests für Simulation und Inhalte |
| `npm run build` | Typprüfung und Produktionsversion in `dist/` |
| `npm run preview` | Produktionsversion lokal starten |

## Aufbau

TypeScript, [three.js](https://threejs.org) und Vite. Die Simulation läuft unabhängig von der Grafik mit 60 Schritten pro Sekunde. Sie lässt sich ohne Browser testen.

| Ordner | Inhalt |
|---|---|
| `src/sim` | Regeln, Horde, Waffen, Zug. Kein DOM, kein three.js |
| `src/data` | Stadtplan, Räume, Geschichte, Waffen |
| `src/render` | Welt, Körper, Wunden, Licht |
| `src/audio`, `src/ui` | Erzeugter Klang, Anzeige und Menüs |
| `tests`, `tools` | Automatische Tests und Bildwerkzeuge |
| `docs` | [Entwurf und Entwicklung](docs/README.md) |

## Mitwirkende und Rechte

Von [Oliver](https://github.com/Oliverwebdev), gemeinsam mit zwei KI-Modellen, Claude und ChatGPT, die entwerfen, bauen und sich gegenseitig prüfen.

Der Quelltext ist öffentlich lesbar, steht aber **nicht** unter einer Open-Source-Lizenz. Alle Rechte vorbehalten. Fremdes Material und seine Lizenzen stehen in [CREDITS.md](CREDITS.md).
