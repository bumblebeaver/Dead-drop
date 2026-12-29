# DEAD DROP

A minimalist 2-player blind simultaneous tactical espionage web game built with React, TypeScript, Tailwind CSS, inline SVG vector graphics, Web Audio synthesis, and serverless PeerJS WebRTC multiplayer.

Zero external image assets. Zero backend server required. Designed for landscape Android tablets, iPads, and desktop browsers.

---

## Play Now & Sharing via GitHub Pages

- **GitHub Pages Live URL (once pushed & Pages enabled):**  
  `https://<your-github-username>.github.io/<your-repo-name>/`
- **PeerJS Signalling Broker (loaded automatically via CDN in `index.html`):**  
  `https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js` (no account or server configuration needed)

### Enabling Your Live GitHub Pages Link (One-Time Setup)
This repository already includes relative asset paths (`base: './'`) and an automatic deployment workflow (`.github/workflows/deploy-pages.yml`):
1. Push this repository to GitHub (make sure the repository is set to **Public** for free GitHub Pages hosting).
2. In your GitHub repository, open **Settings → Pages**.
3. Under **Build and deployment → Source**, choose **GitHub Actions**.
4. Within ~1 minute, the **Deploy DEAD DROP to GitHub Pages** workflow will finish and display your permanent public URL (`https://<your-github-username>.github.io/<your-repo-name>/`).

### Playing on an Android Tablet
1. Open your **GitHub Pages Live URL** in **Google Chrome** on your Android tablet.
2. Rotate your tablet to **landscape orientation** for the best 7×7 grid + Encrypted Comms layout (all touch targets are `48×48px` or larger, and accidental pinch-zoom/scroll is locked on the board).
3. *(Optional)* Tap Chrome's **⋮ menu → Add to Home screen** so DEAD DROP opens like a clean full-screen tablet app.
4. For 2-player games across two devices, share that same GitHub Pages URL with a friend: one player taps **`CREATE OPERATION`** and shares the 4-letter code; the second player enters it and taps **`JOIN OPERATION`**.

---

## How to Play (Quick Start)

> For the complete plain British English manual covering every edge case, read **[RULES.md](./RULES.md)**, or tap **`START TUTORIAL`** / **`HELP`** inside the app.

1. **Choose a Mode from the Lobby:**
   - **`START TUTORIAL`** — A timer-free, 6-lesson guided walkthrough right on the live 7×7 board.
   - **`SOLO VS AI`** — Play immediately against Sentinel AI (pick your preferred turn time: `15s`, `30s`, `60s`, or `120s`), with an on-demand **`HINT`** button in the top bar that pauses the clock, analyses the current board, explains the best tactical moves for each agent, and can plot them straight onto the grid for you.
   - **`CREATE OPERATION` / `JOIN OPERATION`** — Play 2-player online via a 4-letter room code over direct WebRTC.
2. **The Objective:**  
   Recover **2 of the 3 white Encrypted Briefcases** (`B2`, `D4`, `F6`) and carry them back to your corner **Extraction Zone** (**Cyan** = bottom-left `A7`, **Amber** = top-right `G1`). If neither side reaches 2 extractions after **12 rounds**, most briefcases wins → most eliminations breaks ties → Sudden-Death extraction.
3. **Plan 3 Simultaneous Steps Each Round:**  
   Tap an agent (`GHOST ▲`, `TECH ⬡`, or `ENFORCER ◆`), tap glowing grid squares or bottom action buttons (`WAIT`, `SCAN`, `HACK`, `TRAP`, `UNDO`) to queue Steps 1, 2, and 3, then tap **`LOCK IN ORDERS`**. Both players' orders execute together step by step.
