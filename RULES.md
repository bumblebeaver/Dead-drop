# DEAD DROP — Official Rules Booklet

**A 2-Player Blind Simultaneous Espionage Strategy Game**

Welcome to **DEAD DROP**. This booklet explains everything you need to know to play, written in plain English with zero jargon. Whether you are playing your very first practice round against the computer or challenging a friend across the world, every rule in the game is 100% deterministic — there are no dice rolls and no luck.

---

## 1. The Objective (How to Win)

Two rival intelligence agencies — the **Cyan Agency** and the **Amber Agency** — are competing to recover **Encrypted Briefcases** from a contested 7×7 sector grid.

- **Standard Victory:** Be the first agency to carry **2 Encrypted Briefcases** back to your corner **Extraction Zone**.
- **12-Round Limit:** If neither agency has extracted 2 briefcases by the end of **Round 12**, the agency with the most extracted briefcases wins.
- **Tiebreakers:** If the briefcase score is level after Round 12:
  1. The agency with the higher number of **total eliminations** wins.
  2. If eliminations are also level, the match enters **Sudden Death** — play continues until one agency extracts the next briefcase to win immediately.

---

## 2. Game Components

Everything in DEAD DROP is shown on a single tactical blueprint screen:

### The 7×7 Blueprint Grid (`A1`–`G7`)
- Columns run left to right from **A to G**; rows run top to bottom from **1 to 7**.
- Every square has a clear sector coordinate (for example, `D4` is the exact centre of the board). Coordinates appear in tactical alerts and let you refer to exact locations in live chat.
- The board is **180° rotationally symmetrical**, giving both agencies identical distances and fair flanking routes.

### Corner Extraction Zones (`EXT`)
- **Cyan Agency Extraction Zone:** Bottom-left corner at **`A7`**.
- **Amber Agency Extraction Zone:** Top-right corner at **`G1`**.
- Whenever one of your agents enters your own Extraction Zone while carrying a briefcase, the briefcase is **extracted immediately** (+1 point) and removed from the board.

### Cover Walls (Diagonal Hatched Blocks)
- Six solid cover walls are positioned symmetrically at **`C2`**, **`B4`**, **`C5`**, **`E3`**, **`F4`**, and **`E6`**.
- Cover walls block **movement** (no agent may enter or pass through them) and block **line of sight** (preventing enemies from spotting a hidden Ghost on the far side).

### The 3 Encrypted Briefcases
- Three white briefcase objective nodes start on the board:
  - **Centre:** `D4`
  - **North-West Flank:** `B2`
  - **South-East Flank:** `F6`
- All three start at the exact same distance (6 squares) from both Extraction Zones.
- Any alive agent who steps onto an unclaimed briefcase automatically picks it up. An agent can carry **at most 1 briefcase** at a time.

### Your 3 Specialist Agents
Each agency commands three distinct operatives, identified by both **colour** (Cyan or Amber) and **geometric shape**:

| Agent | Shape | Speed per Step | Direct Combat | Special Ability |
| :--- | :--- | :--- | :--- | :--- |
| **GHOST** | Triangle (`▲`) | Up to **2 tiles** | Beats **TECH** | **Stealth** (invisible unless spotted) |
| **TECH** | Hexagon (`⬡`) | **1 tile** | Beats **ENFORCER** | **Remote Hack** (1 tile) & **3×3 Radar Scan** |
| **ENFORCER** | Diamond (`◆`) | **1 tile** | Beats **GHOST** | **1 Invisible Tripwire** per match |

### Encrypted Comms Sidebar & Controls
- **Top Bar:** Displays your agency identity, `HELP` guide, audio mute toggle, collapsible `COMMS` toggle (with an unread message badge when collapsed), and return-to-lobby button.
- **Bottom Tactical Dock:** Shows your 3 agents (with their queued step progress or respawn countdown), action buttons (`WAIT`, `SCAN`, `HACK`, `TRAP`, `UNDO`, Clear), and the **`LOCK IN ORDERS`** button.
- **Encrypted Comms Sidebar (Right):** Shows the round number, briefcase and elimination scores, live countdown timer, sector-coded **Tactical Intel Log**, and **Encrypted Comms** live chat.

---

## 3. How a Round Works

DEAD DROP uses **blind simultaneous turns** ("WeGo"): both players plan in secret at the same time, then watch both plans unfold together.

### Phase 1: Blind Planning
1. A countdown timer starts at the length chosen by the match host (**15s**, **30s**, **60s**, or **120s**).
2. Each round consists of **3 sequential steps**: **Step 1**, **Step 2**, and **Step 3**.
3. Tap one of your agents (either on the grid or in the bottom bar) to select them. Valid squares for their next step glow on the grid.
4. Tap glowing squares — or use the bottom action buttons — to queue up to 3 steps. Numbered arrows (`1`, `2`, `3`) show your planned routes for all three agents.
5. You may tap **UNDO** to remove the last queued step for the selected agent, or the bin icon to clear that agent's steps.
6. Any step you leave empty automatically defaults to **WAIT** (hold position).
7. When you are happy with your plan, tap **`LOCK IN ORDERS`**.

