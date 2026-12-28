# DEAD DROP

A sleek, minimalist 2-player simultaneous tactical espionage web game built with React, TypeScript, Tailwind CSS, inline SVG vector graphics, Web Audio synthesis, and serverless PeerJS WebRTC multiplayer.

Zero external image assets. Zero backend server required. Optimised for landscape tablets and desktop browsers.

> **New to the game?** Read the full plain British English rulebook in **[RULES.md](./RULES.md)**, or launch the built-in **Interactive Tutorial** directly from the lobby screen.

---

## Features

- **Serverless 2-Player Online Multiplayer (PeerJS WebRTC):** Create an operation to generate a clean 4-character room code (silently prefixed under the hood to avoid broker collisions) and invite a friend across the world.
- **Host Authority & Fair Fog of War:** The host manages the countdown clock, simultaneous collision resolution, and Fog of War sanitization before streaming replays and state updates to the guest.
- **Configurable Turn Timers:** Game initiators can choose between **15s**, **30s**, **60s**, or **120s** planning timers for both online matches and Solo Practice vs AI.
- **Interactive Guided Tutorial & Beginner Help Guide:** Includes a timer-free 6-lesson hands-on tutorial on the live 7×7 grid plus a tabbed in-game `HELP` guide.
- **Solo Practice vs AI:** Play immediately against a tactical AI opponent that respects Fog of War, plans 3-step paths, runs Radar Scans, remotely hacks briefcases, and lays Tripwires.
- **Deterministic Blind Simultaneous Tactics ("WeGo"):** Zero luck or RNG. Queue 3 steps per agent blindly, then watch Step 1 -> Step 2 -> Step 3 resolve together with mid-step collision checks, head-on swap detection, bounce-backs, stealth line-of-sight, and Briefcase Beacons.
- **Procedural Espionage Audio (Web Audio API):** Lightweight synthesized sonar pings, EMP static bursts, mechanical clicks, and extraction chimes with an instant mute toggle.
- **Built-In Encrypted Comms Sidebar:** Collapsible right-hand sidebar with round/score HUD, sector-coded tactical alerts (`A1–G7`), and live PeerJS text chat with unread notification badge.
- **Tablet-First Touch Controls:** All interactive controls and grid targets are at least `48×48px`, with touch-zoom/scroll lock enabled on the tactical grid.

---

## Quick Start (Local Development)

### Prerequisites
- **Node.js** 18+ and **npm**

### Install & Run
```bash
npm install
npm run dev
```

The development server starts on **`http://localhost:3000`**.

### Build & Type-Check
```bash
npm run lint     # TypeScript type-check (tsc --noEmit)
npm run build    # Production bundle in dist/
npm run preview  # Preview the production build locally
```

---

## Publishing on GitHub & Hosting

Because DEAD DROP runs entirely in the browser using PeerJS for peer-to-peer WebRTC connections (no backend database or API keys required), you can publish the repository straight to GitHub and optionally deploy the static `dist/` build to **GitHub Pages**, **Cloudflare Pages**, **Netlify**, or **Vercel**.

### Deploying with GitHub Pages (Optional)
1. Push this repository to GitHub.
2. Run `npm run build` (or configure a GitHub Actions workflow using `actions/deploy-pages`) to publish the generated `dist/` directory.
3. Note: If serving from a repository subpath (e.g. `https://<username>.github.io/dead-drop/`), set `base: '/dead-drop/'` in `vite.config.ts` before building.

---

## Repository Structure

```text
├── index.html                      # Entry HTML, PeerJS CDN script, fonts, touch viewport meta
├── RULES.md                        # Plain British English Official Rules Booklet
├── README.md                       # Project documentation
├── LICENSE                         # MIT Licence
├── package.json                    # Scripts and dependencies
├── vite.config.ts                  # Vite & Tailwind CSS v4 configuration
└── src/
    ├── App.tsx                     # Main state machine, Host Authority loop, PeerJS & replay player
    ├── main.tsx                    # React root mount
    ├── index.css                   # Blueprint background theme, touch rules, SVG animations
    ├── game/
    │   ├── types.ts                # Core types, 7×7 grid geometry, line-of-sight & visibility rules
    │   ├── engine.ts               # Deterministic 3-step simultaneous resolution & Fog of War sanitizer
    │   ├── ai.ts                   # Fog-of-War-aware tactical AI opponent
    │   ├── peer.ts                 # PeerJS WebRTC wrapper & typed protocol
    │   └── audio.ts                # Procedural Web Audio API sound effects
    └── components/
        ├── LobbyScreen.tsx         # Codename, turn timer selector, Create/Join, Tutorial & Solo AI
        ├── TacticalBoard.tsx       # 7×7 interactive SVG blueprint grid, path arrows & visual FX
        ├── BottomControlDock.tsx   # Touch-friendly agent selector, step actions & Lock In button
        ├── CommsSidebar.tsx        # Collapsible status HUD, tactical intel log & live PeerJS chat
        ├── TutorialCoachPanel.tsx  # Interactive 6-lesson guided walkthrough panel
        ├── RulesModal.tsx          # Beginner-friendly tabbed HELP guide dialog
        └── VectorIcons.tsx         # Pure SVG geometric role & briefcase glyphs
```

---

## Licence

Released under the [MIT Licence](./LICENSE).