4. **Zero-Luck Combat & Roles:**
   - **GHOST (`▲` Triangle):** Moves up to **2 tiles/step**. Beats **TECH**. Invisible unless within 2 tiles with clear line of sight, swept by a Radar Scan, or carrying a briefcase.
   - **TECH (`⬡` Hexagon):** Moves **1 tile/step**. Beats **ENFORCER** (EMP stun). Can remotely **HACK** an unclaimed briefcase 1 tile away and run one **3×3 RADAR SCAN** per round.
   - **ENFORCER (`◆` Diamond):** Moves **1 tile/step**. Beats **GHOST**. Can place **1 invisible Tripwire** per match that eliminates any enemy entering that square.
   - **Ties & Respawns:** Identical roles bounce back. Carrying a briefcase activates a pulsing **Briefcase Beacon** visible to both teams (even on Ghost). Eliminated agents drop carried briefcases on that tile and respawn at their corner after **2 full rounds**.

---

## Game Design & Architecture

### 1. Client-Only Single-Page Web App
DEAD DROP runs **100% inside the browser** with no backend server, no database, and no external image or sound files:
- **Deterministic Simulation (`src/game/`):** Pure TypeScript modules completely decoupled from React rendering.
- **Presentation & Touch UI (`src/components/`):** Functional React components rendering crisp inline SVG vector shapes and Tailwind CSS layouts.
- **Procedural Audio (`src/game/audio.ts`):** Real-time Web Audio API oscillators and filtered noise bursts for sonar pings, EMP static collisions, tripwire snaps, mechanical lock-in clicks, and extraction chimes.

### 2. Two-Sub-Tick Simultaneous Resolution Engine (`src/game/engine.ts`)
Because Ghost moves up to 2 tiles per step while Tech and Enforcer move 1 tile, each of the 3 steps is resolved across **two deterministic sub-ticks**:
- **Sub-tick 0:** Enforcer `TRAP` placements arm immediately on the Enforcer's tile.
- **Sub-tick 1:** All 1-tile moves complete; 2-tile Ghost moves advance to their explicit intermediate `via` tile. Enemy head-on swaps, same-tile collisions, friendly non-stacking bounces, Tripwire triggers, pickups, and extractions are all evaluated here — ensuring no agent can ever phase through an enemy or skip over a Tripwire.
- **Sub-tick 2:** Surviving, unhalted 2-tile Ghost moves finish (`via` → `to`) with full collision/Tripwire checks, followed by Tech's **Remote Hack** (including dual-hack signal interference) and **3×3 Radar Scan** sweeps.

### 3. Serverless Multiplayer & Host Authority (`src/game/peer.ts`)
- **PeerJS WebRTC:** Uses the public PeerJS signalling broker solely to negotiate direct peer-to-peer browser connections. User-facing 4-character room codes (e.g. `KX7M`) are silently prefixed under the hood (`dd-KX7M`) to prevent collisions.
- **Host Authority:** The player who clicks **`CREATE OPERATION`** acts as the authoritative host:
  - Drives the configurable countdown timer (`15s` / `30s` / `60s` / `120s`) and broadcasts `TIMER_SYNC` ticks.
  - Validates both teams' orders (`validateTeamOrders`) and computes `resolveRound` locally.
  - Runs **`sanitizeStateForTeam`** and **`sanitizeReplayForTeam`** before sending `RESOLUTION_DATA` to the Guest, stripping hidden enemy Ghost coordinates, hidden enemy Tripwires, and private logs so Fog of War cannot be leaked.
- **Encrypted Comms:** Real-time text messages (`CHAT_MSG`) travel directly over the same reliable WebRTC `DataConnection`.

### 4. Fog-of-War-Aware Tactical AI (`src/game/ai.ts`)
In **Solo Practice vs AI** (and the interactive Tutorial), Sentinel AI evaluates the exact same visibility rules as a human player — using BFS pathfinding around cover walls (`C2`, `B4`, `C5`, `E3`, `F4`, `E6`), avoiding counter-roles, remotely hacking adjacent briefcases, sweeping high-value sectors with Radar Scans, and arming a mid-board Tripwire.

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
        ├── TutorialCoachPanel.tsx  # Interactive 6-lesson guided walkthrough panel
        ├── HintModal.tsx           # Solo vs AI Tactical Hint coach modal
        ├── RulesModal.tsx          # Beginner-friendly tabbed HELP guide dialog
        └── VectorIcons.tsx         # Pure SVG geometric role & briefcase glyphs
```

---

## Licence

Released under the [MIT Licence](./LICENSE).
