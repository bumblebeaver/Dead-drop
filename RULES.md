# DEAD DROP — Official Rules Booklet

**A 2-Player Blind Simultaneous Espionage Strategy Game**  
**Play Online:** https://bumblebeaver.github.io/Dead-drop/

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
- Whenever one of your operatives enters your own Extraction Zone while carrying a briefcase, the briefcase is **extracted immediately** (+1 point) and removed from the board.

### Cover Walls (Diagonal Hatched Blocks)
- Six solid cover walls are positioned symmetrically at **`C2`**, **`B4`**, **`C5`**, **`E3`**, **`F4`**, and **`E6`**.
- Cover walls block **movement** (no operative may enter or pass through them) and block **line of sight** (preventing enemies from spotting a hidden Spook on the far side).

### The 3 Encrypted Briefcases
- Three white briefcase objective nodes start on the board:
  - **Centre:** `D4`
  - **North-West Flank:** `B2`
  - **South-East Flank:** `F6`
- All three start at the exact same distance (6 squares) from both Extraction Zones.
- Any alive operative who steps onto an unclaimed briefcase automatically picks it up. An operative can carry **at most 1 briefcase** at a time.

### Your 3 Specialist Operatives & Their Real-World Personas
Each agency commands three distinct real-world espionage specialists, identified by both **colour** (Cyan or Amber) and **distinctive icon**:

| Operative | Icon | Real-World Persona | Speed / Step | Beats | Special Ability |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **SPOOK** | Classic Fedora & Trenchcoat Spy | **Deep-Cover Field Agent** — undercover MI6/CIA infiltrator travelling light | Up to **2 tiles** | **HACKER** | **Stealth** (invisible unless spotted) |
| **HACKER** | Cyber Terminal (`>_`) | **Signals & Cyber Officer** — GCHQ / Q-Branch field electronics specialist | **1 tile** | **DOG HANDLER** | **Remote Hack** (1 tile away) |
| **DOG HANDLER** | Alert K-9 Guard Dog | **Counter-Intelligence K-9 Tracker** — security handler & trained sniffer dog | **1 tile** | **SPOOK** | **3×3 Sniff** (1/round) & **1 Concealed Booby-Trap** (man-trap/match) |

**Why each persona works the way it does:**
- **SPOOK (Deep-Cover Infiltrator):** Trained in stealth, tradecraft, and rapid movement through cover. Moves twice as fast as the others and slips unseen behind enemy lines, making them deadly against a slower electronics specialist (**Hacker**) — yet unable to slip past a trained sniffer and guard dog (**Dog Handler**).
- **HACKER (Signals & Cyber Officer):** Carries portable hacking hardware and an ultrasonic jammer. Always visible because their active electronics broadcast a signature, and slower on foot — yet they can remotely unlock an adjacent briefcase from 1 square away and use high-frequency ultrasonic countermeasures to disable a **Dog Handler's** K-9 & comms. Left unguarded, however, a **Spook** slips right past their tech.
- **DOG HANDLER (Counter-Intelligence K-9 Tracker):** A field security handler paired with a trained sniffer and guard dog. Openly visible and methodical (1 tile per step), they excel at sniffing out hidden **Spooks** across any 3×3 sector, catching them in close quarters, and rigging a single concealed **Booby-Trap** (steel-jaw man-trap) along a key corridor — though their K-9 team is vulnerable to **Hacker's** ultrasonic jammer.

