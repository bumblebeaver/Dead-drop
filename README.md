# DEAD DROP

A minimalist 2-player blind simultaneous tactical espionage web game built with React, TypeScript, Tailwind CSS, inline SVG vector graphics, Web Audio synthesis, and serverless PeerJS WebRTC multiplayer.

Zero external image assets. Zero backend server required. Designed for landscape Android tablets, iPads, and desktop browsers.

---

## Play Now & Live URL

- **Play DEAD DROP Online (GitHub Pages):**  
  **https://bumblebeaver.github.io/Dead-drop/**
- **PeerJS Signalling Broker (loaded automatically via CDN in `index.html`):**  
  `https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js` (no account or server configuration needed)

### Playing on an Android Tablet
1. Open **https://bumblebeaver.github.io/Dead-drop/** in **Google Chrome** on your Android tablet.
2. Rotate your tablet to **landscape orientation** for the best 7×7 grid + Encrypted Comms layout (all touch targets are `48×48px` or larger, and accidental pinch-zoom/scroll is locked on the board).
3. *(Optional)* Tap Chrome's **⋮ menu → Add to Home screen** so DEAD DROP opens like a clean full-screen tablet app.
4. For 2-player games across two devices, share **https://bumblebeaver.github.io/Dead-drop/** with a friend: one player taps **`CREATE OPERATION`** and shares the 4-letter code; the second player enters it and taps **`JOIN OPERATION`**.

### How GitHub Actions Deployment Works
This repository uses `.github/workflows/deploy-pages.yml` and relative asset paths (`base: './'`) to publish automatically to GitHub Pages whenever changes are pushed to `main`:
1. GitHub spins up a temporary build runner, installs dependencies, and runs `npm run build` to produce static HTML, CSS, and JavaScript files in `dist/`.
2. GitHub Pages hosts that compiled static bundle 24/7 at **https://bumblebeaver.github.io/Dead-drop/** — no backend server runs continuously, and the site stays live permanently as long as the repository remains public with Pages enabled.

---

## How to Play (Quick Start)

> For the complete plain British English manual covering every edge case, read **[RULES.md](./RULES.md)**, or tap **`START TUTORIAL`** / **`HELP`** inside the app.

1. **Choose a Mode from the Lobby:**
   - **`START TUTORIAL`** — A timer-free, 7-lesson guided walkthrough right on the live 7×7 board (covering Spook movement, Dog Handler's 3×3 Sniff, and Dog Handler's concealed Booby-Trap).
   - **`SOLO VS AI`** — Play immediately against Sentinel AI (pick your preferred turn time: `15s`, `30s`, `60s`, or `120s`), with an on-demand **`HINT`** button in the top bar that pauses the clock, analyses the current board, explains the best tactical moves for each operative, and can plot them straight onto the grid for you.
   - **`CREATE OPERATION` / `JOIN OPERATION`** — Play 2-player online via a 4-letter room code over direct WebRTC.
2. **The Objective:**  
   Recover **2 of the 3 white Encrypted Briefcases** (`B2`, `D4`, `F6`) and carry them back to your corner **Extraction Zone** (**Cyan** = bottom-left `A7`, **Amber** = top-right `G1`). Both agencies' briefcase tallies (`0/2`) and eliminations are shown permanently on the Scoreboard Strip above the grid. If neither side reaches 2 extractions after **12 rounds**, most briefcases wins → most eliminations breaks ties → Sudden-Death extraction.
3. **Plan 3 Simultaneous Steps Each Round:**  
   Tap an operative (`SPOOK`, `HACKER`, or `HANDLER`), tap glowing grid squares or bottom action buttons (`WAIT`, `HACK`, `SNIFF`, `BOOBY-TRAP`, `UNDO`) to queue Steps 1, 2, and 3, then tap **`LOCK IN ORDERS`**. Both players' orders execute together step by step.
