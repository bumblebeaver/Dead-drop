import React, { useMemo, useState } from 'react';
import {
  Agent,
  AgentRole,
  Briefcase,
  COL_LABELS,
  COVER_WALLS,
  EXTRACTION_ZONES,
  GRID_SIZE,
  MatchPhase,
  PlannedAction,
  Pos,
  ROW_LABELS,
  StepEvent,
  Team,
  TeamOrders,
  Tripwire,
  isAgentVisibleToTeam,
  isWall,
  manhattan,
  otherTeam,
  posToSector,
  roleShortName,
  samePos,
} from '../game/types';
import { getPlannedPosition, getReachableTiles } from '../game/engine';
import { teamColors } from './VectorIcons';

const MARGIN = 36;
const CELL = 88;
const BOARD_PX = MARGIN * 2 + GRID_SIZE * CELL; // 688

function cellCenter(pos: Pos): { cx: number; cy: number } {
  return {
    cx: MARGIN + pos.x * CELL + CELL / 2,
    cy: MARGIN + pos.y * CELL + CELL / 2,
  };
}

function cellOrigin(pos: Pos): { x: number; y: number } {
  return {
    x: MARGIN + pos.x * CELL,
    y: MARGIN + pos.y * CELL,
  };
}

export interface TacticalBoardProps {
  viewerTeam: Team;
  phase: MatchPhase;
  agents: Agent[];
  briefcases: Briefcase[];
  tripwires: Tripwire[];
  orders: TeamOrders;
  stepCounts: Record<AgentRole, number>;
  selectedRole: AgentRole;
  targetingMode: 'MOVE' | 'SCAN';
  lockedIn: boolean;
  activeEvents: StepEvent[];
  replayBanner: string | null;
  tutorialHighlightObjectives?: boolean;
  onSelectRole: (role: AgentRole) => void;
  onTapTile: (pos: Pos) => void;
}

