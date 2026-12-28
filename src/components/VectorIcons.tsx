import React from 'react';
import { AgentRole, Team } from '../game/types';

export function teamColors(team: Team) {
  if (team === 'CYAN') {
    return {
      stroke: '#22D3EE',
      fill: '#083344',
      bright: '#67E8F9',
      glow: 'rgba(34, 211, 238, 0.35)',
      textClass: 'text-cyan-300',
      borderClass: 'border-cyan-400/50',
      bgClass: 'bg-cyan-500/15',
    };
  }
  return {
    stroke: '#F59E0B',
    fill: '#451A03',
    bright: '#FCD34D',
    glow: 'rgba(245, 158, 11, 0.35)',
    textClass: 'text-amber-300',
    borderClass: 'border-amber-400/50',
    bgClass: 'bg-amber-500/15',
  };
}

/**
 * Pure geometric vector glyph for each agent role (zero external images).
 * GHOST = Triangle, TECH = Hexagon, ENFORCER = Diamond.
 */
export const RoleGlyph: React.FC<{
  role: AgentRole;
  team?: Team;
  size?: number;
  className?: string;
}> = ({ role, team, size = 24, className }) => {
  const stroke = team ? teamColors(team).stroke : 'currentColor';
  const fill = team ? teamColors(team).fill : 'none';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {role === 'GHOST' && (
        <>
          <polygon
            points="16,4 28,26 4,26"
            fill={fill}
            stroke={stroke}
            strokeWidth="2.2"
            strokeLinejoin="miter"
          />
          <polyline
            points="12,21 16,13 20,21"
            stroke={stroke}
            strokeWidth="1.6"
            fill="none"
            opacity="0.85"
          />
        </>
      )}
      {role === 'TECH' && (
        <>
          <polygon
            points="16,3 27,9.5 27,22.5 16,29 5,22.5 5,9.5"
            fill={fill}
            stroke={stroke}
            strokeWidth="2.2"
            strokeLinejoin="miter"
          />
          <circle cx="16" cy="16" r="3.5" stroke={stroke} strokeWidth="1.6" />
          <line x1="16" y1="8.5" x2="16" y2="12.5" stroke={stroke} strokeWidth="1.4" />
          <line x1="16" y1="19.5" x2="16" y2="23.5" stroke={stroke} strokeWidth="1.4" />
        </>
      )}
      {role === 'ENFORCER' && (
        <>
          <polygon
            points="16,3 29,16 16,29 3,16"
            fill={fill}
            stroke={stroke}
            strokeWidth="2.2"
            strokeLinejoin="miter"
          />
          <polygon
            points="16,9.5 22.5,16 16,22.5 9.5,16"
            fill="none"
            stroke={stroke}
            strokeWidth="1.5"
            opacity="0.85"
          />
        </>
      )}
    </svg>
  );
};

export const BriefcaseGlyph: React.FC<{ size?: number; className?: string }> = ({
  size = 20,
  className,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 28 28"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M10 9V6.5C10 5.67 10.67 5 11.5 5H16.5C17.33 5 18 5.67 18 6.5V9"
      stroke="currentColor"
      strokeWidth="2"
    />
    <rect
      x="4"
      y="9"
      width="20"
      height="14"
      rx="1.5"
      fill="rgba(15,23,42,0.85)"
      stroke="currentColor"
      strokeWidth="2"
    />
    <line x1="4" y1="14.5" x2="24" y2="14.5" stroke="currentColor" strokeWidth="1.5" opacity="0.65" />
    <rect x="12" y="13" width="4" height="3" fill="currentColor" />
  </svg>
);