4. **Zero-Luck Combat & Real-World Espionage Personas:**
   - **SPOOK (Fedora & Trenchcoat Spy — Deep-Cover Infiltrator):** Undercover field spy moving up to **2 orthogonal tiles/step**. Beats **HACKER**. Invisible unless within 2 tiles with clear line of sight, caught by a 3×3 Sniff sweep, or carrying a briefcase.
   - **HACKER (Cyber Terminal — Signals & Cyber Officer):** Field cyber specialist moving **1 tile/step**. Beats **DOG HANDLER** (ultrasonic jammer). Can remotely **HACK** an unclaimed briefcase 1 orthogonal tile away.
   - **DOG HANDLER (Alert K-9 — Counter-Intelligence Tracker):** Field security handler & sniffer dog moving **1 tile/step**. Beats **SPOOK**. Runs one **3×3 SNIFF** scent sweep per round anywhere on the grid and arms **1 invisible Booby-Trap** (steel-jaw man-trap) per match that eliminates any enemy entering or passing through that square.
   - **Ties & Respawns:** Identical roles bounce back. Carrying a briefcase activates a pulsing **Briefcase Beacon** visible to both teams (even on Spook). Eliminated operatives drop carried briefcases on that tile, show `KO · 2 RDS` on the bottom bar, and respawn at their corner after **2 full rounds**.

---

## Game Design & Architecture

### 1. Client-Only Single-Page Web App
DEAD DROP runs **100% inside the browser** with no backend server, no database, and no external image or sound files:
- **Deterministic Simulation (`src/game/`):** Pure TypeScript modules completely decoupled from React rendering.
- **Presentation & Touch UI (`src/components/`):** Functional React components rendering crisp inline SVG vector icons and Tailwind CSS layouts.
- **Procedural Audio (`src/game/audio.ts`):** Real-time Web Audio API oscillators and filtered noise bursts for scent pings, ultrasonic collisions, booby-trap snaps, mechanical lock-in clicks, and extraction chimes.

### 2. Two-Sub-Tick Simultaneous Resolution Engine (`src/game/engine.ts`)
Because Spook moves up to 2 tiles per step while Hacker and Dog Handler move 1 tile, each of the 3 steps is resolved across **two deterministic sub-ticks**:
- **Sub-tick 0:** Dog Handler `BOOBY-TRAP` (`TRAP`) placements arm immediately on the Dog Handler's tile.
- **Sub-tick 1:** All 1-tile moves complete; 2-tile Spook moves advance to their explicit intermediate `via` tile. Enemy head-on swaps, same-tile collisions, friendly non-stacking bounces, Booby-Trap triggers, pickups, and extractions are all evaluated here — ensuring no operative can ever phase through an enemy or skip over a Booby-Trap.
- **Sub-tick 2:** Surviving, unhalted 2-tile Spook moves finish (`via` → `to`) with full collision/Booby-Trap checks, followed by Hacker's **Remote Hack** (including dual-hack signal interference) and Dog Handler's **3×3 Sniff** sweeps.

### 3. Serverless Multiplayer & Host Authority (`src/game/peer.ts`)
- **PeerJS WebRTC:** Uses the public PeerJS signalling broker solely to negotiate direct peer-to-peer browser connections. User-facing 4-character room codes (e.g. `KX7M`) are silently prefixed under the hood (`dd-KX7M`) to prevent collisions.
- **Host Authority:** The player who clicks **`CREATE OPERATION`** acts as the authoritative host:
  - Drives the configurable countdown timer (`15s` / `30s` / `60s` / `120s`) and broadcasts `TIMER_SYNC` ticks.
  - Validates both teams' orders (`validateTeamOrders`) and computes `resolveRound` locally.
  - Runs **`sanitizeStateForTeam`** and **`sanitizeReplayForTeam`** before sending `RESOLUTION_DATA` to the Guest, stripping hidden enemy Spook coordinates, hidden enemy Booby-Traps, and private logs so Fog of War cannot be leaked.
- **Encrypted Comms:** Real-time text messages (`CHAT_MSG`) travel directly over the same reliable WebRTC `DataConnection`.

