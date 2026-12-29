import {
  Agent,
  AgentRole,
  Briefcase,
  EXTRACTION_ZONES,
  GameState,
  INITIAL_BRIEFCASE_POSITIONS,
  MAX_ROUNDS,
  PlannedAction,
  Pos,
  ReplayStep,
  SPAWN_SLOTS,
  StepEvent,
  TacticalLogEntry,
  Team,
  TeamOrders,
  Tripwire,
  WinnerInfo,
  agentId,
  compareRoles,
  formatTimeNow,
  inBounds,
  isAgentVisibleToTeam,
  isWall,
  manhattan,
  otherTeam,
  posToSector,
  roleName,
  samePos,
} from './types';

let logSeq = 1;

export function makeLog(
  round: number,
  text: string,
  severity: TacticalLogEntry['severity'] = 'info',
  audience: TacticalLogEntry['audience'] = 'BOTH'
): TacticalLogEntry {
  return {
    id: `log-${Date.now()}-${logSeq++}`,
    round,
    text,
    severity,
    audience,
    timestamp: formatTimeNow(),
  };
}

export function cloneAgents(agents: Agent[]): Agent[] {
  return agents.map((a) => ({ ...a, pos: { ...a.pos } }));
}

export function cloneBriefcases(briefcases: Briefcase[]): Briefcase[] {
  return briefcases.map((b) => ({ ...b, pos: { ...b.pos } }));
}

export function cloneTripwires(tripwires: Tripwire[]): Tripwire[] {
  return tripwires.map((t) => ({ ...t, pos: { ...t.pos } }));
}

export function createInitialGameState(): GameState {
  const agents: Agent[] = [
    // CYAN Agency (Bottom-Left A7 Corner)
    {
      id: agentId('CYAN', 'GHOST'),
      team: 'CYAN',
      role: 'GHOST',
      pos: { x: 0, y: 5 }, // A6
      alive: true,
      respawnIn: 0,
      carryingBriefcaseId: null,
      trapUsed: false,
      revealedByScan: false,
    },
    {
      id: agentId('CYAN', 'TECH'),
      team: 'CYAN',
      role: 'TECH',
      pos: { x: 0, y: 6 }, // A7
      alive: true,
      respawnIn: 0,
      carryingBriefcaseId: null,
      trapUsed: false,
      revealedByScan: false,
    },
    {
      id: agentId('CYAN', 'ENFORCER'),
      team: 'CYAN',
      role: 'ENFORCER',
      pos: { x: 1, y: 6 }, // B7
      alive: true,
      respawnIn: 0,
      carryingBriefcaseId: null,
      trapUsed: false,
      revealedByScan: false,
    },
    // AMBER Agency (Top-Right G1 Corner — 180° symmetrical)
    {
      id: agentId('AMBER', 'GHOST'),
      team: 'AMBER',
      role: 'GHOST',
      pos: { x: 6, y: 1 }, // G2
      alive: true,
      respawnIn: 0,
      carryingBriefcaseId: null,
      trapUsed: false,
      revealedByScan: false,
    },
    {
      id: agentId('AMBER', 'TECH'),
      team: 'AMBER',
      role: 'TECH',
      pos: { x: 6, y: 0 }, // G1
      alive: true,
      respawnIn: 0,
      carryingBriefcaseId: null,
      trapUsed: false,
      revealedByScan: false,
    },
    {
      id: agentId('AMBER', 'ENFORCER'),
      team: 'AMBER',
      role: 'ENFORCER',
      pos: { x: 5, y: 0 }, // F1
      alive: true,
      respawnIn: 0,
      carryingBriefcaseId: null,
      trapUsed: false,
      revealedByScan: false,
    },
  ];

  const briefcases: Briefcase[] = INITIAL_BRIEFCASE_POSITIONS.map((pos, idx) => ({
    id: `BC_${idx + 1}`,
    pos: { ...pos },
    carrierId: null,
    extractedBy: null,
  }));

  return {
    round: 1,
    maxRounds: MAX_ROUNDS,
    suddenDeath: false,
    phase: 'PLANNING',
    agents,
    briefcases,
    tripwires: [],
    scores: { CYAN: 0, AMBER: 0 },
    eliminations: { CYAN: 0, AMBER: 0 },
    winner: null,
    logs: [
      makeLog(1, 'OPERATION LIVE — EXTRACT 2 BRIEFCASE NODES TO WIN', 'info', 'BOTH'),
      makeLog(1, 'ROUND 01 — QUEUE 3 ACTION STEPS AND LOCK IN ORDERS', 'info', 'BOTH'),
    ],
  };
}

/**
 * Returns all valid move destinations (and explicit `via` tile for 2-tile Ghost moves)
 * from `origin` for a given role.
 */