### Phase 2: Simultaneous Resolution
Once both players have locked in (or the countdown reaches `0`), both agencies' orders execute together step by step:
- **Step 1** resolves for all agents -> **Step 2** resolves -> **Step 3** resolves.
- Smooth animations, radar pulses, collision flashes, and synthesized audio cues show exactly what happened, while the Tactical Intel Log records key events with sector coordinates.

---

## 4. Agent Movement & Special Abilities

### GHOST (Triangle `▲`)
- **Movement:** Moves **1 or 2 tiles per step** orthogonally (straight line or L-shape), provided neither the destination nor the square passed through is a cover wall.
- **Stealth:** Your Ghost is invisible to the opponent unless one of the three detection rules in Section 5 applies.

### TECH (Hexagon `⬡`)
- **Movement:** Moves **1 tile per step** orthogonally (up, down, left, or right).
- **Remote Hack:** If your Tech is standing 1 orthogonal square away from an unclaimed briefcase (and is not already carrying one), you may tap that briefcase or press the green **`HACK`** button. Tech stays on their square and pulls the briefcase remotely into their possession.
  - *Contested Hack:* If both Techs remotely hack the exact same briefcase on the exact same step, signal interference jams both attempts and the briefcase remains on the board.
- **3×3 Radar Scan (1 per round):** Tap **`SCAN`**, then tap any square on the 7×7 grid. During that step, Tech stays put and sweeps the 3×3 area centred on your chosen square. Any enemy agent inside that 3×3 zone triggers a tactical alert with their sector coordinate, and an enemy **Ghost** caught in the sweep is revealed!

### ENFORCER (Diamond `◆`)
- **Movement:** Moves **1 tile per step** orthogonally.
- **Tripwire (1 per match):** Tap **`TRAP`** to arm a concealed Tripwire on the Enforcer's current square at the start of that step.
  - Friendly agents walk safely over your own Tripwire.
  - The Tripwire is **completely invisible** to your opponent until stepped on.
  - The first enemy agent to enter or pass through that square (including a Ghost mid-sprint) immediately triggers it: the enemy is **eliminated**, drops any briefcase they were carrying on that square, their step ends immediately, and the Tripwire is consumed.

---

## 5. Visibility, Fog of War & Carrying a Briefcase

### Who Can See Whom?
- **Always Visible:** Both agencies can always see all **TECH** and **ENFORCER** agents on the board. This keeps matches brisk and tactical.
- **Ghost Stealth:** An enemy **GHOST** is hidden from your screen unless:
  1. **Proximity & Line of Sight:** The Ghost is within **2 squares** (Manhattan distance `<= 2`) of one of your alive agents **and** no cover wall blocks line of sight between them.
  2. **Radar Scan:** Your Tech's 3×3 Radar Scan sweeps across the Ghost's square.
  3. **Carrying a Briefcase:** The Ghost picks up an Encrypted Briefcase.
- Your own Ghost also shows a small label beneath its token on your screen: **`GHOST · HID`** when hidden from your opponent, or **`GHOST · VIS`** (with a red dashed ring) whenever your opponent can currently see it.

