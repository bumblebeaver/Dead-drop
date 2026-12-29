import {
  Agent,
  AgentRole,
  EXTRACTION_ZONES,
  GameState,
  PlannedAction,
  Team,
  TeamOrders,
  compareRoles,
  isAgentVisibleToTeam,
  manhattan,
  posToSector,
} from './types';
import { computeAiOrders } from './ai';

export interface AgentHint {
  role: AgentRole;
  alive: boolean;
  respawnIn: number;
  headline: string;
  reason: string;
  stepsSummary: string[];
  warning?: string;
}

export interface TacticalHintReport {
  situationSummary: string;
  recommendedOrders: TeamOrders;
  recommendedStepCounts: Record<AgentRole, number>;
  agentHints: AgentHint[];
}

function formatActionLabel(act: PlannedAction, stepIdx: number): string {
  const prefix = `Step ${stepIdx + 1}:`;
  if (act.type === 'MOVE' && act.to) {
    return `${prefix} Move to ${posToSector(act.to)}`;
  }
  if (act.type === 'HACK' && act.target) {
    return `${prefix} Remote HACK ${posToSector(act.target)}`;
  }
  if (act.type === 'SCAN' && act.target) {
    return `${prefix} 3×3 Radar SCAN at ${posToSector(act.target)}`;
  }
  if (act.type === 'TRAP') {
    return `${prefix} Arm Tripwire TRAP`;
  }
  return `${prefix} WAIT (hold position)`;
}

/**
 * Generates plain British English tactical hints for the human player in Solo vs AI mode.
 * Strictly respects the player's Fog of War (never cheats by reading hidden enemy Ghost or Tripwires).
 */