export interface ReachableTile {
  to: Pos;
  via?: Pos;
}

const ORTHO_DIRS: Pos[] = [
  { x: 1, y: 0 },
  { x: -1, y: 0 },
  { x: 0, y: 1 },
  { x: 0, y: -1 },
];

export function getReachableTiles(origin: Pos, role: AgentRole): ReachableTile[] {
  const results: ReachableTile[] = [];
  const seen = new Set<string>();
  const key = (p: Pos) => `${p.x},${p.y}`;

  // 1-tile orthogonal moves
  const step1Tiles: Pos[] = [];
  for (const d of ORTHO_DIRS) {
    const next = { x: origin.x + d.x, y: origin.y + d.y };
    if (inBounds(next) && !isWall(next)) {
      step1Tiles.push(next);
      seen.add(key(next));
      results.push({ to: next });
    }
  }

  // Ghost can also move 2 tiles per step (straight or L-shape through an open `via` tile)
  if (role === 'GHOST') {
    // Straight 2-tile moves first for crispest visual routing
    for (const mid of step1Tiles) {
      const dx = mid.x - origin.x;
      const dy = mid.y - origin.y;
      const straight = { x: mid.x + dx, y: mid.y + dy };
      if (inBounds(straight) && !isWall(straight) && !seen.has(key(straight))) {
        seen.add(key(straight));
        results.push({ to: straight, via: mid });
      }
    }
    // L-shaped 2-tile moves
    for (const mid of step1Tiles) {
      for (const d of ORTHO_DIRS) {
        const next = { x: mid.x + d.x, y: mid.y + d.y };
        if (
          inBounds(next) &&
          !isWall(next) &&
          !samePos(next, origin) &&
          !seen.has(key(next))
        ) {
          seen.add(key(next));
          results.push({ to: next, via: mid });
        }
      }
    }
  }

  return results;
}

/**
 * Computes the simulated position of an agent after `stepCount` planned steps (0..3).
 */
export function getPlannedPosition(
  startPos: Pos,
  actions: PlannedAction[],
  stepCount: number
): Pos {
  let cur = { ...startPos };
  for (let i = 0; i < Math.min(stepCount, actions.length); i++) {
    const act = actions[i];
    if (act.type === 'MOVE' && act.to) {
      cur = { ...act.to };
    }
  }
  return cur;
}

/**
 * Validates and sanitizes a team's orders against the current authoritative state
 * (ensuring Host Authority cannot be broken by invalid/tampered payloads).
 */
export function validateTeamOrders(
  state: GameState,
  team: Team,
  rawOrders: TeamOrders
): TeamOrders {
  const sanitized: TeamOrders = {
    GHOST: [{ type: 'WAIT' }, { type: 'WAIT' }, { type: 'WAIT' }],
    TECH: [{ type: 'WAIT' }, { type: 'WAIT' }, { type: 'WAIT' }],
    ENFORCER: [{ type: 'WAIT' }, { type: 'WAIT' }, { type: 'WAIT' }],
  };

  for (const role of ['GHOST', 'TECH', 'ENFORCER'] as AgentRole[]) {
    const agent = state.agents.find((a) => a.team === team && a.role === role);
    if (!agent || !agent.alive) continue;

    const inputSteps = rawOrders?.[role] ?? [];
    let curPos = { ...agent.pos };
    let scanUsedThisRound = false;
    let trapQueued = agent.trapUsed;

    for (let s = 0; s < 3; s++) {
      const act = inputSteps[s];
      if (!act || act.type === 'WAIT') {
        sanitized[role][s] = { type: 'WAIT' };
        continue;
      }

      if (act.type === 'MOVE' && act.to && inBounds(act.to) && !isWall(act.to)) {
        const reachable = getReachableTiles(curPos, role);
        const match = reachable.find((r) => samePos(r.to, act.to));
        if (match) {
          // If client provided a valid custom `via` for Ghost L-shape, accept it; else use canonical `match.via`
          let validVia = match.via;
          if (
            role === 'GHOST' &&
            act.via &&
            inBounds(act.via) &&
            !isWall(act.via) &&
            manhattan(curPos, act.via) === 1 &&
            manhattan(act.via, act.to) === 1
          ) {
            validVia = { ...act.via };
          }
          sanitized[role][s] = {
            type: 'MOVE',
            to: { ...act.to },
            ...(validVia ? { via: { ...validVia } } : {}),
          };
          curPos = { ...act.to };
          continue;
        }
      }

      if (
        act.type === 'SCAN' &&
        role === 'ENFORCER' &&
        !scanUsedThisRound &&
        act.target &&
        inBounds(act.target)
      ) {
        scanUsedThisRound = true;
        sanitized[role][s] = { type: 'SCAN', target: { ...act.target } };
        continue;
      }

      if (
        act.type === 'HACK' &&
        role === 'TECH' &&
        act.target &&
        inBounds(act.target) &&
        manhattan(curPos, act.target) === 1
      ) {
        sanitized[role][s] = { type: 'HACK', target: { ...act.target } };
        continue;
      }

      if (act.type === 'TRAP' && role === 'ENFORCER' && !trapQueued) {
        trapQueued = true;
        sanitized[role][s] = { type: 'TRAP' };
        continue;
      }

      sanitized[role][s] = { type: 'WAIT' };
    }
  }

  return sanitized;
}

