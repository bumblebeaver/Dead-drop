import React from 'react';
import { AlertTriangle, Lightbulb, Sparkles, X } from 'lucide-react';
import { AgentRole, roleName, roleShortName } from '../game/types';
import { TacticalHintReport } from '../game/hints';
import { RoleGlyph } from './VectorIcons';

export interface HintModalProps {
  open: boolean;
  report: TacticalHintReport | null;
  canApply: boolean;
  onClose: () => void;
  onApplyAgentHint: (role: AgentRole) => void;
  onApplyAllHints: () => void;
}

export const HintModal: React.FC<HintModalProps> = ({
  open,
  report,
  canApply,
  onClose,
  onApplyAgentHint,
  onApplyAllHints,
}) => {
  if (!open || !report) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/82 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Solo Tactical Hint Coach"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[88dvh] flex flex-col rounded-lg border border-amber-400/40 bg-[#0A1222] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="shrink-0 px-5 py-4 border-b border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Lightbulb className="w-5 h-5 text-amber-300 shrink-0" />
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-wider text-slate-50 leading-none">
                TACTICAL HINT
              </h2>
              <p className="font-mono-tech text-[11px] text-amber-200/80 mt-0.5">
                Solo vs AI Coach · Timer paused while you read
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[48px] min-h-[48px] rounded-md border border-slate-700 hover:border-slate-500 text-slate-300 hover:text-white flex items-center justify-center transition-colors shrink-0"
            aria-label="Close tactical hint"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Advice */}
        <div className="flex-1 min-h-0 overflow-y-auto comms-scroll px-5 py-4 space-y-4">
          {/* Overall Board Read */}
          <div className="p-3.5 rounded-md border border-amber-400/30 bg-amber-500/10 space-y-1">
            <div className="font-mono-tech text-[11px] font-bold text-amber-300 tracking-wider">
              CURRENT SITUATION
            </div>
            <p className="text-sm text-slate-100 leading-relaxed">
              {report.situationSummary}
            </p>
          </div>

          {/* Per-Agent Tactical Breakdown */}
          <div className="space-y-3">
            {report.agentHints.map((hint) => (
              <div
                key={hint.role}
                className="p-3.5 rounded-md border border-slate-800 bg-slate-900/60 space-y-2.5"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <RoleGlyph
                      role={hint.role}
                      team="CYAN"
                      size={28}
                      className="shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="font-mono-tech text-xs font-bold text-cyan-200">
                        {roleName(hint.role)} · {hint.headline}
                      </div>
                    </div>
                  </div>

                  {canApply && hint.alive && (
                    <button
                      type="button"
                      onClick={() => onApplyAgentHint(hint.role)}
                      className="min-h-[48px] px-3 rounded-md border border-cyan-400/45 bg-cyan-500/12 hover:bg-cyan-500/25 text-cyan-200 font-mono-tech text-[11px] font-bold whitespace-nowrap transition-colors shrink-0"
                    >
                      PLOT {roleShortName(hint.role)}
                    </button>
                  )}
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">
                  {hint.reason}
                </p>

                {hint.stepsSummary.length > 0 && (
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono-tech text-[11px] text-cyan-300/95 pt-0.5">
                    {hint.stepsSummary.map((s, idx) => (
                      <span key={idx}>
                        {s}
                        {idx < hint.stepsSummary.length - 1 && (
                          <span className="text-slate-600 ml-3" aria-hidden="true">
                            ·
                          </span>
                        )}
                      </span>
                    ))}
                  </div>
                )}

                {hint.warning && (
                  <div className="flex items-start gap-2 pt-1 text-xs text-rose-300">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{hint.warning}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="shrink-0 px-5 py-3.5 border-t border-slate-800 bg-[#080F1D] flex flex-wrap items-center justify-between gap-2.5">
          {canApply ? (
            <button
              type="button"
              onClick={onApplyAllHints}
              className="min-h-[48px] px-4 rounded-md bg-amber-500 hover:bg-amber-400 text-slate-950 font-mono-tech text-xs font-bold tracking-wider flex items-center gap-2 transition-colors whitespace-nowrap"
            >
              <Sparkles className="w-4 h-4" />
              <span>PLOT ALL SUGGESTED MOVES</span>
            </button>
          ) : (
            <span className="font-mono-tech text-[11px] text-slate-400">
              Orders already locked in for this round.
            </span>
          )}

          <button
            type="button"
            onClick={onClose}
            className="min-h-[48px] px-5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-100 font-mono-tech text-xs font-bold tracking-wider transition-colors ml-auto whitespace-nowrap"
          >
            CLOSE HINT
          </button>
        </div>
      </div>
    </div>
  );
};
