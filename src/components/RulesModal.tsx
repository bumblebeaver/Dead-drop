import React, { useState } from 'react';
import { GraduationCap, HelpCircle, X } from 'lucide-react';
import {
  BoobyTrapGlyph,
  BriefcaseGlyph,
  RoleGlyph,
  SniffGlyph,
} from './VectorIcons';

export interface RulesModalProps {
  open: boolean;
  onClose: () => void;
  onStartTutorial?: () => void;
}

type HelpTab = 'QUICKSTART' | 'AGENTS' | 'STEALTH' | 'FAQ';

export const RulesModal: React.FC<RulesModalProps> = ({
  open,
  onClose,
  onStartTutorial,
}) => {
  const [tab, setTab] = useState<HelpTab>('QUICKSTART');

  if (!open) return null;

  const tabs: Array<{ id: HelpTab; label: string }> = [
    { id: 'QUICKSTART', label: 'How to Play' },
    { id: 'AGENTS', label: 'The 3 Operatives' },
    { id: 'STEALTH', label: 'Stealth & Map' },
    { id: 'FAQ', label: 'Common Q&A' },
  ];

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/82 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="DEAD DROP Beginner Help Guide"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[88dvh] flex flex-col rounded-lg border border-slate-700/80 bg-[#0A1222] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="shrink-0 px-5 py-4 border-b border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <HelpCircle className="w-5 h-5 text-cyan-300 shrink-0" />
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-wider text-slate-50 leading-none">
                BEGINNER&apos;S HELP GUIDE
              </h2>
              <p className="font-mono-tech text-[11px] text-slate-400 mt-0.5">
                Pick a topic below to learn how everything works
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[48px] min-h-[48px] rounded-md border border-slate-700 hover:border-slate-500 text-slate-300 hover:text-white flex items-center justify-center transition-colors shrink-0"
            aria-label="Close help dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Topic Tabs (all >= 48px touch targets) */}
        <div
          role="tablist"
          aria-label="Help topics"
          className="shrink-0 px-5 pt-3 pb-2 border-b border-slate-800/80 flex items-center gap-1.5 overflow-x-auto"
        >
          {tabs.map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(t.id)}
                className={`min-h-[48px] px-3.5 rounded-md font-mono-tech text-xs font-semibold whitespace-nowrap shrink-0 transition-colors border ${
                  active
                    ? 'border-cyan-400/60 bg-cyan-500/15 text-cyan-200'
                    : 'border-transparent bg-slate-900/60 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 min-h-0 overflow-y-auto comms-scroll px-5 py-4 space-y-4">
          {tab === 'QUICKSTART' && (
            <div className="space-y-4">
              <div className="p-4 rounded-md border border-cyan-500/30 bg-cyan-500/8 space-y-1.5">
                <div className="flex items-center gap-2 font-mono-tech text-xs font-bold text-cyan-200">
                  <BriefcaseGlyph size={16} />
                  <span>GOAL OF THE GAME</span>
                </div>
                <p className="text-sm text-slate-200 leading-relaxed">
                  Grab <strong>2 white Briefcases</strong> from the board and carry them back to your corner{' '}
                  <strong>Extraction Zone</strong> (Cyan = bottom-left <span className="font-mono-tech text-cyan-300">A7</span>, Amber = top-right{' '}
                  <span className="font-mono-tech text-amber-300">G1</span>).
                </p>
              </div>

              <div className="space-y-3">
                <div className="font-mono-tech text-xs font-bold text-slate-400 tracking-wider">
                  EVERY ROUND TAKES 3 SIMPLE STEPS
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="p-3.5 rounded-md border border-slate-800 bg-slate-900/50 space-y-1">
                    <div className="font-mono-tech text-xs font-bold text-cyan-300">
                      01. Pick an Operative
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      Tap one of your 3 operatives on the board or in the bottom bar (Spook, Hacker, or Dog Handler).
                    </p>
                  </div>

                  <div className="p-3.5 rounded-md border border-slate-800 bg-slate-900/50 space-y-1">
                    <div className="font-mono-tech text-xs font-bold text-cyan-300">
                      02. Queue 3 Actions
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      Tap glowing squares to plot Steps 1, 2, and 3 — or tap WAIT, HACK, SNIFF, or BOOBY-TRAP.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-md border border-slate-800 bg-slate-900/50 space-y-1">
                    <div className="font-mono-tech text-xs font-bold text-cyan-300">
                      03. Lock In Orders
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      Click <strong>LOCK IN ORDERS</strong>. Both players&apos; 3 steps animate at the exact same time!
                    </p>
                  </div>
                </div>
              </div>

              <p className="text-xs text-slate-400 leading-relaxed">
                The <strong>Scoreboard Strip</strong> right above the grid always tracks both agencies&apos; extracted briefcases (<strong>0/2</strong>), eliminations, round number, and turn timer. Matches last up to <strong>12 rounds</strong> — if nobody reaches 2 briefcases by Round 12, most extractions wins, then most eliminations, then sudden-death extraction.
              </p>
            </div>
          )}

          {tab === 'AGENTS' && (
            <div className="space-y-3.5">
              <p className="text-sm text-slate-300 leading-relaxed">
                Each operative represents a real-world espionage specialist. There is <strong>no single strongest operative</strong> and <strong>zero luck</strong> — their strengths form a circular Rock-Paper-Scissors hierarchy:
              </p>

              <div className="p-3 rounded-md border border-slate-800 bg-slate-900/70 font-mono-tech text-xs text-center text-slate-200">
                <span className="text-cyan-300 font-bold">SPOOK</span> beats{' '}
                <span className="text-cyan-300 font-bold">HACKER</span> ·{' '}
                <span className="text-cyan-300 font-bold">HACKER</span> beats{' '}
                <span className="text-amber-300 font-bold">DOG HANDLER</span> ·{' '}
                <span className="text-amber-300 font-bold">DOG HANDLER</span> beats{' '}
                <span className="text-cyan-300 font-bold">SPOOK</span>
              </div>

              <p className="text-xs text-slate-400 leading-relaxed">
                <strong className="text-slate-200">Favourable matchup:</strong> Send each operative after the enemy role they beat while steering clear of the role that beats them. All movement is <strong>up, down, left, or right only</strong> (never diagonal — though Spook&apos;s 2-tile L-shape can reach diagonal corners around open tiles).
              </p>

              <div className="space-y-2.5">
                <div className="p-3.5 rounded-md border border-slate-800 bg-slate-900/50 flex items-start gap-3">
                  <RoleGlyph role="GHOST" team="CYAN" size={30} className="shrink-0 mt-0.5" />
                  <div className="space-y-1 text-xs">
                    <div className="font-mono-tech font-bold text-cyan-200">
                      SPOOK (Fedora Spy) — Deep-Cover Infiltrator
                    </div>
                    <p className="text-slate-300 leading-relaxed">
                      <strong>Real-world persona:</strong> An undercover MI6/CIA field spy travelling light behind enemy lines. Moves up to <strong>2 tiles per step</strong> (straight or L-shape), stays invisible unless within 2 tiles, caught by a Sniff sweep, or carrying a briefcase, and ambushes <strong>HACKER</strong> — but is tracked down and caught by <strong>DOG HANDLER</strong>.
                    </p>
                  </div>
                </div>

                <div className="p-3.5 rounded-md border border-slate-800 bg-slate-900/50 flex items-start gap-3">
                  <RoleGlyph role="TECH" team="CYAN" size={30} className="shrink-0 mt-0.5" />
                  <div className="space-y-1 text-xs">
                    <div className="font-mono-tech font-bold text-cyan-200">
                      HACKER (Cyber Terminal) — Signals &amp; Cyber Officer
                    </div>
                    <p className="text-slate-300 leading-relaxed">
                      <strong>Real-world persona:</strong> A GCHQ / Q-Branch field cyber and electronics specialist. Moves <strong>1 tile per step</strong>, uses ultrasonic jamming tech to beat <strong>DOG HANDLER</strong> on contact, and can remotely <strong>HACK</strong> an unclaimed briefcase 1 orthogonal square away — but is vulnerable if <strong>SPOOK</strong> sneaks close.
                    </p>
                  </div>
                </div>

                <div className="p-3.5 rounded-md border border-slate-800 bg-slate-900/50 flex items-start gap-3">
                  <RoleGlyph role="ENFORCER" team="AMBER" size={30} className="shrink-0 mt-0.5" />
                  <div className="space-y-1 text-xs">
                    <div className="font-mono-tech font-bold text-amber-200">
                      DOG HANDLER (K-9) — Counter-Intelligence Tracker
                    </div>
                    <p className="text-slate-300 leading-relaxed">
                      <strong>Real-world persona:</strong> A field security handler working with a trained sniffer and guard dog. Moves <strong>1 tile per step</strong>, catches sneaking <strong>SPOOK</strong> on contact, sweeps any 3×3 area with <strong>SNIFF</strong> (1 per round), and arms <strong>1 invisible Booby-Trap</strong> per match — but loses to <strong>HACKER</strong>&apos;s ultrasonic countermeasure.
                    </p>
                  </div>
                </div>

                <div className="p-3.5 rounded-md border border-cyan-500/30 bg-cyan-500/8 flex items-start gap-3">
                  <SniffGlyph size={22} className="text-cyan-300 shrink-0 mt-0.5" />
                  <div className="space-y-1 text-xs">
                    <div className="font-mono-tech font-bold text-cyan-200">
                      DOG HANDLER&apos;S 3×3 SNIFF (1 PER ROUND)
                    </div>
                    <p className="text-slate-300 leading-relaxed">
                      Tap <strong>SNIFF</strong>, then tap any square on the 7×7 grid. Your dog sweeps the 3×3 zone centred on that square — exposing any hidden enemy <strong>Spook</strong> inside and alerting you to every hostile scent detected!
                    </p>
                  </div>
                </div>

                <div className="p-3.5 rounded-md border border-rose-500/35 bg-rose-500/8 flex items-start gap-3">
                  <BoobyTrapGlyph size={24} className="text-rose-300 shrink-0 mt-0.5" />
                  <div className="space-y-1 text-xs">
                    <div className="font-mono-tech font-bold text-rose-300">
                      DOG HANDLER&apos;S BOOBY-TRAP (MAN-TRAP · 1 PER MATCH)
                    </div>
                    <p className="text-slate-300 leading-relaxed">
                      Tap <strong>BOOBY-TRAP 1/1</strong> to arm a concealed steel-jaw man-trap on Dog Handler&apos;s current square. It is <strong>invisible to your opponent</strong>, <strong>100% safe for your own team</strong>, and instantly eliminates the first enemy who enters or sprints across that square — regardless of role (even a hidden Spook or an enemy Hacker!) — forcing them to drop any briefcase on the spot.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === 'STEALTH' && (
            <div className="space-y-3.5 text-sm text-slate-300 leading-relaxed">
              <div className="p-3.5 rounded-md border border-slate-800 bg-slate-900/50 space-y-1">
                <div className="font-mono-tech text-xs font-bold text-cyan-200">
                  WHO CAN SEE WHOM?
                </div>
                <p className="text-xs text-slate-300">
                  <strong>HACKER</strong> and <strong>DOG HANDLER</strong> are always visible to both players so matches stay fast and readable. Only <strong>SPOOK</strong> uses stealth!
                </p>
              </div>

              <div className="p-3.5 rounded-md border border-slate-800 bg-slate-900/50 space-y-1">
                <div className="font-mono-tech text-xs font-bold text-cyan-200">
                  HOW SPOOK GETS SPOTTED
                </div>
                <ul className="text-xs text-slate-300 list-disc pl-4 space-y-1">
                  <li>Coming within <strong>2 tiles</strong> of any enemy operative (unless a striped cover wall blocks line of sight).</li>
                  <li>Being caught inside an enemy Dog Handler&apos;s <strong>3×3 Sniff</strong> scent sweep.</li>
                  <li>Picking up a Briefcase — every carrier emits a pulsing <strong>Briefcase Beacon</strong> visible to both teams.</li>
                </ul>
              </div>

              <div className="p-3.5 rounded-md border border-cyan-500/30 bg-cyan-500/8 space-y-1.5">
                <div className="font-mono-tech text-xs font-bold text-cyan-200">
                  CARRYING A BRIEFCASE: HOW TO TELL &amp; WHAT CHANGES
                </div>
                <p className="text-xs text-slate-200">
                  <strong>How you know:</strong> A small white briefcase locks onto the top-right of the operative&apos;s icon, pulsing <strong>Beacon rings</strong> surround them on the board, a briefcase icon appears beside their name in the bottom bar, and the Tactical Intel Log announces it.
                </p>
                <p className="text-xs text-slate-300">
                  <strong>What changes:</strong> Visibility — the Briefcase Beacon makes the carrier <strong>always visible to both teams</strong> (disabling Spook&apos;s stealth!). Each operative can carry at most 1 briefcase.
                </p>
                <p className="text-xs text-slate-300">
                  <strong>What stays the same:</strong> Movement speed (Spook still moves 2 tiles), combat matchups, Sniff, and Booby-Trap all work normally.
                </p>
              </div>

              <div className="p-3.5 rounded-md border border-slate-800 bg-slate-900/50 space-y-1">
                <div className="font-mono-tech text-xs font-bold text-cyan-200">
                  DROPS &amp; RESPAWNS
                </div>
                <p className="text-xs text-slate-300">
                  If an operative carrying a briefcase is eliminated, the briefcase drops right on that tile for anyone to grab. Eliminated operatives disappear from the board and show <strong className="text-rose-300 font-mono-tech">KO · 2 RDS</strong> (then <strong className="text-rose-300 font-mono-tech">KO · 1 RD</strong>) beside their icon on the bottom bar until they automatically respawn at your corner Extraction Zone after <strong>2 full rounds</strong>.
                </p>
              </div>
            </div>
          )}

          {tab === 'FAQ' && (
            <div className="space-y-3 text-xs leading-relaxed">
              <div className="p-3.5 rounded-md border border-slate-800 bg-slate-900/50 space-y-1">
                <div className="font-mono-tech font-bold text-slate-100">
                  Q: Can I take a briefcase off an opponent&apos;s operative who grabbed it first?
                </div>
                <p className="text-slate-300">
                  <strong>While they are carrying it on the board — Yes!</strong> You cannot remote-hack a briefcase out of an enemy&apos;s hands, but if you <strong>eliminate the carrier</strong> using the counter-role (Spook beats Hacker, Hacker beats Dog Handler, Dog Handler beats Spook) or catch them in a <strong>Booby-Trap</strong>, they immediately drop the briefcase on that square. If your winning operative lands on that same square (and isn&apos;t already carrying one), they scoop it up right away! However, <strong>once an enemy delivers a briefcase to their corner Extraction Zone (G1 / A7), it is permanently banked</strong> and cannot be stolen back.
                </p>
              </div>

              <div className="p-3.5 rounded-md border border-slate-800 bg-slate-900/50 space-y-1">
                <div className="font-mono-tech font-bold text-slate-100">
                  Q: Why did my Spook (or another operative) disappear and show KO · 2 RDS on the bottom bar?
                </div>
                <p className="text-slate-300">
                  That means your operative was <strong>eliminated (knocked out)</strong> — either by colliding with the enemy role that beats them (for example, an enemy <strong>Dog Handler</strong> catches <strong>Spook</strong>) or by stepping onto an invisible enemy <strong>Booby-Trap</strong>. They are not lost forever: <strong className="text-rose-300 font-mono-tech">KO · 2 RDS</strong> counts down the <strong>2 full rounds</strong> until they automatically redeploy at your corner Extraction Zone. Open the <strong>COMMS</strong> sidebar to see the exact event in the Tactical Intel Log.
                </p>
              </div>

              <div className="p-3.5 rounded-md border border-slate-800 bg-slate-900/50 space-y-1">
                <div className="font-mono-tech font-bold text-slate-100">
                  Q: Why can&apos;t my Hacker or Dog Handler move diagonally?
                </div>
                <p className="text-slate-300">
                  All movement on the grid is strictly <strong>horizontal or vertical</strong> (up, down, left, or right). Because Hacker and Dog Handler move 1 square per step, they can only step to the 4 orthogonal neighbours. Spook moves up to 2 orthogonal squares per step, so Spook can make an <strong>L-shape</strong> move (1 across + 1 up/down) to land on a diagonal corner when an intermediate tile is open.
                </p>
              </div>

              <div className="p-3.5 rounded-md border border-slate-800 bg-slate-900/50 space-y-1">
                <div className="font-mono-tech font-bold text-slate-100">
                  Q: What happens when my operative and an enemy land on the same square on the same turn?
                </div>
                <p className="text-slate-300">
                  The two roles fight deterministically: the winning role in <strong>Spook &gt; Hacker &gt; Dog Handler &gt; Spook</strong> eliminates the loser and keeps the square (the same happens if you cross head-on mid-step). If both are the <strong>same role</strong>, neither wins — both bounce back to their previous square! If two of your <strong>own</strong> operatives try to enter the same square, one keeps it and the other safely bounces back.
                </p>
              </div>

              <div className="p-3.5 rounded-md border border-slate-800 bg-slate-900/50 space-y-1">
                <div className="font-mono-tech font-bold text-slate-100">
                  Q: How do I use Hacker&apos;s Remote Hack?
                </div>
                <p className="text-slate-300">
                  Move your Hacker to a square right next to (1 orthogonal tile away from) an unclaimed white Briefcase. The briefcase will highlight green with <strong>HACK</strong> — tap it or press the green <strong>HACK</strong> button!
                </p>
              </div>

              <div className="p-3.5 rounded-md border border-slate-800 bg-slate-900/50 space-y-1">
                <div className="font-mono-tech font-bold text-slate-100">
                  Q: How does Dog Handler&apos;s Booby-Trap work — can my own team step on it?
                </div>
                <p className="text-slate-300">
                  No! Friendly operatives walk safely over your own Booby-Trap (shown as a rose-red steel-jaw man-trap on your grid). It is completely invisible to your opponent, lasts until triggered, and eliminates the first enemy operative — of any role — who steps onto or sprints through that square.
                </p>
              </div>

              <div className="p-3.5 rounded-md border border-slate-800 bg-slate-900/50 space-y-1">
                <div className="font-mono-tech font-bold text-slate-100">
                  Q: What happens if I don&apos;t queue all 3 steps before time runs out?
                </div>
                <p className="text-slate-300">
                  No problem! Any unqueued step automatically defaults to <strong>WAIT</strong>, so your operative safely holds its spot.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="shrink-0 px-5 py-3.5 border-t border-slate-800 bg-[#080F1D] flex flex-wrap items-center justify-between gap-2.5">
          {onStartTutorial ? (
            <button
              type="button"
              onClick={() => {
                onClose();
                onStartTutorial();
              }}
              className="min-h-[48px] px-4 rounded-md border border-cyan-400/50 bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-200 font-mono-tech text-xs font-bold tracking-wider flex items-center gap-2 transition-colors whitespace-nowrap"
            >
              <GraduationCap className="w-4 h-4" />
              <span>START INTERACTIVE TUTORIAL</span>
            </button>
          ) : (
            <span className="font-mono-tech text-[11px] text-slate-500">
              Tip: Try Solo Practice vs AI with 60s or 120s turns to learn comfortably.
            </span>
          )}

          <button
            type="button"
            onClick={onClose}
            className="min-h-[48px] px-5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-100 font-mono-tech text-xs font-bold tracking-wider transition-colors ml-auto whitespace-nowrap"
          >
            GOT IT
          </button>
        </div>
      </div>
    </div>
  );
};
