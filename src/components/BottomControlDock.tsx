import React from 'react';
import {
  Check,
  Crosshair,
  Pause,
  RotateCcw,
  Trash2,
  Wifi,
} from 'lucide-react';
import {
  Agent,
  AgentRole,
  Briefcase,
  MatchPhase,
  Team,
  TeamOrders,
  manhattan,
  roleShortName,
} from '../game/types';
import { getPlannedPosition } from '../game/engine';
import {
  BoobyTrapGlyph,
  BriefcaseGlyph,
  RoleGlyph,
  SniffGlyph,
} from './VectorIcons';

export interface BottomControlDockProps {
  viewerTeam: Team;
  phase: MatchPhase;
  agents: Agent[];
  briefcases: Briefcase[];
  orders: TeamOrders;
  stepCounts: Record<AgentRole, number>;
  selectedRole: AgentRole;
  targetingMode: 'MOVE' | 'SCAN';
  lockedIn: boolean;
  opponentLocked: boolean;
  onSelectRole: (role: AgentRole) => void;
  onQueueWait: () => void;
  onToggleScanMode: () => void;
  onQueueHack: () => void;
  onQueueTrap: () => void;
  onUndoStep: () => void;
  onClearAgent: () => void;
  onLockIn: () => void;
}

export const BottomControlDock: React.FC<BottomControlDockProps> = ({
  viewerTeam,
  phase,
  agents,
  briefcases,
  orders,
  stepCounts,
  selectedRole,
  targetingMode,
  lockedIn,
  opponentLocked,
  onSelectRole,
  onQueueWait,
  onToggleScanMode,
  onQueueHack,
  onQueueTrap,
  onUndoStep,
  onClearAgent,
  onLockIn,
}) => {
  const canPlan = phase === 'PLANNING' && !lockedIn;
  const teamAgents: Record<AgentRole, Agent | undefined> = {
    GHOST: agents.find((a) => a.team === viewerTeam && a.role === 'GHOST'),
    TECH: agents.find((a) => a.team === viewerTeam && a.role === 'TECH'),
    ENFORCER: agents.find((a) => a.team === viewerTeam && a.role === 'ENFORCER'),
  };

  const selectedAgent = teamAgents[selectedRole];
  const selAlive = Boolean(selectedAgent?.alive);
  const selSteps = stepCounts[selectedRole];
  const canQueueMore = canPlan && selAlive && selSteps < 3;

  // Check if Dog Handler has already queued 3x3 SNIFF this round
  const handlerSniffUsed = orders.ENFORCER.slice(0, stepCounts.ENFORCER).some(
    (o) => o.type === 'SCAN'
  );

  // Check if Hacker is adjacent to an uncarried briefcase at its planned position
  const hackerCanHack = (() => {
    if (!canQueueMore || selectedRole !== 'TECH' || !selectedAgent) return false;
    const alreadyHacked = orders.TECH.slice(0, selSteps).some((o) => o.type === 'HACK');
    if (selectedAgent.carryingBriefcaseId || alreadyHacked) return false;
    const plannedPos = getPlannedPosition(selectedAgent.pos, orders.TECH, selSteps);
    return briefcases.some(
      (b) => !b.extractedBy && !b.carrierId && manhattan(plannedPos, b.pos) === 1
    );
  })();

  // Check if Dog Handler can arm its 1-per-match Booby-Trap
  const handlerCanTrap = (() => {
    if (!canQueueMore || selectedRole !== 'ENFORCER' || !selectedAgent) return false;
    if (selectedAgent.trapUsed) return false;
    const alreadyQueued = orders.ENFORCER.slice(0, selSteps).some(
      (o) => o.type === 'TRAP'
    );
    return !alreadyQueued;
  })();

  const isCyan = viewerTeam === 'CYAN';
  const activeBorder = isCyan
    ? 'border-cyan-400 bg-cyan-500/15 text-cyan-200'
    : 'border-amber-400 bg-amber-500/15 text-amber-200';
  const lockBtnClass = isCyan
    ? 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 border-cyan-300'
    : 'bg-amber-500 hover:bg-amber-400 text-slate-950 border-amber-300';

  return (
    <div className="shrink-0 border-t border-slate-800/90 bg-[#0A1222]/95 px-2.5 sm:px-4 py-2 flex flex-wrap lg:flex-nowrap items-center justify-between gap-2.5">
      {/* Zone 1: Squad Agent Selector (48px+ tall touch targets) */}
      <div className="flex items-center gap-1.5 sm:gap-2">
        {(['GHOST', 'TECH', 'ENFORCER'] as AgentRole[]).map((role) => {
          const ag = teamAgents[role];
          const alive = Boolean(ag?.alive);
          const isSel = selectedRole === role;
          const count = stepCounts[role];

          return (
            <button
              key={role}
              type="button"
              onClick={() => onSelectRole(role)}
              className={`min-h-[52px] min-w-[84px] sm:min-w-[106px] px-2.5 py-1.5 rounded-md border transition-colors flex items-center gap-2 text-left whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-cyan-400 ${
                !alive
                  ? 'border-slate-800 bg-slate-900/50 text-slate-500 opacity-65'
                  : isSel
                    ? activeBorder
                    : 'border-slate-700/70 bg-slate-900/70 text-slate-200 hover:border-slate-500'
              }`}
            >
              <RoleGlyph role={role} team={viewerTeam} size={24} className="shrink-0" />
              <div className="flex flex-col leading-tight">
                <span className="font-mono-tech text-xs font-bold tracking-wider flex items-center gap-1">
                  {roleShortName(role)}
                  {ag?.carryingBriefcaseId && (
                    <span
                      title="Carrying an Encrypted Briefcase"
                      className="inline-flex items-center text-cyan-200"
                    >
                      <BriefcaseGlyph size={14} className="text-slate-50" />
                    </span>
                  )}
                </span>
                {alive ? (
                  <div className="flex items-center gap-1 mt-1">
                    {[0, 1, 2].map((s) => (
                      <span
                        key={s}
                        className={`h-1.5 w-3.5 rounded-[1px] ${
                          s < count
                            ? isCyan
                              ? 'bg-cyan-400'
                              : 'bg-amber-400'
                            : 'bg-slate-700'
                        }`}
                      />
                    ))}
                  </div>
                ) : (
                  <span
                    className="font-mono-tech text-[10px] font-semibold text-rose-400 mt-0.5"
                    title={`Eliminated — respawns at your corner Extraction Zone in ${ag?.respawnIn ?? 2} round(s)`}
                  >
                    KO · {ag?.respawnIn ?? 2} {(ag?.respawnIn ?? 2) === 1 ? 'RD' : 'RDS'}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Zone 2: Step Action Buttons (WAIT, SCAN/HACK/TRAP, UNDO, CLEAR — all >= 48px) */}
      <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
        <button
          type="button"
          onClick={onQueueWait}
          disabled={!canQueueMore}
          className="min-h-[48px] min-w-[68px] px-3 rounded-md border border-slate-700/80 bg-slate-900/80 hover:bg-slate-800 disabled:opacity-35 disabled:pointer-events-none text-slate-200 font-mono-tech text-xs font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
          title="Hold position for this step"
        >
          <Pause className="w-3.5 h-3.5" />
          <span>WAIT</span>
        </button>

        {selectedRole === 'TECH' && (
          <button
            type="button"
            onClick={onQueueHack}
            disabled={!hackerCanHack}
            className="min-h-[48px] min-w-[82px] px-3 rounded-md border border-emerald-500/50 bg-emerald-500/15 hover:bg-emerald-500/25 disabled:opacity-30 disabled:border-slate-800 disabled:bg-slate-900/60 disabled:pointer-events-none text-emerald-300 font-mono-tech text-xs font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
            title="Remotely hack an unclaimed briefcase 1 square away"
          >
            <Wifi className="w-3.5 h-3.5" />
            <span>HACK</span>
          </button>
        )}

        {selectedRole === 'ENFORCER' && (
          <>
            <button
              type="button"
              onClick={onToggleScanMode}
              disabled={!canQueueMore || handlerSniffUsed}
              className={`min-h-[48px] min-w-[84px] px-3 rounded-md border font-mono-tech text-xs font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-colors disabled:opacity-35 disabled:pointer-events-none ${
                targetingMode === 'SCAN'
                  ? activeBorder
                  : 'border-slate-700/80 bg-slate-900/80 hover:bg-slate-800 text-slate-200'
              }`}
              title="3×3 Sniff scent sweep anywhere on the grid (1 per round)"
            >
              <SniffGlyph size={16} className="shrink-0" />
              <span>{targetingMode === 'SCAN' ? 'CANCEL' : 'SNIFF'}</span>
            </button>

            <button
              type="button"
              onClick={onQueueTrap}
              disabled={!handlerCanTrap}
              className="min-h-[48px] min-w-[96px] px-3 rounded-md border border-rose-500/50 bg-rose-500/15 hover:bg-rose-500/25 disabled:opacity-30 disabled:border-slate-800 disabled:bg-slate-900/60 disabled:pointer-events-none text-rose-300 font-mono-tech text-xs font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
              title="Arm 1 invisible Booby-Trap (man-trap) on Dog Handler's square (1 per match)"
            >
              <BoobyTrapGlyph size={17} className="shrink-0" />
              <span className="hidden sm:inline">
                {selectedAgent?.trapUsed ? 'BOOBY-TRAP 0/1' : 'BOOBY-TRAP 1/1'}
              </span>
              <span className="sm:hidden">
                {selectedAgent?.trapUsed ? 'TRAP 0/1' : 'TRAP 1/1'}
              </span>
            </button>
          </>
        )}

        {selectedRole === 'GHOST' && (
          <div className="hidden xl:flex items-center gap-1.5 px-2.5 h-[48px] text-xs font-mono-tech text-slate-400">
            <Crosshair className="w-3.5 h-3.5 text-slate-500" />
            <span>2-TILE STEALTH</span>
          </div>
        )}

        <button
          type="button"
          onClick={onUndoStep}
          disabled={!canPlan || !selAlive || selSteps === 0}
          className="min-h-[48px] min-w-[48px] px-3 rounded-md border border-slate-700/80 bg-slate-900/80 hover:bg-slate-800 disabled:opacity-35 disabled:pointer-events-none text-slate-200 font-mono-tech text-xs font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
          title="Undo last step for selected agent"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">UNDO</span>
        </button>

        <button
          type="button"
          onClick={onClearAgent}
          disabled={!canPlan || !selAlive || selSteps === 0}
          className="min-h-[48px] min-w-[48px] px-2.5 rounded-md border border-slate-700/80 bg-slate-900/80 hover:bg-slate-800 disabled:opacity-35 disabled:pointer-events-none text-slate-400 hover:text-slate-200 flex items-center justify-center transition-colors"
          title="Clear all steps for selected agent"
          aria-label="Clear all steps for selected agent"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {/* Zone 3: Primary Lock In Orders CTA */}
      <div className="flex items-center gap-2 ml-auto">
        {phase === 'PLANNING' && opponentLocked && !lockedIn && (
          <span className="hidden md:inline font-mono-tech text-[11px] text-amber-300/90 whitespace-nowrap">
            OPPONENT READY
          </span>
        )}
        <button
          type="button"
          onClick={onLockIn}
          disabled={phase !== 'PLANNING' || lockedIn}
          className={`min-h-[52px] px-5 rounded-md border font-mono-tech text-xs sm:text-sm font-bold tracking-wider flex items-center justify-center gap-2 whitespace-nowrap shrink-0 transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 ${
            phase === 'RESOLVING'
              ? 'border-slate-700 bg-slate-800 text-slate-400 cursor-default'
              : lockedIn
                ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300 cursor-default'
                : `${lockBtnClass} shadow-sm active:scale-[0.98]`
          }`}
        >
          <Check className="w-4 h-4" />
          <span>
            {phase === 'RESOLVING'
              ? 'EXECUTING...'
              : lockedIn
                ? 'ORDERS LOCKED'
                : 'LOCK IN ORDERS'}
          </span>
        </button>
      </div>
    </div>
  );
};