/**
 * Helper to eliminate an agent, drop their briefcase at `dropPos`, and credit killer team.
 */
function eliminateAgent(
  victim: Agent,
  dropPos: Pos,
  briefcases: Briefcase[],
  eliminations: Record<Team, number>,
  events: StepEvent[],
  subTick: 0 | 1 | 2
) {
  if (!victim.alive) return;
  victim.alive = false;
  victim.respawnIn = 2; // Respawns after 2 full rounds
  victim.revealedByScan = false;
  victim.pos = { ...dropPos };
  eliminations[otherTeam(victim.team)] += 1;

  if (victim.carryingBriefcaseId) {
    const bc = briefcases.find((b) => b.id === victim.carryingBriefcaseId);
    if (bc) {
      bc.carrierId = null;
      bc.pos = { ...dropPos };
      events.push({
        type: 'BRIEFCASE_DROP',
        subTick,
        pos: { ...dropPos },
        team: victim.team,
        actorId: victim.id,
      });
    }
    victim.carryingBriefcaseId = null;
  }
}

/**
 * Syncs carried briefcases to match their carrier's current position.
 */
function syncCarriedBriefcases(agents: Agent[], briefcases: Briefcase[]) {
  for (const bc of briefcases) {
    if (bc.carrierId && !bc.extractedBy) {
      const carrier = agents.find((a) => a.id === bc.carrierId && a.alive);
      if (carrier) {
        bc.pos = { ...carrier.pos };
      }
    }
  }
}

/**
 * Checks briefcase pickup (for uncarried briefcases on agent's tile) and
 * immediate extraction if carrying a briefcase onto own Extraction Zone.
 */
function checkPickupsAndExtractions(
  agents: Agent[],
  briefcases: Briefcase[],
  scores: Record<Team, number>,
  events: StepEvent[],
  logs: TacticalLogEntry[],
  round: number,
  subTick: 1 | 2
) {
  syncCarriedBriefcases(agents, briefcases);

  // Pickups
  for (const agent of agents) {
    if (!agent.alive || agent.carryingBriefcaseId) continue;
    const freeBc = briefcases.find(
      (b) => !b.extractedBy && !b.carrierId && samePos(b.pos, agent.pos)
    );
    if (freeBc) {
      freeBc.carrierId = agent.id;
      agent.carryingBriefcaseId = freeBc.id;
      events.push({
        type: 'BRIEFCASE_PICKUP',
        subTick,
        pos: { ...agent.pos },
        team: agent.team,
        actorId: agent.id,
      });
      logs.push(
        makeLog(
          round,
          `${agent.team} ${roleName(agent.role)} SECURED BRIEFCASE AT ${posToSector(agent.pos)} — BEACON ACTIVE`,
          agent.team === 'CYAN' ? 'cyan' : 'amber',
          'BOTH'
        )
      );
    }
  }

  // Extractions
  for (const agent of agents) {
    if (!agent.alive || !agent.carryingBriefcaseId) continue;
    const zone = EXTRACTION_ZONES[agent.team];
    if (samePos(agent.pos, zone)) {
      const bc = briefcases.find((b) => b.id === agent.carryingBriefcaseId);
      if (bc && !bc.extractedBy) {
        bc.extractedBy = agent.team;
        bc.carrierId = null;
        agent.carryingBriefcaseId = null;
        scores[agent.team] += 1;
        events.push({
          type: 'BRIEFCASE_EXTRACT',
          subTick,
          pos: { ...zone },
          team: agent.team,
          actorId: agent.id,
        });
        logs.push(
          makeLog(
            round,
            `BRIEFCASE EXTRACTED AT ${posToSector(zone)} — ${agent.team} AGENCY SCORES (${scores[agent.team]}/2)`,
            agent.team === 'CYAN' ? 'cyan' : 'amber',
            'BOTH'
          )
        );
      }
    }
  }
}