export function generateTacticalHint(
  state: GameState,
  playerTeam: Team = 'CYAN'
): TacticalHintReport {
  const recommendedOrders = computeAiOrders(state, playerTeam);
  const extractZone = EXTRACTION_ZONES[playerTeam];

  const myAgents = state.agents.filter((a) => a.team === playerTeam);
  const visibleEnemies = state.agents.filter(
    (a) =>
      a.team !== playerTeam &&
      a.alive &&
      a.pos.x >= 0 &&
      isAgentVisibleToTeam(a, playerTeam, state.agents)
  );
  const enemyGhostVisible = visibleEnemies.some((e) => e.role === 'GHOST');
  const myCarrier = myAgents.find(
    (a) => a.alive && a.carryingBriefcaseId !== null
  );
  const enemyCarrier = visibleEnemies.find(
    (e) => e.carryingBriefcaseId !== null
  );
  const freeBriefcases = state.briefcases.filter(
    (b) => !b.extractedBy && !b.carrierId
  );

  // High-level situation summary
  let situationSummary = '';
  if (myCarrier) {
    situationSummary = `Your ${myCarrier.role} is carrying a briefcase at ${posToSector(myCarrier.pos)}! Sprint back to your Extraction Zone (${posToSector(extractZone)}) and use your other agents to block enemy interceptors.`;
  } else if (enemyCarrier) {
    const counterRole: AgentRole =
      enemyCarrier.role === 'GHOST'
        ? 'ENFORCER'
        : enemyCarrier.role === 'TECH'
          ? 'GHOST'
          : 'TECH';
    situationSummary = `Amber's ${enemyCarrier.role} is carrying a briefcase at ${posToSector(enemyCarrier.pos)}! Send your ${counterRole} to intercept and force a briefcase drop before they reach G1.`;
  } else if (state.suddenDeath) {
    situationSummary =
      'Sudden Death is active — the very next briefcase extraction wins the match immediately. Focus everything on securing and escorting a briefcase!';
  } else if (freeBriefcases.length > 0 && !enemyGhostVisible) {
    const sectors = freeBriefcases.map((b) => posToSector(b.pos)).join(', ');
    situationSummary = `Open briefcases remain at ${sectors}. Amber's Ghost is currently hidden in stealth — race for the closest briefcase and sweep central sectors with Tech's Radar Scan.`;
  } else if (freeBriefcases.length > 0) {
    const sectors = freeBriefcases.map((b) => posToSector(b.pos)).join(', ');
    situationSummary = `All visible hostiles are tracked. Contest the open briefcases at ${sectors} while keeping favourable role matchups (Ghost > Tech > Enforcer > Ghost).`;
  } else {
    situationSummary =
      'Control the central lanes around D4 and look for favourable collision matchups.';
  }

  const recommendedStepCounts: Record<AgentRole, number> = {
    GHOST: 0,
    TECH: 0,
    ENFORCER: 0,
  };

  const agentHints: AgentHint[] = (['GHOST', 'TECH', 'ENFORCER'] as AgentRole[]).map(
    (role) => {
      const agent: Agent | undefined = myAgents.find((a) => a.role === role);
      if (!agent || !agent.alive) {
        return {
          role,
          alive: false,
          respawnIn: agent?.respawnIn ?? 2,
          headline: `Offline — respawning in ${agent?.respawnIn ?? 2} round${(agent?.respawnIn ?? 2) === 1 ? '' : 's'}`,
          reason: `Your ${role} will automatically redeploy at your corner Extraction Zone (${posToSector(extractZone)}) once the countdown finishes.`,
          stepsSummary: [],
        };
      }

      const acts = recommendedOrders[role];
      recommendedStepCounts[role] = 3;
      const stepsSummary = acts.map((act, idx) => formatActionLabel(act, idx));

      // Check nearby counter-role danger
      const nearbyThreat = visibleEnemies.find(
        (e) => compareRoles(e.role, role) === 1 && manhattan(agent.pos, e.pos) <= 3
      );
      const nearbyPrey = visibleEnemies.find(
        (e) => compareRoles(role, e.role) === 1 && manhattan(agent.pos, e.pos) <= 3
      );

      let warning: string | undefined;
      if (nearbyThreat) {
        warning = `Watch out: Amber's ${nearbyThreat.role} at ${posToSector(nearbyThreat.pos)} beats your ${role} in a direct collision — avoid crossing its path!`;
      }

      const hasHack = acts.find((a) => a.type === 'HACK');
      const hasScan = acts.find((a) => a.type === 'SCAN');
      const hasTrap = acts.find((a) => a.type === 'TRAP');
      const finalMove = [...acts].reverse().find((a) => a.type === 'MOVE' && a.to);

      let headline = '';
      let reason = '';

      if (agent.carryingBriefcaseId) {
        headline = `Extract briefcase toward ${posToSector(extractZone)}`;
        reason = `You are glowing with a Briefcase Beacon, so Amber knows where you are. Take the shortest route around cover walls to ${posToSector(extractZone)} to score.`;
      } else if (hasHack && hasHack.target) {
        headline = `Remotely HACK briefcase at ${posToSector(hasHack.target)}`;
        reason = `Your Tech can grab the briefcase at ${posToSector(hasHack.target)} from 1 square away without stepping onto it — saving a step and keeping safer positioning.`;
      } else if (hasTrap) {
        headline = `Arm your concealed Tripwire`;
        reason = `Planting your single-use Tripwire along a central route or briefcase approach creates an invisible ambush that eliminates any enemy who steps on it.`;
      } else if (hasScan && hasScan.target) {
        headline = `Sweep sector ${posToSector(hasScan.target)} with 3×3 Radar Scan`;
        reason = `Amber's Ghost is currently hidden. Scanning around ${posToSector(hasScan.target)} exposes any enemy Ghost in that 3×3 zone so your Enforcer can hunt it.`;
      } else if (
        enemyCarrier &&
        compareRoles(role, enemyCarrier.role) === 1 &&
        finalMove?.to
      ) {
        headline = `Intercept Amber's ${enemyCarrier.role} near ${posToSector(enemyCarrier.pos)}`;
        reason = `Your ${role} beats Amber's ${enemyCarrier.role}! Colliding with them eliminates the carrier and drops their briefcase on the spot.`;
      } else if (nearbyPrey && finalMove?.to) {
        headline = `Pressure Amber's ${nearbyPrey.role} around ${posToSector(nearbyPrey.pos)}`;
        reason = `Your ${role} wins direct collisions against ${nearbyPrey.role}, taking them off the board for 2 full rounds while advancing toward ${posToSector(finalMove.to)}.`;
      } else if (finalMove?.to) {
        const nearestBc = [...freeBriefcases].sort(
          (a, b) => manhattan(finalMove.to!, a.pos) - manhattan(finalMove.to!, b.pos)
        )[0];
        if (nearestBc) {
          headline = `Advance toward briefcase at ${posToSector(nearestBc.pos)}`;
          reason =
            role === 'GHOST'
              ? `Use Ghost's fast 2-tile stealth sprint to reach ${posToSector(nearestBc.pos)} quickly while staying behind cover walls.`
              : `Move steadily toward ${posToSector(nearestBc.pos)} to contest the objective and support your squad.`;
        } else {
          headline = `Reposition to sector ${posToSector(finalMove.to)}`;
          reason = `Hold key central lanes so you can react quickly if a briefcase is dropped.`;
        }
      } else {
        headline = `Hold position at ${posToSector(agent.pos)}`;
        reason = `Holding your current sector keeps your flank secure without walking into an unfavourable matchup.`;
      }

      return {
        role,
        alive: true,
        respawnIn: 0,
        headline,
        reason,
        stepsSummary,
        warning,
      };
    }
  );

  return {
    situationSummary,
    recommendedOrders,
    recommendedStepCounts,
    agentHints,
  };
}