export const TacticalBoard: React.FC<TacticalBoardProps> = ({
  viewerTeam,
  phase,
  agents,
  briefcases,
  tripwires,
  orders,
  stepCounts,
  selectedRole,
  targetingMode,
  lockedIn,
  activeEvents,
  replayBanner,
  tutorialHighlightObjectives = false,
  onSelectRole,
  onTapTile,
}) => {
  const [hoverPos, setHoverPos] = useState<Pos | null>(null);

  const selectedAgent = useMemo(
    () => agents.find((a) => a.team === viewerTeam && a.role === selectedRole) ?? null,
    [agents, viewerTeam, selectedRole]
  );

  const canPlan = phase === 'PLANNING' && !lockedIn;
  const selectedStepCount = stepCounts[selectedRole];

  // Current simulated position of the selected agent after its queued steps
  const plannedOrigin = useMemo(() => {
    if (!selectedAgent || !selectedAgent.alive) return null;
    return getPlannedPosition(
      selectedAgent.pos,
      orders[selectedRole],
      selectedStepCount
    );
  }, [selectedAgent, orders, selectedRole, selectedStepCount]);

  // Reachable tiles for selected agent's next step
  const reachableTiles = useMemo(() => {
    if (!canPlan || !selectedAgent || !selectedAgent.alive) return [];
    if (selectedStepCount >= 3 || targetingMode !== 'MOVE' || !plannedOrigin) {
      return [];
    }
    return getReachableTiles(plannedOrigin, selectedRole);
  }, [canPlan, selectedAgent, selectedStepCount, targetingMode, plannedOrigin, selectedRole]);

  // Briefcases that Tech can remotely HACK from its planned position
  const hackableBriefcasePositions = useMemo(() => {
    if (
      !canPlan ||
      selectedRole !== 'TECH' ||
      !selectedAgent ||
      !selectedAgent.alive ||
      selectedStepCount >= 3 ||
      targetingMode !== 'MOVE' ||
      !plannedOrigin
    ) {
      return [];
    }
    // Check if Tech is already carrying or has queued a hack
    const alreadyHacked = orders.TECH.slice(0, selectedStepCount).some(
      (o) => o.type === 'HACK'
    );
    if (selectedAgent.carryingBriefcaseId || alreadyHacked) return [];
    return briefcases
      .filter(
        (b) => !b.extractedBy && !b.carrierId && manhattan(plannedOrigin, b.pos) === 1
      )
      .map((b) => b.pos);
  }, [
    canPlan,
    selectedRole,
    selectedAgent,
    selectedStepCount,
    targetingMode,
    plannedOrigin,
    orders,
    briefcases,
  ]);

  // Visible agents for viewerTeam
  const visibleAgents = useMemo(() => {
    return agents.filter((a) => {
      if (!a.alive) return false;
      if (a.pos.x < 0 || a.pos.y < 0) return false; // Redacted by Host Fog of War
      return isAgentVisibleToTeam(a, viewerTeam, agents);
    });
  }, [agents, viewerTeam]);

  // Check if viewer's own Ghost is currently exposed to the enemy
  const ownGhostExposed = useMemo(() => {
    const ownGhost = agents.find(
      (a) => a.team === viewerTeam && a.role === 'GHOST' && a.alive
    );
    if (!ownGhost) return false;
    return isAgentVisibleToTeam(ownGhost, otherTeam(viewerTeam), agents);
  }, [agents, viewerTeam]);

  const viewerPalette = teamColors(viewerTeam);

  const handleCellClick = (x: number, y: number) => {
    const pos = { x, y };
    if (!canPlan) return;

    // If scanning, tapping any tile (even a wall) scans the 3x3 centered there
    if (targetingMode === 'SCAN') {
      onTapTile(pos);
      return;
    }

    // If tapping a friendly alive agent that is NOT currently a valid move/hack target, select that agent!
    const friendlyHere = agents.find(
      (a) => a.team === viewerTeam && a.alive && samePos(a.pos, pos)
    );
    const isReachable = reachableTiles.some((r) => samePos(r.to, pos));
    if (friendlyHere && !isReachable && friendlyHere.role !== selectedRole) {
      onSelectRole(friendlyHere.role);
      return;
    }

    onTapTile(pos);
  };

  // Render planned 3-step paths for all friendly agents during planning
  const renderPlannedPaths = () => {
    if (phase !== 'PLANNING') return null;

    const roles: AgentRole[] = ['GHOST', 'TECH', 'ENFORCER'];
    return roles.map((role) => {
      const agent = agents.find((a) => a.team === viewerTeam && a.role === role);
      if (!agent || !agent.alive) return null;
      const count = stepCounts[role];
      if (count === 0) return null;

      const isSel = role === selectedRole;
      const opacity = isSel ? 1 : 0.42;
      const strokeColor = viewerPalette.stroke;
      const actions: PlannedAction[] = orders[role].slice(0, count);

      let cur: Pos = { ...agent.pos };
      const elements: React.ReactNode[] = [];

      actions.forEach((act, idx) => {
        const stepNum = idx + 1;
        const fromPt = cellCenter(cur);

        if (act.type === 'MOVE' && act.to) {
          const toPt = cellCenter(act.to);
          const pts = act.via
            ? `${fromPt.cx},${fromPt.cy} ${cellCenter(act.via).cx},${cellCenter(act.via).cy} ${toPt.cx},${toPt.cy}`
            : `${fromPt.cx},${fromPt.cy} ${toPt.cx},${toPt.cy}`;

          elements.push(
            <g key={`path-${role}-${idx}`} opacity={opacity}>
              <polyline
                points={pts}
                fill="none"
                stroke={strokeColor}
                strokeWidth={isSel ? 3.2 : 2.2}
                strokeDasharray={act.via ? '7 4' : undefined}
                strokeLinecap="round"
                strokeLinejoin="round"
                markerEnd={`url(#arrow-${viewerTeam})`}
              />
              {/* Numbered step waypoint badge */}
              <circle
                cx={toPt.cx + (isSel ? 22 : 18)}
                cy={toPt.cy - (isSel ? 22 : 18)}
                r={isSel ? 11 : 9}
                fill="#070D19"
                stroke={strokeColor}
                strokeWidth="1.8"
              />
              <text
                x={toPt.cx + (isSel ? 22 : 18)}
                y={toPt.cy - (isSel ? 18 : 14.5)}
                textAnchor="middle"
                fill={viewerPalette.bright}
                fontSize={isSel ? '11' : '9.5'}
                fontWeight="700"
                className="font-mono-tech select-none"
              >
                {stepNum}
              </text>
            </g>
          );
          cur = { ...act.to };
        } else if (act.type === 'SCAN' && act.target) {
          const targetPt = cellCenter(act.target);
          const minX = Math.max(0, act.target.x - 1);
          const minY = Math.max(0, act.target.y - 1);
          const maxX = Math.min(GRID_SIZE - 1, act.target.x + 1);
          const maxY = Math.min(GRID_SIZE - 1, act.target.y + 1);
          const bx = MARGIN + minX * CELL + 3;
          const by = MARGIN + minY * CELL + 3;
          const bw = (maxX - minX + 1) * CELL - 6;
          const bh = (maxY - minY + 1) * CELL - 6;

          elements.push(
            <g key={`scan-${role}-${idx}`} opacity={opacity}>
              <rect
                x={bx}
                y={by}
                width={bw}
                height={bh}
                fill={viewerPalette.glow}
                fillOpacity="0.18"
                stroke={strokeColor}
                strokeWidth="2"
                strokeDasharray="6 4"
                rx="4"
              />
              <line
                x1={fromPt.cx}
                y1={fromPt.cy}
                x2={targetPt.cx}
                y2={targetPt.cy}
                stroke={strokeColor}
                strokeWidth="1.6"
                strokeDasharray="4 4"
                opacity="0.7"
              />
              <circle
                cx={targetPt.cx}
                cy={targetPt.cy}
                r="13"
                fill="#070D19"
                stroke={strokeColor}
                strokeWidth="1.8"
              />
              <text
                x={targetPt.cx}
                y={targetPt.cy + 4}
                textAnchor="middle"
                fill={viewerPalette.bright}
                fontSize="10"
                fontWeight="700"
                className="font-mono-tech select-none"
              >
                S{stepNum}
              </text>
            </g>
          );
        } else if (act.type === 'HACK' && act.target) {
          const targetPt = cellCenter(act.target);
          elements.push(
            <g key={`hack-${role}-${idx}`} opacity={opacity}>
              <line
                x1={fromPt.cx}
                y1={fromPt.cy}
                x2={targetPt.cx}
                y2={targetPt.cy}
                stroke="#34D399"
                strokeWidth="2.8"
                strokeDasharray="5 3"
              />
              <circle
                cx={targetPt.cx}
                cy={targetPt.cy}
                r="13"
                fill="#070D19"
                stroke="#34D399"
                strokeWidth="2"
              />
              <text
                x={targetPt.cx}
                y={targetPt.cy + 4}
                textAnchor="middle"
                fill="#6EE7B7"
                fontSize="10"
                fontWeight="700"
                className="font-mono-tech select-none"
              >
                H{stepNum}
              </text>
            </g>
          );
        } else if (act.type === 'TRAP') {
          elements.push(
            <g key={`trap-${role}-${idx}`} opacity={opacity}>
              <rect
                x={fromPt.cx - 24}
                y={fromPt.cy - 24}
                width="48"
                height="48"
                fill="none"
                stroke="#FB7185"
                strokeWidth="1.8"
                strokeDasharray="4 3"
                rx="3"
              />
              <circle
                cx={fromPt.cx - 22}
                cy={fromPt.cy + 22}
                r="11"
                fill="#070D19"
                stroke="#FB7185"
                strokeWidth="1.8"
              />
              <text
                x={fromPt.cx - 22}
                y={fromPt.cy + 26}
                textAnchor="middle"
                fill="#FDA4AF"
                fontSize="9.5"
                fontWeight="700"
                className="font-mono-tech select-none"
              >
                T{stepNum}
              </text>
            </g>
          );
        } else if (act.type === 'WAIT') {
          elements.push(
            <g key={`wait-${role}-${idx}`} opacity={opacity}>
              <circle
                cx={fromPt.cx - 22 + idx * 14}
                cy={fromPt.cy - 24}
                r="9.5"
                fill="#070D19"
                stroke={strokeColor}
                strokeWidth="1.6"
              />
              <text
                x={fromPt.cx - 22 + idx * 14}
                y={fromPt.cy - 20.5}
                textAnchor="middle"
                fill={viewerPalette.bright}
                fontSize="9.5"
                fontWeight="700"
                className="font-mono-tech select-none"
              >
                {stepNum}
              </text>
            </g>
          );
        }
      });

      return <g key={`agent-plan-${role}`}>{elements}</g>;
    });
  };

  return (
    <div className="relative flex items-center justify-center w-full h-full min-h-0 p-1.5 sm:p-2">
      {/* Replay Step Overlay Banner (non-blocking, crisp top strip above grid) */}
      {replayBanner && (
        <div
          className="pointer-events-none absolute top-2 left-1/2 -translate-x-1/2 z-20 px-4 py-1.5 bg-[#0A1324]/95 border border-cyan-400/40 text-cyan-200 font-mono-tech text-xs sm:text-sm tracking-widest uppercase shadow-lg"
          aria-live="polite"
        >
          {replayBanner}
        </div>
      )}

      {/* Targeting Hint Banner when Dog Handler 3x3 Sniff mode is active */}
      {canPlan && targetingMode === 'SCAN' && (
        <div className="pointer-events-none absolute top-2 left-1/2 -translate-x-1/2 z-20 px-4 py-1.5 bg-[#0A1324]/95 border border-cyan-400/50 text-cyan-200 font-mono-tech text-xs tracking-wider">
          TAP ANY GRID SECTOR TO TARGET 3×3 SNIFF SWEEP
        </div>
      )}

      <svg
        viewBox={`0 0 ${BOARD_PX} ${BOARD_PX}`}
        className="touch-board w-full h-full max-w-full max-h-full aspect-square drop-shadow-[0_14px_40px_rgba(0,0,0,0.55)]"
        role="grid"
        aria-label="DEAD DROP 7 by 7 tactical grid"
      >
        <defs>
          {/* Blueprint cover wall cross-hatch pattern */}
          <pattern
            id="wall-hatch"
            width="10"
            height="10"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(45)"
          >
            <rect width="10" height="10" fill="#132036" />
            <line
              x1="0"
              y1="0"
              x2="0"
              y2="10"
              stroke="#334E73"
              strokeWidth="2.5"
            />
          </pattern>

          {/* Subtle arrow markers for path planning */}
          <marker
            id="arrow-CYAN"
            viewBox="0 0 10 10"
            refX="7"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#22D3EE" />
          </marker>
          <marker
            id="arrow-AMBER"
            viewBox="0 0 10 10"
            refX="7"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#F59E0B" />
          </marker>

          <filter id="soft-glow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="2.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Outer Blueprint Plate */}
        <rect
          x="2"
          y="2"
          width={BOARD_PX - 4}
          height={BOARD_PX - 4}
          rx="8"
          fill="#091121"
          stroke="rgba(56, 189, 248, 0.22)"
          strokeWidth="1.5"
        />

        {/* Grid Inner Field */}
        <rect
          x={MARGIN}
          y={MARGIN}
          width={GRID_SIZE * CELL}
          height={GRID_SIZE * CELL}
          fill="#0B1528"
          stroke="rgba(56, 189, 248, 0.32)"
          strokeWidth="1.5"
        />

        {/* Coordinate Edge Labels (A–G, 1–7) */}
        {COL_LABELS.map((col, idx) => {
          const cx = MARGIN + idx * CELL + CELL / 2;
          return (
            <g key={`col-${col}`}>
              <text
                x={cx}
                y={MARGIN - 12}
                textAnchor="middle"
                fill="rgba(148, 163, 184, 0.65)"
                fontSize="12"
                fontWeight="600"
                className="font-mono-tech select-none"
              >
                {col}
              </text>
              <text
                x={cx}
                y={BOARD_PX - MARGIN + 22}
                textAnchor="middle"
                fill="rgba(148, 163, 184, 0.65)"
                fontSize="12"
                fontWeight="600"
                className="font-mono-tech select-none"
              >
                {col}
              </text>
            </g>
          );
        })}

        {ROW_LABELS.map((row, idx) => {
          const cy = MARGIN + idx * CELL + CELL / 2 + 4;
          return (
            <g key={`row-${row}`}>
              <text
                x={MARGIN - 16}
                y={cy}
                textAnchor="middle"
                fill="rgba(148, 163, 184, 0.65)"
                fontSize="12"
                fontWeight="600"
                className="font-mono-tech select-none"
              >
                {row}
              </text>
              <text
                x={BOARD_PX - MARGIN + 16}
                y={cy}
                textAnchor="middle"
                fill="rgba(148, 163, 184, 0.65)"
                fontSize="12"
                fontWeight="600"
                className="font-mono-tech select-none"
              >
                {row}
              </text>
            </g>
          );
        })}

        {/* 7x7 Grid Cells & Interactive Hit Areas */}
        {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, idx) => {
          const x = idx % GRID_SIZE;
          const y = Math.floor(idx / GRID_SIZE);
          const pos = { x, y };
          const { x: ox, y: oy } = cellOrigin(pos);
          const wall = isWall(pos);
          const isCyanExtract = samePos(pos, EXTRACTION_ZONES.CYAN);
          const isAmberExtract = samePos(pos, EXTRACTION_ZONES.AMBER);
          const reachMatch = reachableTiles.find((r) => samePos(r.to, pos));
          const isHackable = hackableBriefcasePositions.some((p) => samePos(p, pos));
          const isScanHovered =
            canPlan &&
            targetingMode === 'SCAN' &&
            hoverPos !== null &&
            Math.abs(hoverPos.x - x) <= 1 &&
            Math.abs(hoverPos.y - y) <= 1;

          return (
            <g
              key={`cell-${x}-${y}`}
              onClick={() => handleCellClick(x, y)}
              onPointerEnter={() => setHoverPos(pos)}
              onPointerLeave={() => setHoverPos(null)}
              className={
                canPlan && (targetingMode === 'SCAN' || reachMatch || isHackable || !wall)
                  ? 'cursor-pointer'
                  : 'cursor-default'
              }
            >
              {/* Base cell rectangle */}
              <rect
                x={ox}
                y={oy}
                width={CELL}
                height={CELL}
                fill={
                  wall
                    ? 'url(#wall-hatch)'
                    : isCyanExtract
                      ? 'rgba(34, 211, 238, 0.1)'
                      : isAmberExtract
                        ? 'rgba(245, 158, 11, 0.1)'
                        : (x + y) % 2 === 0
                          ? 'rgba(15, 23, 42, 0.55)'
                          : 'rgba(11, 21, 40, 0.72)'
                }
                stroke="rgba(56, 189, 248, 0.13)"
                strokeWidth="1"
              />

              {/* Faint sector coordinate watermark in top-left of open cell */}
              {!wall && (
                <text
                  x={ox + 6}
                  y={oy + 14}
                  fill="rgba(148, 163, 184, 0.22)"
                  fontSize="9"
                  className="font-mono-tech select-none pointer-events-none"
                >
                  {posToSector(pos)}
                </text>
              )}

              {/* Cover Wall crisp architectural border */}
              {wall && (
                <g className="pointer-events-none">
                  <rect
                    x={ox + 4}
                    y={oy + 4}
                    width={CELL - 8}
                    height={CELL - 8}
                    fill="none"
                    stroke="rgba(148, 163, 184, 0.45)"
                    strokeWidth="1.5"
                  />
                  <line
                    x1={ox + 4}
                    y1={oy + 4}
                    x2={ox + CELL - 4}
                    y2={oy + CELL - 4}
                    stroke="rgba(148, 163, 184, 0.18)"
                    strokeWidth="1"
                  />
                  <line
                    x1={ox + CELL - 4}
                    y1={oy + 4}
                    x2={ox + 4}
                    y2={oy + CELL - 4}
                    stroke="rgba(148, 163, 184, 0.18)"
                    strokeWidth="1"
                  />
                </g>
              )}

              {/* Extraction Zone Corner Brackets */}
              {(isCyanExtract || isAmberExtract) && (
                <g className="pointer-events-none">
                  {(() => {
                    const col = isCyanExtract ? '#22D3EE' : '#F59E0B';
                    return (
                      <>
                        <path
                          d={`M ${ox + 8} ${oy + 22} L ${ox + 8} ${oy + 8} L ${ox + 22} ${oy + 8}`}
                          stroke={col}
                          strokeWidth="2.5"
                          fill="none"
                        />
                        <path
                          d={`M ${ox + CELL - 22} ${oy + 8} L ${ox + CELL - 8} ${oy + 8} L ${ox + CELL - 8} ${oy + 22}`}
                          stroke={col}
                          strokeWidth="2.5"
                          fill="none"
                        />
                        <path
                          d={`M ${ox + 8} ${oy + CELL - 22} L ${ox + 8} ${oy + CELL - 8} L ${ox + 22} ${oy + CELL - 8}`}
                          stroke={col}
                          strokeWidth="2.5"
                          fill="none"
                        />
                        <path
                          d={`M ${ox + CELL - 22} ${oy + CELL - 8} L ${ox + CELL - 8} ${oy + CELL - 8} L ${ox + CELL - 8} ${oy + CELL - 22}`}
                          stroke={col}
                          strokeWidth="2.5"
                          fill="none"
                        />
                        <text
                          x={ox + CELL / 2}
                          y={oy + CELL - 10}
                          textAnchor="middle"
                          fill={col}
                          fontSize="9.5"
                          fontWeight="700"
                          letterSpacing="0.12em"
                          className="font-mono-tech select-none"
                        >
                          EXT
                        </text>
                      </>
                    );
                  })()}
                </g>
              )}

              {/* Reachable Move Highlight */}
              {reachMatch && (
                <g className="pointer-events-none">
                  <rect
                    x={ox + 5}
                    y={oy + 5}
                    width={CELL - 10}
                    height={CELL - 10}
                    rx="3"
                    fill={viewerPalette.glow}
                    fillOpacity={reachMatch.via ? '0.14' : '0.24'}
                    stroke={viewerPalette.stroke}
                    strokeWidth={reachMatch.via ? '1.5' : '2'}
                    strokeDasharray={reachMatch.via ? '5 4' : undefined}
                  />
                  <circle
                    cx={ox + CELL / 2}
                    cy={oy + CELL / 2}
                    r={reachMatch.via ? 3.5 : 4.5}
                    fill={viewerPalette.bright}
                    opacity="0.85"
                  />
                </g>
              )}

              {/* Tech Remote HACK Highlight on Adjacent Briefcase */}
              {isHackable && (
                <g className="pointer-events-none">
                  <rect
                    x={ox + 4}
                    y={oy + 4}
                    width={CELL - 8}
                    height={CELL - 8}
                    rx="4"
                    fill="rgba(52, 211, 153, 0.16)"
                    stroke="#34D399"
                    strokeWidth="2.2"
                    strokeDasharray="6 3"
                  />
                  <text
                    x={ox + CELL / 2}
                    y={oy + CELL - 9}
                    textAnchor="middle"
                    fill="#6EE7B7"
                    fontSize="9.5"
                    fontWeight="700"
                    className="font-mono-tech select-none"
                  >
                    HACK
                  </text>
                </g>
              )}

              {/* Scan 3x3 Hover Preview */}
              {isScanHovered && (
                <rect
                  x={ox + 2}
                  y={oy + 2}
                  width={CELL - 4}
                  height={CELL - 4}
                  fill={viewerPalette.glow}
                  fillOpacity="0.22"
                  stroke={viewerPalette.bright}
                  strokeWidth="1.2"
                  className="pointer-events-none"
                />
              )}
            </g>
          );
        })}

        {/* Intersection Blueprint Plus-Ticks */}
        {Array.from({ length: (GRID_SIZE - 1) * (GRID_SIZE - 1) }).map((_, i) => {
          const ix = (i % (GRID_SIZE - 1)) + 1;
          const iy = Math.floor(i / (GRID_SIZE - 1)) + 1;
          const px = MARGIN + ix * CELL;
          const py = MARGIN + iy * CELL;
          return (
            <g key={`tick-${ix}-${iy}`} className="pointer-events-none" opacity="0.35">
              <line x1={px - 3} y1={py} x2={px + 3} y2={py} stroke="#38BDF8" strokeWidth="1" />
              <line x1={px} y1={py - 3} x2={px} y2={py + 3} stroke="#38BDF8" strokeWidth="1" />
            </g>
          );
        })}

        {/* Friendly Concealed Booby-Traps (steel-jaw man-trap; invisible to enemy until stepped on) */}
        {tripwires
          .filter((tw) => tw.team === viewerTeam)
          .map((tw) => {
            const { cx, cy } = cellCenter(tw.pos);
            return (
              <g
                key={tw.id}
                transform={`translate(${cx}, ${cy})`}
                className="pointer-events-none"
              >
                {/* Concealed trigger zone halo */}
                <circle
                  cx="0"
                  cy="0"
                  r="25"
                  fill="rgba(244, 63, 94, 0.1)"
                  stroke="#FB7185"
                  strokeWidth="1.4"
                  strokeDasharray="4 3"
                  opacity="0.8"
                />
                {/* Steel-jaw man-trap icon */}
                <g transform="translate(0, -1)">
                  {/* Hinged spring bar & side coils */}
                  <line
                    x1="-20"
                    y1="7"
                    x2="20"
                    y2="7"
                    stroke="#FB7185"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                  <circle cx="-18" cy="7" r="3" fill="#0F172A" stroke="#FB7185" strokeWidth="1.8" />
                  <circle cx="18" cy="7" r="3" fill="#0F172A" stroke="#FB7185" strokeWidth="1.8" />
                  {/* Open curved upper jaw */}
                  <path
                    d="M -16 7 C -14 -14, 14 -14, 16 7"
                    fill="rgba(244, 63, 94, 0.18)"
                    stroke="#FB7185"
                    strokeWidth="2.3"
                    strokeLinecap="round"
                  />
                  {/* Lower front jaw rim */}
                  <path
                    d="M -14 7 C -9 14, 9 14, 14 7"
                    fill="none"
                    stroke="#FDA4AF"
                    strokeWidth="1.8"
                    opacity="0.85"
                  />
                  {/* Sharp serrated steel jaw teeth */}
                  <path
                    d="M -11.5 -2 L -8.2 3.2 L -5.8 -6 L -2.2 1.2 L 0 -7.5 L 2.2 1.2 L 5.8 -6 L 8.2 3.2 L 11.5 -2"
                    fill="none"
                    stroke="#FDA4AF"
                    strokeWidth="2"
                    strokeLinejoin="miter"
                    strokeLinecap="round"
                  />
                  {/* Central pressure pan */}
                  <ellipse
                    cx="0"
                    cy="6.5"
                    rx="6.5"
                    ry="2.8"
                    fill="#FB7185"
                    stroke="#0F172A"
                    strokeWidth="1"
                  />
                </g>
                <text
                  x="0"
                  y="24"
                  textAnchor="middle"
                  fill="#FDA4AF"
                  fontSize="8.5"
                  fontWeight="700"
                  letterSpacing="0.08em"
                  className="font-mono-tech select-none"
                >
                  TRAP
                </text>
              </g>
            );
          })}

        {/* Planned 3-Step Path Arrows */}
        {renderPlannedPaths()}

        {/* Uncarried Encrypted Briefcase Objective Nodes */}
        {briefcases
          .filter((bc) => !bc.extractedBy && !bc.carrierId)
          .map((bc) => {
            const { cx, cy } = cellCenter(bc.pos);
            return (
              <g
                key={bc.id}
                transform={`translate(${cx}, ${cy})`}
                className="pointer-events-none"
              >
                {/* Subtle objective lock halo */}
                <circle
                  cx="0"
                  cy="0"
                  r="22"
                  fill="rgba(226, 232, 240, 0.06)"
                  stroke="rgba(226, 232, 240, 0.38)"
                  strokeWidth="1.4"
                  strokeDasharray="4 3"
                />
                {tutorialHighlightObjectives && (
                  <circle
                    cx="0"
                    cy="0"
                    r="28"
                    fill="none"
                    stroke="#22D3EE"
                    strokeWidth="2.5"
                    className="animate-beacon-ring"
                  />
                )}
                {/* Crisp vector briefcase */}
                <path
                  d="M-6,-7 V-11 C-6,-12.2 -5,-13 -3.8,-13 H3.8 C5,-13 6,-12.2 6,-11 V-7"
                  stroke="#F8FAFC"
                  strokeWidth="2.2"
                  fill="none"
                />
                <rect
                  x="-14"
                  y="-7"
                  width="28"
                  height="19"
                  rx="2"
                  fill="#0F172A"
                  stroke="#F8FAFC"
                  strokeWidth="2.2"
                />
                <line
                  x1="-14"
                  y1="0.5"
                  x2="14"
                  y2="0.5"
                  stroke="#38BDF8"
                  strokeWidth="1.5"
                  opacity="0.85"
                />
                <rect x="-3" y="-2" width="6" height="5" fill="#38BDF8" />
              </g>
            );
          })}

        {/* Tutorial Lesson 1 Extraction Zone Spotlight */}
        {tutorialHighlightObjectives && (() => {
          const { cx, cy } = cellCenter(EXTRACTION_ZONES[viewerTeam]);
          return (
            <g className="pointer-events-none">
              <circle
                cx={cx}
                cy={cy}
                r="32"
                fill="none"
                stroke="#22D3EE"
                strokeWidth="2.8"
                className="animate-beacon-ring"
              />
            </g>
          );
        })()}

        {/* Agents Layer — Smooth GPU-composited transform transitions */}
        {visibleAgents.map((agent) => {
          const { cx, cy } = cellCenter(agent.pos);
          const pal = teamColors(agent.team);
          const isFriendly = agent.team === viewerTeam;
          const isSelected = isFriendly && agent.role === selectedRole && canPlan;
          const isCarrying = agent.carryingBriefcaseId !== null;
          const isGhostStealth =
            isFriendly && agent.role === 'GHOST' && !ownGhostExposed && !isCarrying;
          const isGhostExposed =
            isFriendly && agent.role === 'GHOST' && ownGhostExposed;

          return (
            <g
              key={agent.id}
              style={{
                transform: `translate(${cx}px, ${cy}px)`,
                transition: 'transform 260ms cubic-bezier(0.16, 1, 0.3, 1)',
              }}
              className="pointer-events-none"
            >
              {/* Pulsing Briefcase Tracking Beacon (reveals even Ghost!) */}
              {isCarrying && (
                <>
                  <circle
                    cx="0"
                    cy="0"
                    r="24"
                    fill="none"
                    stroke="#F8FAFC"
                    strokeWidth="2"
                    className="animate-beacon-ring"
                  />
                  <circle
                    cx="0"
                    cy="0"
                    r="27"
                    fill="none"
                    stroke={pal.stroke}
                    strokeWidth="1.5"
                    strokeDasharray="4 4"
                    opacity="0.7"
                  />
                </>
              )}

              {/* Selected Friendly Agent Reticle */}
              {isSelected && (
                <g>
                  <path
                    d="M -29 -17 L -29 -29 L -17 -29"
                    stroke={pal.bright}
                    strokeWidth="2.5"
                    fill="none"
                  />
                  <path
                    d="M 17 -29 L 29 -29 L 29 -17"
                    stroke={pal.bright}
                    strokeWidth="2.5"
                    fill="none"
                  />
                  <path
                    d="M -29 17 L -29 29 L -17 29"
                    stroke={pal.bright}
                    strokeWidth="2.5"
                    fill="none"
                  />
                  <path
                    d="M 17 29 L 29 29 L 29 17"
                    stroke={pal.bright}
                    strokeWidth="2.5"
                    fill="none"
                  />
                </g>
              )}

              {/* Friendly Ghost Stealth Ring */}
              {isGhostStealth && (
                <circle
                  cx="0"
                  cy="0"
                  r="25"
                  fill="none"
                  stroke={pal.stroke}
                  strokeWidth="1.2"
                  strokeDasharray="3 4"
                  opacity="0.55"
                />
              )}

              {/* Friendly Ghost Exposed Warning Ring */}
              {isGhostExposed && (
                <circle
                  cx="0"
                  cy="0"
                  r="26"
                  fill="none"
                  stroke="#FB7185"
                  strokeWidth="1.8"
                  strokeDasharray="5 3"
                  opacity="0.9"
                />
              )}

              {/* Operative Icon Shape */}
              {agent.role === 'GHOST' && (
                <g filter="url(#soft-glow)" opacity={isGhostStealth ? 0.78 : 1}>
                  {/* Classic Spy Fedora Crown */}
                  <path
                    d="M -11.5 -8.2 L -9.2 -18.2 C -8.6 -20.8 -5.8 -21.8 -3.2 -20.7 L 0 -19.3 L 3.2 -20.7 C 5.8 -21.8 8.6 -20.8 9.2 -18.2 L 11.5 -8.2"
                    fill={pal.fill}
                    stroke={pal.stroke}
                    strokeWidth="2.6"
                    strokeLinejoin="round"
                  />
                  {/* Crisp Hatband */}
                  <path
                    d="M -11 -9 Q 0 -6 11 -9"
                    stroke="#F8FAFC"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                    fill="none"
                  />
                  {/* Wide Sweeping Fedora Brim */}
                  <path
                    d="M -21.5 -2.8 C -21.5 -7.2 -14 -8 -9.5 -7 Q 0 -4.5 9.5 -7 C 14 -8 21.5 -7.2 21.5 -2.8 C 21.5 2 11 4.5 0 4.5 C -11 4.5 -21.5 2 -21.5 -2.8 Z"
                    fill={pal.fill}
                    stroke={pal.stroke}
                    strokeWidth="2.6"
                    strokeLinejoin="round"
                  />
                  {/* Upturned Trenchcoat Collar & Shoulders */}
                  <path
                    d="M -11.5 3.8 C -17.5 5.8 -19.2 11.4 -14.2 15.6 L -12.8 19.6 C -12.4 20.8 -11.2 21.5 -9.8 21.5 H 9.8 C 11.2 21.5 12.4 20.8 12.8 19.6 L 14.2 15.6 C 19.2 11.4 17.5 5.8 11.5 3.8 L 7.6 5.4 C 5.8 10.6 3.2 12.6 0 12.6 C -3.2 12.6 -5.8 10.6 -7.6 5.4 Z"
                    fill={pal.fill}
                    stroke={pal.stroke}
                    strokeWidth="2.6"
                    strokeLinejoin="round"
                  />
                  {/* Bright Collar Crescent Highlight */}
                  <path
                    d="M -7.2 5.4 Q 0 13.8 7.2 5.4"
                    stroke={pal.bright}
                    strokeWidth="2"
                    strokeLinecap="round"
                    fill="none"
                  />
                </g>
              )}

              {agent.role === 'TECH' && (
                <g filter="url(#soft-glow)">
                  {/* Cyber Terminal / Laptop Screen */}
                  <rect
                    x="-17.5"
                    y="-17.5"
                    width="35"
                    height="24.5"
                    rx="3"
                    fill={pal.fill}
                    stroke={pal.stroke}
                    strokeWidth="2.8"
                  />
                  {/* Command Prompt `>_` */}
                  <polyline
                    points="-11,-9.5 -5,-5 -11,-0.5"
                    stroke={pal.bright}
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill="none"
                  />
                  <line
                    x1="-1"
                    y1="-0.5"
                    x2="10"
                    y2="-0.5"
                    stroke="#F8FAFC"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                  />
                  {/* Angled Keyboard Deck */}
                  <path
                    d="M -22 12.2 L -17 7 H 17 L 22 12.2 C 22.8 13.8 21.6 15.8 19.6 15.8 H -19.6 C -21.6 15.8 -22.8 13.8 -22 12.2 Z"
                    fill={pal.fill}
                    stroke={pal.stroke}
                    strokeWidth="2.6"
                    strokeLinejoin="round"
                  />
                </g>
              )}

              {agent.role === 'ENFORCER' && (
                <g filter="url(#soft-glow)">
                  {/* Alert K-9 Guard / Sniffer Dog Head Silhouette */}
                  <path
                    d="M -14.5 18 L -12.8 1.5 L -14 -15.5 L -4.2 -8.2 L 1 -17.5 L 5.6 -7.5 C 10 -6.5 13.8 -4.4 18.6 -2.4 C 20.8 -1.5 21.6 0.8 20.6 3 C 19.6 5.2 16.8 6.5 12.8 6.5 L 7.8 6.5 C 6.6 11 6 14.8 6.3 18 Z"
                    fill={pal.fill}
                    stroke={pal.stroke}
                    strokeWidth="2.8"
                    strokeLinejoin="round"
                  />
                  {/* Sniffer Nose */}
                  <circle cx="19.4" cy="-0.3" r="2.4" fill="#F8FAFC" />
                  {/* Alert Eye */}
                  <circle cx="6.2" cy="-2.4" r="2.4" fill={pal.bright} />
                  {/* K-9 Tactical Collar */}
                  <line
                    x1="-13.2"
                    y1="12.5"
                    x2="5.8"
                    y2="12.5"
                    stroke={pal.bright}
                    strokeWidth="2.6"
                    strokeLinecap="round"
                  />
                </g>
              )}

              {/* Carried Briefcase Mini-Icon docked top-right of carrier */}
              {isCarrying && (
                <g transform="translate(17, -17)">
                  <rect
                    x="-9"
                    y="-7"
                    width="18"
                    height="14"
                    rx="2"
                    fill="#F8FAFC"
                    stroke="#070D19"
                    strokeWidth="1.8"
                  />
                  <rect x="-2.5" y="-2" width="5" height="4" fill="#0EA5E9" />
                </g>
              )}

              {/* Compact role micro-label below token */}
              <text
                x="0"
                y="34"
                textAnchor="middle"
                fill={pal.bright}
                fontSize="8.8"
                fontWeight="700"
                letterSpacing="0.07em"
                className="font-mono-tech select-none"
              >
                {roleShortName(agent.role)}
                {isGhostStealth ? ' · HID' : ''}
                {isGhostExposed ? ' · VIS' : ''}
              </text>
            </g>
          );
        })}

        {/* Resolution Phase Visual FX Layer */}
        {activeEvents.map((ev, i) => {
          const { cx, cy } = cellCenter(ev.pos);

          if (ev.type === 'RADAR_SCAN') {
            const minX = Math.max(0, ev.pos.x - 1);
            const minY = Math.max(0, ev.pos.y - 1);
            const maxX = Math.min(GRID_SIZE - 1, ev.pos.x + 1);
            const maxY = Math.min(GRID_SIZE - 1, ev.pos.y + 1);
            const bx = MARGIN + minX * CELL;
            const by = MARGIN + minY * CELL;
            const bw = (maxX - minX + 1) * CELL;
            const bh = (maxY - minY + 1) * CELL;
            const col = ev.team === 'AMBER' ? '#F59E0B' : '#22D3EE';

            return (
              <g key={`fx-scan-${i}`} className="pointer-events-none">
                <rect
                  x={bx}
                  y={by}
                  width={bw}
                  height={bh}
                  fill={col}
                  fillOpacity="0.14"
                  stroke={col}
                  strokeWidth="2.4"
                  strokeDasharray="8 4"
                />
                <circle
                  cx={cx}
                  cy={cy}
                  r={CELL * 1.35}
                  fill="none"
                  stroke={col}
                  strokeWidth="3"
                  className="animate-radar-sweep"
                />
                {(ev.detected ?? []).map((det, dIdx) => {
                  const dPt = cellCenter(det);
                  return (
                    <g key={`det-${dIdx}`}>
                      <circle
                        cx={dPt.cx}
                        cy={dPt.cy}
                        r="30"
                        fill="none"
                        stroke="#FB7185"
                        strokeWidth="2.5"
                      />
                      <text
                        x={dPt.cx}
                        y={dPt.cy - 34}
                        textAnchor="middle"
                        fill="#FDA4AF"
                        fontSize="10"
                        fontWeight="700"
                        className="font-mono-tech"
                      >
                        SCENT
                      </text>
                    </g>
                  );
                })}
              </g>
            );
          }

          if (ev.type === 'COLLISION_ELIM' || ev.type === 'TRIPWIRE_TRIGGER') {
            return (
              <g key={`fx-elim-${i}`} className="pointer-events-none">
                <circle
                  cx={cx}
                  cy={cy}
                  r="34"
                  fill="rgba(244, 63, 94, 0.25)"
                  stroke="#FB7185"
                  strokeWidth="3"
                  className="animate-hit-burst"
                />
                <line
                  x1={cx - 18}
                  y1={cy - 18}
                  x2={cx + 18}
                  y2={cy + 18}
                  stroke="#FDA4AF"
                  strokeWidth="3.2"
                />
                <line
                  x1={cx + 18}
                  y1={cy - 18}
                  x2={cx - 18}
                  y2={cy + 18}
                  stroke="#FDA4AF"
                  strokeWidth="3.2"
                />
              </g>
            );
          }

          if (ev.type === 'COLLISION_BOUNCE') {
            return (
              <g key={`fx-bounce-${i}`} className="pointer-events-none">
                <circle
                  cx={cx}
                  cy={cy}
                  r="28"
                  fill="none"
                  stroke="#FBBF24"
                  strokeWidth="2.5"
                  strokeDasharray="6 4"
                  className="animate-hit-burst"
                />
              </g>
            );
          }

          if (ev.type === 'BRIEFCASE_HACK' && ev.fromPos) {
            const fromPt = cellCenter(ev.fromPos);
            return (
              <g key={`fx-hack-${i}`} className="pointer-events-none">
                <line
                  x1={fromPt.cx}
                  y1={fromPt.cy}
                  x2={cx}
                  y2={cy}
                  stroke="#34D399"
                  strokeWidth="4"
                  strokeDasharray="6 3"
                />
                <circle
                  cx={fromPt.cx}
                  cy={fromPt.cy}
                  r="24"
                  fill="none"
                  stroke="#34D399"
                  strokeWidth="2.5"
                  className="animate-hit-burst"
                />
              </g>
            );
          }

          if (ev.type === 'BRIEFCASE_EXTRACT') {
            const col = ev.team === 'AMBER' ? '#F59E0B' : '#22D3EE';
            return (
              <g key={`fx-ext-${i}`} className="pointer-events-none">
                <circle
                  cx={cx}
                  cy={cy}
                  r="40"
                  fill="none"
                  stroke={col}
                  strokeWidth="4"
                  className="animate-hit-burst"
                />
              </g>
            );
          }

          return null;
        })}
      </svg>
    </div>
  );
};
