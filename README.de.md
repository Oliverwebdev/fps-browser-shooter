<div align="center">

# DAUERDIENST

**Die Schicht endet nie. Ein Zombie-Shooter direkt im Browser.**

[![Build and deploy](https://github.com/Oliverwebdev/fps-browser-shooter/actions/workflows/pages.yml/badge.svg)](https://github.com/Oliverwebdev/fps-browser-shooter/actions/workflows/pages.yml)

### [▶ Jetzt spielen](https://oliverwebdev.github.io/fps-browser-shooter/?lang=de)

[English](README.md) · **Deutsch**

<a href="https://oliverwebdev.github.io/fps-browser-shooter/?lang=de"><img src="docs/bilder/street.jpg" alt="Gestalten kommen durch eine verschneite Straße in Fahlsteg, dahinter die erleuchtete Staumauer" width="100%"></a>

</div>

Fahlsteg ist eine eingeschneite Bergbaustadt. Ihre Bewohner starben im Dienst, und der Dienst wurde nie beendet. Du hältst durch, verdienst Marken, kaufst dich von Viertel zu Viertel frei und findest heraus, was mit Nummer 114 geschah.

Kein Download, kein Konto. Mit Maus und Tastatur oder Touch, auf Deutsch und Englisch.

> **Ab 18.** Sehr drastische Gewalt. Blut und Gore lassen sich in den Einstellungen abschalten.

## Was drinsteckt

- **Eine ganze Stadt zum Freikaufen:** sieben Viertel, 37 eingerichtete Häuser, Tunnel und ein fahrender Zug.
- **Eine Horde, die lernt:** Die Toten geben weiter, was sie wirklich gesehen haben, und warten auf deinem gewohnten Weg. Stirbt der letzte Zeuge, ist das Wissen weg.
- **Schaden genau dort, wo du triffst:** Wunden hängen von Waffe, Entfernung und Winkel ab. Mit der Machete wählst du den Schnitt.
- **Eine Geschichte zum Finden:** 89 Akten, Tonbänder und Gegenstände, alle in beiden Sprachen.
- **Sieben Waffen und fünf Dienstvergünstigungen.**

| | |
|---|---|
| ![Lichtspielhaus mit roten Sitzreihen](docs/bilder/cinema.jpg) | ![Nähstube mit kariertem Boden und Ofen](docs/bilder/workshop.jpg) |
| ![Eine sitzende Gestalt hinter dem Gitter von Ausgabe 01](docs/bilder/hatch-01.jpg) | ![Hauptmenü auf Deutsch](docs/bilder/menu-de.jpg) |

## Steuerung

| Aktion | Taste | Aktion | Taste |
|---|---|---|---|
| Bewegen | `W` `A` `S` `D` | Sprinten | `Umschalt` |
| Feuern | Maus links | Zielen | Maus rechts |
| Nachladen | `R` | Waffe wechseln | Mausrad oder `1` bis `7` |
| Benutzen, kaufen | `E` | Hieb | `V` |
| Machete zielen | `V` halten und Maus bewegen | Magazin drehen | `T` |
| Springen | `Leertaste` | Ducken | `C` |
| Tagebuch | `J` | Leistungsanzeige | `F3` |

Auf Handy und Tablet das Gerät quer halten. Die Tasten auf dem Bildschirm lassen sich in den Einstellungen verschieben.

## Stand

Früh und spielbar, nicht fertig. Bisher nur Einzelspieler. Die Bildrate ist noch nicht auf vielen Geräten gemessen. Wenn es ruckelt, stelle die Grafik in den Einstellungen niedriger und [schreib uns](https://github.com/Oliverwebdev/fps-browser-shooter/issues), was `F3` zeigt. Die Schilder der beiden älteren Karten sind noch nur auf Deutsch.

Geplant: Online-Bestenlisten, Koop per Einladung und Sprachchat nur in der Nähe.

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
| `npm run build` | Typprüfung und fertiger Bau in `dist/` |
| `npm run preview` | Fertigen Bau anzeigen |

## Aufbau

TypeScript, [three.js](https://threejs.org) und Vite. Die Simulation läuft fest mit 60 Schritten pro Sekunde und kennt keine Darstellung. So lässt sie sich ohne Browser testen und später auf einem Server betreiben.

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
