import React, { useState } from 'react';
import { GraduationCap, HelpCircle, X } from 'lucide-react';
import { BriefcaseGlyph, RoleGlyph } from './VectorIcons';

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
    { id: 'AGENTS', label: 'The 3 Agents' },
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
                      01. Pick an Agent
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      Tap one of your 3 agents on the board or in the bottom bar (Ghost, Tech, or Enforcer).
                    </p>
                  </div>

                  <div className="p-3.5 rounded-md border border-slate-800 bg-slate-900/50 space-y-1">
                    <div className="font-mono-tech text-xs font-bold text-cyan-300">
                      02. Queue 3 Actions
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      Tap glowing squares to plot Steps 1, 2, and 3 — or tap WAIT, SCAN, HACK, or TRAP.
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
                Matches last up to <strong>12 rounds</strong>. If nobody extracts 2 briefcases by Round 12, most extractions wins — then most eliminations, then sudden-death extraction.
              </p>
            </div>
          )}

          {tab === 'AGENTS' && (
            <div className="space-y-3.5">
              <p className="text-sm text-slate-300 leading-relaxed">
                There is <strong>no single strongest operative</strong> and <strong>zero luck</strong>. The three roles form a circular Rock-Paper-Scissors hierarchy — each beats one enemy role, loses to one, and bounces off its own role:
              </p>

              <div className="p-3 rounded-md border border-slate-800 bg-slate-900/70 font-mono-tech text-xs text-center text-slate-200">
                <span className="text-cyan-300 font-bold">GHOST ▲</span> beats{' '}
                <span className="text-cyan-300 font-bold">TECH ⬡</span> ·{' '}
                <span className="text-cyan-300 font-bold">TECH ⬡</span> beats{' '}
                <span className="text-amber-300 font-bold">ENFORCER ◆</span> ·{' '}
                <span className="text-amber-300 font-bold">ENFORCER ◆</span> beats{' '}
                <span className="text-cyan-300 font-bold">GHOST ▲</span>
              </div>

              <p className="text-xs text-slate-400 leading-relaxed">
                <strong className="text-slate-200">Favourable matchup:</strong> Use your agent to hunt the role it beats (e.g. send Ghost after enemy Tech) while steering clear of the role that beats it (keep Ghost away from enemy Enforcer).
              </p>

              <div className="space-y-2.5">
                <div className="p-3.5 rounded-md border border-slate-800 bg-slate-900/50 flex items-start gap-3">
                  <RoleGlyph role="GHOST" team="CYAN" size={30} className="shrink-0 mt-0.5" />
                  <div className="space-y-1 text-xs">
                    <div className="font-mono-tech font-bold text-cyan-200">
                      GHOST (Triangle) — Speed &amp; Stealth
                    </div>
                    <p className="text-slate-300 leading-relaxed">
                      Moves up to <strong>2 tiles per step</strong> (straight or L-shape). Eliminates <strong>TECH</strong>. Invisible to your opponent unless spotted within 2 tiles, Radar Scanned, or carrying a briefcase.
                    </p>
                  </div>
                </div>

                <div className="p-3.5 rounded-md border border-slate-800 bg-slate-900/50 flex items-start gap-3">
                  <RoleGlyph role="TECH" team="CYAN" size={30} className="shrink-0 mt-0.5" />
                  <div className="space-y-1 text-xs">
                    <div className="font-mono-tech font-bold text-cyan-200">
                      TECH (Hexagon) — Recon &amp; Remote Hack
                    </div>
                    <p className="text-slate-300 leading-relaxed">
                      Moves <strong>1 tile per step</strong>. EMP-eliminates <strong>ENFORCER</strong>. Can remotely <strong>HACK</strong> an unclaimed briefcase 1 tile away without stepping on it, and run a <strong>3×3 RADAR SCAN</strong> (1 per round) anywhere on the board.
                    </p>
                  </div>
                </div>

                <div className="p-3.5 rounded-md border border-slate-800 bg-slate-900/50 flex items-start gap-3">
                  <RoleGlyph role="ENFORCER" team="AMBER" size={30} className="shrink-0 mt-0.5" />
                  <div className="space-y-1 text-xs">
                    <div className="font-mono-tech font-bold text-amber-200">
                      ENFORCER (Diamond) — Armor &amp; Tripwire
                    </div>
                    <p className="text-slate-300 leading-relaxed">
                      Moves <strong>1 tile per step</strong>. Eliminates <strong>GHOST</strong> on contact. Can place <strong>1 invisible Tripwire</strong> per match on its current tile — any enemy who enters or passes through it is eliminated instantly!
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
                  <strong>TECH</strong> and <strong>ENFORCER</strong> are always visible to both players so matches stay fast and readable. Only <strong>GHOST</strong> uses stealth!
                </p>
              </div>

              <div className="p-3.5 rounded-md border border-slate-800 bg-slate-900/50 space-y-1">
                <div className="font-mono-tech text-xs font-bold text-cyan-200">
                  HOW GHOST GETS SPOTTED
                </div>
                <ul className="text-xs text-slate-300 list-disc pl-4 space-y-1">
                  <li>Coming within <strong>2 tiles</strong> of any enemy agent (unless a striped cover wall blocks line of sight).</li>
                  <li>Being caught inside an enemy Tech&apos;s <strong>3×3 Radar Scan</strong>.</li>
                  <li>Picking up a Briefcase — every carrier emits a pulsing <strong>Briefcase Beacon</strong> visible to both teams.</li>
                </ul>
              </div>

              <div className="p-3.5 rounded-md border border-cyan-500/30 bg-cyan-500/8 space-y-1.5">
                <div className="font-mono-tech text-xs font-bold text-cyan-200">
                  CARRYING A BRIEFCASE: HOW TO TELL &amp; WHAT CHANGES
                </div>
                <p className="text-xs text-slate-200">
                  <strong>How you know:</strong> A small white briefcase locks onto the top-right of the operative&apos;s token, pulsing <strong>Beacon rings</strong> surround them on the board, a briefcase icon appears beside their name in the bottom bar, and the Tactical Intel Log announces it.
                </p>
                <p className="text-xs text-slate-300">
                  <strong>What changes:</strong> Visibility — the Briefcase Beacon makes the carrier <strong>always visible to both teams</strong> (disabling Ghost&apos;s stealth!). Each agent can carry at most 1 briefcase.
                </p>
                <p className="text-xs text-slate-300">
                  <strong>What stays the same:</strong> Movement speed (Ghost still moves 2 tiles), combat matchups, Radar Scan, and Tripwire all work normally.
                </p>
              </div>

              <div className="p-3.5 rounded-md border border-slate-800 bg-slate-900/50 space-y-1">
                <div className="font-mono-tech text-xs font-bold text-cyan-200">
                  DROPS &amp; RESPAWNS
                </div>
                <p className="text-xs text-slate-300">
                  If an agent carrying a briefcase is eliminated, the briefcase drops right on that tile for anyone to grab. Eliminated agents automatically respawn at their corner Extraction Zone after <strong>2 full rounds</strong>.
                </p>
              </div>
            </div>
          )}

          {tab === 'FAQ' && (
            <div className="space-y-3 text-xs leading-relaxed">
              <div className="p-3.5 rounded-md border border-slate-800 bg-slate-900/50 space-y-1">
                <div className="font-mono-tech font-bold text-slate-100">
                  Q: What happens if I don&apos;t queue all 3 steps before time runs out?
                </div>
                <p className="text-slate-300">
                  No problem! Any unqueued step automatically defaults to <strong>WAIT</strong>, so your agent safely holds its spot.
                </p>
              </div>

              <div className="p-3.5 rounded-md border border-slate-800 bg-slate-900/50 space-y-1">
                <div className="font-mono-tech font-bold text-slate-100">
                  Q: Why did two colliding agents bounce back?
                </div>
                <p className="text-slate-300">
                  When identical roles collide (Ghost vs Ghost, Tech vs Tech, or Enforcer vs Enforcer), neither wins — both bounce back to their previous tile.
                </p>
              </div>

              <div className="p-3.5 rounded-md border border-slate-800 bg-slate-900/50 space-y-1">
                <div className="font-mono-tech font-bold text-slate-100">
                  Q: How do I use Tech&apos;s Remote Hack?
                </div>
                <p className="text-slate-300">
                  Move your Tech to a square right next to (1 tile away from) an unclaimed white Briefcase. The briefcase will highlight green with <strong>HACK</strong> — tap it or press the green <strong>HACK</strong> button!
                </p>
              </div>

              <div className="p-3.5 rounded-md border border-slate-800 bg-slate-900/50 space-y-1">
                <div className="font-mono-tech font-bold text-slate-100">
                  Q: Can my own team trigger my Enforcer&apos;s Tripwire?
                </div>
                <p className="text-slate-300">
                  No! Friendly agents walk safely over your own Tripwire. Only enemy agents trigger it (and they cannot see it until it snaps!).
                </p>
              </div>

              <div className="p-3.5 rounded-md border border-slate-800 bg-slate-900/50 space-y-1">
                <div className="font-mono-tech font-bold text-slate-100">
                  Q: What are the letters and numbers around the grid (A1–G7)?
                </div>
                <p className="text-slate-300">
                  Sector coordinates! Tactical alerts (like &ldquo;HOSTILE SIGNAL DETECTED IN SECTOR D4&rdquo;) and Encrypted Comms chat use them so you can pinpoint exact squares quickly.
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
