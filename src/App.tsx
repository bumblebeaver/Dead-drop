import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  HelpCircle,
  Lightbulb,
  LogOut,
  MessageSquare,
  RotateCcw,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  Agent,
  AgentRole,
  Briefcase,
  ChatMessage,
  GameState,
  PLANNING_SECONDS,
  Pos,
  ReplayStep,
  StepEvent,
  Team,
  TeamOrders,
  Tripwire,
  TurnTimeSeconds,
  createEmptyTeamOrders,
  formatTimeNow,
  manhattan,
  samePos,
} from './game/types';
import {
  createInitialGameState,
  getPlannedPosition,
  getReachableTiles,
  makeLog,
  resolveRound,
  sanitizeReplayForTeam,
  sanitizeStateForTeam,
} from './game/engine';
import { computeAiOrders } from './game/ai';
import { TacticalHintReport, generateTacticalHint } from './game/hints';
import { audio } from './game/audio';
import {
  NetMessage,
  PeerDataConnection,
  PeerInstance,
  createPeer,
  generateRoomCode,
  toPeerId,
  waitForPeerJS,
} from './game/peer';
import { LobbyScreen } from './components/LobbyScreen';
import { TacticalBoard } from './components/TacticalBoard';
import { BottomControlDock } from './components/BottomControlDock';
import { CommsSidebar } from './components/CommsSidebar';
import { RulesModal } from './components/RulesModal';
import { TutorialCoachPanel } from './components/TutorialCoachPanel';
import { HintModal } from './components/HintModal';
import { BriefcaseGlyph } from './components/VectorIcons';

type AppScreen = 'LOBBY' | 'MATCH';
type MatchMode = 'SOLO_AI' | 'TUTORIAL' | 'HOST' | 'GUEST';

const DEFAULT_CODENAMES = ['VIPER', 'KESTREL', 'SPECTRE', 'CIPHER', 'FALCON'];

const AI_CHAT_REPLIES = [
  'Copy. Maintaining radio silence across central sectors.',
  'Signal acknowledged. Watch your flanks around D4.',
  'Understood. Executing countermeasures.',
  'Transmission logged. Extraction corridor monitored.',
];

