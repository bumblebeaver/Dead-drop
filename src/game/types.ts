export type Team = 'CYAN' | 'AMBER';

export type AgentRole = 'GHOST' | 'TECH' | 'ENFORCER';

export const ROLE_DISPLAY_NAME: Record<AgentRole, string> = {
  GHOST: 'SPOOK',
  TECH: 'HACKER',
  ENFORCER: 'DOG HANDLER',
};

export const ROLE_SHORT_NAME: Record<AgentRole, string> = {
  GHOST: 'SPOOK',
  TECH: 'HACKER',
  ENFORCER: 'HANDLER',
};

export function roleName(role: AgentRole): string {
  return ROLE_DISPLAY_NAME[role];
}

export function roleShortName(role: AgentRole): string {
  return ROLE_SHORT_NAME[role];
}

export interface Pos {
  x: number; // 0..6 (A..G)
  y: number; // 0..6 (1..7)
}

export interface Agent {
  id: string; // e.g. 'CYAN_GHOST'
  team: Team;
  role: AgentRole;
  pos: Pos;
  alive: boolean;
  respawnIn: number; // 0 if alive, 2 -> 1 -> respawn on 0
  carryingBriefcaseId: string | null;
  trapUsed: boolean; // Enforcer only: 1 per match
  revealedByScan: boolean; // Ghost revealed by enemy Radar Scan
}

export interface Briefcase {
  id: string; // 'BC_1' | 'BC_2' | 'BC_3'
  pos: Pos;
  carrierId: string | null;
  extractedBy: Team | null;
}

export interface Tripwire {
  id: string;
  team: Team;
  pos: Pos;
}

export type ActionType = 'WAIT' | 'MOVE' | 'SCAN' | 'HACK' | 'TRAP';

export interface PlannedAction {
  type: ActionType;
  to?: Pos; // destination for MOVE
  via?: Pos; // intermediate tile for 2-tile Ghost MOVE
  target?: Pos; // center tile for SCAN, or briefcase tile for HACK
}

export type AgentOrders = [PlannedAction, PlannedAction, PlannedAction];

export type TeamOrders = Record<AgentRole, AgentOrders>;

export type MatchPhase = 'PLANNING' | 'RESOLVING' | 'GAME_OVER';

export interface TacticalLogEntry {
  id: string;
  round: number;
  text: string;
  severity: 'info' | 'alert' | 'cyan' | 'amber' | 'danger';
  audience: 'BOTH' | Team;
  timestamp: string;
}

export interface ChatMessage {
  id: string;
  sender: string;
  team: Team | 'SYSTEM';
  text: string;
  timestamp: string;
}

export type StepEventType =
  | 'TRAP_PLACED'
  | 'COLLISION_ELIM'
  | 'COLLISION_BOUNCE'
  | 'TRIPWIRE_TRIGGER'
  | 'RADAR_SCAN'
  | 'BRIEFCASE_PICKUP'
  | 'BRIEFCASE_HACK'
  | 'BRIEFCASE_DROP'
  | 'BRIEFCASE_EXTRACT';

export interface StepEvent {
  type: StepEventType;
  subTick: 0 | 1 | 2;
  pos: Pos;
  team?: Team;
  actorId?: string;
  victimId?: string;
  fromPos?: Pos;
  detected?: Pos[];
}

export interface ReplayStep {
  stepIndex: number; // 0, 1, 2
  startAgents: Agent[];
  midAgents: Agent[];
  endAgents: Agent[];
  midBriefcases: Briefcase[];
  endBriefcases: Briefcase[];
  startTripwires: Tripwire[];
  midTripwires: Tripwire[];
  endTripwires: Tripwire[];
  events: StepEvent[];
  logs: TacticalLogEntry[];
  scoresAfter: Record<Team, number>;
  elimsAfter: Record<Team, number>;
}

export interface WinnerInfo {
  winner: Team;
  reason: 'EXTRACTION' | 'ROUND_LIMIT_SCORE' | 'ROUND_LIMIT_ELIMS' | 'SUDDEN_DEATH';
}

export interface GameState {
  round: number;
  maxRounds: number;
  suddenDeath: boolean;
  phase: MatchPhase;
  agents: Agent[];
  briefcases: Briefcase[];
  tripwires: Tripwire[];
  scores: Record<Team, number>;
  eliminations: Record<Team, number>;
  winner: WinnerInfo | null;
  logs: TacticalLogEntry[];
}

// --- Board Constants (Symmetrical 7x7 Grid, A1–G7) ---

export const GRID_SIZE = 7;
export const MAX_ROUNDS = 12;
export const TURN_TIME_OPTIONS = [15, 30, 60, 120] as const;
export type TurnTimeSeconds = (typeof TURN_TIME_OPTIONS)[number];
export const PLANNING_SECONDS: TurnTimeSeconds = 30;
export const COL_LABELS = ['A', 'B', 'C', 'D', 'E', 'F', 'G'] as const;
export const ROW_LABELS = ['1', '2', '3', '4', '5', '6', '7'] as const;

export const EXTRACTION_ZONES: Record<Team, Pos> = {
  CYAN: { x: 0, y: 6 }, // A7
  AMBER: { x: 6, y: 0 }, // G1
};

export const SPAWN_SLOTS: Record<Team, Pos[]> = {
  CYAN: [
    { x: 0, y: 6 }, // A7 (Extraction)
    { x: 1, y: 6 }, // B7
    { x: 0, y: 5 }, // A6
    { x: 1, y: 5 }, // B6
  ],
  AMBER: [
    { x: 6, y: 0 }, // G1 (Extraction)
    { x: 5, y: 0 }, // F1
    { x: 6, y: 1 }, // G2
    { x: 5, y: 1 }, // F2
  ],
};

