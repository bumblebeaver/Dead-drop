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
  roleName,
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
    return `${prefix} 3×3 SNIFF at ${posToSector(act.target)}`;
  }
  if (act.type === 'TRAP') {
    return `${prefix} Arm concealed Booby-Trap`;
  }
  return `${prefix} WAIT (hold position)`;
}

/**
 * Generates plain British English tactical hints for the human player in Solo vs AI mode.
 * Strictly respects the player's Fog of War (never cheats by reading hidden enemy Spook or Booby-Traps).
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
  const enemySpookVisible = visibleEnemies.some((e) => e.role === 'GHOST');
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
    situationSummary = `Your ${roleName(myCarrier.role)} is carrying a briefcase at ${posToSector(myCarrier.pos)}! Sprint back to your Extraction Zone (${posToSector(extractZone)}) and use your other operatives to block enemy interceptors.`;
  } else if (enemyCarrier) {
    const counterRole: AgentRole =
      enemyCarrier.role === 'GHOST'
        ? 'ENFORCER'
        : enemyCarrier.role === 'TECH'
          ? 'GHOST'
          : 'TECH';
    situationSummary = `Amber's ${roleName(enemyCarrier.role)} is carrying a briefcase at ${posToSector(enemyCarrier.pos)}! You can take it off them by eliminating them with your ${roleName(counterRole)} (or a Booby-Trap) so they drop it before reaching G1.`;
  } else if (state.suddenDeath) {
    situationSummary =
      'Sudden Death is active — the very next briefcase extraction wins the match immediately. Focus everything on securing and escorting a briefcase!';
  } else if (freeBriefcases.length > 0 && !enemySpookVisible) {
    const sectors = freeBriefcases.map((b) => posToSector(b.pos)).join(', ');
    situationSummary = `Open briefcases remain at ${sectors}. Amber's Spook is currently hidden in stealth — race for the closest briefcase and sweep central sectors with your Dog Handler's 3×3 Sniff.`;
  } else if (freeBriefcases.length > 0) {
    const sectors = freeBriefcases.map((b) => posToSector(b.pos)).join(', ');
    situationSummary = `All visible hostiles are tracked. Contest the open briefcases at ${sectors} while keeping favourable role matchups (Spook > Hacker > Dog Handler > Spook).`;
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
      const myRoleLabel = roleName(role);
      const agent: Agent | undefined = myAgents.find((a) => a.role === role);
      if (!agent || !agent.alive) {
        return {
          role,
          alive: false,
          respawnIn: agent?.respawnIn ?? 2,
          headline: `Knocked out — respawning in ${agent?.respawnIn ?? 2} round${(agent?.respawnIn ?? 2) === 1 ? '' : 's'}`,
          reason: `Your ${myRoleLabel} will automatically redeploy at your corner Extraction Zone (${posToSector(extractZone)}) once the countdown finishes.`,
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
        warning = `Watch out: Amber's ${roleName(nearbyThreat.role)} at ${posToSector(nearbyThreat.pos)} beats your ${myRoleLabel} in a direct collision — avoid crossing its path!`;
      }

      const hasHack = acts.find((a) => a.type === 'HACK');
      const hasSniff = acts.find((a) => a.type === 'SCAN');
      const hasTrap = acts.find((a) => a.type === 'TRAP');
      const finalMove = [...acts].reverse().find((a) => a.type === 'MOVE' && a.to);

      let headline = '';
      let reason = '';

      if (agent.carryingBriefcaseId) {
        headline = `Extract briefcase toward ${posToSector(extractZone)}`;
        reason = `You are glowing with a Briefcase Beacon, so Amber knows where you are. Take the shortest route around cover walls to ${posToSector(extractZone)} to score.`;
      } else if (hasHack && hasHack.target) {
        headline = `Remotely HACK briefcase at ${posToSector(hasHack.target)}`;
        reason = `Your Hacker can unlock and pull the briefcase at ${posToSector(hasHack.target)} from 1 square away without stepping onto it — saving a step and keeping safer positioning.`;
      } else if (hasTrap) {
        headline = `Arm your concealed Booby-Trap`;
        reason = `Setting your Dog Handler's single-use Booby-Trap (man-trap) along a central lane or briefcase approach creates an invisible ambush that eliminates any enemy who steps on it — even a sneaking Spook.`;
      } else if (hasSniff && hasSniff.target) {
        headline = `Sniff sector ${posToSector(hasSniff.target)} (3×3 scent sweep)`;
        reason = `Amber's Spook is currently hidden. Sweeping around ${posToSector(hasSniff.target)} with your sniffer dog reveals any enemy Spook in that 3×3 zone so your Dog Handler can intercept them.`;
      } else if (
        enemyCarrier &&
        compareRoles(role, enemyCarrier.role) === 1 &&
        finalMove?.to
      ) {
        headline = `Intercept Amber's ${roleName(enemyCarrier.role)} near ${posToSector(enemyCarrier.pos)}`;
        reason = `Your ${myRoleLabel} beats Amber's ${roleName(enemyCarrier.role)} on collision! Eliminating them forces an immediate briefcase drop (and landing on the same square scoops it up straight away).`;
      } else if (nearbyPrey && finalMove?.to) {
        headline = `Pressure Amber's ${roleName(nearbyPrey.role)} around ${posToSector(nearbyPrey.pos)}`;
        reason = `Your ${myRoleLabel} wins direct same-square and head-on collisions against ${roleName(nearbyPrey.role)}, knocking them out for 2 full rounds while advancing toward ${posToSector(finalMove.to)}.`;
      } else if (finalMove?.to) {
        const nearestBc = [...freeBriefcases].sort(
          (a, b) => manhattan(finalMove.to!, a.pos) - manhattan(finalMove.to!, b.pos)
        )[0];
        if (nearestBc) {
          headline = `Advance toward briefcase at ${posToSector(nearestBc.pos)}`;
          reason =
            role === 'GHOST'
              ? `Use Spook's 2-tile orthogonal or L-shape sprint to reach ${posToSector(nearestBc.pos)} quickly while staying hidden behind cover walls.`
              : `Step horizontally or vertically toward ${posToSector(nearestBc.pos)} to contest the objective and support your squad.`;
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