### Scoreboard Strip, Controls & Encrypted Comms
- **Top Bar:** Displays your agency identity, `HINT` (in Solo vs AI), `HELP` guide, audio mute toggle, collapsible `COMMS` toggle (with an unread message badge when collapsed), and return-to-lobby button.
- **Scoreboard Strip (Always Visible Above the Grid):** Shows both agencies' live briefcase tallies at a glance — **Cyan** (with 2 briefcase slots, `0/2`, and `ELIM` count), the centre round counter (`RD XX/12` or `SUDDEN DEATH`) and countdown timer, and **Amber** (`0/2`, 2 briefcase slots, and `ELIM` count).
- **Bottom Tactical Dock:** Shows your 3 operatives (`SPOOK`, `HACKER`, `HANDLER`) with their queued step progress, carried briefcase icon, or red `KO · 2 RDS` / `KO · 1 RD` respawn countdown, action buttons (`WAIT`, `HACK`, `SNIFF`, `BOOBY-TRAP`, `UNDO`, Clear), and the **`LOCK IN ORDERS`** button.
- **Encrypted Comms Sidebar (Right):** Collapsible panel containing the full sector-coded **Tactical Intel Log** (recording every pickup, Sniff sweep, Booby-Trap, elimination, and extraction) and **Encrypted Comms** live chat.

---

## 3. How a Round Works

DEAD DROP uses **blind simultaneous turns** ("WeGo"): both players plan in secret at the same time, then watch both plans unfold together.

### Phase 1: Blind Planning
1. A countdown timer starts at the length chosen by the match host (**15s**, **30s**, **60s**, or **120s**).
2. Each round consists of **3 sequential steps**: **Step 1**, **Step 2**, and **Step 3**.
3. Tap one of your operatives (either on the grid or in the bottom bar) to select them. Valid squares for their next step glow on the grid.
4. Tap glowing squares — or use the bottom action buttons — to queue up to 3 steps. Numbered arrows (`1`, `2`, `3`) show your planned routes for all three operatives.
5. You may tap **UNDO** to remove the last queued step for the selected operative, or the bin icon to clear that operative's steps.
6. Any step you leave empty automatically defaults to **WAIT** (hold position).
7. When you are happy with your plan, tap **`LOCK IN ORDERS`**.

### Phase 2: Simultaneous Resolution
Once both players have locked in (or the countdown reaches `0`), both agencies' orders execute together step by step:
- **Step 1** resolves for all operatives → **Step 2** resolves → **Step 3** resolves.
- Smooth animations, scent sweeps, collision flashes, and synthesized audio cues show exactly what happened, while the Tactical Intel Log records key events with sector coordinates.

---

## 4. Operative Movement & Special Abilities

### How Grid Movement Works (Horizontal & Vertical Only)
All movement on the 7×7 grid is **strictly orthogonal (up, down, left, or right — never diagonal)**:
- **HACKER** and **DOG HANDLER** move **1 square per step**, so their reachable squares are always directly above, below, left, or right (4 directions — never diagonally).
- **SPOOK** moves **up to 2 orthogonal squares per step**, meaning Spook can move 1 square orthogonally, 2 squares in a straight line, **or 2 squares in an L-shape** (for example, 1 square up and 1 square right). An L-shape move lets Spook *land* on a diagonally adjacent square, provided at least one of the two squares it turns through is not a cover wall.
- **Cover walls** block both moving into them and passing through them.
- **Empty steps:** You do not have to queue all 3 steps for every operative — any step you leave blank automatically counts as **`WAIT`** (hold position).

### SPOOK (Classic Fedora Spy — Deep-Cover Infiltrator)
- **Movement:** Moves **1 or 2 orthogonal tiles per step** (straight line or L-shape through an open intermediate square).
- **Stealth:** Your Spook is invisible to the opponent unless one of the three detection rules in Section 5 applies.

### HACKER (Cyber Terminal — Signals & Cyber Officer)
- **Movement:** Moves **1 tile per step** horizontally or vertically (never diagonally).
- **Remote Hack:** If your Hacker is standing **1 orthogonal square away** (up, down, left, or right — not diagonally) from an **unclaimed** briefcase sitting on the floor (and Hacker is not already carrying one), you may tap that briefcase or press the green **`HACK`** button. Hacker stays on their square and pulls the briefcase remotely into their possession.
  - *Note:* Remote Hack **cannot** steal a briefcase out of an enemy operative's hands — you must eliminate the carrier first so they drop it (see Section 5).
  - *Contested Hack:* If both Hackers remotely hack the exact same briefcase on the exact same step, signal interference jams both attempts and the briefcase remains on the board.