// 180-degree rotationally symmetrical cover walls
export const COVER_WALLS: Pos[] = [
  { x: 2, y: 1 }, // C2
  { x: 4, y: 5 }, // E6
  { x: 1, y: 3 }, // B4
  { x: 5, y: 3 }, // F4
  { x: 2, y: 4 }, // C5
  { x: 4, y: 2 }, // E3
];

export const INITIAL_BRIEFCASE_POSITIONS: Pos[] = [
  { x: 3, y: 3 }, // D4 (Center)
  { x: 1, y: 1 }, // B2 (North-West Flank)
  { x: 5, y: 5 }, // F6 (South-East Flank)
];

// --- Coordinate & Geometry Helpers ---

export function posToSector(pos: Pos): string {
  return `${COL_LABELS[pos.x] ?? '?'}${ROW_LABELS[pos.y] ?? '?'}`;
}

export function samePos(a: Pos | undefined | null, b: Pos | undefined | null): boolean {
  if (!a || !b) return false;
  return a.x === b.x && a.y === b.y;
}

export function inBounds(pos: Pos): boolean {
  return pos.x >= 0 && pos.x < GRID_SIZE && pos.y >= 0 && pos.y < GRID_SIZE;
}

export function isWall(pos: Pos): boolean {
  return COVER_WALLS.some((w) => w.x === pos.x && w.y === pos.y);
}

export function manhattan(a: Pos, b: Pos): number {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

export function otherTeam(team: Team): Team {
  return team === 'CYAN' ? 'AMBER' : 'CYAN';
}

export function agentId(team: Team, role: AgentRole): string {
  return `${team}_${role}`;
}

/**
 * Deterministic Rock-Paper-Scissors collision matrix:
 * GHOST beats TECH, TECH beats ENFORCER, ENFORCER beats GHOST.
 * Returns 1 if a beats b, -1 if b beats a, 0 if tie.
 */
export function compareRoles(a: AgentRole, b: AgentRole): 1 | -1 | 0 {
  if (a === b) return 0;
  if (
    (a === 'GHOST' && b === 'TECH') ||
    (a === 'TECH' && b === 'ENFORCER') ||
    (a === 'ENFORCER' && b === 'GHOST')
  ) {
    return 1;
  }
  return -1;
}

/**
 * Checks whether line of sight between two tiles is unobstructed by cover walls.
 * Uses Bresenham grid stepping + diagonal double-wall corner check.
 */
export function hasLineOfSight(a: Pos, b: Pos): boolean {
  if (samePos(a, b)) return true;

  // Special case: diagonal distance 1x1 — blocked only if both orthogonal corner tiles are walls
  const dxAbs = Math.abs(b.x - a.x);
  const dyAbs = Math.abs(b.y - a.y);
  if (dxAbs === 1 && dyAbs === 1) {
    return !(isWall({ x: b.x, y: a.y }) && isWall({ x: a.x, y: b.y }));
  }

  // Bresenham line algorithm for straight & longer rays
  let x0 = a.x;
  let y0 = a.y;
  const x1 = b.x;
  const y1 = b.y;
  const dx = Math.abs(x1 - x0);
  const dy = Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1;
  const sy = y0 < y1 ? 1 : -1;
  let err = dx - dy;

  while (!(x0 === x1 && y0 === y1)) {
    const e2 = 2 * err;
    const prevX = x0;
    const prevY = y0;
    if (e2 > -dy) {
      err -= dy;
      x0 += sx;
    }
    if (e2 < dx) {
      err += dx;
      y0 += sy;
    }
    if (x0 === x1 && y0 === y1) break;
    if (isWall({ x: x0, y: y0 })) return false;
    // Prevent squeezing diagonally between two adjacent walls
    if (x0 !== prevX && y0 !== prevY) {
      if (isWall({ x: x0, y: prevY }) && isWall({ x: prevX, y: y0 })) return false;
    }
  }
  return true;
}

/**
 * Visibility rules:
 * - Own team agents are always visible.
 * - Enemy TECH and ENFORCER are always visible.
 * - Enemy GHOST is invisible unless:
 *   1. Carrying a briefcase (Briefcase Beacon), OR
 *   2. Revealed by a Radar Scan, OR
 *   3. Within 2 tiles (Manhattan distance <= 2) of any alive friendly agent with clear LoS.
 */
export function isAgentVisibleToTeam(
  target: Agent,
  viewerTeam: Team,
  allAgents: Agent[]
): boolean {
  if (!target.alive) return false;
  if (target.team === viewerTeam) return true;
  if (target.role !== 'GHOST') return true;
  if (target.carryingBriefcaseId !== null) return true;
  if (target.revealedByScan) return true;

  for (const friendly of allAgents) {
    if (friendly.team === viewerTeam && friendly.alive) {
      if (manhattan(friendly.pos, target.pos) <= 2 && hasLineOfSight(friendly.pos, target.pos)) {
        return true;
      }
    }
  }
  return false;
}

export function formatTimeNow(): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function createEmptyTeamOrders(): TeamOrders {
  return {
    GHOST: [{ type: 'WAIT' }, { type: 'WAIT' }, { type: 'WAIT' }],
    TECH: [{ type: 'WAIT' }, { type: 'WAIT' }, { type: 'WAIT' }],
    ENFORCER: [{ type: 'WAIT' }, { type: 'WAIT' }, { type: 'WAIT' }],
  };
}
