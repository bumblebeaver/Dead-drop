import {
  Agent,
  AgentRole,
  EXTRACTION_ZONES,
  GameState,
  PlannedAction,
  Pos,
  Team,
  TeamOrders,
  compareRoles,
  createEmptyTeamOrders,
  inBounds,
  isAgentVisibleToTeam,
  isWall,
  manhattan,
  samePos,
} from './types';
import { getReachableTiles } from './engine';

const ORTHO: Pos[] = [
  { x: 1, y: 0 },
  { x: -1, y: 0 },
  { x: 0, y: 1 },
  { x: 0, y: -1 },
];

/**
 * Shortest-path BFS distance around cover walls.
 */
function bfsNextStep(
  from: Pos,
  goal: Pos,
  role: AgentRole,
  avoidTiles: Pos[] = []
): PlannedAction {
  if (samePos(from, goal)) return { type: 'WAIT' };

  const reachable = getReachableTiles(from, role);
  if (reachable.length === 0) return { type: 'WAIT' };

  // Precompute BFS distances from goal to every open tile
  const dist = new Map<string, number>();
  const key = (p: Pos) => `${p.x},${p.y}`;
  const queue: Pos[] = [goal];
  dist.set(key(goal), 0);

  while (queue.length > 0) {
    const cur = queue.shift()!;
    const d = dist.get(key(cur))!;
    for (const dir of ORTHO) {
      const nxt = { x: cur.x + dir.x, y: cur.y + dir.y };
      if (!inBounds(nxt) || isWall(nxt)) continue;
      const k = key(nxt);
      if (!dist.has(k)) {
        dist.set(k, d + 1);
        queue.push(nxt);
      }
    }
  }

  let bestScore = Infinity;
  let bestChoice = reachable[0];

  for (const candidate of reachable) {
    let score = dist.get(key(candidate.to)) ?? 99;
    // Penalize stepping directly onto an enemy counter-role or crowded friendly tile
    for (const bad of avoidTiles) {
      if (samePos(candidate.to, bad)) score += 6;
      if (candidate.via && samePos(candidate.via, bad)) score += 5;
      if (manhattan(candidate.to, bad) === 1) score += 1.2;
    }
    // Slight preference for straight moves on ties
    if (!candidate.via) score += 0.05;
    if (score < bestScore) {
      bestScore = score;
      bestChoice = candidate;
    }
  }

  return {
    type: 'MOVE',
    to: { ...bestChoice.to },
    ...(bestChoice.via ? { via: { ...bestChoice.via } } : {}),
  };
}

/**
 * Deterministic Tactical AI for Solo Practice mode (plays as AMBER).
 * Respects Fog of War: only sees player's Ghost if currently visible to AMBER.
 */