### 4. Fog-of-War-Aware Tactical AI (`src/game/ai.ts`)
In **Solo Practice vs AI** (and the interactive Tutorial), Sentinel AI evaluates the exact same visibility rules as a human player — using BFS pathfinding around cover walls (`C2`, `B4`, `C5`, `E3`, `F4`, `E6`), avoiding counter-roles, remotely hacking adjacent briefcases with Hacker, and running 3×3 Sniff sweeps plus arming a mid-board Booby-Trap with Dog Handler.

### 5. Languages & Configuration Files
| Technology / File | Role |
| :--- | :--- |
| **TypeScript (`.ts` / `.tsx`)** | Strict type-safe game engine, AI, networking, audio, and React components |
| **React 19** | Component state machine (`LOBBY` → `MATCH`), live replay animation loop, and UI |
| **Inline SVG** | Zero-asset 7×7 blueprint grid, hatched cover walls, geometric agent tokens, path arrows, and radar/EMP FX |
| **Tailwind CSS v4** | Responsive landscape-tablet layout and styling (`src/index.css`) |
| **Vite** | Fast local dev server and static production bundler (`vite.config.ts`) |
| **`package.json`** | Project manifest defining dependencies and scripts (`dev`, `build`, `lint`, `preview`) |
| **`tsconfig.json`** | TypeScript compiler configuration (ES2022 target, React JSX, strict bundler resolution) |
| **`metadata.json`** | Workspace metadata storing the app's name and description |

---

## Local Development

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

### Hosting on GitHub Pages
GitHub Pages deployment is pre-configured via `.github/workflows/deploy-pages.yml` and relative asset paths (`base: './'` in `vite.config.ts`). Simply push to `main` (or `master`) and select **Settings → Pages → Source: GitHub Actions** — every push automatically builds and publishes the live site.

---

## Repository Structure

```text
├── .github/workflows/
│   └── deploy-pages.yml            # Automatic GitHub Pages build & deploy workflow
├── index.html                      # Entry HTML, PeerJS CDN script, fonts, touch viewport meta
├── RULES.md                        # Plain British English Official Rules Booklet
├── README.md                       # Play links, quick start, design & architecture guide
├── LICENSE                         # MIT Licence
├── package.json                    # Scripts and dependencies
├── tsconfig.json                   # TypeScript compiler configuration
├── metadata.json                   # Workspace app metadata
├── vite.config.ts                  # Vite & Tailwind CSS v4 configuration (base: './')
└── src/
    ├── App.tsx                     # Main state machine, Host Authority loop, PeerJS & replay player
    ├── main.tsx                    # React root mount
    ├── index.css                   # Blueprint background theme, touch rules, SVG animations
    ├── game/
    │   ├── types.ts                # Core types, 7×7 grid geometry, line-of-sight & visibility rules
    │   ├── engine.ts               # Deterministic 2-sub-tick simultaneous resolver & Fog of War sanitizer
    │   ├── ai.ts                   # Fog-of-War-aware tactical AI opponent
    │   ├── hints.ts                # Solo vs AI deterministic tactical hint generator
    │   ├── peer.ts                 # PeerJS WebRTC wrapper & typed network protocol
    │   └── audio.ts                # Procedural Web Audio API sound effects
    └── components/
        ├── LobbyScreen.tsx         # Codename, turn timer selector, Create/Join, Tutorial & Solo AI
        ├── TacticalBoard.tsx       # 7×7 interactive SVG blueprint grid, path arrows & visual FX
        ├── BottomControlDock.tsx   # Touch-friendly agent selector, step actions & Lock In button
        ├── CommsSidebar.tsx        # Collapsible status HUD, tactical intel log & live PeerJS chat
        ├── TutorialCoachPanel.tsx  # Interactive 7-lesson guided walkthrough panel
        ├── HintModal.tsx           # Solo vs AI Tactical Hint coach modal
        ├── RulesModal.tsx          # Beginner-friendly tabbed HELP guide dialog
        └── VectorIcons.tsx         # Pure SVG Spook, Hacker, Dog Handler, Sniff, man-trap & briefcase glyphs
```

---

## Licence

Released under the [MIT Licence](./LICENSE).