function checkMidMatchVictory(
  scores: Record<Team, number>,
  suddenDeath: boolean
): WinnerInfo | null {
  if (suddenDeath) {
    if (scores.CYAN > scores.AMBER) {
      return { winner: 'CYAN', reason: 'SUDDEN_DEATH' };
    }
    if (scores.AMBER > scores.CYAN) {
      return { winner: 'AMBER', reason: 'SUDDEN_DEATH' };
    }
  }
  if (scores.CYAN >= 2) {
    return { winner: 'CYAN', reason: 'EXTRACTION' };
  }
  if (scores.AMBER >= 2) {
    return { winner: 'AMBER', reason: 'EXTRACTION' };
  }
  return null;
}

/**
 * Resolves a single sub-tick (either sub-tick 1 or sub-tick 2) of simultaneous movement,
 * edge-swap collisions, same-tile collisions, friendly bounce resolution, tripwires,
 * briefcase pickups, and extractions.
 */
function resolveSubTick(
  subTick: 1 | 2,
  agents: Agent[],
  briefcases: Briefcase[],
  tripwires: Tripwire[],
  intendedTargets: Map<string, Pos>,
  scores: Record<Team, number>,
  eliminations: Record<Team, number>,
  events: StepEvent[],
  logs: TacticalLogEntry[],
  round: number
): Set<string> {
  const haltedIds = new Set<string>(); // Agents whose movement stops (bounced or eliminated)
  const prevPositions = new Map<string, Pos>();
  const resolvedTargets = new Map<string, Pos>();

  for (const a of agents) {
    if (!a.alive) continue;
    prevPositions.set(a.id, { ...a.pos });
    resolvedTargets.set(a.id, { ...(intendedTargets.get(a.id) ?? a.pos) });
  }

  const eliminatedInTick = new Map<string, { pos: Pos; by: Agent }>();
  const bouncedIds = new Set<string>();

  // 1. Check Enemy Edge-Swap Collisions (head-on crossing: A->B while B->A)
  const aliveList = agents.filter((a) => a.alive);
  for (let i = 0; i < aliveList.length; i++) {
    for (let j = i + 1; j < aliveList.length; j++) {
      const a = aliveList[i];
      const b = aliveList[j];
      if (a.team === b.team) continue;

      const aPrev = prevPositions.get(a.id)!;
      const bPrev = prevPositions.get(b.id)!;
      const aNext = resolvedTargets.get(a.id)!;
      const bNext = resolvedTargets.get(b.id)!;

      // Head-on swap: both actually moved into each other's starting tile
      if (!samePos(aPrev, aNext) && samePos(aNext, bPrev) && samePos(bNext, aPrev)) {
        const cmp = compareRoles(a.role, b.role);
        if (cmp === 1) {
          eliminatedInTick.set(b.id, { pos: { ...bPrev }, by: a });
        } else if (cmp === -1) {
          eliminatedInTick.set(a.id, { pos: { ...aPrev }, by: b });
        } else {
          // Identical roles bounce back to previous tile
          bouncedIds.add(a.id);
          bouncedIds.add(b.id);
          resolvedTargets.set(a.id, { ...aPrev });
          resolvedTargets.set(b.id, { ...bPrev });
          events.push({
            type: 'COLLISION_BOUNCE',
            subTick,
            pos: { ...aPrev },
            actorId: a.id,
          });
          events.push({
            type: 'COLLISION_BOUNCE',
            subTick,
            pos: { ...bPrev },
            actorId: b.id,
          });
          logs.push(
            makeLog(
              round,
              `HEAD-ON STANDOFF (${roleName(a.role)} VS ${roleName(b.role)}) BETWEEN ${posToSector(aPrev)} & ${posToSector(bPrev)} — BOTH BOUNCED`,
              'alert',
              'BOTH'
            )
          );
        }
      }
    }
  }

  // Apply edge-swap eliminations immediately so eliminated agents don't collide again at destination
  for (const [victimId, info] of eliminatedInTick.entries()) {
    const victim = agents.find((a) => a.id === victimId);
    if (victim && victim.alive) {
      const verb =
        info.by.role === 'TECH' ? 'ULTRASONIC JAMMED' : 'ELIMINATED';
      eliminateAgent(victim, info.pos, briefcases, eliminations, events, subTick);
      haltedIds.add(victim.id);
      events.push({
        type: 'COLLISION_ELIM',
        subTick,
        pos: { ...info.pos },
        team: info.by.team,
        actorId: info.by.id,
        victimId: victim.id,
      });
      logs.push(
        makeLog(
          round,
          `${info.by.team} ${roleName(info.by.role)} ${verb} ${victim.team} ${roleName(victim.role)} AT ${posToSector(info.pos)}`,
          'danger',
          'BOTH'
        )
      );
    }
  }

  // 2. Check Same-Tile Enemy Collisions among still-alive agents
  const byTile = new Map<string, Agent[]>();
  for (const a of agents) {
    if (!a.alive) continue;
    const t = resolvedTargets.get(a.id)!;
    const k = `${t.x},${t.y}`;
    const arr = byTile.get(k) ?? [];
    arr.push(a);
    byTile.set(k, arr);
  }

  const tileElims = new Map<string, { pos: Pos; by: Agent }>();

  for (const group of byTile.values()) {
    if (group.length < 2) continue;
    const hasCyan = group.some((a) => a.team === 'CYAN');
    const hasAmber = group.some((a) => a.team === 'AMBER');
    if (!hasCyan || !hasAmber) continue;

    for (let i = 0; i < group.length; i++) {
      for (let j = i + 1; j < group.length; j++) {
        const a = group[i];
        const b = group[j];
        if (a.team === b.team) continue;

        const tilePos = resolvedTargets.get(a.id)!;
        const cmp = compareRoles(a.role, b.role);
        if (cmp === 1) {
          tileElims.set(b.id, { pos: { ...tilePos }, by: a });
        } else if (cmp === -1) {
          tileElims.set(a.id, { pos: { ...tilePos }, by: b });
        } else {
          // Tie: both bounce back to their previous tiles
          bouncedIds.add(a.id);
          bouncedIds.add(b.id);
          const aPrev = prevPositions.get(a.id)!;
          const bPrev = prevPositions.get(b.id)!;
          resolvedTargets.set(a.id, { ...aPrev });
          resolvedTargets.set(b.id, { ...bPrev });
          events.push({
            type: 'COLLISION_BOUNCE',
            subTick,
            pos: { ...tilePos },
            actorId: a.id,
          });
          logs.push(
            makeLog(
              round,
              `COLLISION TIE (${roleName(a.role)} VS ${roleName(b.role)}) AT ${posToSector(tilePos)} — BOTH BOUNCED BACK`,
              'alert',
              'BOTH'
            )
          );
        }
      }
    }
  }

  for (const [victimId, info] of tileElims.entries()) {
    const victim = agents.find((a) => a.id === victimId);
    if (victim && victim.alive) {
      const verb = info.by.role === 'TECH' ? 'ULTRASONIC JAMMED' : 'ELIMINATED';
      eliminateAgent(victim, info.pos, briefcases, eliminations, events, subTick);
      haltedIds.add(victim.id);
      events.push({
        type: 'COLLISION_ELIM',
        subTick,
        pos: { ...info.pos },
        team: info.by.team,
        actorId: info.by.id,
        victimId: victim.id,
      });
      logs.push(
        makeLog(
          round,
          `${info.by.team} ${roleName(info.by.role)} ${verb} ${victim.team} ${roleName(victim.role)} AT ${posToSector(info.pos)}`,
          'danger',
          'BOTH'
        )
      );
    }
  }

  for (const id of bouncedIds) {
    haltedIds.add(id);
  }

  // 3. Ensure no two surviving friendly agents stack on the same tile
  let changed = true;
  let guard = 0;
  while (changed && guard < 10) {
    changed = false;
    guard++;
    const occ = new Map<string, Agent[]>();
    for (const a of agents) {
      if (!a.alive) continue;
      const t = resolvedTargets.get(a.id)!;
      const k = `${t.x},${t.y}`;
      const list = occ.get(k) ?? [];
      list.push(a);
      occ.set(k, list);
    }
    for (const list of occ.values()) {
      if (list.length <= 1) continue;
      // Keep whoever was stationary on this tile, else first in deterministic role priority
      const stationary = list.find((a) => samePos(prevPositions.get(a.id), resolvedTargets.get(a.id)));
      const keeper = stationary ?? list[0];
      for (const other of list) {
        if (other.id === keeper.id) continue;
        const prev = prevPositions.get(other.id)!;
        if (!samePos(resolvedTargets.get(other.id), prev)) {
          resolvedTargets.set(other.id, { ...prev });
          haltedIds.add(other.id);
          changed = true;
        }
      }
    }
  }

  // 4. Commit surviving agent positions
  for (const a of agents) {
    if (!a.alive) continue;
    a.pos = { ...resolvedTargets.get(a.id)! };
  }
  syncCarriedBriefcases(agents, briefcases);

  // 5. Check Enemy Tripwires (triggers on any enemy agent entering/standing on an enemy Tripwire)
  for (const a of agents) {
    if (!a.alive) continue;
    const twIdx = tripwires.findIndex(
      (tw) => tw.team !== a.team && samePos(tw.pos, a.pos)
    );
    if (twIdx !== -1) {
      const tw = tripwires[twIdx];
      tripwires.splice(twIdx, 1);
      eliminateAgent(a, tw.pos, briefcases, eliminations, events, subTick);
      haltedIds.add(a.id);
      events.push({
        type: 'TRIPWIRE_TRIGGER',
        subTick,
        pos: { ...tw.pos },
        team: tw.team,
        victimId: a.id,
      });
      logs.push(
        makeLog(
          round,
          `BOOBY-TRAP SPRUNG AT ${posToSector(tw.pos)} — ${a.team} ${roleName(a.role)} ELIMINATED`,
          'danger',
          'BOTH'
        )
      );
    }
  }

  // 6. Briefcase Pickups & Extractions
  checkPickupsAndExtractions(agents, briefcases, scores, events, logs, round, subTick);

  return haltedIds;
}