export default function App() {
  // Screen & Lobby State
  const [screen, setScreen] = useState<AppScreen>('LOBBY');
  const [mode, setMode] = useState<MatchMode>('SOLO_AI');
  const [codename, setCodename] = useState<string>(
    () => DEFAULT_CODENAMES[Math.floor(Math.random() * DEFAULT_CODENAMES.length)]
  );
  const [turnTimeSeconds, setTurnTimeSeconds] =
    useState<TurnTimeSeconds>(PLANNING_SECONDS);
  const [opponentName, setOpponentName] = useState<string>('SENTINEL AI');
  const [lobbyStatus, setLobbyStatus] = useState<
    'IDLE' | 'CREATING' | 'WAITING' | 'JOINING'
  >('IDLE');
  const [roomCode, setRoomCode] = useState<string>('');
  const [lobbyError, setLobbyError] = useState<string | null>(null);

  // Tutorial Step State (0..6)
  const [tutorialStep, setTutorialStep] = useState<number>(0);

  // Authoritative / Displayed Game State
  const [gameState, setGameState] = useState<GameState>(() =>
    createInitialGameState()
  );
  const [displayAgents, setDisplayAgents] = useState<Agent[]>(
    () => createInitialGameState().agents
  );
  const [displayBriefcases, setDisplayBriefcases] = useState<Briefcase[]>(
    () => createInitialGameState().briefcases
  );
  const [displayTripwires, setDisplayTripwires] = useState<Tripwire[]>([]);
  const [activeEvents, setActiveEvents] = useState<StepEvent[]>([]);
  const [replayBanner, setReplayBanner] = useState<string | null>(null);

  // Planning Phase State
  const [orders, setOrders] = useState<TeamOrders>(() => createEmptyTeamOrders());
  const [stepCounts, setStepCounts] = useState<Record<AgentRole, number>>({
    GHOST: 0,
    TECH: 0,
    ENFORCER: 0,
  });
  const [selectedRole, setSelectedRole] = useState<AgentRole>('GHOST');
  const [targetingMode, setTargetingMode] = useState<'MOVE' | 'SCAN'>('MOVE');
  const [lockedIn, setLockedIn] = useState<boolean>(false);
  const [opponentLocked, setOpponentLocked] = useState<boolean>(false);
  const [timeLeft, setTimeLeft] = useState<number>(PLANNING_SECONDS);

  // UI & Comms State
  const [muted, setMuted] = useState<boolean>(false);
  const [rulesOpen, setRulesOpen] = useState<boolean>(false);
  const [hintOpen, setHintOpen] = useState<boolean>(false);
  const [hintReport, setHintReport] = useState<TacticalHintReport | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 900 : true
  );
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [unreadCount, setUnreadCount] = useState<number>(0);

  // Refs for PeerJS & Host Authority synchronization
  const peerRef = useRef<PeerInstance | null>(null);
  const connRef = useRef<PeerDataConnection | null>(null);
  const modeRef = useRef<MatchMode>(mode);
  const turnTimeRef = useRef<number>(turnTimeSeconds);
  const gameStateRef = useRef<GameState>(gameState);
  const ordersRef = useRef<TeamOrders>(orders);
  const lockedInRef = useRef<boolean>(lockedIn);
  const opponentOrdersRef = useRef<TeamOrders | null>(null);
  const isResolvingRef = useRef<boolean>(false);
  const replayTimersRef = useRef<number[]>([]);
  const sidebarOpenRef = useRef<boolean>(sidebarOpen);
  const codenameRef = useRef<string>(codename);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);
  useEffect(() => {
    turnTimeRef.current = turnTimeSeconds;
  }, [turnTimeSeconds]);
  useEffect(() => {
    gameStateRef.current = gameState;
  }, [gameState]);
  useEffect(() => {
    ordersRef.current = orders;
  }, [orders]);
  useEffect(() => {
    lockedInRef.current = lockedIn;
  }, [lockedIn]);
  useEffect(() => {
    sidebarOpenRef.current = sidebarOpen;
  }, [sidebarOpen]);
  useEffect(() => {
    codenameRef.current = codename;
  }, [codename]);

  const viewerTeam: Team = mode === 'GUEST' ? 'AMBER' : 'CYAN';
  const cyanName =
    mode === 'GUEST'
      ? opponentName
      : codename.trim().toUpperCase() || 'CYAN';
  const amberName =
    mode === 'GUEST'
      ? codename.trim().toUpperCase() || 'AMBER'
      : opponentName;

  const clearReplayTimers = useCallback(() => {
    replayTimersRef.current.forEach((id) => window.clearTimeout(id));
    replayTimersRef.current = [];
  }, []);

  const destroyPeer = useCallback(() => {
    try {
      connRef.current?.close();
    } catch {
      // ignore
    }
    try {
      peerRef.current?.destroy();
    } catch {
      // ignore
    }
    connRef.current = null;
    peerRef.current = null;
  }, []);

  useEffect(() => {
    return () => {
      clearReplayTimers();
      destroyPeer();
    };
  }, [clearReplayTimers, destroyPeer]);

  const sendNet = useCallback((msg: NetMessage) => {
    if (connRef.current && connRef.current.open) {
      connRef.current.send(msg);
    }
  }, []);

  const resetPlanningForState = useCallback(
    (nextState: GameState, team: Team, customTime?: number) => {
      const empty = createEmptyTeamOrders();
      setOrders(empty);
      ordersRef.current = empty;
      setStepCounts({ GHOST: 0, TECH: 0, ENFORCER: 0 });
      setTargetingMode('MOVE');
      setLockedIn(false);
      lockedInRef.current = false;
      setOpponentLocked(false);
      opponentOrdersRef.current = null;
      setTimeLeft(customTime ?? turnTimeRef.current);
      setActiveEvents([]);
      setReplayBanner(null);

      // Auto-select first alive friendly agent
      const firstAlive = nextState.agents.find(
        (a) => a.team === team && a.alive
      );
      if (firstAlive) {
        setSelectedRole(firstAlive.role);
      }
    },
    []
  );

  // Trigger audio cues matching a set of StepEvents
  const playEventsAudio = useCallback((events: StepEvent[]) => {
    if (events.some((e) => e.type === 'BRIEFCASE_EXTRACT')) {
      audio.playExtract();
    } else if (events.some((e) => e.type === 'TRIPWIRE_TRIGGER')) {
      audio.playTripwire();
    } else if (events.some((e) => e.type === 'COLLISION_ELIM')) {
      audio.playCollision();
    } else if (events.some((e) => e.type === 'COLLISION_BOUNCE')) {
      audio.playBounce();
    } else if (
      events.some(
        (e) => e.type === 'BRIEFCASE_HACK' || e.type === 'BRIEFCASE_PICKUP'
      )
    ) {
      audio.playHack();
    }
    if (events.some((e) => e.type === 'RADAR_SCAN')) {
      audio.playRadarPing();
    }
  }, []);

  // Plays animated 3-step simultaneous replay smoothly, then commits nextState
  const playReplaySequence = useCallback(
    (steps: ReplayStep[], finalState: GameState, team: Team) => {
      clearReplayTimers();
      isResolvingRef.current = true;
      setGameState((prev) => ({ ...prev, phase: 'RESOLVING' }));
      setTargetingMode('MOVE');

      const STEP_DURATION_MS = 1280;

      steps.forEach((step, idx) => {
        const baseDelay = idx * STEP_DURATION_MS;

        // Phase A: Step start (TRAP placements)
        const t0 = window.setTimeout(() => {
          setReplayBanner(`EXECUTING STEP ${step.stepIndex + 1} / 3`);
          setDisplayAgents(step.startAgents);
          setDisplayTripwires(step.startTripwires);
          const sub0Events = step.events.filter((e) => e.subTick === 0);
          setActiveEvents(sub0Events);
          if (sub0Events.length > 0) audio.playClick();
        }, baseDelay);

        // Phase B: Sub-tick 1 (1-tile moves + Ghost first half-step + collisions/tripwires)
        const t1 = window.setTimeout(() => {
          setDisplayAgents(step.midAgents);
          setDisplayBriefcases(step.midBriefcases);
          setDisplayTripwires(step.midTripwires);
          const sub1Events = step.events.filter((e) => e.subTick === 1);
          setActiveEvents(sub1Events);
          playEventsAudio(sub1Events);
        }, baseDelay + 180);

        // Phase C: Sub-tick 2 (Ghost second half-step + Remote Hacks + Radar Scans)
        const t2 = window.setTimeout(() => {
          setDisplayAgents(step.endAgents);
          setDisplayBriefcases(step.endBriefcases);
          setDisplayTripwires(step.endTripwires);
          const sub2Events = step.events.filter((e) => e.subTick === 2);
          setActiveEvents(sub2Events);
          playEventsAudio(sub2Events);

          // Append step's live tactical logs & updated scores mid-replay
          setGameState((prev) => ({
            ...prev,
            scores: step.scoresAfter,
            eliminations: step.elimsAfter,
            logs: [...prev.logs, ...step.logs].slice(-60),
          }));
        }, baseDelay + 620);

        replayTimersRef.current.push(t0, t1, t2);
      });

      // Commit authoritative final state after replay finishes
      const tEnd = window.setTimeout(() => {
        isResolvingRef.current = false;
        setGameState(finalState);
        gameStateRef.current = finalState;
        setDisplayAgents(finalState.agents);
        setDisplayBriefcases(finalState.briefcases);
        setDisplayTripwires(finalState.tripwires);
        setActiveEvents([]);
        setReplayBanner(null);

        if (modeRef.current === 'TUTORIAL') {
          // Advance Tutorial from Lesson 6 (Lock In) to Lesson 7 (Training Complete!)
          setTutorialStep((prev) => (prev === 5 ? 6 : prev));
        }

        if (finalState.phase === 'PLANNING') {
          resetPlanningForState(finalState, team);
        } else if (finalState.phase === 'GAME_OVER') {
          audio.playExtract();
        }
      }, steps.length * STEP_DURATION_MS + 320);

      replayTimersRef.current.push(tEnd);
    },
    [clearReplayTimers, playEventsAudio, resetPlanningForState]
  );

  // Authoritative Round Trigger (Host, Solo AI, or Tutorial)
  const triggerAuthoritativeResolution = useCallback(() => {
    if (isResolvingRef.current) return;
    const currentState = gameStateRef.current;
    if (currentState.phase !== 'PLANNING') return;

    const cyanOrders = ordersRef.current;
    const amberOrders =
      modeRef.current === 'SOLO_AI' || modeRef.current === 'TUTORIAL'
        ? opponentOrdersRef.current ?? computeAiOrders(currentState, 'AMBER')
        : opponentOrdersRef.current ?? createEmptyTeamOrders();

    const { nextState, replaySteps } = resolveRound(
      currentState,
      cyanOrders,
      amberOrders
    );

    // If online Host, send Fog-of-War sanitized replay & state to Guest (AMBER)
    if (modeRef.current === 'HOST') {
      const guestReplay = sanitizeReplayForTeam(replaySteps, 'AMBER');
      const guestNextState = sanitizeStateForTeam(nextState, 'AMBER');
      sendNet({
        type: 'RESOLUTION_DATA',
        round: currentState.round,
        replaySteps: guestReplay,
        nextState: guestNextState,
      });
    }

    const hostReplay = sanitizeReplayForTeam(replaySteps, 'CYAN');
    playReplaySequence(hostReplay, nextState, 'CYAN');
  }, [playReplaySequence, sendNet]);

  // Solo AI / Tutorial automatic planning during each Planning round
  useEffect(() => {
    if (screen !== 'MATCH') return;
    if (mode !== 'SOLO_AI' && mode !== 'TUTORIAL') return;
    if (gameState.phase !== 'PLANNING') return;

    const timer = window.setTimeout(() => {
      if (gameStateRef.current.phase !== 'PLANNING') return;
      opponentOrdersRef.current = computeAiOrders(gameStateRef.current, 'AMBER');
      setOpponentLocked(true);
      if (lockedInRef.current) {
        triggerAuthoritativeResolution();
      }
    }, 650);

    return () => window.clearTimeout(timer);
  }, [screen, mode, gameState.round, gameState.phase, triggerAuthoritativeResolution]);

  // Host-Synced Planning Countdown Clock (Host & Solo AI drive the clock; paused in Tutorial or while reading Solo Hint)
  useEffect(() => {
    if (screen !== 'MATCH') return;
    if (mode === 'GUEST' || mode === 'TUTORIAL') return;
    if (mode === 'SOLO_AI' && (hintOpen || rulesOpen)) return;
    if (gameState.phase !== 'PLANNING') return;

    const interval = window.setInterval(() => {
      if (isResolvingRef.current || gameStateRef.current.phase !== 'PLANNING') {
        return;
      }
      setTimeLeft((prev) => {
        const next = Math.max(0, prev - 1);
        if (modeRef.current === 'HOST') {
          sendNet({
            type: 'TIMER_SYNC',
            timeLeft: next,
            round: gameStateRef.current.round,
          });
        }
        if (next > 0 && next <= 5) {
          audio.playTimerTick();
        }
        if (next === 0) {
          window.setTimeout(() => triggerAuthoritativeResolution(), 50);
        }
        return next;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [
    screen,
    mode,
    hintOpen,
    rulesOpen,
    gameState.phase,
    gameState.round,
    sendNet,
    triggerAuthoritativeResolution,
  ]);

  // Incoming PeerJS Network Message Handler
  const handleNetMessage = useCallback(
    (raw: unknown) => {
      const msg = raw as NetMessage;
      if (!msg || typeof msg !== 'object' || !('type' in msg)) return;

      switch (msg.type) {
        case 'HELLO': {
          // Host receives Guest codename -> Initialize match and broadcast MATCH_START
          if (modeRef.current !== 'HOST') return;
          const guestName = msg.codename.trim().toUpperCase() || 'AMBER';
          const configuredTurn = turnTimeRef.current;
          setOpponentName(guestName);
          const fresh = createInitialGameState();
          setGameState(fresh);
          gameStateRef.current = fresh;
          setDisplayAgents(fresh.agents);
          setDisplayBriefcases(fresh.briefcases);
          setDisplayTripwires(fresh.tripwires);
          resetPlanningForState(fresh, 'CYAN', configuredTurn);
          setMessages([
            {
              id: `sys-${Date.now()}`,
              sender: 'COMMS',
              team: 'SYSTEM',
              text: `Encrypted WebRTC channel linked with ${guestName} (${configuredTurn}s turns).`,
              timestamp: formatTimeNow(),
            },
          ]);
          setScreen('MATCH');
          setLobbyStatus('IDLE');
          audio.playLockIn();

          sendNet({
            type: 'MATCH_START',
            hostCodename: codenameRef.current.trim().toUpperCase() || 'CYAN',
            guestCodename: guestName,
            state: sanitizeStateForTeam(fresh, 'AMBER'),
            timeLeft: configuredTurn,
            turnTimeSeconds: configuredTurn,
          });
          break;
        }

        case 'MATCH_START': {
          // Guest receives authoritative match start & configured turn time from Host
          setOpponentName(msg.hostCodename);
          const matchTurnTime = msg.turnTimeSeconds || msg.timeLeft || PLANNING_SECONDS;
          turnTimeRef.current = matchTurnTime;
          setGameState(msg.state);
          gameStateRef.current = msg.state;
          setDisplayAgents(msg.state.agents);
          setDisplayBriefcases(msg.state.briefcases);
          setDisplayTripwires(msg.state.tripwires);
          resetPlanningForState(msg.state, 'AMBER', msg.timeLeft);
          setMessages([
            {
              id: `sys-${Date.now()}`,
              sender: 'COMMS',
              team: 'SYSTEM',
              text: `Encrypted WebRTC channel linked with ${msg.hostCodename} (${matchTurnTime}s turns).`,
              timestamp: formatTimeNow(),
            },
          ]);
          setScreen('MATCH');
          setLobbyStatus('IDLE');
          audio.playLockIn();
          break;
        }

        case 'TIMER_SYNC': {
          if (modeRef.current !== 'GUEST') return;
          setTimeLeft(msg.timeLeft);
          if (msg.timeLeft > 0 && msg.timeLeft <= 5) {
            audio.playTimerTick();
          }
          break;
        }

        case 'OPPONENT_LOCKED': {
          setOpponentLocked(true);
          break;
        }

        case 'LOCK_IN': {
          if (modeRef.current !== 'HOST') return;
          if (msg.round !== gameStateRef.current.round) return;
          opponentOrdersRef.current = msg.orders;
          setOpponentLocked(true);
          if (lockedInRef.current) {
            triggerAuthoritativeResolution();
          }
          break;
        }

        case 'RESOLUTION_DATA': {
          if (modeRef.current !== 'GUEST') return;
          playReplaySequence(msg.replaySteps, msg.nextState, 'AMBER');
          break;
        }

        case 'CHAT_MSG': {
          setMessages((prev) => [...prev, msg.message].slice(-80));
          audio.playChat();
          if (!sidebarOpenRef.current) {
            setUnreadCount((c) => c + 1);
          }
          break;
        }

        case 'REMATCH_REQ': {
          if (modeRef.current === 'HOST') {
            const configuredTurn = turnTimeRef.current;
            const fresh = createInitialGameState();
            setGameState(fresh);
            gameStateRef.current = fresh;
            setDisplayAgents(fresh.agents);
            setDisplayBriefcases(fresh.briefcases);
            setDisplayTripwires(fresh.tripwires);
            resetPlanningForState(fresh, 'CYAN', configuredTurn);
            sendNet({
              type: 'MATCH_START',
              hostCodename: codenameRef.current.trim().toUpperCase() || 'CYAN',
              guestCodename: opponentName,
              state: sanitizeStateForTeam(fresh, 'AMBER'),
              timeLeft: configuredTurn,
              turnTimeSeconds: configuredTurn,
            });
          }
          break;
        }
      }
    },
    [
      opponentName,
      playReplaySequence,
      resetPlanningForState,
      sendNet,
      triggerAuthoritativeResolution,
    ]
  );

  // Wire up a PeerDataConnection
  const attachConnection = useCallback(
    (conn: PeerDataConnection, asRole: 'HOST' | 'GUEST') => {
      connRef.current = conn;
      conn.on('data', (data) => handleNetMessage(data));
      conn.on('open', () => {
        if (asRole === 'GUEST') {
          conn.send({
            type: 'HELLO',
            codename: codenameRef.current.trim().toUpperCase() || 'AMBER',
          } satisfies NetMessage);
        }
      });
      conn.on('close', () => {
        setGameState((prev) => ({
          ...prev,
          logs: [
            ...prev.logs,
            makeLog(prev.round, 'PEER CONNECTION CLOSED BY OPPONENT', 'danger', 'BOTH'),
          ],
        }));
      });
      conn.on('error', () => {
        setLobbyError('Connection interrupted. Please check the room code and retry.');
        setLobbyStatus('IDLE');
      });
    },
    [handleNetMessage]
  );

  // --- Lobby Actions ---

  const handleCreateOperation = async () => {
    setLobbyError(null);
    setLobbyStatus('CREATING');
    destroyPeer();

    try {
      await waitForPeerJS();
      const code = generateRoomCode();
      const peerId = toPeerId(code);
      const peer = createPeer(peerId);
      peerRef.current = peer;
      setMode('HOST');
      modeRef.current = 'HOST';

      peer.on('open', () => {
        setRoomCode(code);
        setLobbyStatus('WAITING');
      });

      peer.on('connection', (incoming) => {
        const conn = incoming as PeerDataConnection;
        attachConnection(conn, 'HOST');
      });

      peer.on('error', (err) => {
        const e = err as { type?: string; message?: string };
        if (e?.type === 'unavailable-id') {
          setLobbyError('Room ID collision — please click CREATE OPERATION again.');
        } else {
          setLobbyError(
            e?.message || 'Unable to connect to PeerJS signaling server.'
          );
        }
        setLobbyStatus('IDLE');
        destroyPeer();
      });
    } catch (err) {
      setLobbyError(
        err instanceof Error ? err.message : 'Failed to initialize PeerJS.'
      );
      setLobbyStatus('IDLE');
    }
  };

  const handleJoinOperation = async (code: string) => {
    setLobbyError(null);
    setLobbyStatus('JOINING');
    destroyPeer();

    try {
      await waitForPeerJS();
      const targetId = toPeerId(code);
      const peer = createPeer();
      peerRef.current = peer;
      setMode('GUEST');
      modeRef.current = 'GUEST';
      setRoomCode(code);

      peer.on('open', () => {
        const conn = peer.connect(targetId, { reliable: true });
        attachConnection(conn, 'GUEST');
      });

      peer.on('error', (err) => {
        const e = err as { type?: string; message?: string };
        if (e?.type === 'peer-unavailable') {
          setLobbyError(`Operation "${code}" not found. Verify the 4-letter code.`);
        } else {
          setLobbyError(e?.message || 'Failed to join operation.');
        }
        setLobbyStatus('IDLE');
        destroyPeer();
      });
    } catch (err) {
      setLobbyError(
        err instanceof Error ? err.message : 'Failed to initialize PeerJS.'
      );
      setLobbyStatus('IDLE');
    }
  };

  const handleCancelLobby = () => {
    destroyPeer();
    setLobbyStatus('IDLE');
    setRoomCode('');
    setLobbyError(null);
  };

  const handleStartSoloAi = () => {
    destroyPeer();
    clearReplayTimers();
    setLobbyError(null);
    setMode('SOLO_AI');
    modeRef.current = 'SOLO_AI';
    setOpponentName('SENTINEL AI');
    const fresh = createInitialGameState();
    setGameState(fresh);
    gameStateRef.current = fresh;
    setDisplayAgents(fresh.agents);
    setDisplayBriefcases(fresh.briefcases);
    setDisplayTripwires(fresh.tripwires);
    resetPlanningForState(fresh, 'CYAN', turnTimeRef.current);
    setMessages([
      {
        id: `sys-${Date.now()}`,
        sender: 'SENTINEL AI',
        team: 'AMBER',
        text: `Solo tactical simulation live (${turnTimeRef.current}s turns). Queue 3 steps per agent and lock in.`,
        timestamp: formatTimeNow(),
      },
    ]);
    setScreen('MATCH');
    audio.playLockIn();
  };

  const handleStartTutorial = () => {
    destroyPeer();
    clearReplayTimers();
    setLobbyError(null);
    setMode('TUTORIAL');
    modeRef.current = 'TUTORIAL';
    setOpponentName('TRAINING DRONE');
    setTutorialStep(0);
    const fresh = createInitialGameState();
    setGameState(fresh);
    gameStateRef.current = fresh;
    setDisplayAgents(fresh.agents);
    setDisplayBriefcases(fresh.briefcases);
    setDisplayTripwires(fresh.tripwires);
    resetPlanningForState(fresh, 'CYAN', turnTimeRef.current);
    setSelectedRole('GHOST');
    setScreen('MATCH');
    audio.playClick();
  };

  const handleTutorialNext = () => {
    audio.playClick();
    setTutorialStep((prev) => {
      const next = Math.min(6, prev + 1);
      if (next === 2) {
        setSelectedRole('GHOST');
        setTargetingMode('MOVE');
      } else if (next === 3) {
        setSelectedRole('ENFORCER');
        setTargetingMode('MOVE');
      } else if (next === 4) {
        setSelectedRole('ENFORCER');
        setTargetingMode('MOVE');
      } else if (next === 5) {
        setTargetingMode('MOVE');
      }
      return next;
    });
  };

  const handleTutorialPrev = () => {
    audio.playClick();
    setTutorialStep((prev) => {
      const next = Math.max(0, prev - 1);
      if (next === 2) setSelectedRole('GHOST');
      if (next === 3) setSelectedRole('ENFORCER');
      if (next === 4) setSelectedRole('ENFORCER');
      setTargetingMode('MOVE');
      return next;
    });
  };

  const handleLeaveMatch = () => {
    clearReplayTimers();
    destroyPeer();
    setHintOpen(false);
    setHintReport(null);
    setScreen('LOBBY');
    setLobbyStatus('IDLE');
    setRoomCode('');
    setLobbyError(null);
    setUnreadCount(0);
  };

  const handleOpenHint = () => {
    if (mode !== 'SOLO_AI') return;
    audio.playClick();
    setHintReport(generateTacticalHint(gameStateRef.current, 'CYAN'));
    setHintOpen(true);
  };

  const handleApplyAgentHint = (role: AgentRole) => {
    if (!hintReport || gameState.phase !== 'PLANNING' || lockedIn) return;
    const rec = hintReport.recommendedOrders[role];
    setOrders((prev) => {
      const next = {
        ...prev,
        [role]: rec.map((a) => ({
          ...a,
          ...(a.to ? { to: { ...a.to } } : {}),
          ...(a.via ? { via: { ...a.via } } : {}),
          ...(a.target ? { target: { ...a.target } } : {}),
        })) as TeamOrders[AgentRole],
      };
      ordersRef.current = next;
      return next;
    });
    setStepCounts((prev) => ({
      ...prev,
      [role]: hintReport.recommendedStepCounts[role],
    }));
    setSelectedRole(role);
    setTargetingMode('MOVE');
    setHintOpen(false);
    audio.playClick();
  };

  const handleApplyAllHints = () => {
    if (!hintReport || gameState.phase !== 'PLANNING' || lockedIn) return;
    const cloneRole = (role: AgentRole) =>
      hintReport.recommendedOrders[role].map((a) => ({
        ...a,
        ...(a.to ? { to: { ...a.to } } : {}),
        ...(a.via ? { via: { ...a.via } } : {}),
        ...(a.target ? { target: { ...a.target } } : {}),
      })) as TeamOrders[AgentRole];

    const next: TeamOrders = {
      GHOST: cloneRole('GHOST'),
      TECH: cloneRole('TECH'),
      ENFORCER: cloneRole('ENFORCER'),
    };
    setOrders(next);
    ordersRef.current = next;
    setStepCounts({ ...hintReport.recommendedStepCounts });
    setTargetingMode('MOVE');
    setHintOpen(false);
    audio.playHack();
  };

  const handleRematch = () => {
    clearReplayTimers();
    if (mode === 'SOLO_AI') {
      handleStartSoloAi();
      return;
    }
    if (mode === 'TUTORIAL') {
      handleStartTutorial();
      return;
    }
    if (mode === 'HOST') {
      const configuredTurn = turnTimeRef.current;
      const fresh = createInitialGameState();
      setGameState(fresh);
      gameStateRef.current = fresh;
      setDisplayAgents(fresh.agents);
      setDisplayBriefcases(fresh.briefcases);
      setDisplayTripwires(fresh.tripwires);
      resetPlanningForState(fresh, 'CYAN', configuredTurn);
      sendNet({
        type: 'MATCH_START',
        hostCodename: codename.trim().toUpperCase() || 'CYAN',
        guestCodename: opponentName,
        state: sanitizeStateForTeam(fresh, 'AMBER'),
        timeLeft: configuredTurn,
        turnTimeSeconds: configuredTurn,
      });
      audio.playLockIn();
    } else {
      sendNet({ type: 'REMATCH_REQ' });
    }
  };

  // --- Planning Interaction Handlers ---

  const handleSelectRole = (role: AgentRole) => {
    audio.playClick();
    setSelectedRole(role);
    setTargetingMode('MOVE');
  };

  const queueActionForSelected = useCallback(
    (action: TeamOrders[AgentRole][number]) => {
      const idx = stepCounts[selectedRole];
      if (idx >= 3 || gameState.phase !== 'PLANNING' || lockedIn) return;

      setOrders((prev) => {
        const updatedRole = [...prev[selectedRole]] as TeamOrders[AgentRole];
        updatedRole[idx] = action;
        const next = { ...prev, [selectedRole]: updatedRole };
        ordersRef.current = next;
        return next;
      });
      setStepCounts((prev) => ({ ...prev, [selectedRole]: idx + 1 }));
      setTargetingMode('MOVE');
      audio.playClick();
    },
    [stepCounts, selectedRole, gameState.phase, lockedIn]
  );

  const handleTapTile = (pos: Pos) => {
    if (gameState.phase !== 'PLANNING' || lockedIn) return;
    const agent = displayAgents.find(
      (a) => a.team === viewerTeam && a.role === selectedRole && a.alive
    );
    if (!agent) return;

    const count = stepCounts[selectedRole];
    if (count >= 3) return;

    // 1. Dog Handler 3x3 Sniff targeting
    if (targetingMode === 'SCAN' && selectedRole === 'ENFORCER') {
      queueActionForSelected({ type: 'SCAN', target: pos });
      return;
    }

    const plannedOrigin = getPlannedPosition(agent.pos, orders[selectedRole], count);

    // 2. Tech direct tap on adjacent uncarried briefcase -> Remote HACK!
    if (selectedRole === 'TECH') {
      const alreadyHacked = orders.TECH.slice(0, count).some(
        (o) => o.type === 'HACK'
      );
      if (!agent.carryingBriefcaseId && !alreadyHacked) {
        const adjBc = displayBriefcases.find(
          (b) =>
            !b.extractedBy &&
            !b.carrierId &&
            samePos(b.pos, pos) &&
            manhattan(plannedOrigin, b.pos) === 1
        );
        if (adjBc) {
          queueActionForSelected({ type: 'HACK', target: { ...adjBc.pos } });
          return;
        }
      }
    }

    // 3. Normal MOVE onto reachable tile
    const reachable = getReachableTiles(plannedOrigin, selectedRole);
    const match = reachable.find((r) => samePos(r.to, pos));
    if (match) {
      queueActionForSelected({
        type: 'MOVE',
        to: { ...match.to },
        ...(match.via ? { via: { ...match.via } } : {}),
      });
    }
  };

  const handleQueueWait = () => {
    queueActionForSelected({ type: 'WAIT' });
  };

  const handleToggleScanMode = () => {
    audio.playClick();
    setTargetingMode((prev) => (prev === 'SCAN' ? 'MOVE' : 'SCAN'));
  };

  const handleQueueHack = () => {
    const agent = displayAgents.find(
      (a) => a.team === viewerTeam && a.role === 'TECH' && a.alive
    );
    if (!agent) return;
    const count = stepCounts.TECH;
    if (count >= 3) return;
    const plannedOrigin = getPlannedPosition(agent.pos, orders.TECH, count);
    const adjBc = displayBriefcases.find(
      (b) =>
        !b.extractedBy &&
        !b.carrierId &&
        manhattan(plannedOrigin, b.pos) === 1
    );
    if (adjBc) {
      queueActionForSelected({ type: 'HACK', target: { ...adjBc.pos } });
    }
  };

  const handleQueueTrap = () => {
    queueActionForSelected({ type: 'TRAP' });
  };

  const handleUndoStep = () => {
    const count = stepCounts[selectedRole];
    if (count <= 0 || gameState.phase !== 'PLANNING' || lockedIn) return;
    const newCount = count - 1;
    setOrders((prev) => {
      const updated = [...prev[selectedRole]] as TeamOrders[AgentRole];
      updated[newCount] = { type: 'WAIT' };
      const next = { ...prev, [selectedRole]: updated };
      ordersRef.current = next;
      return next;
    });
    setStepCounts((prev) => ({ ...prev, [selectedRole]: newCount }));
    setTargetingMode('MOVE');
    audio.playClick();
  };

  const handleClearAgent = () => {
    if (gameState.phase !== 'PLANNING' || lockedIn) return;
    setOrders((prev) => {
      const next = {
        ...prev,
        [selectedRole]: [
          { type: 'WAIT' },
          { type: 'WAIT' },
          { type: 'WAIT' },
        ] as TeamOrders[AgentRole],
      };
      ordersRef.current = next;
      return next;
    });
    setStepCounts((prev) => ({ ...prev, [selectedRole]: 0 }));
    setTargetingMode('MOVE');
    audio.playClick();
  };

  const handleLockIn = () => {
    if (gameState.phase !== 'PLANNING' || lockedIn) return;
    setLockedIn(true);
    lockedInRef.current = true;
    setTargetingMode('MOVE');
    audio.playLockIn();

    if (mode === 'SOLO_AI' || mode === 'TUTORIAL') {
      if (!opponentOrdersRef.current) {
        opponentOrdersRef.current = computeAiOrders(gameStateRef.current, 'AMBER');
      }
      triggerAuthoritativeResolution();
    } else if (mode === 'HOST') {
      sendNet({ type: 'OPPONENT_LOCKED', round: gameState.round });
      if (opponentOrdersRef.current) {
        triggerAuthoritativeResolution();
      }
    } else {
      sendNet({
        type: 'LOCK_IN',
        round: gameState.round,
        orders: ordersRef.current,
      });
    }
  };

  // --- Chat & Utility Handlers ---

  const handleSendMessage = (text: string) => {
    const myName =
      codename.trim().toUpperCase() || (viewerTeam === 'CYAN' ? 'CYAN' : 'AMBER');
    const msg: ChatMessage = {
      id: `chat-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      sender: myName,
      team: viewerTeam,
      text,
      timestamp: formatTimeNow(),
    };
    setMessages((prev) => [...prev, msg].slice(-80));

    if (mode === 'HOST' || mode === 'GUEST') {
      sendNet({ type: 'CHAT_MSG', message: msg });
    } else {
      window.setTimeout(() => {
        const reply: ChatMessage = {
          id: `chat-ai-${Date.now()}`,
          sender: 'SENTINEL AI',
          team: 'AMBER',
          text: AI_CHAT_REPLIES[Math.floor(Math.random() * AI_CHAT_REPLIES.length)],
          timestamp: formatTimeNow(),
        };
        setMessages((prev) => [...prev, reply].slice(-80));
        audio.playChat();
      }, 650);
    }
  };

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    audio.setMuted(next);
    if (!next) audio.playClick();
  };

  const handleToggleSidebar = () => {
    setSidebarOpen((prev) => {
      const next = !prev;
      if (next) setUnreadCount(0);
      return next;
    });
  };

  const visibleLogs = useMemo(
    () =>
      gameState.logs.filter(
        (l) => l.audience === 'BOTH' || l.audience === viewerTeam
      ),
    [gameState.logs, viewerTeam]
  );

  const handlerSniffQueued = useMemo(
    () => orders.ENFORCER.slice(0, stepCounts.ENFORCER).some((o) => o.type === 'SCAN'),
    [orders.ENFORCER, stepCounts.ENFORCER]
  );

  const enforcerTrapQueued = useMemo(
    () => orders.ENFORCER.slice(0, stepCounts.ENFORCER).some((o) => o.type === 'TRAP'),
    [orders.ENFORCER, stepCounts.ENFORCER]
  );

  // --- Render Lobby ---
  if (screen === 'LOBBY') {
    return (
      <>
        <LobbyScreen
          codename={codename}
          onChangeCodename={setCodename}
          turnTimeSeconds={turnTimeSeconds}
          onChangeTurnTime={setTurnTimeSeconds}
          lobbyStatus={lobbyStatus}
          roomCode={roomCode}
          errorMsg={lobbyError}
          onCreateOperation={handleCreateOperation}
          onJoinOperation={handleJoinOperation}
          onCancelLobby={handleCancelLobby}
          onStartSoloAi={handleStartSoloAi}
          onStartTutorial={handleStartTutorial}
          onOpenHelp={() => setRulesOpen(true)}
        />
        <RulesModal
          open={rulesOpen}
          onClose={() => setRulesOpen(false)}
          onStartTutorial={handleStartTutorial}
        />
      </>
    );
  }

  const winnerReasonText =
    gameState.winner?.reason === 'EXTRACTION'
      ? 'Extracted 2 Encrypted Briefcases'
      : gameState.winner?.reason === 'ROUND_LIMIT_SCORE'
        ? 'Most Briefcases Extracted After 12 Rounds'
        : gameState.winner?.reason === 'ROUND_LIMIT_ELIMS'
          ? 'Tiebreaker Victory by Total Eliminations'
          : 'Sudden-Death Extraction Victory';

  const isTutorial = mode === 'TUTORIAL';

  // --- Render Active Tactical Match / Interactive Tutorial ---
  return (
    <div className="blueprint-bg h-dvh w-screen overflow-hidden flex flex-col md:flex-row text-slate-100">
      {/* Main Left/Center Tactical Viewport (~72% when sidebar open) */}
      <div className="flex-1 min-w-0 min-h-0 h-full flex flex-col">
        {/* Slim Top Utility Strip (single-line controls, >= 48px touch targets) */}
        <header className="shrink-0 h-[60px] border-b border-slate-800/90 bg-[#0A1222]/95 px-3 sm:px-4 flex items-center justify-between gap-3">
          {/* Brand + Agency Identity */}
          <div className="flex items-center gap-3 min-w-0">
            <span className="font-display text-2xl font-bold tracking-[0.14em] text-slate-50 whitespace-nowrap shrink-0">
              DEAD DROP
            </span>
            <span className="text-slate-700 hidden sm:inline" aria-hidden="true">
              /
            </span>
            {isTutorial ? (
              <span className="font-mono-tech text-xs font-semibold text-emerald-300 whitespace-nowrap truncate">
                INTERACTIVE TUTORIAL · NO TIMER
              </span>
            ) : (
              <span
                className={`font-mono-tech text-xs font-semibold whitespace-nowrap truncate ${
                  viewerTeam === 'CYAN' ? 'text-cyan-300' : 'text-amber-300'
                }`}
              >
                {viewerTeam === 'CYAN' ? `${cyanName} · CYAN` : `${amberName} · AMBER`}
              </span>
            )}
            {roomCode && mode !== 'SOLO_AI' && !isTutorial && (
              <span className="hidden lg:inline font-mono-tech text-xs text-slate-500 whitespace-nowrap">
                · ROOM {roomCode}
              </span>
            )}
          </div>

          {/* Functional Utility Controls (all >= 48x48 touch targets) */}
          <div className="flex items-center gap-1.5 shrink-0">
            {mode === 'SOLO_AI' && gameState.phase !== 'GAME_OVER' && (
              <button
                type="button"
                onClick={handleOpenHint}
                disabled={gameState.phase !== 'PLANNING'}
                className="min-w-[48px] min-h-[48px] px-3 rounded-md border border-amber-400/50 bg-amber-500/15 hover:bg-amber-500/25 disabled:opacity-40 disabled:pointer-events-none text-amber-200 font-mono-tech text-xs font-bold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                aria-label="Get tactical hint for current situation"
                title="Solo vs AI tactical hint"
              >
                <Lightbulb className="w-4 h-4 text-amber-300" />
                <span>HINT</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setRulesOpen(true)}
              className="min-w-[48px] min-h-[48px] px-3 rounded-md border border-slate-700 hover:border-cyan-400/60 bg-slate-900/80 text-slate-200 hover:text-cyan-200 font-mono-tech text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
              aria-label="Open beginner help guide"
              title="Beginner help & rules"
            >
              <HelpCircle className="w-4 h-4 text-cyan-300" />
              <span>HELP</span>
            </button>

            <button
              type="button"
              onClick={handleToggleMute}
              className="min-w-[48px] min-h-[48px] rounded-md border border-slate-800 hover:border-slate-600 bg-slate-900/70 text-slate-300 hover:text-slate-100 flex items-center justify-center transition-colors"
              aria-label={muted ? 'Unmute audio' : 'Mute audio'}
              title={muted ? 'Unmute audio' : 'Mute audio'}
            >
              {muted ? (
                <VolumeX className="w-4 h-4 text-slate-500" />
              ) : (
                <Volume2 className="w-4 h-4 text-cyan-300" />
              )}
            </button>

            {!isTutorial && (
              <button
                type="button"
                onClick={handleToggleSidebar}
                className={`relative min-w-[48px] min-h-[48px] px-3 rounded-md border flex items-center justify-center gap-1.5 font-mono-tech text-xs font-semibold transition-colors whitespace-nowrap ${
                  sidebarOpen
                    ? 'border-cyan-500/40 bg-cyan-500/15 text-cyan-200'
                    : 'border-slate-800 hover:border-slate-600 bg-slate-900/70 text-slate-300'
                }`}
                aria-label="Toggle encrypted comms sidebar"
                title="Toggle comms sidebar"
              >
                <MessageSquare className="w-4 h-4" />
                <span className="hidden sm:inline">COMMS</span>
                {!sidebarOpen && unreadCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-[20px] px-1 rounded-full bg-amber-500 text-slate-950 font-mono-tech text-[10px] font-bold flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>
            )}

            <button
              type="button"
              onClick={handleLeaveMatch}
              className="min-w-[48px] min-h-[48px] rounded-md border border-slate-800 hover:border-rose-500/50 bg-slate-900/70 text-slate-400 hover:text-rose-300 flex items-center justify-center transition-colors"
              aria-label="Leave operation"
              title="Return to lobby"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Always-Visible Briefcase Scoreboard Strip */}
        {!isTutorial && (
          <div
            aria-label="Match scoreboard"
            className="shrink-0 border-b border-slate-800/80 bg-[#080F1E]/95 px-3 sm:px-4 py-1.5 flex items-center justify-between gap-2 text-xs font-mono-tech"
          >
            {/* Cyan Score */}
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
              <span className="font-bold text-cyan-300 truncate max-w-[90px] sm:max-w-[140px]">
                {cyanName}
                {viewerTeam === 'CYAN' ? ' (YOU)' : ''}
              </span>
              <div
                className="flex items-center gap-1"
                title={`Cyan extracted ${gameState.scores.CYAN} of 2 briefcases`}
              >
                {[0, 1].map((slot) => (
                  <BriefcaseGlyph
                    key={`c-slot-${slot}`}
                    size={16}
                    className={
                      slot < gameState.scores.CYAN
                        ? 'text-cyan-300'
                        : 'text-slate-700'
                    }
                  />
                ))}
                <span className="font-bold text-cyan-200 ml-0.5">
                  {gameState.scores.CYAN}/2
                </span>
              </div>
              <span className="hidden sm:inline text-slate-500 text-[11px]">
                · {gameState.eliminations.CYAN} ELIM
              </span>
            </div>

            {/* Centre Round & Countdown */}
            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              <span className="text-slate-400 text-[11px] sm:text-xs">
                {gameState.suddenDeath
                  ? 'SUDDEN DEATH'
                  : `RD ${String(gameState.round).padStart(2, '0')}/${gameState.maxRounds}`}
              </span>
              <span className="text-slate-700" aria-hidden="true">
                ·
              </span>
              <span
                className={`font-bold text-sm ${
                  gameState.phase !== 'PLANNING'
                    ? 'text-slate-400'
                    : timeLeft <= 5
                      ? 'text-rose-400'
                      : timeLeft <= 10
                        ? 'text-amber-300'
                        : 'text-slate-100'
                }`}
              >
                {gameState.phase === 'PLANNING'
                  ? `${String(timeLeft).padStart(2, '0')}s`
                  : 'EXEC'}
              </span>
            </div>

            {/* Amber Score */}
            <div className="flex items-center gap-2 sm:gap-3 min-w-0 justify-end">
              <span className="hidden sm:inline text-slate-500 text-[11px]">
                {gameState.eliminations.AMBER} ELIM ·
              </span>
              <div
                className="flex items-center gap-1"
                title={`Amber extracted ${gameState.scores.AMBER} of 2 briefcases`}
              >
                <span className="font-bold text-amber-200 mr-0.5">
                  {gameState.scores.AMBER}/2
                </span>
                {[0, 1].map((slot) => (
                  <BriefcaseGlyph
                    key={`a-slot-${slot}`}
                    size={16}
                    className={
                      slot < gameState.scores.AMBER
                        ? 'text-amber-300'
                        : 'text-slate-700'
                    }
                  />
                ))}
              </div>
              <span className="font-bold text-amber-300 truncate max-w-[90px] sm:max-w-[140px]">
                {amberName}
                {viewerTeam === 'AMBER' ? ' (YOU)' : ''}
              </span>
            </div>
          </div>
        )}

        {/* Center 7x7 Blueprint Grid Stage */}
        <main className="flex-1 min-h-0 flex items-center justify-center overflow-hidden">
          <TacticalBoard
            viewerTeam={viewerTeam}
            phase={gameState.phase}
            agents={displayAgents}
            briefcases={displayBriefcases}
            tripwires={displayTripwires}
            orders={orders}
            stepCounts={stepCounts}
            selectedRole={selectedRole}
            targetingMode={targetingMode}
            lockedIn={lockedIn}
            activeEvents={activeEvents}
            replayBanner={replayBanner}
            tutorialHighlightObjectives={isTutorial && tutorialStep === 0}
            onSelectRole={handleSelectRole}
            onTapTile={handleTapTile}
          />
        </main>

        {/* Bottom Touch Tactical Control Dock */}
        <BottomControlDock
          viewerTeam={viewerTeam}
          phase={gameState.phase}
          agents={displayAgents}
          briefcases={displayBriefcases}
          orders={orders}
          stepCounts={stepCounts}
          selectedRole={selectedRole}
          targetingMode={targetingMode}
          lockedIn={lockedIn}
          opponentLocked={opponentLocked}
          onSelectRole={handleSelectRole}
          onQueueWait={handleQueueWait}
          onToggleScanMode={handleToggleScanMode}
          onQueueHack={handleQueueHack}
          onQueueTrap={handleQueueTrap}
          onUndoStep={handleUndoStep}
          onClearAgent={handleClearAgent}
          onLockIn={handleLockIn}
        />
      </div>

      {/* Right-Hand Panel: Interactive Tutorial Coach OR Collapsible Encrypted Comms */}
      {isTutorial ? (
        <TutorialCoachPanel
          step={tutorialStep}
          spookMovesQueued={stepCounts.GHOST}
          handlerSniffQueued={handlerSniffQueued}
          handlerTrapQueued={enforcerTrapQueued}
          isResolving={gameState.phase === 'RESOLVING'}
          onNext={handleTutorialNext}
          onPrev={handleTutorialPrev}
          onStartSolo={handleStartSoloAi}
          onExitToLobby={handleLeaveMatch}
          onRestartTutorial={handleStartTutorial}
        />
      ) : (
        <CommsSidebar
          open={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          round={gameState.round}
          maxRounds={gameState.maxRounds}
          suddenDeath={gameState.suddenDeath}
          phase={gameState.phase}
          timeLeft={timeLeft}
          scores={gameState.scores}
          eliminations={gameState.eliminations}
          cyanName={cyanName}
          amberName={amberName}
          viewerTeam={viewerTeam}
          logs={visibleLogs}
          messages={messages}
          onSendMessage={handleSendMessage}
        />
      )}

      {/* Beginner-Friendly Help Dialog */}
      <RulesModal
        open={rulesOpen}
        onClose={() => setRulesOpen(false)}
        onStartTutorial={mode === 'HOST' || mode === 'GUEST' ? undefined : handleStartTutorial}
      />

      {/* Solo vs AI Tactical Hint Modal */}
      <HintModal
        open={hintOpen}
        report={hintReport}
        canApply={gameState.phase === 'PLANNING' && !lockedIn}
        onClose={() => setHintOpen(false)}
        onApplyAgentHint={handleApplyAgentHint}
        onApplyAllHints={handleApplyAllHints}
      />

      {/* Victory / Game Over Modal */}
      {gameState.phase === 'GAME_OVER' && gameState.winner && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/82 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Operation Concluded"
        >
          <div className="w-full max-w-md rounded-lg border border-slate-700 bg-[#0A1222] p-6 space-y-5 shadow-2xl">
            <div className="text-center space-y-2">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-md border border-slate-700 bg-slate-900">
                <Trophy
                  className={`w-6 h-6 ${
                    gameState.winner.winner === 'CYAN'
                      ? 'text-cyan-300'
                      : 'text-amber-300'
                  }`}
                />
              </div>
              <h2 className="font-display text-4xl font-bold tracking-wider text-slate-50">
                {gameState.winner.winner === viewerTeam
                  ? 'MISSION ACCOMPLISHED'
                  : 'OPERATION COMPROMISED'}
              </h2>
              <p
                className={`font-mono-tech text-xs font-bold tracking-wider ${
                  gameState.winner.winner === 'CYAN'
                    ? 'text-cyan-300'
                    : 'text-amber-300'
                }`}
              >
                {gameState.winner.winner} AGENCY WINS · {winnerReasonText}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 border-y border-slate-800 py-4">
              <div className="text-center space-y-1">
                <div className="font-mono-tech text-xs text-cyan-300 font-semibold">
                  {cyanName}
                </div>
                <div className="flex items-center justify-center gap-1.5 font-mono-tech text-2xl font-bold text-slate-100">
                  <BriefcaseGlyph size={18} className="text-cyan-300" />
                  <span>{gameState.scores.CYAN}</span>
                </div>
                <div className="font-mono-tech text-[11px] text-slate-400">
                  {gameState.eliminations.CYAN} Eliminations
                </div>
              </div>

              <div className="text-center space-y-1 border-l border-slate-800">
                <div className="font-mono-tech text-xs text-amber-300 font-semibold">
                  {amberName}
                </div>
                <div className="flex items-center justify-center gap-1.5 font-mono-tech text-2xl font-bold text-slate-100">
                  <BriefcaseGlyph size={18} className="text-amber-300" />
                  <span>{gameState.scores.AMBER}</span>
                </div>
                <div className="font-mono-tech text-[11px] text-slate-400">
                  {gameState.eliminations.AMBER} Eliminations
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleRematch}
                className="flex-1 min-h-[50px] px-4 rounded-md bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-mono-tech text-xs sm:text-sm font-bold tracking-wider flex items-center justify-center gap-2 whitespace-nowrap transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                <span>PLAY AGAIN</span>
              </button>
              <button
                type="button"
                onClick={handleLeaveMatch}
                className="min-h-[50px] px-4 rounded-md border border-slate-700 hover:border-slate-500 bg-slate-900 text-slate-200 font-mono-tech text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors"
              >
                LOBBY
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
