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
 * Pure inline SVG vector glyphs for each operative role (zero external images):
 * - SPOOK (GHOST): Classic fedora hat & upturned trenchcoat collar spy silhouette.
 * - HACKER (TECH): Tactical cyber laptop / terminal (`>_`).
 * - DOG HANDLER (ENFORCER): Alert K-9 guard/sniffer dog silhouette.
 */
export const RoleGlyph: React.FC<{
  role: AgentRole;
  team?: Team;
  size?: number;
  className?: string;
}> = ({ role, team, size = 24, className }) => {
  const stroke = team ? teamColors(team).stroke : 'currentColor';
  const fill = team ? teamColors(team).fill : 'none';
  const bright = team ? teamColors(team).bright : 'currentColor';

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
          {/* Classic Spy Fedora Crown (pinched top) */}
          <path
            d="M 9.2 11.2 L 10.6 5.2 C 11 3.7 12.6 3.2 14.1 3.8 L 16 4.6 L 17.9 3.8 C 19.4 3.2 21 3.7 21.4 5.2 L 22.8 11.2"
            fill={fill}
            stroke={stroke}
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          {/* Crisp Curved Hatband */}
          <path
            d="M 9.4 10.6 Q 16 12.4 22.6 10.6"
            stroke="#F8FAFC"
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
          />
          {/* Wide Sweeping Fedora Brim */}
          <path
            d="M 3.2 14.3 C 3.2 11.7 7.6 11.2 10.2 11.8 Q 16 13.3 21.8 11.8 C 24.4 11.2 28.8 11.7 28.8 14.3 C 28.8 17.1 22.6 18.6 16 18.6 C 9.4 18.6 3.2 17.1 3.2 14.3 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          {/* Upturned Trenchcoat Collar & Shoulders */}
          <path
            d="M 9.2 18.2 C 5.5 19.3 4.5 22.6 7.5 25.1 L 8.3 27.6 C 8.5 28.4 9.3 28.8 10.2 28.8 H 21.8 C 22.7 28.8 23.5 28.4 23.7 27.6 L 24.5 25.1 C 27.5 22.6 26.5 19.3 22.8 18.2 L 20.5 19.2 C 19.4 22.4 17.9 23.6 16 23.6 C 14.1 23.6 12.6 22.4 11.5 19.2 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          {/* Bright V-collar opening highlight */}
          <path
            d="M 11.8 19.1 Q 16 24.2 20.2 19.1"
            stroke={bright}
            strokeWidth="1.5"
            strokeLinecap="round"
            fill="none"
          />
        </>
      )}

      {role === 'TECH' && (
        <>
          {/* Cyber Terminal / Laptop Screen */}
          <rect
            x="5.5"
            y="5.5"
            width="21"
            height="15"
            rx="2"
            fill={fill}
            stroke={stroke}
            strokeWidth="2.1"
          />
          {/* Command Prompt `>_` */}
          <polyline
            points="9.5,10.2 13,13 9.5,15.8"
            stroke={bright}
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          <line
            x1="15.5"
            y1="15.8"
            x2="21.5"
            y2="15.8"
            stroke="#F8FAFC"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
          {/* Angled Keyboard Base */}
          <path
            d="M 3 23.5 L 5.8 20.5 H 26.2 L 29 23.5 C 29.4 24.4 28.8 25.5 27.6 25.5 H 4.4 C 3.2 25.5 2.6 24.4 3 23.5 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </>
      )}

      {role === 'ENFORCER' && (
        <>
          {/* Alert K-9 Guard / Sniffer Dog Head Silhouette */}
          <path
            d="M 7.5 26.5 L 8.5 16.5 L 7.8 6.5 L 13.5 10.8 L 16.5 5.2 L 19.2 11.2 C 21.8 11.8 24 13.1 26.8 14.3 C 28.1 14.8 28.6 16.2 28 17.5 C 27.4 18.8 25.8 19.6 23.4 19.6 L 20.5 19.6 C 19.8 22.3 19.4 24.6 19.6 26.5 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Dog Nose */}
          <circle cx="27.2" cy="15.6" r="1.4" fill="#F8FAFC" />
          {/* Alert Eye */}
          <circle cx="19.6" cy="14.2" r="1.5" fill={bright} />
          {/* Collar Stripe */}
          <line
            x1="8.3"
            y1="23.2"
            x2="19.3"
            y2="23.2"
            stroke={bright}
            strokeWidth="1.9"
            strokeLinecap="round"
          />
        </>
      )}
    </svg>
  );
};

/**
 * Paw-print & scent-wave glyph for Dog Handler's 3x3 SNIFF ability.
 */
export const SniffGlyph: React.FC<{ size?: number; className?: string }> = ({
  size = 18,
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
    {/* Main paw pad */}
    <path
      d="M 8.5 19.8 C 8.5 16.6 11.2 14.2 14 14.2 C 16.8 14.2 19.5 16.6 19.5 19.8 C 19.5 22 17.4 23 14 22.2 C 10.6 23 8.5 22 8.5 19.8 Z"
      fill="currentColor"
    />
    {/* Four toe pads */}
    <ellipse cx="7.2" cy="13.2" rx="2.1" ry="2.8" transform="rotate(-18 7.2 13.2)" fill="currentColor" />
    <ellipse cx="11.6" cy="9.6" rx="2.1" ry="2.9" transform="rotate(-6 11.6 9.6)" fill="currentColor" />
    <ellipse cx="16.4" cy="9.6" rx="2.1" ry="2.9" transform="rotate(6 16.4 9.6)" fill="currentColor" />
    <ellipse cx="20.8" cy="13.2" rx="2.1" ry="2.8" transform="rotate(18 20.8 13.2)" fill="currentColor" />
    {/* Subtle scent radar arc above paw */}
    <path
      d="M 9.2 4.8 Q 14 2.4 18.8 4.8"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      opacity="0.85"
    />
  </svg>
);

/**
 * Classic steel-jaw man-trap vector icon for Dog Handler's concealed Booby-Trap.
 */
export const BoobyTrapGlyph: React.FC<{ size?: number; className?: string }> = ({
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
    {/* Hinged spring cross-bar */}
    <line
      x1="2.5"
      y1="19.5"
      x2="25.5"
      y2="19.5"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <circle cx="3.8" cy="19.5" r="2" fill="currentColor" />
    <circle cx="24.2" cy="19.5" r="2" fill="currentColor" />
    {/* Upper open jaw arch */}
    <path
      d="M 4.5 19.5 C 5.5 6.5, 22.5 6.5, 23.5 19.5"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      fill="rgba(244, 63, 94, 0.14)"
    />
    {/* Lower front jaw rim */}
    <path
      d="M 5.5 19.5 C 8 24.5, 20 24.5, 22.5 19.5"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      opacity="0.85"
    />
    {/* Serrated steel jaw teeth */}
    <path
      d="M 7.2 13.5 L 9.2 16.5 L 10.6 10.8 L 12.6 15.2 L 14 9.8 L 15.4 15.2 L 17.4 10.8 L 18.8 16.5 L 20.8 13.5"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinejoin="miter"
      strokeLinecap="round"
      fill="none"
    />
    {/* Central trigger pressure pan */}
    <ellipse cx="14" cy="19" rx="4.2" ry="2" fill="currentColor" />
  </svg>
);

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
