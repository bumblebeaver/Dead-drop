import React from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Cpu,
  GraduationCap,
  LogOut,
  RotateCcw,
} from 'lucide-react';
import {
  BoobyTrapGlyph,
  BriefcaseGlyph,
  RoleGlyph,
  SniffGlyph,
} from './VectorIcons';

export interface TutorialCoachPanelProps {
  step: number; // 0..6
  spookMovesQueued: number;
  handlerSniffQueued: boolean;
  handlerTrapQueued: boolean;
  isResolving: boolean;
  onNext: () => void;
  onPrev: () => void;
  onStartSolo: () => void;
  onExitToLobby: () => void;
  onRestartTutorial: () => void;
}

export const TOTAL_TUTORIAL_STEPS = 7;

export const TutorialCoachPanel: React.FC<TutorialCoachPanelProps> = ({
  step,
  spookMovesQueued,
  handlerSniffQueued,
  handlerTrapQueued,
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
      <div className="shrink-0 grid grid-cols-7 gap-1 px-4 pt-3">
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
              2. Meet Your 3 Real-World Operatives
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              Each operative represents a real-world espionage specialist. There is <strong>no single strongest piece</strong> — their skills form a circular Rock-Paper-Scissors triangle:
            </p>

            <div className="p-2.5 rounded-md border border-cyan-500/30 bg-cyan-500/8 font-mono-tech text-[11px] text-center text-slate-100 leading-relaxed">
              <span className="text-cyan-300 font-bold">SPOOK</span> beats{' '}
              <span className="text-cyan-300 font-bold">HACKER</span> ·{' '}
              <span className="text-cyan-300 font-bold">HACKER</span> beats{' '}
              <span className="text-amber-300 font-bold">DOG HANDLER</span> ·{' '}
              <span className="text-amber-300 font-bold">DOG HANDLER</span> beats{' '}
              <span className="text-cyan-300 font-bold">SPOOK</span>
            </div>

            <div className="space-y-2.5">
              <div className="p-3 rounded-md border border-slate-800 bg-slate-900/60 flex items-start gap-3">
                <RoleGlyph role="GHOST" team="CYAN" size={28} className="shrink-0 mt-0.5" />
                <div className="text-xs leading-relaxed">
                  <div className="font-mono-tech font-bold text-cyan-200">
                    SPOOK (Fedora Spy) · Deep-Cover Infiltrator · 2 Tiles
                  </div>
                  <p className="text-slate-300 mt-0.5">
                    Like an undercover MI6 field spy: fast, stealthy, and deadly when sneaking up on{' '}
                    <strong className="text-emerald-300">HACKER</strong> — but easily tracked down and caught by{' '}
                    <strong className="text-rose-300">DOG HANDLER</strong>.
                  </p>
                </div>
              </div>

              <div className="p-3 rounded-md border border-slate-800 bg-slate-900/60 flex items-start gap-3">
                <RoleGlyph role="TECH" team="CYAN" size={28} className="shrink-0 mt-0.5" />
                <div className="text-xs leading-relaxed">
                  <div className="font-mono-tech font-bold text-cyan-200">
                    HACKER (Terminal) · Cyber &amp; Signals Officer · 1 Tile
                  </div>
                  <p className="text-slate-300 mt-0.5">
                    Like a GCHQ / Q-Branch specialist: uses ultrasonic tech to jam{' '}
                    <strong className="text-emerald-300">DOG HANDLER</strong> and can remotely <strong>HACK</strong> unclaimed briefcases 1 tile away — but loses if{' '}
                    <strong className="text-rose-300">SPOOK</strong> slips close.
                  </p>
                </div>
              </div>

              <div className="p-3 rounded-md border border-slate-800 bg-slate-900/60 flex items-start gap-3">
                <RoleGlyph role="ENFORCER" team="CYAN" size={28} className="shrink-0 mt-0.5" />
                <div className="text-xs leading-relaxed">
                  <div className="font-mono-tech font-bold text-cyan-200">
                    DOG HANDLER (K-9) · Counter-Intel Tracker · 1 Tile
                  </div>
                  <p className="text-slate-300 mt-0.5">
                    A security handler &amp; trained sniffer dog: catches sneaking{' '}
                    <strong className="text-emerald-300">SPOOK</strong>, runs a 3×3 <strong>SNIFF</strong> sweep each round, and sets 1 concealed{' '}
                    <strong className="text-rose-300">Booby-Trap</strong> per match — but vulnerable to{' '}
                    <strong className="text-rose-300">HACKER</strong>&apos;s ultrasonic jammer.
                  </p>
                </div>
              </div>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              <strong className="text-slate-200">Same-square collisions:</strong> Winning role eliminates the loser and keeps the square. Identical roles bounce back!
            </p>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-3.5">
            <h2 className="font-display text-3xl font-bold tracking-wide text-slate-50 leading-tight">
              3. How Movement Works — Try Spook!
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              All movement is <strong>horizontal or vertical only</strong> (up, down, left, right — never diagonal). <strong>HACKER</strong> and <strong>DOG HANDLER</strong> move 1 square per step, while <strong>SPOOK</strong> moves up to <strong>2 squares</strong> (straight or in an L-shape around corners!).
            </p>
            <div className="p-3.5 rounded-md border border-cyan-500/35 bg-cyan-500/10 space-y-2 text-xs text-slate-200 leading-relaxed">
              <div className="font-mono-tech font-bold text-cyan-200">
                YOUR TASK: QUEUE MOVES FOR SPOOK (AT A6)
              </div>
              <p>
                <strong>Tap any glowing square</strong> on the 7×7 grid to queue Step 1. Dashed glowing squares are Spook&apos;s <strong>2-tile</strong> straight or L-shape sprints!
              </p>
              <p>
                Tap up to <strong>3 squares in a row</strong> to build a 3-step path (labelled{' '}
                <span className="font-mono-tech font-bold text-cyan-200">1, 2, 3</span>). Made a mistake? Tap{' '}
                <span className="font-mono-tech font-bold">UNDO</span> at the bottom.
              </p>
            </div>

            <div className="flex items-center gap-2 font-mono-tech text-xs pt-1">
              <CheckCircle2
                className={`w-4 h-4 shrink-0 ${
                  spookMovesQueued > 0 ? 'text-emerald-400' : 'text-slate-600'
                }`}
              />
              <span
                className={
                  spookMovesQueued > 0 ? 'text-emerald-300' : 'text-slate-400'
                }
              >
                Spook steps queued: {spookMovesQueued} / 3{' '}
                {spookMovesQueued >= 3
                  ? '— Great path!'
                  : spookMovesQueued > 0
                    ? '— Queue more or continue!'
                    : '(Tap a glowing tile)'}
              </span>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-3.5">
            <h2 className="font-display text-3xl font-bold tracking-wide text-slate-50 leading-tight">
              4. Try Dog Handler&apos;s 3×3 Sniff!
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Because the enemy <strong className="text-amber-300">SPOOK</strong> is invisible in stealth, your{' '}
              <strong className="text-cyan-300">DOG HANDLER</strong> can send their sniffer dog to sweep any 3×3 zone once per round to pick up their scent!
            </p>
            <div className="p-3.5 rounded-md border border-cyan-500/35 bg-cyan-500/10 space-y-2 text-xs text-slate-200 leading-relaxed">
              <div className="flex items-center gap-2 font-mono-tech font-bold text-cyan-200">
                <SniffGlyph size={16} className="shrink-0" />
                <span>YOUR TASK: QUEUE A 3×3 SNIFF SWEEP</span>
              </div>
              <ol className="list-decimal pl-4 space-y-1">
                <li>
                  Your <strong>DOG HANDLER</strong> (<span className="font-mono-tech">HANDLER</span>) is selected at the bottom.
                </li>
                <li>
                  Tap the <strong>SNIFF</strong> button in the bottom dock.
                </li>
                <li>
                  Tap any sector on the grid (try centre{' '}
                  <span className="font-mono-tech font-bold text-cyan-200">D4</span>!) to sweep a 3×3 scent zone.
                </li>
              </ol>
            </div>

            <div className="flex items-center gap-2 font-mono-tech text-xs">
              <CheckCircle2
                className={`w-4 h-4 shrink-0 ${
                  handlerSniffQueued ? 'text-emerald-400' : 'text-slate-600'
                }`}
              />
              <span className={handlerSniffQueued ? 'text-emerald-300' : 'text-slate-400'}>
                {handlerSniffQueued
                  ? '3×3 Sniff sweep queued! Any Spook inside will be exposed.'
                  : 'Waiting for you to place a Sniff sweep (or skip ahead)'}
              </span>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              Bonus tip: When your <strong>HACKER</strong> stands 1 orthogonal square next to an unclaimed briefcase, tap the green{' '}
              <strong className="text-emerald-300">HACK</strong> button (or tap the briefcase) to unlock and claim it remotely!
            </p>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-3.5">
            <h2 className="font-display text-3xl font-bold tracking-wide text-slate-50 leading-tight">
              5. Set Dog Handler&apos;s Booby-Trap!
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Your <strong className="text-cyan-300">DOG HANDLER</strong> also carries <strong>1 concealed Booby-Trap</strong> (steel-jaw man-trap) per match to ambush key corridors or briefcase approaches.
            </p>

            <div className="p-3.5 rounded-md border border-rose-500/35 bg-rose-500/10 space-y-2 text-xs text-slate-200 leading-relaxed">
              <div className="flex items-center gap-2 font-mono-tech font-bold text-rose-300">
                <BoobyTrapGlyph size={17} className="shrink-0" />
                <span>HOW BOOBY-TRAPS WORK</span>
              </div>
              <ul className="list-disc pl-4 space-y-1 text-slate-200">
                <li>
                  <strong>Completely invisible</strong> to your opponent — only you see the steel-jaw man-trap icon on the grid.
                </li>
                <li>
                  <strong>Safe for your own squad</strong> — friendly operatives walk straight over it.
                </li>
                <li>
                  <strong>Instant elimination:</strong> The first enemy who enters or sprints across that square (even a hidden Spook, or a Hacker who normally beats Dog Handler!) springs it, is knocked out for 2 rounds, and drops any briefcase on the spot.
                </li>
              </ul>
            </div>

            <div className="p-3 rounded-md border border-cyan-500/35 bg-cyan-500/10 space-y-1.5 text-xs text-slate-200 leading-relaxed">
              <div className="font-mono-tech font-bold text-cyan-200">
                YOUR TASK: ARM A BOOBY-TRAP
              </div>
              <p>
                With <strong>DOG HANDLER</strong> still selected at <span className="font-mono-tech">B7</span>, tap the red{' '}
                <strong className="text-rose-300">BOOBY-TRAP 1/1</strong> button at the bottom to arm it on Dog Handler&apos;s square!
              </p>
            </div>

            <div className="flex items-center gap-2 font-mono-tech text-xs">
              <CheckCircle2
                className={`w-4 h-4 shrink-0 ${
                  handlerTrapQueued ? 'text-emerald-400' : 'text-slate-600'
                }`}
              />
              <span className={handlerTrapQueued ? 'text-emerald-300' : 'text-slate-400'}>
                {handlerTrapQueued
                  ? 'Booby-Trap queued! It arms immediately on that step.'
                  : 'Tap BOOBY-TRAP 1/1 below (or skip ahead)'}
              </span>
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="space-y-3.5">
            <h2 className="font-display text-3xl font-bold tracking-wide text-slate-50 leading-tight">
              6. Lock In &amp; Watch Action!
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              You don&apos;t have to fill all 3 steps for every operative — any unqueued step automatically becomes{' '}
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
                Watch as Step 1, Step 2, and Step 3 animate simultaneously for both agencies — including your 3×3 Sniff sweep and armed Booby-Trap appearing on the grid.
              </p>
            </div>
            {isResolving && (
              <div className="font-mono-tech text-xs text-amber-300">
                Executing simultaneous replay... Watch the grid!
              </div>
            )}
          </div>
        )}

        {step === 6 && (
          <div className="space-y-3.5">
            <h2 className="font-display text-3xl font-bold tracking-wide text-emerald-300 leading-tight">
              7. Briefcases, Hacking &amp; Ready!
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              Nice work executing your first round! Before you jump into a real match, here is how <strong>carrying &amp; taking briefcases</strong> works:
            </p>

            <div className="p-3 rounded-md border border-cyan-500/30 bg-cyan-500/8 space-y-1.5 text-xs text-slate-200 leading-relaxed">
              <div className="font-mono-tech font-bold text-cyan-200">
                HOW TO SPOT A BRIEFCASE CARRIER
              </div>
              <ul className="list-disc pl-4 space-y-1 text-slate-300">
                <li>A small <strong>white briefcase badge</strong> locks onto the top-right corner of the operative&apos;s icon.</li>
                <li>Pulsing <strong>Briefcase Beacon rings</strong> radiate continuously around them on the grid.</li>
                <li>A <strong>briefcase icon</strong> appears next to their name in the bottom squad bar (plus a log alert).</li>
              </ul>
            </div>

            <ul className="space-y-2 text-xs text-slate-300 leading-relaxed list-disc pl-4">
              <li>
                <strong className="text-amber-200">Visibility Change:</strong> The Briefcase Beacon makes the carrier <strong>100% visible to both sides</strong> — even <strong>Spook</strong> loses stealth while carrying a briefcase!
              </li>
              <li>
                <strong className="text-emerald-300">Taking Briefcases Off Enemies:</strong> While an enemy carries a briefcase on the board, <strong>eliminate them</strong> with the counter-role (or a Booby-Trap) to force an immediate drop — landing on that square with the winner scoops it up! Once extracted at their corner (<span className="font-mono-tech">G1</span>), it is permanently banked.
              </li>
              <li>
                <strong className="text-slate-100">Hacker&apos;s Remote Hack:</strong> Stand your <strong>Hacker</strong> 1 orthogonal square next to an unclaimed briefcase and tap <strong>HACK</strong> (or tap the briefcase) to claim it from a distance.
              </li>
              <li>
                <strong className="text-slate-100">2-Round Respawns:</strong> Eliminated operatives disappear from the grid and show <span className="font-mono-tech text-rose-300">KO · 2 RDS</span> at the bottom until they redeploy at your corner after 2 full rounds.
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
        {step < 6 ? (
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
              disabled={isResolving || step === 5}
              className="flex-1 min-h-[48px] px-4 rounded-md bg-cyan-500 hover:bg-cyan-400 disabled:bg-slate-800 disabled:text-slate-400 text-slate-950 font-mono-tech text-xs font-bold tracking-wider flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
            >
              <span>
                {step === 5
                  ? 'CLICK LOCK IN ORDERS BELOW'
                  : step === 0
                    ? 'MEET MY OPERATIVES'
                    : step === 1
                      ? 'TRY MOVING SPOOK'
                      : step === 2
                        ? 'NEXT: 3×3 SNIFF'
                        : step === 3
                          ? 'NEXT: BOOBY-TRAP'
                          : 'NEXT: LOCK IN'}
              </span>
              {step !== 5 && <ArrowRight className="w-4 h-4 shrink-0" />}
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

        {step < 6 && (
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
