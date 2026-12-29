import React, { useState } from 'react';
import {
  Check,
  Clock,
  Copy,
  Cpu,
  GraduationCap,
  HelpCircle,
  Loader2,
  Radio,
  Users,
  X,
} from 'lucide-react';
import { TURN_TIME_OPTIONS, TurnTimeSeconds } from '../game/types';
import { BriefcaseGlyph, RoleGlyph } from './VectorIcons';

export interface LobbyScreenProps {
  codename: string;
  onChangeCodename: (name: string) => void;
  turnTimeSeconds: TurnTimeSeconds;
  onChangeTurnTime: (seconds: TurnTimeSeconds) => void;
  lobbyStatus: 'IDLE' | 'CREATING' | 'WAITING' | 'JOINING';
  roomCode: string;
  errorMsg: string | null;
  onCreateOperation: () => void;
  onJoinOperation: (code: string) => void;
  onCancelLobby: () => void;
  onStartSoloAi: () => void;
  onStartTutorial: () => void;
  onOpenHelp: () => void;
}

export const LobbyScreen: React.FC<LobbyScreenProps> = ({
  codename,
  onChangeCodename,
  turnTimeSeconds,
  onChangeTurnTime,
  lobbyStatus,
  roomCode,
  errorMsg,
  onCreateOperation,
  onJoinOperation,
  onCancelLobby,
  onStartSoloAi,
  onStartTutorial,
  onOpenHelp,
}) => {
  const [joinCode, setJoinCode] = useState('');
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!roomCode) return;
    try {
      await navigator.clipboard.writeText(roomCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard fallback ignored cleanly
    }
  };

  const handleJoinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = joinCode.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (clean.length === 4) {
      onJoinOperation(clean);
    }
  };

  const busy = lobbyStatus === 'CREATING' || lobbyStatus === 'JOINING';

  return (
    <div className="blueprint-bg h-dvh w-screen overflow-y-auto flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-7 items-stretch">
        {/* Left Column: Mission Control & PeerJS Lobby */}
        <div className="lg:col-span-7 rounded-lg border border-slate-800/90 bg-[#0A1222]/95 p-5 sm:p-7 flex flex-col justify-between">
          <div>
            {/* Brand Wordmark + Beginner Help Button */}
            <div className="flex items-start justify-between gap-4 border-b border-slate-800/80 pb-4">
              <div>
                <h1 className="font-display text-5xl sm:text-6xl font-bold tracking-[0.14em] text-slate-50 leading-none">
                  DEAD DROP
                </h1>
                <p className="font-mono-tech text-xs sm:text-sm text-slate-400 mt-1.5">
                  Blind Simultaneous Espionage Tactics · 7×7 Blueprint Grid
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenHelp}
                className="min-h-[48px] px-3.5 rounded-md border border-slate-700 hover:border-cyan-400/60 bg-slate-900/80 text-slate-200 hover:text-cyan-200 font-mono-tech text-xs font-semibold flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
              >
                <HelpCircle className="w-4 h-4 text-cyan-300" />
                <span>HELP</span>
              </button>
            </div>

            {/* Error Banner */}
            {errorMsg && (
              <div
                role="alert"
                className="mt-4 px-3.5 py-2.5 rounded-md border border-rose-500/40 bg-rose-500/10 text-rose-200 font-mono-tech text-xs"
              >
                {errorMsg}
              </div>
            )}

            {/* Waiting for Peer Room Code State */}
            {lobbyStatus === 'WAITING' ? (
              <div className="mt-6 space-y-5">
                <div className="space-y-1.5">
                  <div className="font-mono-tech text-xs text-cyan-300 tracking-wider">
                    OPERATION HOST ACTIVE · CYAN AGENCY · {turnTimeSeconds}s TURNS
                  </div>
                  <p className="text-sm text-slate-300">
                    Share this 4-character room code with your opponent to establish a direct encrypted WebRTC link.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 p-4 rounded-md border border-cyan-500/35 bg-[#070E1C]">
                  <div className="font-mono-tech text-4xl font-bold tracking-[0.28em] text-cyan-200 pl-2 flex-1">
                    {roomCode}
                  </div>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="min-h-[48px] px-4 rounded-md border border-cyan-400/50 bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-200 font-mono-tech text-xs font-semibold flex items-center gap-2 transition-colors whitespace-nowrap"
                  >
                    {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    <span>{copied ? 'COPIED' : 'COPY CODE'}</span>
                  </button>
                </div>

                <div className="flex items-center justify-between gap-4 pt-2">
                  <div className="flex items-center gap-2.5 text-slate-400 font-mono-tech text-xs">
                    <Loader2 className="w-4 h-4 animate-spin text-cyan-400" />
                    <span>Awaiting opponent connection...</span>
                  </div>
                  <button
                    type="button"
                    onClick={onCancelLobby}
                    className="min-h-[48px] px-4 rounded-md border border-slate-700 hover:border-slate-500 text-slate-300 font-mono-tech text-xs font-semibold flex items-center gap-1.5 transition-colors"
                  >
                    <X className="w-4 h-4" />
                    <span>CANCEL</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-5 space-y-4">
                {/* Codename & Turn Timer Row */}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                  <div className="sm:col-span-5">
                    <label
                      htmlFor="codename-input"
                      className="block font-mono-tech text-[11px] text-slate-400 tracking-wider mb-1.5"
                    >
                      AGENT CODENAME
                    </label>
                    <input
                      id="codename-input"
                      type="text"
                      value={codename}
                      onChange={(e) => onChangeCodename(e.target.value.slice(0, 14))}
                      placeholder="Enter codename..."
                      disabled={busy}
                      className="w-full h-[48px] px-3.5 rounded-md bg-[#070E1C] border border-slate-700/80 focus:border-cyan-400 focus:outline-none font-mono-tech text-sm font-semibold text-slate-100 uppercase tracking-wider placeholder:text-slate-600 placeholder:normal-case"
                    />
                  </div>

                  {/* Selectable Turn Time (15s, 30s, 60s, 120s) for Host & Solo */}
                  <div className="sm:col-span-7">
                    <div className="flex items-center gap-1.5 font-mono-tech text-[11px] text-slate-400 tracking-wider mb-1.5">
                      <Clock className="w-3.5 h-3.5 text-slate-500" />
                      <span>TURN TIME (HOST / SOLO)</span>
                    </div>
                    <div
                      role="group"
                      aria-label="Turn time limit"
                      className="grid grid-cols-4 gap-1.5"
                    >
                      {TURN_TIME_OPTIONS.map((sec) => {
                        const selected = turnTimeSeconds === sec;
                        return (
                          <button
                            key={sec}
                            type="button"
                            disabled={busy}
                            onClick={() => onChangeTurnTime(sec)}
                            aria-pressed={selected}
                            className={`min-h-[48px] rounded-md border font-mono-tech text-xs font-bold transition-colors whitespace-nowrap ${
                              selected
                                ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                                : 'border-slate-700/80 bg-[#070E1C] text-slate-400 hover:border-slate-500 hover:text-slate-200'
                            }`}
                          >
                            {sec}s
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Primary Online Host CTA */}
                <button
                  type="button"
                  onClick={onCreateOperation}
                  disabled={busy}
                  className="w-full min-h-[52px] px-5 rounded-md bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 text-slate-950 font-mono-tech text-sm font-bold tracking-wider flex items-center justify-center gap-2.5 transition-colors"
                >
                  {lobbyStatus === 'CREATING' ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Radio className="w-4 h-4" />
                  )}
                  <span>
                    {lobbyStatus === 'CREATING'
                      ? 'OPENING ENCRYPTED CHANNEL...'
                      : `CREATE OPERATION (${turnTimeSeconds}s TURNS)`}
                  </span>
                </button>

                {/* Join Friend's Room Code */}
                <form onSubmit={handleJoinSubmit} className="flex items-stretch gap-2.5">
                  <input
                    type="text"
                    value={joinCode}
                    onChange={(e) =>
                      setJoinCode(
                        e.target.value
                          .toUpperCase()
                          .replace(/[^A-Z0-9]/g, '')
                          .slice(0, 4)
                      )
                    }
                    placeholder="4-LETTER CODE"
                    disabled={busy}
                    aria-label="Enter 4-letter operation room code"
                    className="w-40 sm:w-44 h-[50px] px-3.5 rounded-md bg-[#070E1C] border border-slate-700/80 focus:border-amber-400 focus:outline-none font-mono-tech text-base font-bold tracking-[0.22em] text-amber-200 text-center uppercase placeholder:text-slate-600 placeholder:tracking-normal placeholder:text-xs"
                  />
                  <button
                    type="submit"
                    disabled={busy || joinCode.trim().length !== 4}
                    className="flex-1 min-h-[50px] px-4 rounded-md border border-amber-400/50 bg-amber-500/15 hover:bg-amber-500/25 disabled:opacity-40 disabled:pointer-events-none text-amber-200 font-mono-tech text-xs sm:text-sm font-bold tracking-wider flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                  >
                    {lobbyStatus === 'JOINING' ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Users className="w-4 h-4" />
                    )}
                    <span>
                      {lobbyStatus === 'JOINING' ? 'CONNECTING...' : 'JOIN OPERATION'}
                    </span>
                  </button>
                </form>

                {/* Divider */}
                <div className="flex items-center gap-3 pt-0.5">
                  <div className="h-px flex-1 bg-slate-800" />
                  <span className="font-mono-tech text-[11px] text-slate-500">
                    LEARN OR PRACTICE SOLO
                  </span>
                  <div className="h-px flex-1 bg-slate-800" />
                </div>

                {/* Tutorial + Solo Practice vs AI Row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={onStartTutorial}
                    disabled={busy}
                    className="min-h-[52px] px-4 rounded-md border border-emerald-400/50 bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-200 font-mono-tech text-xs sm:text-sm font-bold tracking-wider flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                  >
                    <GraduationCap className="w-4 h-4 shrink-0" />
                    <span>START TUTORIAL</span>
                  </button>

                  <button
                    type="button"
                    onClick={onStartSoloAi}
                    disabled={busy}
                    className="min-h-[52px] px-4 rounded-md border border-slate-700 hover:border-cyan-400/50 bg-slate-900/70 hover:bg-slate-800/80 text-slate-100 font-mono-tech text-xs sm:text-sm font-semibold tracking-wider flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                  >
                    <Cpu className="w-4 h-4 text-cyan-400 shrink-0" />
                    <span>SOLO VS AI ({turnTimeSeconds}s)</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="mt-5 pt-3.5 border-t border-slate-800/70 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 font-mono-tech">
            <span>Zero-Luck Deterministic Rules</span>
            <span>Peer-to-Peer WebRTC · No Server</span>
          </div>
        </div>

        {/* Right Column: Tactical Field Manual & Deterministic Role Matrix */}
        <div className="lg:col-span-5 rounded-lg border border-slate-800/90 bg-[#0A1222]/90 p-5 sm:p-6 flex flex-col justify-between gap-5">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-wider text-slate-100">
              TACTICAL BRIEFING
            </h2>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              New to DEAD DROP? Tap <strong className="text-emerald-300">START TUTORIAL</strong> for a quick guided walkthrough on the live board, or review the 3 agent roles below.
            </p>

            {/* Deterministic Combat Triangle */}
            <div className="mt-5 space-y-3.5">
              <div className="flex items-start gap-3 pb-3 border-b border-slate-800/70">
                <RoleGlyph role="GHOST" team="CYAN" size={30} className="shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <div className="font-mono-tech text-xs font-bold text-cyan-200">
                    SPOOK · 2 TILES / STEP · BEATS HACKER
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                    Deep-cover field spy invisible unless within 2 tiles with Line of Sight, caught by a Sniff sweep, or carrying a Briefcase Beacon.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 pb-3 border-b border-slate-800/70">
                <RoleGlyph role="TECH" team="CYAN" size={30} className="shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <div className="font-mono-tech text-xs font-bold text-cyan-200">
                    HACKER · 1 TILE / STEP · BEATS DOG HANDLER
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                    Cyber &amp; signals specialist who jams Dog Handler with ultrasonic tech and can remotely HACK unclaimed briefcases 1 tile away.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <RoleGlyph role="ENFORCER" team="AMBER" size={30} className="shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <div className="font-mono-tech text-xs font-bold text-amber-200">
                    DOG HANDLER · 1 TILE / STEP · BEATS SPOOK
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                    K-9 tracker who catches sneaking Spooks, sweeps any 3×3 zone with SNIFF (1/round), and arms 1 invisible Booby-Trap (man-trap) per match.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Objective & Collision Summary */}
          <div className="pt-4 border-t border-slate-800/80 space-y-2 text-xs text-slate-400">
            <div className="flex items-center gap-2 text-slate-200 font-mono-tech font-semibold">
              <BriefcaseGlyph size={16} className="text-cyan-300 shrink-0" />
              <span>OBJECTIVES &amp; RESOLUTION</span>
            </div>
            <p className="leading-relaxed">
              Identical roles bounce back on collision. Eliminated agents drop carried briefcases immediately and respawn at their corner after 2 full rounds.
            </p>
            <p className="font-mono-tech text-[11px] text-slate-500">
              12-Round Cap · Tiebreaker: Total Eliminations → Sudden Death
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
