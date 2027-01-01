<div align="center">

# DAUERDIENST

**The shift never ends. A zombie shooter that runs in your browser.**

[![Build and deploy](https://github.com/Oliverwebdev/fps-browser-shooter/actions/workflows/pages.yml/badge.svg)](https://github.com/Oliverwebdev/fps-browser-shooter/actions/workflows/pages.yml)

### [▶ Play now](https://oliverwebdev.github.io/fps-browser-shooter/?lang=en)

**English** · [Deutsch](README.de.md)

<a href="https://oliverwebdev.github.io/fps-browser-shooter/?lang=en"><img src="docs/bilder/street.jpg" alt="Figures approach through a snowy street in Fahlsteg, a lit dam behind them" width="100%"></a>

</div>

Fahlsteg is a mining town cut off by snow. Its people died on shift, and the shift was never called off. You hold out, earn coupons, buy your way from district to district and find out what happened to number 114.

No download, no account. Mouse and keyboard or touch, in English and German.

> **18+.** Very graphic violence. Blood and gore can be turned off in Settings.

## What is in it

- **A whole town to unlock:** seven districts, 37 furnished buildings, tunnels and a working train.
- **A horde that learns:** the dead pass on what they actually saw you do and wait for you on your usual route. Kill every witness and the knowledge is gone.
- **Damage that stays where you put it:** wounds depend on weapon, distance and angle. With the machete you choose the cut.
- **A story to find:** 89 files, tapes and objects, all in both languages.
- **Seven weapons and five staff benefits.**

| | |
|---|---|
| ![Picture house with rows of red seats](docs/bilder/cinema.jpg) | ![Sewing workshop with a checked floor and a stove](docs/bilder/workshop.jpg) |
| ![A seated figure behind the bars of hatch 01](docs/bilder/hatch-01.jpg) | ![Main menu in English](docs/bilder/menu-en.jpg) |

## Controls

| Action | Key | Action | Key |
|---|---|---|---|
| Move | `W` `A` `S` `D` | Sprint | `Shift` |
| Fire | Left mouse | Aim | Right mouse |
| Reload | `R` | Switch weapon | Wheel or `1` to `7` |
| Use, buy | `E` | Strike | `V` |
| Aim machete | Hold `V` and move the mouse | Flip magazine | `T` |
| Jump | `Space` | Crouch | `C` |
| Journal | `J` | Performance display | `F3` |

On a phone or tablet, hold the device sideways. The on-screen buttons can be moved in Settings.

## Status

Early and playable, not finished. Single player only for now. Frame rate has not been measured across many devices yet. If it stutters, lower the graphics quality in Settings and [tell us](https://github.com/Oliverwebdev/fps-browser-shooter/issues) what `F3` shows. Signs in the two older maps are still German only.

Planned: online leaderboards, co-op by invitation and proximity voice chat.

## Run it yourself

You need Node.js 22.12 or newer.

```bash
git clone https://github.com/Oliverwebdev/fps-browser-shooter.git
cd fps-browser-shooter
npm ci
npm run dev
```

| Command | Does |
|---|---|
| `npm run dev` | Local development server |
| `npm test` | Simulation and content tests |
| `npm run build` | Type check and production build in `dist/` |
| `npm run preview` | Serve the production build |

## How it is built

TypeScript, [three.js](https://threejs.org) and Vite. The simulation runs at a fixed 60 steps per second and knows nothing about rendering, so it can be tested without a browser and later run on a server.

| Folder | Contents |
|---|---|
| `src/sim` | Rules, horde, weapons, train. No DOM, no three.js |
| `src/data` | Town plan, rooms, story, weapons |
| `src/render` | World, bodies, wounds, light |
| `src/audio`, `src/ui` | Synthesised sound, HUD and menus |
| `tests`, `tools` | Automated tests and screenshot tools |
| `docs` | [Design and development notes](docs/README.md) |

## Credits and rights

Created by [Oliver](https://github.com/Oliverwebdev) with two AI models, Claude and ChatGPT, which design, build and review each other's work.

The source is public to read, but this is **not** an open source licence. All rights reserved. Third-party material and its licences are listed in [CREDITS.md](CREDITS.md).
