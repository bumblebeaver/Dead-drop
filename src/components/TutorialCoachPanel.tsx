import React from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Cpu,
  GraduationCap,
  LogOut,
  RotateCcw,
} from 'lucide-react';
import { BriefcaseGlyph, RoleGlyph } from './VectorIcons';

export interface TutorialCoachPanelProps {
  step: number; // 0..5
  ghostMovesQueued: number;
  techScanQueued: boolean;
  isResolving: boolean;
  onNext: () => void;
  onPrev: () => void;
  onStartSolo: () => void;
  onExitToLobby: () => void;
  onRestartTutorial: () => void;
}

export const TOTAL_TUTORIAL_STEPS = 6;

export const TutorialCoachPanel: React.FC<TutorialCoachPanelProps> = ({
  step,
  ghostMovesQueued,
  techScanQueued,
  isResolving,
  onNext,
  onPrev,
  onStartSolo,
  onExitToLobby,
  onRestartTutorial,
}) => {
  return (
    <aside
      aria-label="Interactive Tutorial Guide"
      className="w-full md:w-[32vw] md:min-w-[310px] md:max-w-[400px] md:h-full border-t md:border-t-0 md:border-l border-cyan-500/30 bg-[#0A1324] flex flex-col shrink-0"
    >
      {/* Header */}
      <div className="shrink-0 px-4 py-3.5 border-b border-slate-800/90 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-cyan-300">
          <GraduationCap className="w-5 h-5 shrink-0" />
          <span className="font-mono-tech text-xs font-bold tracking-wider">
            INTERACTIVE TUTORIAL
          </span>
        </div>
        <span className="font-mono-tech text-xs text-slate-400">
          LESSON {step + 1} / {TOTAL_TUTORIAL_STEPS}
        </span>
      </div>

      {/* Progress Bar */}
      <div className="shrink-0 grid grid-cols-6 gap-1 px-4 pt-3">
        {Array.from({ length: TOTAL_TUTORIAL_STEPS }).map((_, idx) => (
          <div
            key={idx}
            className={`h-1.5 rounded-xs transition-colors ${
              idx < step
                ? 'bg-emerald-400'
                : idx === step
                  ? 'bg-cyan-400'
                  : 'bg-slate-800'
            }`}
          />
        ))}
      </div>

      {/* Lesson Body */}
      <div className="flex-1 min-h-0 overflow-y-auto comms-scroll px-4 py-4 space-y-4">
        {step === 0 && (
          <div className="space-y-3.5">
            <h2 className="font-display text-3xl font-bold tracking-wide text-slate-50 leading-tight">
              1. Your Mission: Extract 2 Briefcases
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Welcome to <strong className="text-cyan-200">DEAD DROP</strong>! You command the{' '}
              <span className="text-cyan-300 font-semibold">Cyan Agency</span> (bottom-left corner{' '}
              <span className="font-mono-tech text-cyan-200">A7</span>) against the{' '}
              <span className="text-amber-300 font-semibold">Amber Agency</span> (top-right{' '}
              <span className="font-mono-tech text-amber-200">G1</span>).
            </p>
            <div className="p-3.5 rounded-md border border-cyan-500/30 bg-cyan-500/8 space-y-2 text-xs text-slate-200 leading-relaxed">
              <div className="flex items-center gap-2 font-mono-tech font-bold text-cyan-200">
                <BriefcaseGlyph size={16} />
                <span>HOW TO WIN</span>
              </div>
              <p>
                Walk onto one of the <strong>3 white Briefcases</strong> (highlighted on{' '}
                <span className="font-mono-tech">B2</span>,{' '}
                <span className="font-mono-tech">D4</span>, and{' '}
                <span className="font-mono-tech">F6</span>) to pick it up, then bring it all the way back to your Cyan{' '}
                <strong className="text-cyan-300">EXT</strong> corner at{' '}
                <span className="font-mono-tech">A7</span>.
              </p>
              <p className="text-slate-400">
                First agency to extract <strong>2 Briefcases</strong> wins immediately!
              </p>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Every round, both players secretly plan <strong>3 steps</strong> at the same time — then all moves play out together like a movie. No timer pressure here in Tutorial mode!
            </p>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-3.5">
            <h2 className="font-display text-3xl font-bold tracking-wide text-slate-50 leading-tight">
              2. Role Hierarchy &amp; Matchups
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              There is <strong>no single strongest operative</strong> and <strong>zero luck</strong>. Instead, the 3 roles form a circular Rock-Paper-Scissors triangle:
            </p>

            <div className="p-2.5 rounded-md border border-cyan-500/30 bg-cyan-500/8 font-mono-tech text-[11px] text-center text-slate-100 leading-relaxed">
              <span className="text-cyan-300 font-bold">GHOST ▲</span> beats{' '}
              <span className="text-cyan-300 font-bold">TECH ⬡</span> ·{' '}
              <span className="text-cyan-300 font-bold">TECH ⬡</span> beats{' '}
              <span className="text-amber-300 font-bold">ENFORCER ◆</span> ·{' '}
              <span className="text-amber-300 font-bold">ENFORCER ◆</span> beats{' '}
              <span className="text-cyan-300 font-bold">GHOST ▲</span>
            </div>

            <div className="space-y-2.5">
              <div className="p-3 rounded-md border border-slate-800 bg-slate-900/60 flex items-start gap-3">
                <RoleGlyph role="GHOST" team="CYAN" size={28} className="shrink-0 mt-0.5" />
                <div className="text-xs leading-relaxed">
                  <div className="font-mono-tech font-bold text-cyan-200">
                    GHOST (Triangle) · Moves 2 Tiles
                  </div>
                  <p className="text-slate-300 mt-0.5">
                    <strong className="text-emerald-300">Beats TECH</strong> ·{' '}
                    <strong className="text-rose-300">Loses to ENFORCER.</strong> Invisible unless within 2 tiles, scanned, or carrying a briefcase.
                  </p>
                </div>
              </div>

              <div className="p-3 rounded-md border border-slate-800 bg-slate-900/60 flex items-start gap-3">
                <RoleGlyph role="TECH" team="CYAN" size={28} className="shrink-0 mt-0.5" />
                <div className="text-xs leading-relaxed">
                  <div className="font-mono-tech font-bold text-cyan-200">
                    TECH (Hexagon) · Moves 1 Tile
                  </div>
                  <p className="text-slate-300 mt-0.5">
                    <strong className="text-emerald-300">Beats ENFORCER</strong> ·{' '}
                    <strong className="text-rose-300">Loses to GHOST.</strong> Can remotely <strong>HACK</strong> briefcases 1 tile away and run a 3×3 <strong>RADAR SCAN</strong>.
                  </p>
                </div>
              </div>

              <div className="p-3 rounded-md border border-slate-800 bg-slate-900/60 flex items-start gap-3">
                <RoleGlyph role="ENFORCER" team="CYAN" size={28} className="shrink-0 mt-0.5" />
                <div className="text-xs leading-relaxed">
                  <div className="font-mono-tech font-bold text-cyan-200">
                    ENFORCER (Diamond) · Moves 1 Tile
                  </div>
                  <p className="text-slate-300 mt-0.5">
                    <strong className="text-emerald-300">Beats GHOST</strong> ·{' '}
                    <strong className="text-rose-300">Loses to TECH.</strong> Plants <strong>1 invisible Tripwire</strong> per match that eliminates any enemy who steps on it.
                  </p>
                </div>
              </div>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              <strong className="text-slate-200">Favourable matchup:</strong> Chase the enemy role you beat and steer clear of the one that beats you! Identical roles colliding simply bounce back.
            </p>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-3.5">
            <h2 className="font-display text-3xl font-bold tracking-wide text-slate-50 leading-tight">
              3. Try Moving Your Ghost!
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Your <strong className="text-cyan-300">GHOST (▲)</strong> is selected at{' '}
              <span className="font-mono-tech text-cyan-200">A6</span>. See the glowing Cyan squares on the board?
            </p>
            <div className="p-3.5 rounded-md border border-cyan-500/35 bg-cyan-500/10 space-y-2 text-xs text-slate-200 leading-relaxed">
              <div className="font-mono-tech font-bold text-cyan-200">
                YOUR TASK: QUEUE MOVES ON THE GRID
              </div>
              <p>
                <strong>Tap any glowing square</strong> on the 7×7 grid to queue Step 1. Dashed glowing squares are fast <strong>2-tile</strong> Ghost sprints!
              </p>
              <p>
                Tap up to <strong>3 squares in a row</strong> to build a 3-step path (labeled{' '}
                <span className="font-mono-tech font-bold text-cyan-200">1, 2, 3</span>). Made a mistake? Tap{' '}
                <span className="font-mono-tech font-bold">UNDO</span> at the bottom.
              </p>
            </div>

            <div className="flex items-center gap-2 font-mono-tech text-xs pt-1">
              <CheckCircle2
                className={`w-4 h-4 shrink-0 ${
                  ghostMovesQueued > 0 ? 'text-emerald-400' : 'text-slate-600'
                }`}
              />
              <span
                className={
                  ghostMovesQueued > 0 ? 'text-emerald-300' : 'text-slate-400'
                }
              >
                Ghost steps queued: {ghostMovesQueued} / 3{' '}
                {ghostMovesQueued >= 3
                  ? '— Great path!'
                  : ghostMovesQueued > 0
                    ? '— Queue more or continue!'
                    : '(Tap a glowing tile)'}
              </span>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-3.5">
            <h2 className="font-display text-3xl font-bold tracking-wide text-slate-50 leading-tight">
              4. Try a 3×3 Radar Scan!
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Because the enemy <strong className="text-amber-300">GHOST</strong> is invisible, your{' '}
              <strong className="text-cyan-300">TECH (⬡)</strong> can flush it out with a Radar Scan.
            </p>
            <div className="p-3.5 rounded-md border border-cyan-500/35 bg-cyan-500/10 space-y-2 text-xs text-slate-200 leading-relaxed">
              <div className="font-mono-tech font-bold text-cyan-200">
                YOUR TASK: QUEUE A RADAR SCAN
              </div>
              <ol className="list-decimal pl-4 space-y-1">
                <li>
                  Your <strong>TECH (⬡)</strong> is selected at the bottom.
                </li>
                <li>
                  Tap the <strong>SCAN</strong> button in the bottom dock.
                </li>
                <li>
                  Tap any sector on the grid (try center{' '}
                  <span className="font-mono-tech font-bold text-cyan-200">D4</span>!) to target a 3×3 radar sweep.
                </li>
              </ol>
            </div>

            <div className="flex items-center gap-2 font-mono-tech text-xs">
              <CheckCircle2
                className={`w-4 h-4 shrink-0 ${
                  techScanQueued ? 'text-emerald-400' : 'text-slate-600'
                }`}
              />
              <span className={techScanQueued ? 'text-emerald-300' : 'text-slate-400'}>
                {techScanQueued
                  ? 'Radar Scan queued! Nice work.'
                  : 'Waiting for you to place a Radar Scan (or skip ahead)'}
              </span>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              Bonus tip: When TECH stands 1 tile next to an unclaimed briefcase, tap the green{' '}
              <strong className="text-emerald-300">HACK</strong> button (or tap the briefcase) to grab it remotely! And{' '}
              <strong>ENFORCER</strong> can drop 1 invisible <strong className="text-rose-300">TRAP</strong> per match.
            </p>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-3.5">
            <h2 className="font-display text-3xl font-bold tracking-wide text-slate-50 leading-tight">
              5. Lock In &amp; Watch Action!
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              You don&apos;t have to fill all 3 steps for every agent — any unqueued step automatically becomes{' '}
              <span className="font-mono-tech text-slate-200">WAIT</span> (hold position).
            </p>
            <div className="p-3.5 rounded-md border border-cyan-500/40 bg-cyan-500/12 space-y-2 text-xs text-slate-100 leading-relaxed">
              <div className="font-mono-tech font-bold text-cyan-200">
                YOUR TASK: EXECUTE THE ROUND
              </div>
              <p>
                Click the bright Cyan <strong>LOCK IN ORDERS</strong> button at the bottom-right!
              </p>
              <p className="text-slate-300">
                Watch as Step 1, Step 2, and Step 3 animate simultaneously for both agencies.
              </p>
            </div>
            {isResolving && (
              <div className="font-mono-tech text-xs text-amber-300">
                Executing simultaneous replay... Watch the grid!
              </div>
            )}
          </div>
        )}

        {step === 5 && (
          <div className="space-y-3.5">
            <h2 className="font-display text-3xl font-bold tracking-wide text-emerald-300 leading-tight">
              6. Carrying Briefcases &amp; Ready!
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              Nice work executing your first round! Before you play, here is how <strong>carrying a briefcase</strong> works:
            </p>

            <div className="p-3 rounded-md border border-cyan-500/30 bg-cyan-500/8 space-y-1.5 text-xs text-slate-200 leading-relaxed">
              <div className="font-mono-tech font-bold text-cyan-200">
                HOW TO SPOT A BRIEFCASE CARRIER
              </div>
              <ul className="list-disc pl-4 space-y-1 text-slate-300">
                <li>A small <strong>white briefcase badge</strong> locks onto the top-right corner of the operative&apos;s token.</li>
                <li>Pulsing <strong>Briefcase Beacon rings</strong> radiate continuously around them on the grid.</li>
                <li>A <strong>briefcase icon</strong> appears next to their name in the bottom squad bar (plus a log alert).</li>
              </ul>
            </div>

            <ul className="space-y-2 text-xs text-slate-300 leading-relaxed list-disc pl-4">
              <li>
                <strong className="text-amber-200">Visibility Change:</strong> The Briefcase Beacon makes the carrier <strong>100% visible to both sides</strong> — even <strong>Ghost</strong> loses stealth while carrying a briefcase!
              </li>
              <li>
                <strong className="text-slate-100">What Stays the Same:</strong> Movement speed (Ghost still moves 2 tiles), combat hierarchy, and special abilities do <strong>not</strong> change. Each agent can carry at most <strong>1 briefcase</strong>.
              </li>
              <li>
                <strong className="text-slate-100">Drops &amp; 2-Round Respawns:</strong> Eliminated carriers drop their briefcase on that tile and redeploy at your corner after 2 full rounds.
              </li>
            </ul>

            <p className="text-xs text-slate-400">
              In <strong>Solo vs AI</strong>, tap the amber <strong>HINT</strong> button anytime for live tactical advice!
            </p>
          </div>
        )}
      </div>

      {/* Footer Navigation Buttons (all >= 48px height) */}
      <div className="shrink-0 p-3.5 border-t border-slate-800/90 space-y-2 bg-[#080F1D]">
        {step < 5 ? (
          <div className="flex items-center gap-2">
            {step > 0 && (
              <button
                type="button"
                onClick={onPrev}
                disabled={isResolving}
                className="min-h-[48px] px-3.5 rounded-md border border-slate-700 hover:border-slate-500 text-slate-300 font-mono-tech text-xs font-semibold transition-colors disabled:opacity-40"
              >
                BACK
              </button>
            )}
            <button
              type="button"
              onClick={onNext}
              disabled={isResolving || step === 4}
              className="flex-1 min-h-[48px] px-4 rounded-md bg-cyan-500 hover:bg-cyan-400 disabled:bg-slate-800 disabled:text-slate-400 text-slate-950 font-mono-tech text-xs font-bold tracking-wider flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
            >
              <span>
                {step === 4
                  ? 'CLICK LOCK IN ORDERS BELOW'
                  : step === 0
                    ? 'MEET MY SQUAD'
                    : step === 1
                      ? 'TRY MOVING GHOST'
                      : step === 2
                        ? 'NEXT: RADAR SCAN'
                        : 'NEXT: LOCK IN'}
              </span>
              {step !== 4 && <ArrowRight className="w-4 h-4 shrink-0" />}
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            <button
              type="button"
              onClick={onStartSolo}
              className="w-full min-h-[50px] px-4 rounded-md bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-mono-tech text-xs sm:text-sm font-bold tracking-wider flex items-center justify-center gap-2 transition-colors"
            >
              <Cpu className="w-4 h-4" />
              <span>START SOLO MATCH VS AI</span>
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onRestartTutorial}
                className="flex-1 min-h-[48px] px-3 rounded-md border border-slate-700 hover:border-slate-500 text-slate-300 font-mono-tech text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>REPLAY</span>
              </button>
              <button
                type="button"
                onClick={onExitToLobby}
                className="flex-1 min-h-[48px] px-3 rounded-md border border-slate-700 hover:border-slate-500 text-slate-300 font-mono-tech text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>LOBBY</span>
              </button>
            </div>
          </div>
        )}

        {step < 5 && (
          <button
            type="button"
            onClick={onExitToLobby}
            className="w-full min-h-[48px] rounded-md text-slate-400 hover:text-slate-200 font-mono-tech text-xs transition-colors"
          >
            Exit Tutorial to Lobby
          </button>
        )}
      </div>
    </aside>
  );
};