### DOG HANDLER (Alert K-9 — Counter-Intelligence Tracker)
- **Movement:** Moves **1 tile per step** horizontally or vertically (never diagonally).
- **3×3 Sniff Scent Sweep (1 per round):** Tap **`SNIFF`**, then tap any square on the 7×7 grid. During that step, Dog Handler stays put while their sniffer dog sweeps the 3×3 area centred on your chosen square. Any enemy operative inside that 3×3 zone triggers a scent alert with their sector coordinate, and an enemy **Spook** caught in the sweep is revealed!
- **Concealed Booby-Trap (Man-Trap · 1 per match):** Tap **`BOOBY-TRAP 1/1`** to arm a concealed steel-jaw man-trap on the Dog Handler's current square at the start of that step.
  - **How you see it:** Your armed Booby-Trap appears on your screen as a rose-red **steel-jaw man-trap** marked `TRAP`.
  - **Invisible to your opponent:** The enemy cannot see your Booby-Trap until one of their operatives springs it.
  - **Safe for your own squad:** Friendly operatives walk safely over your own Booby-Trap without setting it off.
  - **Instant ambush (beats every role):** The first enemy operative to step onto or sprint through that square (including a hidden Spook mid-sprint, or even an enemy Hacker who normally beats Dog Handler!) immediately springs the jaws — they are **eliminated** for 2 full rounds, drop any briefcase they were carrying onto that square, their step ends immediately, and the Booby-Trap is consumed.
  - **Best places to plant it:** Narrow chokepoints between cover walls (like `D4` or lanes leading to `B2`/`F6`), or the direct return path to the enemy Extraction Zone (`G1` / `A7`).

---

## 5. Visibility, Fog of War & Carrying a Briefcase

### Who Can See Whom?
- **Always Visible:** Both agencies can always see all **HACKER** and **DOG HANDLER** operatives on the board. This keeps matches brisk and tactical.
- **Spook Stealth:** An enemy **SPOOK** is hidden from your screen unless:
  1. **Proximity & Line of Sight:** The Spook is within **2 squares** (Manhattan distance `<= 2`) of one of your alive operatives **and** no cover wall blocks line of sight between them.
  2. **Sniff Sweep:** Your Dog Handler's 3×3 Sniff sweeps across the Spook's square.
  3. **Carrying a Briefcase:** The Spook picks up an Encrypted Briefcase.
- Your own Spook also shows a small label beneath its icon on your screen: **`SPOOK · HID`** when hidden from your opponent, or **`SPOOK · VIS`** (with a red dashed ring) whenever your opponent can currently see it.