export interface RoundResolutionResult {
  nextState: GameState;
  replaySteps: ReplayStep[];
}

/**
 * Authoritative 3-step simultaneous round resolver.
 * Runs exclusively on the Host (or locally in Solo vs AI mode).
 */
export function resolveRound(
  state: GameState,
  rawCyanOrders: TeamOrders,
  rawAmberOrders: TeamOrders
): RoundResolutionResult {
  const cyanOrders = validateTeamOrders(state, 'CYAN', rawCyanOrders);
  const amberOrders = validateTeamOrders(state, 'AMBER', rawAmberOrders);

  const agents = cloneAgents(state.agents);
  const briefcases = cloneBriefcases(state.briefcases);
  const tripwires = cloneTripwires(state.tripwires);
  const scores: Record<Team, number> = { ...state.scores };
  const eliminations: Record<Team, number> = { ...state.eliminations };
  const allNewLogs: TacticalLogEntry[] = [];
  const replaySteps: ReplayStep[] = [];

  // Clear previous round's radar scan reveal at the start of resolution so fresh scans dictate reveals
  for (const a of agents) {
    a.revealedByScan = false;
  }

  let winner: WinnerInfo | null = null;

  for (let stepIndex = 0; stepIndex < 3; stepIndex++) {
    const stepEvents: StepEvent[] = [];
    const stepLogs: TacticalLogEntry[] = [];
    const startAgents = cloneAgents(agents);

    const getOrder = (agent: Agent): PlannedAction => {
      const teamOrders = agent.team === 'CYAN' ? cyanOrders : amberOrders;
      return teamOrders[agent.role][stepIndex] ?? { type: 'WAIT' };
    };

    // Sub-tick 0: Enforcer TRAP placement executes immediately at start of step
    for (const a of agents) {
      if (!a.alive) continue;
      const act = getOrder(a);
      if (act.type === 'TRAP' && a.role === 'ENFORCER' && !a.trapUsed) {
        a.trapUsed = true;
        // Replace any existing friendly tripwire on same tile (impossible since 1/match, but safe)
        tripwires.push({
          id: `tw-${a.team}-${state.round}-${stepIndex}`,
          team: a.team,
          pos: { ...a.pos },
        });
        stepEvents.push({
          type: 'TRAP_PLACED',
          subTick: 0,
          pos: { ...a.pos },
          team: a.team,
          actorId: a.id,
        });
        stepLogs.push(
          makeLog(
            state.round,
            `BOOBY-TRAP ARMED AT SECTOR ${posToSector(a.pos)}`,
            a.team === 'CYAN' ? 'cyan' : 'amber',
            a.team
          )
        );
      }
    }

    const startTripwires = cloneTripwires(tripwires);

    // Sub-tick 1: All 1-tile moves complete; 2-tile Ghost moves advance to `via`
    const sub1Targets = new Map<string, Pos>();
    for (const a of agents) {
      if (!a.alive) continue;
      const act = getOrder(a);
      if (act.type === 'MOVE' && act.to) {
        if (act.via) {
          sub1Targets.set(a.id, { ...act.via });
        } else {
          sub1Targets.set(a.id, { ...act.to });
        }
      } else {
        sub1Targets.set(a.id, { ...a.pos });
      }
    }

    const haltedSub1 = resolveSubTick(
      1,
      agents,
      briefcases,
      tripwires,
      sub1Targets,
      scores,
      eliminations,
      stepEvents,
      stepLogs,
      state.round
    );

    const midAgents = cloneAgents(agents);
    const midBriefcases = cloneBriefcases(briefcases);
    const midTripwires = cloneTripwires(tripwires);

    // Check mid-step victory (e.g., someone extracted on sub-tick 1)
    winner = checkMidMatchVictory(scores, state.suddenDeath);

    // Sub-tick 2: 2-tile Ghost moves finish (`via` -> `to`) if not halted in sub-tick 1
    if (!winner) {
      const sub2Targets = new Map<string, Pos>();
      let anySub2Move = false;
      for (const a of agents) {
        if (!a.alive) continue;
        const act = getOrder(a);
        if (act.type === 'MOVE' && act.to && act.via && !haltedSub1.has(a.id)) {
          sub2Targets.set(a.id, { ...act.to });
          anySub2Move = true;
        } else {
          sub2Targets.set(a.id, { ...a.pos });
        }
      }

      if (anySub2Move) {
        resolveSubTick(
          2,
          agents,
          briefcases,
          tripwires,
          sub2Targets,
          scores,
          eliminations,
          stepEvents,
          stepLogs,
          state.round
        );
      }

      // End-of-Step Special Abilities: TECH Remote HACK & TECH 3x3 RADAR SCAN
      // 1. Remote HACK (contested if both Techs hack the exact same briefcase on the same step)
      const hackAttempts: Array<{ agent: Agent; target: Pos; bc: Briefcase }> = [];
      for (const a of agents) {
        if (!a.alive || a.role !== 'TECH' || a.carryingBriefcaseId) continue;
        const act = getOrder(a);
        if (act.type === 'HACK' && act.target && manhattan(a.pos, act.target) === 1) {
          const freeBc = briefcases.find(
            (b) => !b.extractedBy && !b.carrierId && samePos(b.pos, act.target)
          );
          if (freeBc) {
            hackAttempts.push({ agent: a, target: act.target, bc: freeBc });
          }
        }
      }

      if (
        hackAttempts.length === 2 &&
        hackAttempts[0].bc.id === hackAttempts[1].bc.id
      ) {
        stepLogs.push(
          makeLog(
            state.round,
            `DUAL REMOTE HACK INTERFERENCE AT ${posToSector(hackAttempts[0].target)} — BRIEFCASE REMAINS LOCKED`,
            'alert',
            'BOTH'
          )
        );
      } else {
        for (const h of hackAttempts) {
          if (h.bc.carrierId || h.bc.extractedBy) continue;
          h.bc.carrierId = h.agent.id;
          h.bc.pos = { ...h.agent.pos };
          h.agent.carryingBriefcaseId = h.bc.id;
          stepEvents.push({
            type: 'BRIEFCASE_HACK',
            subTick: 2,
            pos: { ...h.agent.pos },
            fromPos: { ...h.target },
            team: h.agent.team,
            actorId: h.agent.id,
          });
          stepLogs.push(
            makeLog(
              state.round,
              `${h.agent.team} HACKER REMOTELY HACKED BRIEFCASE FROM ${posToSector(h.target)} — BEACON ACTIVE`,
              h.agent.team === 'CYAN' ? 'cyan' : 'amber',
              'BOTH'
            )
          );
        }
        // Check if a Hacker hacked a briefcase while standing on their own Extraction Zone
        checkPickupsAndExtractions(
          agents,
          briefcases,
          scores,
          stepEvents,
          stepLogs,
          state.round,
          2
        );
      }

      // 2. DOG HANDLER 3x3 SNIFF SCENT SWEEP
      for (const a of agents) {
        if (!a.alive || a.role !== 'ENFORCER') continue;
        const act = getOrder(a);
        if (act.type === 'SCAN' && act.target) {
          const detected: Pos[] = [];
          for (const enemy of agents) {
            if (!enemy.alive || enemy.team === a.team) continue;
            if (
              Math.abs(enemy.pos.x - act.target.x) <= 1 &&
              Math.abs(enemy.pos.y - act.target.y) <= 1
            ) {
              detected.push({ ...enemy.pos });
              if (enemy.role === 'GHOST') {
                enemy.revealedByScan = true;
              }
            }
          }
          stepEvents.push({
            type: 'RADAR_SCAN',
            subTick: 2,
            pos: { ...act.target },
            team: a.team,
            actorId: a.id,
            detected,
          });
          if (detected.length > 0) {
            const sectors = detected.map(posToSector).join(', ');
            stepLogs.push(
              makeLog(
                state.round,
                `HOSTILE SCENT DETECTED IN SECTOR ${sectors} (${a.team} DOG HANDLER SNIFF)`,
                'alert',
                'BOTH'
              )
            );
          } else {
            stepLogs.push(
              makeLog(
                state.round,
                `SNIFF SWEEP AT ${posToSector(act.target)} — NO SCENT DETECTED`,
                'info',
                a.team
              )
            );
          }
        }
      }

      winner = checkMidMatchVictory(scores, state.suddenDeath);
    }

    allNewLogs.push(...stepLogs);
    replaySteps.push({
      stepIndex,
      startAgents,
      midAgents,
      endAgents: cloneAgents(agents),
      midBriefcases,
      endBriefcases: cloneBriefcases(briefcases),
      startTripwires,
      midTripwires,
      endTripwires: cloneTripwires(tripwires),
      events: stepEvents,
      logs: stepLogs,
      scoresAfter: { ...scores },
      elimsAfter: { ...eliminations },
    });

    if (winner) break;
  }

  // End-of-round evaluation (Round limit, tiebreakers, sudden death, and respawns)
  let nextRound = state.round + 1;
  let suddenDeath = state.suddenDeath;

  if (!winner && state.round >= state.maxRounds && !suddenDeath) {
    if (scores.CYAN !== scores.AMBER) {
      winner = {
        winner: scores.CYAN > scores.AMBER ? 'CYAN' : 'AMBER',
        reason: 'ROUND_LIMIT_SCORE',
      };
    } else if (eliminations.CYAN !== eliminations.AMBER) {
      winner = {
        winner: eliminations.CYAN > eliminations.AMBER ? 'CYAN' : 'AMBER',
        reason: 'ROUND_LIMIT_ELIMS',
      };
    } else {
      suddenDeath = true;
      allNewLogs.push(
        makeLog(
          nextRound,
          'ROUND 12 DEADLOCK — SUDDEN-DEATH EXTRACTION ENGAGED',
          'danger',
          'BOTH'
        )
      );
    }
  }

  // Handle Respawns (eliminated agents respawn at corner Extraction Zone after 2 full rounds)
  if (!winner) {
    for (const a of agents) {
      if (!a.alive) {
        if (a.respawnIn > 0) {
          a.respawnIn -= 1;
        }
        if (a.respawnIn <= 0) {
          const slots = SPAWN_SLOTS[a.team];
          const spawnPos =
            slots.find(
              (slot) =>
                !agents.some((other) => other.alive && samePos(other.pos, slot))
            ) ?? slots[0];
          a.alive = true;
          a.respawnIn = 0;
          a.pos = { ...spawnPos };
          a.revealedByScan = false;
          allNewLogs.push(
            makeLog(
              nextRound,
              `${a.team} ${roleName(a.role)} REDEPLOYED AT SECTOR ${posToSector(spawnPos)}`,
              a.team === 'CYAN' ? 'cyan' : 'amber',
              a.team
            )
          );
        }
      }
    }
  }

  if (winner) {
    allNewLogs.push(
      makeLog(
        state.round,
        `OPERATION CONCLUDED — ${winner.winner} AGENCY VICTORY`,
        winner.winner === 'CYAN' ? 'cyan' : 'amber',
        'BOTH'
      )
    );
  }

  const nextState: GameState = {
    round: winner ? state.round : nextRound,
    maxRounds: state.maxRounds,
    suddenDeath,
    phase: winner ? 'GAME_OVER' : 'PLANNING',
    agents,
    briefcases,
    tripwires,
    scores,
    eliminations,
    winner,
    logs: [...state.logs, ...allNewLogs].slice(-60),
  };

  return { nextState, replaySteps };
}