export function computeAiOrders(state: GameState, aiTeam: Team = 'AMBER'): TeamOrders {
  const orders = createEmptyTeamOrders();
  const extractZone = EXTRACTION_ZONES[aiTeam];

  const visibleEnemies = state.agents.filter(
    (a) => a.team !== aiTeam && a.alive && isAgentVisibleToTeam(a, aiTeam, state.agents)
  );
  const enemyGhostVisible = visibleEnemies.some((e) => e.role === 'GHOST');
  const enemyCarrier = visibleEnemies.find((e) => e.carryingBriefcaseId !== null);

  const freeBriefcases = state.briefcases.filter(
    (b) => !b.extractedBy && !b.carrierId
  );

  // Track claimed tiles per step so friendly AI agents don't bump into each other
  const friendlyStepOccupancy: [Pos[], Pos[], Pos[]] = [[], [], []];
  const claimedBriefcaseIds = new Set<string>();

  const rolesOrder: AgentRole[] = ['GHOST', 'TECH', 'ENFORCER'];

  for (const role of rolesOrder) {
    const agent = state.agents.find((a) => a.team === aiTeam && a.role === role);
    if (!agent || !agent.alive) continue;

    let simPos: Pos = { ...agent.pos };
    let simCarrying = agent.carryingBriefcaseId !== null;
    let scanUsed = false;
    let trapUsed = agent.trapUsed;

    // Dangerous enemies that beat this AI agent
    const threats = visibleEnemies
      .filter((e) => compareRoles(e.role, role) === 1)
      .map((e) => e.pos);
    // Prey enemies that this AI agent beats
    const prey = visibleEnemies.filter((e) => compareRoles(role, e.role) === 1);

    // Pick primary objective briefcase for this agent
    let targetBriefcase = freeBriefcases
      .filter((b) => !claimedBriefcaseIds.has(b.id))
      .sort((a, b) => manhattan(simPos, a.pos) - manhattan(simPos, b.pos))[0];

    if (!targetBriefcase && freeBriefcases.length > 0) {
      targetBriefcase = [...freeBriefcases].sort(
        (a, b) => manhattan(simPos, a.pos) - manhattan(simPos, b.pos)
      )[0];
    }
    if (targetBriefcase) {
      claimedBriefcaseIds.add(targetBriefcase.id);
    }

    for (let step = 0; step < 3; step++) {
      const avoid = [...threats, ...friendlyStepOccupancy[step]];

      // 1. If carrying a briefcase, rush straight back to Extraction Zone!
      if (simCarrying) {
        if (samePos(simPos, extractZone)) {
          orders[role][step] = { type: 'WAIT' };
        } else {
          const move = bfsNextStep(simPos, extractZone, role, avoid);
          orders[role][step] = move;
          if (move.type === 'MOVE' && move.to) simPos = move.to;
        }
        friendlyStepOccupancy[step].push({ ...simPos });
        continue;
      }

      // 2. HACKER (TECH) tactics: Remote Hack adjacent unclaimed briefcase
      if (role === 'TECH') {
        const adjBriefcase = freeBriefcases.find(
          (b) => manhattan(simPos, b.pos) === 1
        );
        if (adjBriefcase) {
          orders[role][step] = { type: 'HACK', target: { ...adjBriefcase.pos } };
          simCarrying = true;
          friendlyStepOccupancy[step].push({ ...simPos });
          continue;
        }
      }

      // 3. DOG HANDLER (ENFORCER) tactics: Arm Booby-Trap on chokepoint OR run 3x3 Sniff sweep
      if (role === 'ENFORCER') {
        if (
          !trapUsed &&
          state.round >= 2 &&
          step === 1 &&
          (manhattan(simPos, { x: 3, y: 3 }) <= 2 ||
            freeBriefcases.some((b) => samePos(b.pos, simPos)))
        ) {
          trapUsed = true;
          orders[role][step] = { type: 'TRAP' };
          friendlyStepOccupancy[step].push({ ...simPos });
          continue;
        }

        // Periodically run a 3x3 Sniff sweep when opponent Spook is hidden
        if (!scanUsed && !enemyGhostVisible && step === 1 && state.round >= 1) {
          const sniffCenters: Pos[] = [
            { x: 3, y: 3 }, // D4 centre
            { x: 1, y: 2 }, // B3 west flank
            { x: 4, y: 5 }, // E6 south flank
            { x: 2, y: 4 }, // C5 mid
          ];
          const chosenSniff = sniffCenters[(state.round + step) % sniffCenters.length];
          scanUsed = true;
          orders[role][step] = { type: 'SCAN', target: chosenSniff };
          friendlyStepOccupancy[step].push({ ...simPos });
          continue;
        }
      }

      // 4. Intercept enemy carrier if we beat them (or if Enforcer can guard Extraction lane)
      if (
        enemyCarrier &&
        compareRoles(role, enemyCarrier.role) === 1 &&
        manhattan(simPos, enemyCarrier.pos) <= (role === 'GHOST' ? 5 : 3)
      ) {
        const move = bfsNextStep(simPos, enemyCarrier.pos, role, avoid);
        orders[role][step] = move;
        if (move.type === 'MOVE' && move.to) simPos = move.to;
        friendlyStepOccupancy[step].push({ ...simPos });
        continue;
      }

      // 5. Hunt nearby prey if very close (opportunity elimination!)
      const closePrey = prey.find(
        (p) => manhattan(simPos, p.pos) <= (role === 'GHOST' ? 3 : 2)
      );
      if (closePrey && (!targetBriefcase || manhattan(simPos, targetBriefcase.pos) > 2)) {
        const move = bfsNextStep(simPos, closePrey.pos, role, avoid);
        orders[role][step] = move;
        if (move.type === 'MOVE' && move.to) simPos = move.to;
        friendlyStepOccupancy[step].push({ ...simPos });
        continue;
      }

      // 6. Advance toward target briefcase (or patrol center D4 if all briefcases are carried)
      const goal: Pos = targetBriefcase
        ? targetBriefcase.pos
        : enemyCarrier
          ? enemyCarrier.pos
          : { x: 3, y: 3 };

      const move = bfsNextStep(simPos, goal, role, avoid);
      orders[role][step] = move;
      if (move.type === 'MOVE' && move.to) {
        simPos = move.to;
        if (targetBriefcase && samePos(simPos, targetBriefcase.pos)) {
          simCarrying = true;
        }
      }
      friendlyStepOccupancy[step].push({ ...simPos });
    }
  }

  return orders;
}
