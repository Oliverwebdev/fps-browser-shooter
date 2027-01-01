<div align="center">

# DAUERDIENST

**The shift never ends. A zombie shooter that runs in your browser.**

[![Build and deploy](https://github.com/Oliverwebdev/fps-browser-shooter/actions/workflows/pages.yml/badge.svg)](https://github.com/Oliverwebdev/fps-browser-shooter/actions/workflows/pages.yml)

### [▶ Play now](https://oliverwebdev.github.io/fps-browser-shooter/?lang=en)

**English** · [Deutsch](README.de.md)

<a href="https://oliverwebdev.github.io/fps-browser-shooter/?lang=en"><img src="docs/bilder/street.jpg" alt="Figures approach through a snowy street in Fahlsteg, a lit dam behind them" width="100%"></a>

</div>

Snow has cut off the mining town of Fahlsteg. The people who lived here died on the job. Nobody ever clocked them out.

Survive each shift, earn coupons and unlock new districts as you piece together what happened to No. 114.

Play in English or German with a mouse and keyboard or a touchscreen. No installation or account required. Choose your language in the top right of the main menu.

> **For adults (18+).** Contains graphic violence. You can turn off blood and gore in Settings.

## Inside Fahlsteg

- **Seven districts** with 37 furnished buildings, underground passages and a train you can ride.
- **A horde that learns your routes.** Witnesses can pass on what they see. If you keep taking the same shortcut, someone may be waiting for you.
- **Localised damage.** Your weapon and range affect the wounds you leave. With the machete, you control the angle of the swing.
- **89 clues** including case files, recordings and objects. Every entry is available in both languages.
- **Seven firearms and a machete.** Carry up to two guns at once. Spend coupons on three staff benefits and a permit to reload while sprinting.

| | |
|---|---|
| ![Picture house with rows of red seats](docs/bilder/cinema.jpg) | ![Sewing workshop with a checked floor and a stove](docs/bilder/workshop.jpg) |
| ![A seated figure behind the bars of hatch 01](docs/bilder/hatch-01.jpg) | ![Main menu in English](docs/bilder/menu-en.jpg) |

## Controls

| Action | Key | Action | Key |
|---|---|---|---|
| Move | `W` `A` `S` `D` | Sprint | `Shift` |
| Fire | Left mouse | Aim | Right mouse |
| Reload | `R` | Switch weapon | Mouse wheel or `1` / `2` |
| Use, buy | `E` | Strike | `V` |
| Set swing angle | Hold `V` and move the mouse | Flip magazine (Wende 16) | `T` |
| Jump | `Space` | Crouch | `C` |
| Journal | `J` | Performance display | `F3` |

On the firing range, use `1`–`7` to try all seven guns.

On a phone or tablet, hold the device sideways. The on-screen buttons can be moved in Settings.

## Status

This early build is single-player only. We’ve tested performance on a limited range of devices. If it stutters, lower the graphics quality in Settings and [tell us](https://github.com/Oliverwebdev/fps-browser-shooter/issues) what `F3` shows. Some signs on older maps are still in German.

We plan to add online leaderboards, invite-only co-op and proximity voice chat.

## Run it yourself

You need Node.js 22.12 or newer.

```bash
git clone https://github.com/Oliverwebdev/fps-browser-shooter.git
cd fps-browser-shooter
npm ci
npm run dev
```

| Command | Purpose |
|---|---|
| `npm run dev` | Local development server |
| `npm test` | Simulation and content tests |
| `npm run build` | Type check and production build in `dist/` |
| `npm run preview` | Serve the production build |

## Architecture

TypeScript, [three.js](https://threejs.org) and Vite. The simulation runs at a fixed 60 steps per second independently of the renderer. You can run the simulation tests without a browser.

| Folder | Contents |
|---|---|
| `src/sim` | Rules, horde, weapons, train. No DOM, no three.js |
| `src/data` | Town plan, rooms, story, weapons |
| `src/render` | World, bodies, wounds, light |
| `src/audio`, `src/ui` | Synthesised sound, HUD and menus |
| `tests`, `tools` | Automated tests and screenshot tools |
| `docs` | [Design and development notes](docs/README.md) |

## Credits and rights

Created by [Oliver](https://github.com/Oliverwebdev) with Claude and ChatGPT. Both AI assistants contributed to design, implementation and code review.

The source code is publicly available for inspection. No open-source licence has been granted. All rights reserved. Third-party material and its licences are listed in [CREDITS.md](CREDITS.md).