/**
 * Fog-of-War Sanitizer for Host Authority:
 * Before sending state or replay frames to the Guest (AMBER) over PeerJS,
 * strip hidden enemy Ghost coordinates, hidden enemy Tripwires, and private enemy logs.
 */
function sanitizeAgentsForTeam(agents: Agent[], viewer: Team): Agent[] {
  return agents.map((a) => {
    if (a.team === viewer || !a.alive) return { ...a, pos: { ...a.pos } };
    if (isAgentVisibleToTeam(a, viewer, agents)) {
      return { ...a, pos: { ...a.pos } };
    }
    // Hidden enemy Ghost — redact coordinates completely
    return {
      ...a,
      pos: { x: -1, y: -1 },
    };
  });
}

export function sanitizeStateForTeam(state: GameState, viewer: Team): GameState {
  return {
    ...state,
    agents: sanitizeAgentsForTeam(state.agents, viewer),
    briefcases: cloneBriefcases(state.briefcases),
    tripwires: state.tripwires
      .filter((tw) => tw.team === viewer)
      .map((tw) => ({ ...tw, pos: { ...tw.pos } })),
    logs: state.logs.filter((l) => l.audience === 'BOTH' || l.audience === viewer),
  };
}

export function sanitizeReplayForTeam(steps: ReplayStep[], viewer: Team): ReplayStep[] {
  return steps.map((step) => ({
    ...step,
    startAgents: sanitizeAgentsForTeam(step.startAgents, viewer),
    midAgents: sanitizeAgentsForTeam(step.midAgents, viewer),
    endAgents: sanitizeAgentsForTeam(step.endAgents, viewer),
    midBriefcases: cloneBriefcases(step.midBriefcases),
    endBriefcases: cloneBriefcases(step.endBriefcases),
    startTripwires: step.startTripwires.filter((t) => t.team === viewer),
    midTripwires: step.midTripwires.filter((t) => t.team === viewer),
    endTripwires: step.endTripwires.filter((t) => t.team === viewer),
    events: step.events.filter((ev) => {
      if (ev.type === 'TRAP_PLACED' && ev.team !== viewer) return false;
      return true;
    }),
    logs: step.logs.filter((l) => l.audience === 'BOTH' || l.audience === viewer),
  }));
}