### How to Tell When an Operative Has a Briefcase
Whenever any operative (yours or your opponent's) picks up or hacks a briefcase, **four clear indicators** appear immediately:
1. **Docked Mini-Briefcase:** A small white briefcase icon attaches to the **top-right corner of the operative's icon** on the 7×7 grid and moves with them.
2. **Pulsing Beacon Rings:** Concentric white and team-coloured **Briefcase Beacon** rings pulse continuously around the carrier on the grid.
3. **Bottom Squad Bar Icon:** For your own team, a **small briefcase icon** appears right beside that operative's name (`SPOOK`, `HACKER`, or `HANDLER`) in the bottom control bar.
4. **Tactical Intel Log Alert:** A message is logged in the right-hand sidebar announcing who secured the briefcase and in which sector (for example: `CYAN SPOOK SECURED BRIEFCASE AT D4 — BEACON ACTIVE`).

### Does Carrying a Briefcase Change an Operative's Properties?
- **Visibility — YES (Major Change for Spook):** Any operative carrying a briefcase activates a **Briefcase Beacon** that makes them **100% visible to both players at all times**. For **Spook**, this completely disables stealth — distance and cover walls will no longer hide a Spook while they carry a briefcase. (Hacker and Dog Handler are already always visible, so their visibility does not change, though both players clearly see the pulsing beacon around them.)
- **Carrying Limit — Max 1 Briefcase:** An operative can carry **at most 1 briefcase at a time**. Stepping onto or trying to hack a second briefcase while already carrying one has no effect.
- **Movement Speed — UNCHANGED:** Carrying a briefcase does **not** slow your operative down. Spook still moves up to **2 tiles per step**; Hacker and Dog Handler still move **1 tile per step**.
- **Combat & Special Abilities — UNCHANGED:** Carrying a briefcase does **not** weaken combat matchups (`Spook > Hacker > Dog Handler > Spook`) and does **not** prevent Dog Handler from running a 3×3 Sniff or arming a Booby-Trap.

### Can You Take a Briefcase Off an Opponent's Operative?
- **While an enemy is carrying it on the board — YES:** You cannot use Hacker's Remote Hack directly on a carried briefcase, but you can force the carrier to drop it in two ways:
  1. **Eliminate the carrier in a collision** with the operative that beats their role (`Spook > Hacker > Dog Handler > Spook` — for example, send your **Spook** to collide with an enemy **Hacker** carrying a briefcase). If your winning operative finishes on that same square and is not already carrying one, they **immediately scoop up the dropped briefcase** on that exact step!
  2. **Catch them in your Dog Handler's Booby-Trap:** Any enemy carrier who steps onto or sprints across your concealed steel-jaw man-trap is eliminated immediately and drops the briefcase onto that square for anyone to grab or hack.
- **After an enemy extracts it to their corner (`G1` or `A7`) — NO:** Once an operative delivers a briefcase to their own Extraction Zone, it is permanently banked (+1 on the Scoreboard Strip) and removed from play. You cannot steal back an already-extracted briefcase — intercept the carrier before they reach their corner!

### Automatic Extraction
As soon as a carrying operative steps onto your own corner **Extraction Zone** (`A7` for Cyan, `G1` for Amber) — or if your Hacker remotely hacks an adjacent briefcase while already standing on your Extraction Zone — the briefcase is **extracted automatically** (+1 point on the Scoreboard Strip) with no extra button press required.

---

## 6. Role Hierarchy, Collisions & Respawns

### The Role Hierarchy (No Single "Strongest" Operative)
DEAD DROP has **no single most powerful piece**. Instead, the three roles form a **circular Rock-Paper-Scissors hierarchy** (`Spook > Hacker > Dog Handler > Spook`), where every role beats one enemy role, loses to one enemy role, and ties with its own role:

| Your Operative | Beats (Eliminates) | Loses To (Eliminated By) | Identical Role (Tie) |
| :--- | :--- | :--- | :--- |
| **SPOOK** | **HACKER** | **DOG HANDLER** | **SPOOK** → Both bounce back |
| **HACKER** | **DOG HANDLER** *(Ultrasonic jam)* | **SPOOK** | **HACKER** → Both bounce back |
| **DOG HANDLER** | **SPOOK** | **HACKER** *(Ultrasonic jam)* | **DOG HANDLER** → Both bounce back |

### What Is a "Favourable Matchup"?
A **favourable matchup** simply means pitting one of your operatives against the enemy role they beat — and keeping them away from the enemy role that beats them:
- Send your **Spook** to hunt or block the enemy **Hacker**, while keeping Spook clear of the enemy **Dog Handler**.
- Send your **Hacker** to shut down the enemy **Dog Handler**, while staying clear of the enemy **Spook**.
- Send your **Dog Handler** to sniff out and guard briefcases against the enemy **Spook**, while avoiding the enemy **Hacker**.

### What Happens When Two Operatives Land on the Same Square (or Cross Paths)?
Because both players' orders execute simultaneously on Step 1, Step 2, and Step 3, opposing operatives can land on the exact same square at the same time — or cross paths head-on (swapping squares, or a Spook trying to sprint straight through an enemy). Operatives can **never** pass through each other:
- **Different Enemy Roles:** The winning role in the triangle **eliminates** the losing role immediately and keeps the square. The eliminated operative drops any briefcase they carried onto that square (which the winner picks up straight away if landing there and not already carrying one) and goes offline for 2 full rounds.
- **Identical Enemy Roles (Tie):** Neither wins — **both bounce back** to the square they came from and stop moving for that step.
- **Two Friendly Operatives:** Two operatives from your own agency cannot share the same square. If you accidentally send two of your own operatives onto the same tile on the same step, one keeps the square and the other safely bounces back with no harm done.

### Respawns (Why an Operative Disappears & `KO · 2 RDS`)
When one of your operatives is eliminated (either in a collision with the enemy counter-role — such as an enemy **Dog Handler** catching your **Spook** — or by stepping onto an invisible enemy **Booby-Trap**), they **disappear from the grid** and are temporarily knocked out. They are not out for the whole match: they remain offline for **2 full rounds**, then automatically redeploy at your corner Extraction Zone (or the nearest open adjacent corner square if your Extraction Zone is occupied). While knocked out, a red countdown label (**`KO · 2 RDS`** then **`KO · 1 RD`**) appears beside their icon on the bottom operative bar, and the Tactical Intel Log in the `COMMS` sidebar explains exactly how they were eliminated.

---

## 7. Game Modes & Multiplayer

- **Interactive Tutorial (`START TUTORIAL`):** A 7-lesson guided walkthrough on the live board with no timer pressure — letting you practise Spook movement, Dog Handler's 3×3 Sniff sweep, and Dog Handler's concealed Booby-Trap. Ideal for first-time players.
- **Solo Practice vs AI (`SOLO VS AI`):** Play immediately as Cyan against **Sentinel AI**, a tactical computer opponent that respects Fog of War, hunts briefcases, runs 3×3 Sniff sweeps, and arms concealed Booby-Traps. Press the **`HINT`** button in the top bar during planning at any time to pause the timer, read tailored tactical advice for your current situation, and optionally plot the recommended paths onto the grid.
- **2-Player Online (`CREATE OPERATION` / `JOIN OPERATION`):**
  - Powered by serverless **PeerJS WebRTC** — no account or game server required.
  - The player who clicks **`CREATE OPERATION`** chooses the turn timer (`15s`, `30s`, `60s`, or `120s`), plays as **Cyan**, and acts as the authoritative **Host** (managing the countdown clock, collision resolution, and Fog of War filtering so neither screen can go out of sync).
  - Share the generated **4-letter room code** with your friend; they enter it and click **`JOIN OPERATION`** to play as **Amber**.

---

## 8. Quick-Reference Cheat Sheet

- **Win Condition:** First to extract **2 Briefcases** to your corner (`A7` Cyan / `G1` Amber), or best score after **12 Rounds** (tiebreak: Eliminations → Sudden Death).
- **Combat:** `SPOOK > HACKER > DOG HANDLER > SPOOK` (Same role = Bounce).
- **Speed:** Spook = **2 tiles/step** · Hacker = **1 tile/step** · Dog Handler = **1 tile/step** (orthogonal only).
- **Abilities:** Spook = Stealth · Hacker = Remote Hack (1 tile) · Dog Handler = 3×3 Sniff (1/round) + 1 Invisible Booby-Trap (man-trap)/match.
- **Carrying a Briefcase:** Activates a pulsing **Beacon** visible to everyone (even on Spook).
- **Respawn:** Eliminated operatives disappear and show `KO · 2 RDS` until returning at their corner after **2 full rounds**.
