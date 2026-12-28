import React, { useEffect, useRef, useState } from 'react';
import { ChevronRight, Send } from 'lucide-react';
import {
  ChatMessage,
  MatchPhase,
  TacticalLogEntry,
  Team,
} from '../game/types';
import { BriefcaseGlyph } from './VectorIcons';

export interface CommsSidebarProps {
  open: boolean;
  onClose: () => void;
  round: number;
  maxRounds: number;
  suddenDeath: boolean;
  phase: MatchPhase;
  timeLeft: number;
  scores: Record<Team, number>;
  eliminations: Record<Team, number>;
  cyanName: string;
  amberName: string;
  viewerTeam: Team;
  logs: TacticalLogEntry[];
  messages: ChatMessage[];
  onSendMessage: (text: string) => void;
}

export const CommsSidebar: React.FC<CommsSidebarProps> = ({
  open,
  onClose,
  round,
  maxRounds,
  suddenDeath,
  phase,
  timeLeft,
  scores,
  eliminations,
  cyanName,
  amberName,
  viewerTeam,
  logs,
  messages,
  onSendMessage,
}) => {
  const [draft, setDraft] = useState('');
  const logEndRef = useRef<HTMLDivElement>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [logs.length]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed) return;
    onSendMessage(trimmed);
    setDraft('');
  };

  if (!open) return null;

  const timerColor =
    phase !== 'PLANNING'
      ? 'text-slate-400'
      : timeLeft <= 5
        ? 'text-rose-400'
        : timeLeft <= 10
          ? 'text-amber-300'
          : 'text-cyan-300';

  return (
    <aside
      aria-label="Encrypted Comms and Tactical Status"
      className="fixed inset-y-0 right-0 z-30 w-[86vw] max-w-[360px] md:static md:w-[28vw] md:min-w-[296px] md:max-w-[380px] h-full border-l border-slate-800/90 bg-[#0A1222] flex flex-col shrink-0 shadow-2xl md:shadow-none"
    >
      {/* Top Status Bar: Round Counter, Score (Cyan vs Amber), Countdown Timer */}
      <div className="shrink-0 border-b border-slate-800/90 p-3.5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="font-mono-tech text-[11px] text-slate-400 tracking-wider">
              {suddenDeath
                ? 'SUDDEN DEATH · NEXT EXTRACTION WINS'
                : `ROUND ${String(round).padStart(2, '0')} / ${maxRounds}`}
            </div>
            <div className="font-mono-tech text-xs text-slate-300 mt-0.5">
              {phase === 'PLANNING'
                ? 'BLIND PLANNING PHASE'
                : phase === 'RESOLVING'
                  ? 'SIMULTANEOUS RESOLUTION'
                  : 'OPERATION CONCLUDED'}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div
              className={`font-mono-tech text-2xl font-bold leading-none ${timerColor}`}
              aria-label={`Planning timer ${timeLeft} seconds`}
            >
              {phase === 'PLANNING' ? `${String(timeLeft).padStart(2, '0')}s` : '--'}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="min-w-[48px] min-h-[48px] rounded-md border border-slate-800 hover:border-slate-600 bg-slate-900/70 text-slate-400 hover:text-slate-100 flex items-center justify-center transition-colors"
              aria-label="Collapse comms sidebar"
              title="Collapse sidebar"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scoreboard: Cyan vs Amber Briefcases & Eliminations Tiebreaker */}
        <div className="grid grid-cols-2 gap-2 pt-1">
          <div
            className={`rounded-md border px-2.5 py-2 ${
              viewerTeam === 'CYAN'
                ? 'border-cyan-500/40 bg-cyan-500/8'
                : 'border-slate-800 bg-slate-900/50'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="font-mono-tech text-[11px] font-semibold text-cyan-300 truncate max-w-[100px]">
                {cyanName}
              </span>
              <span className="font-mono-tech text-[10px] text-slate-500">CYAN</span>
            </div>
            <div className="flex items-baseline justify-between mt-1">
              <div className="flex items-center gap-1.5 text-cyan-200">
                <BriefcaseGlyph size={16} />
                <span className="font-mono-tech text-xl font-bold">
                  {scores.CYAN}
                </span>
                <span className="font-mono-tech text-xs text-slate-500">/2</span>
              </div>
              <span className="font-mono-tech text-[11px] text-slate-400">
                {eliminations.CYAN} ELIM
              </span>
            </div>
          </div>

          <div
            className={`rounded-md border px-2.5 py-2 ${
              viewerTeam === 'AMBER'
                ? 'border-amber-500/40 bg-amber-500/8'
                : 'border-slate-800 bg-slate-900/50'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="font-mono-tech text-[11px] font-semibold text-amber-300 truncate max-w-[100px]">
                {amberName}
              </span>
              <span className="font-mono-tech text-[10px] text-slate-500">AMBER</span>
            </div>
            <div className="flex items-baseline justify-between mt-1">
              <div className="flex items-center gap-1.5 text-amber-200">
                <BriefcaseGlyph size={16} />
                <span className="font-mono-tech text-xl font-bold">
                  {scores.AMBER}
                </span>
                <span className="font-mono-tech text-xs text-slate-500">/2</span>
              </div>
              <span className="font-mono-tech text-[11px] text-slate-400">
                {eliminations.AMBER} ELIM
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Middle Tactical Log */}
      <div className="flex-1 min-h-0 flex flex-col border-b border-slate-800/90">
        <div className="shrink-0 px-3.5 py-2 border-b border-slate-800/60 flex items-center justify-between">
          <span className="font-mono-tech text-[11px] font-semibold text-slate-400 tracking-wider">
            TACTICAL INTEL LOG
          </span>
          <span className="font-mono-tech text-[10px] text-slate-500">
            SECTORS A1–G7
          </span>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto comms-scroll px-3.5 py-2.5 space-y-2">
          {logs.map((entry) => {
            const textCol =
              entry.severity === 'danger'
                ? 'text-rose-300'
                : entry.severity === 'alert'
                  ? 'text-amber-200'
                  : entry.severity === 'cyan'
                    ? 'text-cyan-300'
                    : entry.severity === 'amber'
                      ? 'text-amber-300'
                      : 'text-slate-300';

            return (
              <div
                key={entry.id}
                className="font-mono-tech text-[11px] leading-relaxed"
              >
                <span className="text-slate-500 mr-1.5">
                  R{String(entry.round).padStart(2, '0')} · {entry.timestamp}
                </span>
                <div className={textCol}>{entry.text}</div>
              </div>
            );
          })}
          <div ref={logEndRef} />
        </div>
      </div>

      {/* Bottom Encrypted Live Chat */}
      <div className="h-[38%] min-h-[190px] flex flex-col shrink-0">
        <div className="shrink-0 px-3.5 py-2 border-b border-slate-800/60 flex items-center justify-between">
          <span className="font-mono-tech text-[11px] font-semibold text-slate-400 tracking-wider">
            ENCRYPTED COMMS
          </span>
          <span className="font-mono-tech text-[10px] text-slate-500">
            DIRECT CHANNEL
          </span>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto comms-scroll px-3.5 py-2 space-y-2">
          {messages.length === 0 ? (
            <div className="text-xs text-slate-500 font-mono-tech py-2">
              No transmissions yet. Reference grid sectors (e.g. D4, B2) below.
            </div>
          ) : (
            messages.map((msg) => {
              const nameColor =
                msg.team === 'CYAN'
                  ? 'text-cyan-300'
                  : msg.team === 'AMBER'
                    ? 'text-amber-300'
                    : 'text-slate-400';

              return (
                <div key={msg.id} className="text-xs leading-snug">
                  <div className="flex items-center gap-1.5 font-mono-tech text-[10px]">
                    <span className={`font-semibold ${nameColor}`}>
                      {msg.sender}
                    </span>
                    <span className="text-slate-600">·</span>
                    <span className="text-slate-500">{msg.timestamp}</span>
                  </div>
                  <p className="text-slate-200 mt-0.5 break-words">{msg.text}</p>
                </div>
              );
            })
          )}
          <div ref={chatEndRef} />
        </div>

        <form
          onSubmit={handleSubmit}
          className="shrink-0 p-2 border-t border-slate-800/80 flex items-center gap-1.5"
        >
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            maxLength={180}
            placeholder="Transmit message..."
            className="flex-1 min-w-0 h-[48px] px-3 rounded-md bg-slate-900/90 border border-slate-700/80 focus:border-cyan-400 focus:outline-none text-sm text-slate-100 placeholder:text-slate-500 font-mono-tech"
          />
          <button
            type="submit"
            disabled={!draft.trim()}
            className="min-w-[48px] min-h-[48px] rounded-md bg-cyan-500/20 hover:bg-cyan-500/30 disabled:opacity-35 border border-cyan-400/40 text-cyan-200 flex items-center justify-center transition-colors shrink-0"
            aria-label="Send chat message"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </aside>
  );
};