### How to Tell When an Operative Has a Briefcase
Whenever any operative (yours or your opponent's) picks up or hacks a briefcase, **four clear indicators** appear immediately:
1. **Docked Mini-Briefcase:** A small white briefcase icon attaches to the **top-right corner of the agent's token** on the 7×7 grid and moves with them.
2. **Pulsing Beacon Rings:** Concentric white and team-coloured **Briefcase Beacon** rings pulse continuously around the carrier on the grid.
3. **Bottom Squad Bar Icon:** For your own team, a **small briefcase icon** appears right beside that operative's name (`GHOST`, `TECH`, or `ENF`) in the bottom control bar.
4. **Tactical Intel Log Alert:** A message is logged in the right-hand sidebar announcing who secured the briefcase and in which sector (for example: `CYAN GHOST SECURED BRIEFCASE AT D4 — BEACON ACTIVE`).

### Does Carrying a Briefcase Change an Operative's Properties?
- **Visibility — YES (Major Change for Ghost):** Any operative carrying a briefcase activates a **Briefcase Beacon** that makes them **100% visible to both players at all times**. For **Ghost**, this completely disables stealth — distance and cover walls will no longer hide a Ghost while they carry a briefcase. (Tech and Enforcer are already always visible, so their visibility does not change, though both players clearly see the pulsing beacon around them.)
- **Carrying Limit — Max 1 Briefcase:** An operative can carry **at most 1 briefcase at a time**. Stepping onto or trying to hack a second briefcase while already carrying one has no effect.
- **Movement Speed — UNCHANGED:** Carrying a briefcase does **not** slow your operative down. Ghost still moves up to **2 tiles per step**; Tech and Enforcer still move **1 tile per step**.
- **Combat & Special Abilities — UNCHANGED:** Carrying a briefcase does **not** weaken combat matchups (`Ghost > Tech > Enforcer > Ghost`) and does **not** prevent Tech from running a Radar Scan or Enforcer from arming a Tripwire.

---

## 6. Role Hierarchy, Collisions & Respawns

### The Role Hierarchy (No Single "Strongest" Operative)
DEAD DROP has **no single most powerful piece**. Instead, the three roles form a **circular Rock-Paper-Scissors hierarchy** (`Ghost > Tech > Enforcer > Ghost`), where every role beats one enemy role, loses to one enemy role, and ties with its own role:

| Your Operative | Beats (Eliminates) | Loses To (Eliminated By) | Identical Role (Tie) |
| :--- | :--- | :--- | :--- |
| **GHOST (`▲`)** | **TECH (`⬡`)** | **ENFORCER (`◆`)** | **GHOST (`▲`)** → Both bounce back |
| **TECH (`⬡`)** | **ENFORCER (`◆`)** *(EMP stun)* | **GHOST (`▲`)** | **TECH (`⬡`)** → Both bounce back |
| **ENFORCER (`◆`)** | **GHOST (`▲`)** | **TECH (`⬡`)** *(EMP stun)* | **ENFORCER (`◆`)** → Both bounce back |

### What Is a "Favourable Matchup"?
A **favourable matchup** simply means pitting one of your operatives against the enemy role they beat — and keeping them away from the enemy role that beats them:
- Send your **Ghost (`▲`)** to hunt or block the enemy **Tech (`⬡`)**, while keeping Ghost clear of the enemy **Enforcer (`◆`)**.
- Send your **Tech (`⬡`)** to shut down the enemy **Enforcer (`◆`)**, while staying clear of the enemy **Ghost (`▲`)**.
- Send your **Enforcer (`◆`)** to guard briefcases against the enemy **Ghost (`▲`)**, while avoiding the enemy **Tech (`⬡`)**.

### Direct & Mid-Step Collisions
Whenever opposing agents land on the same square **or** cross paths mid-step (including head-on swaps or a Ghost attempting to sprint through an enemy), agents never phase through one another:
- The winning role immediately **eliminates** the losing role and continues its move.
- **Identical Roles (Tie):** Both agents bounce back to their previous square and stop for that sub-step.
- **Friendly Agents:** Two agents from the same agency cannot occupy the same square; if both try to enter the same tile, the stationary agent holds it and the incoming friendly bounces back.

### Briefcase Drops
If a carrier is eliminated by collision or a Tripwire, their briefcase immediately drops onto the exact square where they were eliminated and becomes free for anyone to pick up or hack.

### Respawns
Eliminated agents are not out for the whole match. They remain offline for **2 full rounds**, then automatically redeploy at their corner Extraction Zone (or the nearest open adjacent corner square if their Extraction Zone is occupied). Their countdown (`OUT · 2R`, `OUT · 1R`) is shown on the bottom agent bar.

---

## 7. Game Modes & Multiplayer

- **Interactive Tutorial (`START TUTORIAL`):** A 6-lesson guided walkthrough on the live board with no timer pressure. Ideal for first-time players.
- **Solo Practice vs AI (`SOLO VS AI`):** Play immediately as Cyan against **Sentinel AI**, a tactical computer opponent that respects Fog of War, hunts briefcases, fires Radar Scans, and deploys Tripwires. Press the **`HINT`** button in the top bar during planning at any time to pause the timer, read tailored tactical advice for your current situation, and optionally plot the recommended paths onto the grid.
- **2-Player Online (`CREATE OPERATION` / `JOIN OPERATION`):**
  - Powered by serverless **PeerJS WebRTC** — no account or game server required.
  - The player who clicks **`CREATE OPERATION`** chooses the turn timer (`15s`, `30s`, `60s`, or `120s`), plays as **Cyan**, and acts as the authoritative **Host** (managing the countdown clock, collision resolution, and Fog of War filtering so neither screen can go out of sync).
  - Share the generated **4-letter room code** with your friend; they enter it and click **`JOIN OPERATION`** to play as **Amber**.

---

## 8. Quick-Reference Cheat Sheet

- **Win Condition:** First to extract **2 Briefcases** to your corner (`A7` Cyan / `G1` Amber), or best score after **12 Rounds** (tiebreak: Eliminations -> Sudden Death).
- **Combat:** `GHOST ▲ > TECH ⬡ > ENFORCER ◆ > GHOST ▲` (Same role = Bounce).
- **Speed:** Ghost = **2 tiles/step** · Tech = **1 tile/step** · Enforcer = **1 tile/step**.
- **Abilities:** Ghost = Stealth · Tech = Remote Hack (1 tile) + 3×3 Radar Scan (1/round) · Enforcer = 1 Invisible Tripwire/match.
- **Carrying a Briefcase:** Activates a pulsing **Beacon** visible to everyone (even on Ghost).
- **Respawn:** Eliminated agents return at their corner after **2 full rounds**.
