import { ChatMessage, GameState, ReplayStep, TeamOrders } from './types';

// Minimal typings for PeerJS loaded via CDN script in index.html
export interface PeerDataConnection {
  peer: string;
  open: boolean;
  send: (data: unknown) => void;
  close: () => void;
  on: (event: string, cb: (...args: unknown[]) => void) => void;
}

export interface PeerInstance {
  id: string;
  destroyed: boolean;
  disconnected: boolean;
  connect: (id: string, options?: { reliable?: boolean }) => PeerDataConnection;
  on: (event: string, cb: (...args: unknown[]) => void) => void;
  destroy: () => void;
}

declare global {
  interface Window {
    Peer?: new (id?: string, options?: Record<string, unknown>) => PeerInstance;
  }
}

// Silent room prefix to avoid collisions on the public PeerJS broker
const ROOM_PREFIX = 'dd-';
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function generateRoomCode(): string {
  let code = '';
  for (let i = 0; i < 4; i++) {
    code += CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)];
  }
  return code;
}

export function toPeerId(roomCode: string): string {
  const clean = roomCode.trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4);
  return `${ROOM_PREFIX}${clean}`;
}

export type NetMessage =
  | { type: 'HELLO'; codename: string }
  | {
      type: 'MATCH_START';
      hostCodename: string;
      guestCodename: string;
      state: GameState;
      timeLeft: number;
      turnTimeSeconds: number;
    }
  | { type: 'TIMER_SYNC'; timeLeft: number; round: number }
  | { type: 'LOCK_IN'; round: number; orders: TeamOrders }
  | { type: 'OPPONENT_LOCKED'; round: number }
  | {
      type: 'RESOLUTION_DATA';
      round: number;
      replaySteps: ReplayStep[];
      nextState: GameState;
    }
  | { type: 'CHAT_MSG'; message: ChatMessage }
  | { type: 'REMATCH_REQ' };

export async function waitForPeerJS(timeoutMs = 7000): Promise<NonNullable<Window['Peer']>> {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    if (typeof window !== 'undefined' && typeof window.Peer === 'function') {
      return window.Peer;
    }
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error('PeerJS library failed to load. Check network connection and try again.');
}

export function createPeer(id?: string): PeerInstance {
  if (!window.Peer) {
    throw new Error('PeerJS is not loaded.');
  }
  return new window.Peer(id, {
    debug: 0,
    config: {
      iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' },
        { urls: 'stun:global.stun.twilio.com:3478' },
      ],
    },
  });
}
