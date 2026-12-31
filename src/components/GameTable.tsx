import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Volume2,
  VolumeX,
  Trophy,
  Lightbulb,
  RotateCcw,
  Check,
  ChevronRight,
  Copy,
} from 'lucide-react';
import { chooseCpuDiscard, chooseCpuPeggingCard } from '../lib/ai';
import { parlorAudio } from '../lib/audio';
import {
  cardLabel,
  createDeck,
  getUnseenCards,
  pipValue,
  RANK_NAME,
  shuffleDeck,
  sortHand,
} from '../lib/cards';
import {
  evaluateAllDiscards,
  formatBreakdownSummary,
  scoreHand,
  scorePegging,
} from '../lib/scoring';
import type {
  Card,
  CareerStats,
  Difficulty,
  GamePhase,
  HandScoreBreakdown,
  MatchRecord,
  PeggingPlay,
  PlayerId,
  Preferences,
  RoundScores,
  ShowStage,
} from '../lib/types';
import { Pegboard } from './Pegboard';
import { PlayingCard } from './PlayingCard';

interface GameTableProps {
  isActive: boolean;
  preferences: Preferences;
  stats: CareerStats;
  restartSignal: number;
  onUpdatePreferences: (next: Preferences) => void;
  onRecordMatch: (
    record: MatchRecord,
    bestCribThisMatch: number,
    bestPeggingThisMatch: number
  ) => void;
  onOpenRecord: () => void;
}

const DIFFICULTY_OPTIONS: Array<{ id: Difficulty; label: string }> = [
  { id: 'relaxed', label: 'Relaxed' },
  { id: 'standard', label: 'Standard' },
  { id: 'expert', label: 'Expert' },
];

interface PegDeltaState {
  player: PlayerId;
  points: number;
  label: string;
  id: number;
}

interface ActiveShowEvaluation {
  stage: ShowStage;
  owner: PlayerId;
  isCrib: boolean;
  label: string;
  cards: Card[];
  breakdown: HandScoreBreakdown;
  scored: boolean;
  mugginsNote: string | null;
}

function makeFreshRoundScores(roundNumber: number, dealer: PlayerId, pScore: number, cScore: number): RoundScores {
  return {
    roundNumber,
    dealer,
    playerHeels: 0,
    cpuHeels: 0,
    playerPegging: 0,
    cpuPegging: 0,
    playerHand: 0,
    cpuHand: 0,
    playerCrib: 0,
    cpuCrib: 0,
    playerMugginsLost: 0,
    cpuMugginsGained: 0,
    playerTotalAfter: pScore,
    cpuTotalAfter: cScore,
  };
}

function determineOutcome(
  winner: PlayerId,
  playerScore: number,
  cpuScore: number
): MatchRecord['outcome'] {
  if (winner === 'player') {
    if (cpuScore <= 60) return 'Double Skunk Win';
    if (cpuScore <= 90) return 'Skunk Win';
    return 'Win';
  }
  if (playerScore <= 60) return 'Double Skunk Loss';
  if (playerScore <= 90) return 'Skunk Loss';
  return 'Loss';
}

export const GameTable: React.FC<GameTableProps> = ({
  isActive,
  preferences,
  restartSignal,
  onUpdatePreferences,
  onRecordMatch,
  onOpenRecord,
}) => {
  // Core match scores
  const [phase, setPhase] = useState<GamePhase>('CUT_DEAL');
  const [roundNumber, setRoundNumber] = useState(1);
  const [dealer, setDealer] = useState<PlayerId>('player');
  const [playerScore, setPlayerScore] = useState(0);
  const [playerPrevScore, setPlayerPrevScore] = useState(0);
  const [cpuScore, setCpuScore] = useState(0);
  const [cpuPrevScore, setCpuPrevScore] = useState(0);
  const [winner, setWinner] = useState<PlayerId | null>(null);
  const [lastPegDelta, setLastPegDelta] = useState<PegDeltaState | null>(null);

  // Per-match career tracking
  const [matchHighHand, setMatchHighHand] = useState(0);
  const [matchHighCrib, setMatchHighCrib] = useState(0);
  const [matchBestPegging, setMatchBestPegging] = useState(0);
  const matchRecordedRef = useRef(false);

  // Cut for deal state
  const [cutSpread, setCutSpread] = useState<Card[]>(() => shuffleDeck(createDeck()).slice(0, 14));
  const [playerCutIdx, setPlayerCutIdx] = useState<number | null>(null);
  const [cpuCutIdx, setCpuCutIdx] = useState<number | null>(null);
  const [cutStatus, setCutStatus] = useState<string>('Pick any card from the spread. Lower card deals first (Ace low).');
  const [cutTie, setCutTie] = useState(false);
  const [cutResolved, setCutResolved] = useState(false);

  // Hands, crib, deck
  const [playerHand6, setPlayerHand6] = useState<Card[]>([]);
  const [cpuHand6, setCpuHand6] = useState<Card[]>([]);
  const [remainingDeck, setRemainingDeck] = useState<Card[]>([]);
  const [selectedDiscardIds, setSelectedDiscardIds] = useState<string[]>([]);
  const [hintInfo, setHintInfo] = useState<{ ids: string[]; summary: string } | null>(null);

  const [playerShowHand, setPlayerShowHand] = useState<Card[]>([]);
  const [cpuShowHand, setCpuShowHand] = useState<Card[]>([]);
  const [cribCards, setCribCards] = useState<Card[]>([]);
  const [starterCard, setStarterCard] = useState<Card | null>(null);
  const [cutSliceIndex, setCutSliceIndex] = useState(19);
  const [starterMessage, setStarterMessage] = useState<string>('');

  // Pegging state
  const [playerPegHand, setPlayerPegHand] = useState<Card[]>([]);
  const [cpuPegHand, setCpuPegHand] = useState<Card[]>([]);
  const [peggingCount, setPeggingCount] = useState(0);
  const [currentSeries, setCurrentSeries] = useState<Card[]>([]);
  const [seriesPlays, setSeriesPlays] = useState<PeggingPlay[]>([]);
  const [allPeggingPlays, setAllPeggingPlays] = useState<PeggingPlay[]>([]);
  const [peggingTurn, setPeggingTurn] = useState<PlayerId>('cpu');
  const [lastCardPlayer, setLastCardPlayer] = useState<PlayerId | null>(null);
  const [playerSaidGo, setPlayerSaidGo] = useState(false);
  const [cpuSaidGo, setCpuSaidGo] = useState(false);
  const [peggingMessage, setPeggingMessage] = useState('');
  const [peggingResolving, setPeggingResolving] = useState(false);

  // Show state
  const [showStage, setShowStage] = useState<ShowStage>('NON_DEALER_HAND');
  const [activeShow, setActiveShow] = useState<ActiveShowEvaluation | null>(null);
  const [hoveredItemId, setHoveredItemId] = useState<string | null>(null);
  const [pinnedItemId, setPinnedItemId] = useState<string | null>(null);
  const [mugginsInput, setMugginsInput] = useState<number>(0);

  // Round summary
  const [roundScores, setRoundScores] = useState<RoundScores>(() =>
    makeFreshRoundScores(1, 'player', 0, 0)
  );
  const [roundHistory, setRoundHistory] = useState<RoundScores[]>([]);
  const [resultCopied, setResultCopied] = useState(false);

  // Live refs for safe delayed timeouts
  const timersRef = useRef<number[]>([]);
  const deltaIdRef = useRef(0);
  const playerScoreRef = useRef(0);
  const cpuScoreRef = useRef(0);
  const winnerRef = useRef<PlayerId | null>(null);

  useEffect(() => {
    playerScoreRef.current = playerScore;
  }, [playerScore]);

  useEffect(() => {
    cpuScoreRef.current = cpuScore;
  }, [cpuScore]);

  useEffect(() => {
    winnerRef.current = winner;
  }, [winner]);

  const clearTimers = useCallback(() => {
    for (const t of timersRef.current) {
      window.clearTimeout(t);
    }
    timersRef.current = [];
  }, []);

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter((t) => t !== id);
      fn();
    }, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  // Sync audio mute state
  useEffect(() => {
    parlorAudio.setMuted(preferences.muted);
  }, [preferences.muted]);

  // Finish match helper
  const triggerGameOver = useCallback(
    (winPlayer: PlayerId, finalP: number, finalC: number) => {
      clearTimers();
      setWinner(winPlayer);
      winnerRef.current = winPlayer;
      setPhase('GAME_OVER');

      if (winPlayer === 'player') {
        parlorAudio.playWinMelody();
      } else {
        parlorAudio.playLossMelody();
      }

      if (!matchRecordedRef.current) {
        matchRecordedRef.current = true;
        const outcome = determineOutcome(winPlayer, finalP, finalC);
        const now = new Date();
        const dateStr = now.toLocaleDateString(undefined, {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        });
        const record: MatchRecord = {
          id: `${now.getTime()}`,
          date: dateStr,
          winner: winPlayer,
          playerScore: finalP,
          cpuScore: finalC,
          difficulty: preferences.difficulty,
          muggins: preferences.muggins,
          outcome,
          rounds: roundNumber,
          highestHand: matchHighHand,
        };
        onRecordMatch(record, matchHighCrib, matchBestPegging);
      }
    },
    [
      clearTimers,
      matchBestPegging,
      matchHighCrib,
      matchHighHand,
      onRecordMatch,
      preferences.difficulty,
      preferences.muggins,
      roundNumber,
    ]
  );

  // Peg points immediately and check instant 121 win
  const awardPoints = useCallback(
    (target: PlayerId, points: number, label: string): { won: boolean; newScore: number } => {
      if (points <= 0 || winnerRef.current) {
        return {
          won: Boolean(winnerRef.current),
          newScore: target === 'player' ? playerScoreRef.current : cpuScoreRef.current,
        };
      }

      const prev = target === 'player' ? playerScoreRef.current : cpuScoreRef.current;
      const next = Math.min(121, prev + points);

      deltaIdRef.current += 1;
      setLastPegDelta({ player: target, points, label, id: deltaIdRef.current });
      parlorAudio.playPegClick();

      if (target === 'player') {
        setPlayerPrevScore(prev);
        setPlayerScore(next);
        playerScoreRef.current = next;
      } else {
        setCpuPrevScore(prev);
        setCpuScore(next);
        cpuScoreRef.current = next;
      }

      setRoundScores((rs) => ({
        ...rs,
        playerTotalAfter: target === 'player' ? next : rs.playerTotalAfter,
        cpuTotalAfter: target === 'cpu' ? next : rs.cpuTotalAfter,
      }));

      if (next >= 121) {
        const finalP = target === 'player' ? next : playerScoreRef.current;
        const finalC = target === 'cpu' ? next : cpuScoreRef.current;
        schedule(() => triggerGameOver(target, finalP, finalC), 520);
        return { won: true, newScore: next };
      }

      return { won: false, newScore: next };
    },
    [schedule, triggerGameOver]
  );

  // Start a completely fresh match (cut for first deal)
  const startNewMatch = useCallback(() => {
    clearTimers();
    matchRecordedRef.current = false;
    winnerRef.current = null;
    playerScoreRef.current = 0;
    cpuScoreRef.current = 0;

    setPhase('CUT_DEAL');
    setRoundNumber(1);
    setDealer('player');
    setPlayerScore(0);
    setPlayerPrevScore(0);
    setCpuScore(0);
    setCpuPrevScore(0);
    setWinner(null);
    setLastPegDelta(null);
    setMatchHighHand(0);
    setMatchHighCrib(0);
    setMatchBestPegging(0);
    setRoundHistory([]);
    setRoundScores(makeFreshRoundScores(1, 'player', 0, 0));

    setCutSpread(shuffleDeck(createDeck()).slice(0, 14));
    setPlayerCutIdx(null);
    setCpuCutIdx(null);
    setCutStatus('Pick any card from the spread. Lower card deals first (Ace low).');
    setCutTie(false);
    setCutResolved(false);

    setPlayerHand6([]);
    setCpuHand6([]);
    setRemainingDeck([]);
    setSelectedDiscardIds([]);
    setHintInfo(null);
    setPlayerShowHand([]);
    setCpuShowHand([]);
    setCribCards([]);
    setStarterCard(null);
    setStarterMessage('');
    setPlayerPegHand([]);
    setCpuPegHand([]);
    setPeggingCount(0);
    setCurrentSeries([]);
    setSeriesPlays([]);
    setAllPeggingPlays([]);
    setPeggingMessage('');
    setPeggingResolving(false);
    setActiveShow(null);
    setHoveredItemId(null);
    setPinnedItemId(null);
  }, [clearTimers]);

  // Trigger new match when user clicks "Play Now" while already on Play route
  const initialSignalRef = useRef(restartSignal);
  useEffect(() => {
    if (restartSignal !== initialSignalRef.current) {
      initialSignalRef.current = restartSignal;
      startNewMatch();
    }
  }, [restartSignal, startNewMatch]);

  // Deal a new round (6 cards each alternating)
  const dealRound = useCallback(
    (nextRoundNum: number, nextDealer: PlayerId) => {
      clearTimers();
      const deck = shuffleDeck(createDeck());
      const pCards: Card[] = [];
      const cCards: Card[] = [];

      // Alternating deal: non-dealer receives first
      for (let i = 0; i < 6; i++) {
        if (nextDealer === 'player') {
          cCards.push(deck[i * 2]);
          pCards.push(deck[i * 2 + 1]);
        } else {
          pCards.push(deck[i * 2]);
          cCards.push(deck[i * 2 + 1]);
        }
      }

      const rest = deck.slice(12);
      setRoundNumber(nextRoundNum);
      setDealer(nextDealer);
      setPlayerHand6(sortHand(pCards));
      setCpuHand6(sortHand(cCards));
      setRemainingDeck(rest);
      setSelectedDiscardIds([]);
      setHintInfo(null);
      setPlayerShowHand([]);
      setCpuShowHand([]);
      setCribCards([]);
      setStarterCard(null);
      setCutSliceIndex(19);
      setStarterMessage('');
      setPlayerPegHand([]);
      setCpuPegHand([]);
      setPeggingCount(0);
      setCurrentSeries([]);
      setSeriesPlays([]);
      setAllPeggingPlays([]);
      setLastCardPlayer(null);
      setPlayerSaidGo(false);
      setCpuSaidGo(false);
      setPeggingResolving(false);
      setActiveShow(null);
      setHoveredItemId(null);
      setPinnedItemId(null);
      setRoundScores(
        makeFreshRoundScores(
          nextRoundNum,
          nextDealer,
          playerScoreRef.current,
          cpuScoreRef.current
        )
      );
      setPhase('DISCARD');
      parlorAudio.playCardSlide();
    },
    [clearTimers]
  );

  // ---------- PHASE 1: CUT FOR DEAL ----------
  const handlePlayerCutCard = (idx: number) => {
    if (playerCutIdx !== null || cutResolved) return;
    setPlayerCutIdx(idx);
    parlorAudio.playCardSlide();

    const available = cutSpread.map((_, i) => i).filter((i) => i !== idx);
    const pick = available[Math.floor(Math.random() * available.length)];

    schedule(() => {
      setCpuCutIdx(pick);
      parlorAudio.playCardSlide();

      const pCard = cutSpread[idx];
      const cCard = cutSpread[pick];

      if (pCard.rank === cCard.rank) {
        setCutTie(true);
        setCutStatus(
          `Tie with ${RANK_NAME[pCard.rank]}s (${cardLabel(pCard)} vs ${cardLabel(cCard)}). Cut again.`
        );
      } else if (pCard.rank < cCard.rank) {
        setDealer('player');
        setCutResolved(true);
        setCutStatus(
          `You cut ${cardLabel(pCard)} against CPU’s ${cardLabel(cCard)}. Lower card wins—you deal first.`
        );
      } else {
        setDealer('cpu');
        setCutResolved(true);
        setCutStatus(
          `CPU cut ${cardLabel(cCard)} against your ${cardLabel(pCard)}. CPU deals first.`
        );
      }
    }, 420);
  };

  const handleRecut = () => {
    setCutSpread(shuffleDeck(createDeck()).slice(0, 14));
    setPlayerCutIdx(null);
    setCpuCutIdx(null);
    setCutTie(false);
    setCutStatus('Pick any card from the spread. Lower card deals first (Ace low).');
  };

  // ---------- PHASE 2: DISCARD ----------
  const toggleDiscardCard = useCallback(
    (cardId: string) => {
      if (phase !== 'DISCARD') return;
      parlorAudio.playCardSlide();
      setSelectedDiscardIds((prev) => {
        if (prev.includes(cardId)) return prev.filter((id) => id !== cardId);
        if (prev.length >= 2) return [prev[1], cardId];
        return [...prev, cardId];
      });
    },
    [phase]
  );

  const handleSuggestDiscard = () => {
    if (phase !== 'DISCARD' || playerHand6.length !== 6) return;
    const unseen = getUnseenCards(playerHand6);
    const evals = evaluateAllDiscards(playerHand6, dealer === 'player', unseen);
    const best = evals[0];
    const ids = best.discard.map((c) => c.id);
    setSelectedDiscardIds(ids);
    const cribWord = dealer === 'player' ? 'your crib' : 'CPU’s crib';
    const cribSign = best.cribAdjustment >= 0 ? '+' : '';
    setHintInfo({
      ids,
      summary: `Best discard: ${best.discard.map(cardLabel).join(' & ')} — hand EV ${best.expectedHand.toFixed(1)} pts, ${cribWord} ${cribSign}${best.cribAdjustment.toFixed(1)} pts.`,
    });
    parlorAudio.playScoreChime(2);
  };

  const confirmDiscard = useCallback(() => {
    if (phase !== 'DISCARD' || selectedDiscardIds.length !== 2) return;
    const pDiscard = playerHand6.filter((c) => selectedDiscardIds.includes(c.id));
    const pKeep = sortHand(playerHand6.filter((c) => !selectedDiscardIds.includes(c.id)));

    const [cDisc0, cDisc1] = chooseCpuDiscard(
      cpuHand6,
      dealer === 'cpu',
      preferences.difficulty,
      cpuScoreRef.current,
      playerScoreRef.current
    );
    const cDiscardIds = new Set([cDisc0.id, cDisc1.id]);
    const cKeep = sortHand(cpuHand6.filter((c) => !cDiscardIds.has(c.id)));

    setPlayerShowHand(pKeep);
    setPlayerPegHand(pKeep);
    setCpuShowHand(cKeep);
    setCpuPegHand(cKeep);
    setCribCards([pDiscard[0], pDiscard[1], cDisc0, cDisc1]);
    setHintInfo(null);
    setSelectedDiscardIds([]);
    setPhase('CUT_STARTER');
    parlorAudio.playCardSlide();
  }, [cpuHand6, dealer, phase, playerHand6, preferences.difficulty, selectedDiscardIds]);

  // ---------- PHASE 3: CUT FOR STARTER ----------
  const revealStarterAt = useCallback(
    (sliceIdx: number) => {
      if (starterCard) return;
      const safeIdx = Math.max(0, Math.min(remainingDeck.length - 1, sliceIdx));
      const starter = remainingDeck[safeIdx];
      setStarterCard(starter);
      parlorAudio.playCardSlide();

      if (starter.rank === 11) {
        const who = dealer === 'player' ? 'You' : 'CPU';
        setStarterMessage(
          `Starter is ${cardLabel(starter)} — His Heels! ${who} immediately peg +2.`
        );
        parlorAudio.playScoreChime(2);
        setRoundScores((rs) => ({
          ...rs,
          playerHeels: dealer === 'player' ? 2 : 0,
          cpuHeels: dealer === 'cpu' ? 2 : 0,
        }));
        awardPoints(dealer, 2, 'His Heels');
      } else {
        setStarterMessage(`Starter card turned: ${cardLabel(starter)}.`);
      }
    },
    [awardPoints, dealer, remainingDeck, starterCard]
  );

  // Auto-cut when player is dealer (CPU is non-dealer)
  useEffect(() => {
    if (phase !== 'CUT_STARTER' || starterCard || dealer !== 'player' || remainingDeck.length === 0) {
      return;
    }
    const timer = schedule(() => {
      const randomIdx = 6 + Math.floor(Math.random() * Math.max(1, remainingDeck.length - 12));
      setCutSliceIndex(randomIdx);
      revealStarterAt(randomIdx);
    }, 550);
    return () => {
      window.clearTimeout(timer);
    };
  }, [dealer, phase, remainingDeck.length, revealStarterAt, schedule, starterCard]);

  // Begin Pegging phase
  const beginPegging = useCallback(() => {
    if (!starterCard || winnerRef.current) return;
    const leader: PlayerId = dealer === 'player' ? 'cpu' : 'player';
    setPeggingTurn(leader);
    setPeggingCount(0);
    setCurrentSeries([]);
    setSeriesPlays([]);
    setAllPeggingPlays([]);
    setLastCardPlayer(null);
    setPlayerSaidGo(false);
    setCpuSaidGo(false);
    setPeggingResolving(false);
    setPeggingMessage(
      leader === 'player'
        ? 'You lead first (non-dealer). Play any card to start the count.'
        : 'CPU leads first (non-dealer).'
    );
    setPhase('PEGGING');
  }, [dealer, starterCard]);

  // ---------- PHASE 4: PEGGING ----------
  const transitionToShow = useCallback(() => {
    if (winnerRef.current) return;
    const firstStage: ShowStage = 'NON_DEALER_HAND';
    const owner: PlayerId = dealer === 'player' ? 'cpu' : 'player';
    const cards = owner === 'player' ? playerShowHand : cpuShowHand;
    const starter = starterCard!;
    const breakdown = scoreHand(cards, starter, false);
    const needsMuggins = preferences.muggins && owner === 'player';

    setShowStage(firstStage);
    setHoveredItemId(null);
    setPinnedItemId(null);
    setMugginsInput(0);

    setActiveShow({
      stage: firstStage,
      owner,
      isCrib: false,
      label: owner === 'player' ? 'Your Hand (First Count)' : 'CPU’s Hand (First Count)',
      cards,
      breakdown,
      scored: false,
      mugginsNote: null,
    });
    setPhase('SHOW');

    if (!needsMuggins) {
      if (breakdown.total > 0) {
        parlorAudio.playScoreChime(breakdown.total);
      }
      if (owner === 'player') {
        setMatchHighHand((h) => Math.max(h, breakdown.total));
      }
      setRoundScores((rs) => ({
        ...rs,
        playerHand: owner === 'player' ? breakdown.total : rs.playerHand,
        cpuHand: owner === 'cpu' ? breakdown.total : rs.cpuHand,
      }));
      setActiveShow((prev) => (prev ? { ...prev, scored: true } : prev));
      awardPoints(owner, breakdown.total, `${owner === 'player' ? 'Your' : 'CPU'} hand`);
    }
  }, [awardPoints, cpuShowHand, dealer, playerShowHand, preferences.muggins, starterCard]);

  const executePeggingPlay = useCallback(
    (actor: PlayerId, card: Card) => {
      if (winnerRef.current) return;
      parlorAudio.playCardSlide();

      const pv = pipValue(card.rank);
      const nextCount = peggingCount + pv;
      const result = scorePegging(currentSeries, card, nextCount);

      const newPlay: PeggingPlay = {
        player: actor,
        card,
        countAfter: nextCount,
        points: result.points,
        reasons: result.reasons,
        sequenceNumber: allPeggingPlays.length + 1,
      };

      const nextSeries = [...currentSeries, card];
      const nextPlayerHand =
        actor === 'player'
          ? playerPegHand.filter((c) => c.id !== card.id)
          : playerPegHand;
      const nextCpuHand =
        actor === 'cpu'
          ? cpuPegHand.filter((c) => c.id !== card.id)
          : cpuPegHand;

      setCurrentSeries(nextSeries);
      setSeriesPlays((sp) => [...sp, newPlay]);
      setAllPeggingPlays((ap) => [...ap, newPlay]);
      setPeggingCount(nextCount);
      setLastCardPlayer(actor);
      setPlayerPegHand(nextPlayerHand);
      setCpuPegHand(nextCpuHand);

      if (actor === 'player') {
        setRoundScores((rs) => {
          const nextPeg = rs.playerPegging + result.points;
          setMatchBestPegging((b) => Math.max(b, nextPeg));
          return { ...rs, playerPegging: nextPeg };
        });
      } else {
        setRoundScores((rs) => ({
          ...rs,
          cpuPegging: rs.cpuPegging + result.points,
        }));
      }

      if (result.points > 0) {
        parlorAudio.playScoreChime(result.points);
        setPeggingMessage(
          `${actor === 'player' ? 'You' : 'CPU'} played ${cardLabel(card)} → ${nextCount}. ${result.reasons.join(' · ')} (+${result.points}).`
        );
        const { won } = awardPoints(actor, result.points, result.reasons.join(', '));
        if (won) return;
      } else {
        setPeggingMessage(
          `${actor === 'player' ? 'You' : 'CPU'} played ${cardLabel(card)} → count is ${nextCount}.`
        );
      }

      const bothEmpty = nextPlayerHand.length === 0 && nextCpuHand.length === 0;
      const opp: PlayerId = actor === 'player' ? 'cpu' : 'player';
      const oppHand = opp === 'player' ? nextPlayerHand : nextCpuHand;

      // Case A: Exact 31 — scores +2 above (no Go point), reset count to 0
      if (nextCount === 31) {
        setPeggingResolving(true);
        schedule(() => {
          if (winnerRef.current) return;
          setPeggingCount(0);
          setCurrentSeries([]);
          setSeriesPlays([]);
          setPlayerSaidGo(false);
          setCpuSaidGo(false);
          setLastCardPlayer(null);
          setPeggingResolving(false);

          if (bothEmpty) {
            transitionToShow();
          } else {
            const nextLeader = oppHand.length > 0 ? opp : actor;
            setPeggingTurn(nextLeader);
            setPeggingMessage(
              `31 reached — count resets to 0. ${nextLeader === 'player' ? 'You lead.' : 'CPU leads.'}`
            );
          }
        }, 720);
        return;
      }

      // Case B: Very last card of the entire round under 31 -> +1 last card
      if (bothEmpty) {
        setPeggingResolving(true);
        schedule(() => {
          if (winnerRef.current) return;
          if (actor === 'player') {
            setRoundScores((rs) => {
              const nextPeg = rs.playerPegging + 1;
              setMatchBestPegging((b) => Math.max(b, nextPeg));
              return { ...rs, playerPegging: nextPeg };
            });
          } else {
            setRoundScores((rs) => ({ ...rs, cpuPegging: rs.cpuPegging + 1 }));
          }
          setPeggingMessage(
            `${actor === 'player' ? 'You' : 'CPU'} score +1 for last card under 31.`
          );
          const { won } = awardPoints(actor, 1, 'Last card');
          if (won) return;

          schedule(() => {
            if (!winnerRef.current) {
              transitionToShow();
            }
          }, 680);
        }, 550);
        return;
      }

      // Case C: Normal handoff — check whether opponent has any legal play or must Say Go
      const nextOppHasLegal = oppHand.some((c) => pipValue(c.rank) + nextCount <= 31);
      const actorHand = actor === 'player' ? nextPlayerHand : nextCpuHand;
      const actorHasLegal = actorHand.some((c) => pipValue(c.rank) + nextCount <= 31);

      if (nextOppHasLegal) {
        setPeggingTurn(opp);
      } else if (opp === 'player' && !playerSaidGo && oppHand.length > 0) {
        // Prompt explicit "Say Go" button for the player
        setPeggingTurn('player');
        setPeggingMessage(
          `Count is ${nextCount}. You have no legal card — click Say Go.`
        );
      } else if (opp === 'cpu' && !cpuSaidGo && oppHand.length > 0) {
        // CPU says Go automatically
        setCpuSaidGo(true);
        parlorAudio.playGoKnock();
        if (actorHasLegal) {
          setPeggingTurn(actor);
          setPeggingMessage(
            `CPU says “Go” at ${nextCount}. Keep playing if you can.`
          );
        } else {
          // Mutual Go — lastCardPlayer scores +1
          setPeggingResolving(true);
          schedule(() => {
            if (winnerRef.current) return;
            if (actor === 'player') {
              setRoundScores((rs) => {
                const nextPeg = rs.playerPegging + 1;
                setMatchBestPegging((b) => Math.max(b, nextPeg));
                return { ...rs, playerPegging: nextPeg };
              });
            } else {
              setRoundScores((rs) => ({ ...rs, cpuPegging: rs.cpuPegging + 1 }));
            }
            setPeggingMessage(
              `CPU says “Go.” ${actor === 'player' ? 'You' : 'CPU'} peg +1 for Go and count resets to 0.`
            );
            const { won } = awardPoints(actor, 1, 'Go');
            if (won) return;

            schedule(() => {
              if (winnerRef.current) return;
              setPeggingCount(0);
              setCurrentSeries([]);
              setSeriesPlays([]);
              setPlayerSaidGo(false);
              setCpuSaidGo(false);
              setLastCardPlayer(null);
              setPeggingResolving(false);
              const nextLeader = oppHand.length > 0 ? opp : actor;
              setPeggingTurn(nextLeader);
              setPeggingMessage(
                `Count reset to 0. ${nextLeader === 'player' ? 'You lead.' : 'CPU leads.'}`
              );
            }, 640);
          }, 500);
        }
      } else if (actorHasLegal) {
        setPeggingTurn(actor);
      } else {
        // Mutual Go (e.g. opponent hand empty and actor has no legal card)
        setPeggingResolving(true);
        schedule(() => {
          if (winnerRef.current) return;
          if (actor === 'player') {
            setRoundScores((rs) => {
              const nextPeg = rs.playerPegging + 1;
              setMatchBestPegging((b) => Math.max(b, nextPeg));
              return { ...rs, playerPegging: nextPeg };
            });
          } else {
            setRoundScores((rs) => ({ ...rs, cpuPegging: rs.cpuPegging + 1 }));
          }
          setPeggingMessage(
            `${actor === 'player' ? 'You' : 'CPU'} peg +1 for Go. Count resets to 0.`
          );
          const { won } = awardPoints(actor, 1, 'Go');
          if (won) return;

          schedule(() => {
            if (winnerRef.current) return;
            setPeggingCount(0);
            setCurrentSeries([]);
            setSeriesPlays([]);
            setPlayerSaidGo(false);
            setCpuSaidGo(false);
            setLastCardPlayer(null);
            setPeggingResolving(false);
            const nextLeader = oppHand.length > 0 ? opp : actor;
            setPeggingTurn(nextLeader);
            setPeggingMessage(
              `Count reset to 0. ${nextLeader === 'player' ? 'You lead.' : 'CPU leads.'}`
            );
          }, 640);
        }, 500);
      }
    },
    [
      allPeggingPlays.length,
      awardPoints,
      cpuPegHand,
      cpuSaidGo,
      currentSeries,
      peggingCount,
      playerPegHand,
      playerSaidGo,
      schedule,
      transitionToShow,
    ]
  );

  // Player clicks explicit "Say Go"
  const handlePlayerSayGo = useCallback(() => {
    if (phase !== 'PEGGING' || peggingTurn !== 'player' || peggingResolving || winnerRef.current) {
      return;
    }
    setPlayerSaidGo(true);
    parlorAudio.playGoKnock();

    const cpuLegal = cpuPegHand.filter((c) => pipValue(c.rank) + peggingCount <= 31);
    if (cpuLegal.length > 0) {
      setPeggingTurn('cpu');
      setPeggingMessage(`You said “Go” at ${peggingCount}. CPU plays remaining legal cards.`);
    } else {
      // Mutual Go! Last card player pegs +1
      const recipient: PlayerId = lastCardPlayer ?? 'cpu';
      setPeggingResolving(true);
      schedule(() => {
        if (winnerRef.current) return;
        if (recipient === 'player') {
          setRoundScores((rs) => {
            const nextPeg = rs.playerPegging + 1;
            setMatchBestPegging((b) => Math.max(b, nextPeg));
            return { ...rs, playerPegging: nextPeg };
          });
        } else {
          setRoundScores((rs) => ({ ...rs, cpuPegging: rs.cpuPegging + 1 }));
        }
        setPeggingMessage(
          `Mutual Go — ${recipient === 'player' ? 'You' : 'CPU'} peg +1. Count resets to 0.`
        );
        const { won } = awardPoints(recipient, 1, 'Go');
        if (won) return;

        schedule(() => {
          if (winnerRef.current) return;
          const nextLeader: PlayerId =
            recipient === 'player'
              ? cpuPegHand.length > 0
                ? 'cpu'
                : 'player'
              : playerPegHand.length > 0
                ? 'player'
                : 'cpu';
          setPeggingCount(0);
          setCurrentSeries([]);
          setSeriesPlays([]);
          setPlayerSaidGo(false);
          setCpuSaidGo(false);
          setLastCardPlayer(null);
          setPeggingResolving(false);
          setPeggingTurn(nextLeader);
          setPeggingMessage(
            `Count reset to 0. ${nextLeader === 'player' ? 'You lead.' : 'CPU leads.'}`
          );
        }, 620);
      }, 420);
    }
  }, [awardPoints, cpuPegHand, lastCardPlayer, peggingCount, peggingResolving, peggingTurn, phase, playerPegHand.length, schedule]);

  // Automated CPU Pegging turn
  useEffect(() => {
    if (phase !== 'PEGGING' || peggingTurn !== 'cpu' || peggingResolving || winnerRef.current) {
      return;
    }

    const legal = cpuPegHand.filter((c) => pipValue(c.rank) + peggingCount <= 31);
    const id = schedule(() => {
      if (winnerRef.current) return;
      if (legal.length === 0) {
        if (playerPegHand.some((c) => pipValue(c.rank) + peggingCount <= 31)) {
          setCpuSaidGo(true);
          parlorAudio.playGoKnock();
          setPeggingTurn('player');
          setPeggingMessage(`CPU says “Go” at ${peggingCount}. Play any card to stay under 31.`);
        } else {
          // Mutual Go
          const recipient: PlayerId = lastCardPlayer ?? 'player';
          setPeggingResolving(true);
          parlorAudio.playGoKnock();
          if (recipient === 'player') {
            setRoundScores((rs) => {
              const nextPeg = rs.playerPegging + 1;
              setMatchBestPegging((b) => Math.max(b, nextPeg));
              return { ...rs, playerPegging: nextPeg };
            });
          } else {
            setRoundScores((rs) => ({ ...rs, cpuPegging: rs.cpuPegging + 1 }));
          }
          setPeggingMessage(
            `CPU says “Go.” ${recipient === 'player' ? 'You' : 'CPU'} peg +1. Count resets to 0.`
          );
          const { won } = awardPoints(recipient, 1, 'Go');
          if (won) return;

          schedule(() => {
            if (winnerRef.current) return;
            const nextLeader: PlayerId =
              recipient === 'player'
                ? cpuPegHand.length > 0
                  ? 'cpu'
                  : 'player'
                : playerPegHand.length > 0
                  ? 'player'
                  : 'cpu';
            setPeggingCount(0);
            setCurrentSeries([]);
            setSeriesPlays([]);
            setPlayerSaidGo(false);
            setCpuSaidGo(false);
            setLastCardPlayer(null);
            setPeggingResolving(false);
            setPeggingTurn(nextLeader);
            setPeggingMessage(
              `Count reset to 0. ${nextLeader === 'player' ? 'You lead.' : 'CPU leads.'}`
            );
          }, 620);
        }
      } else {
        const chosen = chooseCpuPeggingCard(
          legal,
          currentSeries,
          peggingCount,
          preferences.difficulty,
          cpuPegHand,
          cpuScoreRef.current
        );
        executePeggingPlay('cpu', chosen);
      }
    }, 680);

    return () => {
      window.clearTimeout(id);
    };
  }, [
    awardPoints,
    cpuPegHand,
    currentSeries,
    executePeggingPlay,
    lastCardPlayer,
    peggingCount,
    peggingResolving,
    peggingTurn,
    phase,
    playerPegHand,
    preferences.difficulty,
    schedule,
  ]);

  // ---------- PHASE 5: THE SHOW ----------
  const handleClaimMuggins = () => {
    if (!activeShow || activeShow.scored || activeShow.owner !== 'player') return;
    const trueTotal = activeShow.breakdown.total;
    const claimed = Math.max(0, Math.min(29, mugginsInput));
    let note: string;
    let playerAward = trueTotal;
    let cpuSteal = 0;

    if (claimed === trueTotal) {
      note = `Exact count! You claimed ${claimed} and pegged all ${trueTotal} points.`;
      if (trueTotal > 0) parlorAudio.playScoreChime(trueTotal);
    } else if (claimed < trueTotal) {
      playerAward = claimed;
      cpuSteal = trueTotal - claimed;
      note = `Muggins! You counted ${claimed}, leaving ${cpuSteal} on the table. CPU pegs +${cpuSteal}.`;
      parlorAudio.playMuggins();
    } else {
      playerAward = trueTotal;
      note = `You claimed ${claimed}, but the actual value is ${trueTotal}. You peg ${trueTotal}.`;
      if (trueTotal > 0) parlorAudio.playScoreChime(trueTotal);
    }

    if (activeShow.isCrib) {
      setMatchHighCrib((h) => Math.max(h, playerAward));
      setRoundScores((rs) => ({
        ...rs,
        playerCrib: playerAward,
        playerMugginsLost: rs.playerMugginsLost + cpuSteal,
        cpuMugginsGained: rs.cpuMugginsGained + cpuSteal,
      }));
    } else {
      setMatchHighHand((h) => Math.max(h, playerAward));
      setRoundScores((rs) => ({
        ...rs,
        playerHand: playerAward,
        playerMugginsLost: rs.playerMugginsLost + cpuSteal,
        cpuMugginsGained: rs.cpuMugginsGained + cpuSteal,
      }));
    }

    setActiveShow({ ...activeShow, scored: true, mugginsNote: note });

    if (playerAward > 0) {
      const { won } = awardPoints('player', playerAward, activeShow.label);
      if (won) return;
    }

    if (cpuSteal > 0) {
      schedule(() => {
        if (!winnerRef.current) {
          awardPoints('cpu', cpuSteal, 'Muggins');
        }
      }, 420);
    }
  };

  const advanceShowStage = useCallback(() => {
    if (!activeShow || !activeShow.scored || winnerRef.current || !starterCard) return;

    setHoveredItemId(null);
    setPinnedItemId(null);
    setMugginsInput(0);

    if (showStage === 'NON_DEALER_HAND') {
      const owner: PlayerId = dealer;
      const cards = owner === 'player' ? playerShowHand : cpuShowHand;
      const breakdown = scoreHand(cards, starterCard, false);
      const needsMuggins = preferences.muggins && owner === 'player';

      setShowStage('DEALER_HAND');
      setActiveShow({
        stage: 'DEALER_HAND',
        owner,
        isCrib: false,
        label: owner === 'player' ? 'Your Hand (Dealer)' : 'CPU’s Hand (Dealer)',
        cards,
        breakdown,
        scored: !needsMuggins,
        mugginsNote: null,
      });

      if (!needsMuggins) {
        if (breakdown.total > 0) parlorAudio.playScoreChime(breakdown.total);
        if (owner === 'player') setMatchHighHand((h) => Math.max(h, breakdown.total));
        setRoundScores((rs) => ({
          ...rs,
          playerHand: owner === 'player' ? breakdown.total : rs.playerHand,
          cpuHand: owner === 'cpu' ? breakdown.total : rs.cpuHand,
        }));
        awardPoints(owner, breakdown.total, `${owner === 'player' ? 'Your' : 'CPU'} hand`);
      }
      return;
    }

    if (showStage === 'DEALER_HAND') {
      const owner: PlayerId = dealer;
      const breakdown = scoreHand(cribCards, starterCard, true);
      const needsMuggins = preferences.muggins && owner === 'player';

      setShowStage('CRIB');
      setActiveShow({
        stage: 'CRIB',
        owner,
        isCrib: true,
        label: owner === 'player' ? 'Your Crib (Box)' : 'CPU’s Crib (Box)',
        cards: sortHand(cribCards),
        breakdown,
        scored: !needsMuggins,
        mugginsNote: null,
      });

      if (!needsMuggins) {
        if (breakdown.total > 0) parlorAudio.playScoreChime(breakdown.total);
        if (owner === 'player') setMatchHighCrib((h) => Math.max(h, breakdown.total));
        setRoundScores((rs) => ({
          ...rs,
          playerCrib: owner === 'player' ? breakdown.total : rs.playerCrib,
          cpuCrib: owner === 'cpu' ? breakdown.total : rs.cpuCrib,
        }));
        awardPoints(owner, breakdown.total, `${owner === 'player' ? 'Your' : 'CPU'} crib`);
      }
      return;
    }

    // Completed CRIB -> Round Summary
    const finalized: RoundScores = {
      ...roundScores,
      playerTotalAfter: playerScoreRef.current,
      cpuTotalAfter: cpuScoreRef.current,
    };
    setRoundScores(finalized);
    setRoundHistory((prev) => [finalized, ...prev]);
    setPhase('ROUND_SUMMARY');
  }, [
    activeShow,
    awardPoints,
    cpuShowHand,
    cribCards,
    dealer,
    playerShowHand,
    preferences.muggins,
    roundScores,
    showStage,
    starterCard,
  ]);

  // ---------- KEYBOARD SHORTCUTS (1-6, Space/Enter) ----------
  const playerLegalPegCards = useMemo(
    () => playerPegHand.filter((c) => pipValue(c.rank) + peggingCount <= 31),
    [peggingCount, playerPegHand]
  );

  useEffect(() => {
    if (!isActive) return;
    const onKeyDown = (e: KeyboardEvent) => {
      // Do not steal typing inside inputs/textareas/modals
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.key >= '1' && e.key <= '6') {
        const idx = Number(e.key) - 1;
        if (phase === 'DISCARD' && playerHand6[idx]) {
          e.preventDefault();
          toggleDiscardCard(playerHand6[idx].id);
        } else if (phase === 'PEGGING' && peggingTurn === 'player' && !peggingResolving && playerPegHand[idx]) {
          const card = playerPegHand[idx];
          if (pipValue(card.rank) + peggingCount <= 31) {
            e.preventDefault();
            executePeggingPlay('player', card);
          }
        }
        return;
      }

      if (e.key === ' ' || e.key === 'Enter') {
        if (phase === 'CUT_DEAL' && cutResolved) {
          e.preventDefault();
          dealRound(1, dealer);
        } else if (phase === 'DISCARD' && selectedDiscardIds.length === 2) {
          e.preventDefault();
          confirmDiscard();
        } else if (phase === 'CUT_STARTER' && starterCard) {
          e.preventDefault();
          beginPegging();
        } else if (phase === 'PEGGING' && peggingTurn === 'player' && !peggingResolving && playerLegalPegCards.length === 0 && playerPegHand.length > 0 && !playerSaidGo) {
          e.preventDefault();
          handlePlayerSayGo();
        } else if (phase === 'SHOW' && activeShow?.scored) {
          e.preventDefault();
          advanceShowStage();
        } else if (phase === 'ROUND_SUMMARY') {
          e.preventDefault();
          dealRound(roundNumber + 1, dealer === 'player' ? 'cpu' : 'player');
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    isActive,
    activeShow?.scored,
    advanceShowStage,
    beginPegging,
    confirmDiscard,
    cutResolved,
    dealRound,
    dealer,
    executePeggingPlay,
    handlePlayerSayGo,
    peggingCount,
    peggingResolving,
    peggingTurn,
    phase,
    playerHand6,
    playerLegalPegCards.length,
    playerPegHand,
    playerSaidGo,
    roundNumber,
    selectedDiscardIds.length,
    starterCard,
    toggleDiscardCard,
  ]);

  // Active highlighted cards during Show scoring breakdown
  const highlightedCardIds = useMemo(() => {
    const activeId = hoveredItemId || pinnedItemId;
    if (!activeShow || !activeId) return new Set<string>();
    const found = activeShow.breakdown.items.find((it) => it.id === activeId);
    return new Set(found ? found.cardIds : []);
  }, [activeShow, hoveredItemId, pinnedItemId]);

  const outcomeLabel = winner ? determineOutcome(winner, playerScore, cpuScore) : '';

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7 space-y-4">
      {/* Compact Workspace Toolbar (outside the strict 3-zone header) */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#d4af37]/20">
        <div className="flex flex-wrap items-center gap-3">
          {/* Difficulty Segmented Control */}
          <div
            role="group"
            aria-label="Computer opponent strength"
            className="inline-flex items-center p-0.5 rounded-lg bg-[#061c12] border border-[#d4af37]/22"
          >
            {DIFFICULTY_OPTIONS.map((opt) => {
              const active = preferences.difficulty === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onUpdatePreferences({ ...preferences, difficulty: opt.id })}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[#d4af37] text-[#18100a]'
                      : 'text-[#c8c1b1] hover:text-[#f6f1e6]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {/* Muggins Toggle */}
          <button
            type="button"
            onClick={() => onUpdatePreferences({ ...preferences, muggins: !preferences.muggins })}
            aria-pressed={preferences.muggins}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap cursor-pointer ${
              preferences.muggins
                ? 'border-[#d4af37] bg-[#d4af37]/16 text-[#e6c968]'
                : 'border-[#d4af37]/22 bg-[#061c12] text-[#c8c1b1] hover:text-[#f6f1e6]'
            }`}
          >
            Muggins: {preferences.muggins ? 'On' : 'Off'}
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onUpdatePreferences({ ...preferences, muted: !preferences.muted })}
            aria-label={preferences.muted ? 'Unmute sound effects' : 'Mute sound effects'}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#d4af37]/22 bg-[#061c12] text-xs font-medium text-[#c8c1b1] hover:text-[#f6f1e6] transition-colors whitespace-nowrap cursor-pointer"
          >
            {preferences.muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{preferences.muted ? 'Muted' : 'Sound'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenRecord}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#d4af37]/22 bg-[#061c12] text-xs font-medium text-[#c8c1b1] hover:text-[#f6f1e6] transition-colors whitespace-nowrap cursor-pointer"
          >
            <Trophy className="w-3.5 h-3.5 text-[#d4af37]" />
            <span>Record</span>
          </button>

          <button
            type="button"
            onClick={startNewMatch}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#d4af37]/22 bg-[#061c12] text-xs font-medium text-[#c8c1b1] hover:text-[#f6f1e6] transition-colors whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>New Game</span>
          </button>
        </div>
      </div>

      {/* Heirloom 121-hole Walnut Pegboard */}
      <Pegboard
        playerScore={playerScore}
        playerPrevScore={playerPrevScore}
        cpuScore={cpuScore}
        cpuPrevScore={cpuPrevScore}
        dealer={dealer}
        lastPegDelta={lastPegDelta}
      />

      {/* Emerald Wool Baize Card Table Arena */}
      <div className="baize-surface rounded-2xl border border-[#d4af37]/25 shadow-[0_20px_50px_rgba(0,0,0,0.48)] p-5 sm:p-7 min-h-[450px] flex flex-col justify-between gap-6">
        {/* Top Metadata Line */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#c8c1b1] border-b border-[#d4af37]/15 pb-3">
          <div className="flex items-center gap-2">
            <span>Round {roundNumber}</span>
            <span aria-hidden="true">·</span>
            <span>{dealer === 'player' ? 'Your Crib' : 'CPU’s Crib'}</span>
            <span aria-hidden="true">·</span>
            <span className="capitalize">
              {phase === 'CUT_DEAL' && 'Cut for First Deal'}
              {phase === 'DISCARD' && 'Deal & Discard'}
              {phase === 'CUT_STARTER' && 'Cut for Starter'}
              {phase === 'PEGGING' && 'Pegging to 31'}
              {phase === 'SHOW' && 'The Show'}
              {phase === 'ROUND_SUMMARY' && 'Round Summary'}
              {phase === 'GAME_OVER' && 'Match Complete'}
            </span>
          </div>
          <span className="hidden sm:inline text-[#c8c1b1]/80">
            Keys 1–6 to play · Space/Enter to advance
          </span>
        </div>

        {/* ---------- PHASE 1: CUT FOR FIRST DEAL ---------- */}
        {phase === 'CUT_DEAL' && (
          <div className="flex-1 flex flex-col items-center justify-center text-center gap-6 py-4">
            <div className="space-y-2 max-w-xl">
              <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#f6f1e6]">
                Cut for First Deal
              </h1>
              <p className="text-sm sm:text-base text-[#c8c1b1] leading-relaxed">
                {cutStatus}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5 max-w-3xl">
              {cutSpread.map((card, idx) => {
                const isPlayerPick = idx === playerCutIdx;
                const isCpuPick = idx === cpuCutIdx;
                const revealed = isPlayerPick || isCpuPick;
                return (
                  <div key={card.id} className="flex flex-col items-center gap-1.5">
                    <PlayingCard
                      card={revealed ? card : undefined}
                      faceDown={!revealed}
                      size="sm"
                      interactive={playerCutIdx === null && !cutResolved}
                      highlighted={isPlayerPick || isCpuPick}
                      onClick={() => handlePlayerCutCard(idx)}
                      ariaLabel={
                        revealed
                          ? `${isPlayerPick ? 'Your cut' : 'CPU cut'}: ${cardLabel(card)}`
                          : `Cut card ${idx + 1}`
                      }
                    />
                    <span className="h-4 text-[11px] font-medium text-[#e6c968]">
                      {isPlayerPick ? 'You' : isCpuPick ? 'CPU' : ''}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center gap-3 min-h-[44px]">
              {cutTie && (
                <button
                  type="button"
                  onClick={handleRecut}
                  className="px-6 py-2.5 rounded-lg bg-[#d4af37] hover:bg-[#e6c968] text-[#18100a] text-sm font-semibold transition-colors cursor-pointer"
                >
                  Re-cut the Deck
                </button>
              )}
              {cutResolved && (
                <button
                  type="button"
                  onClick={() => dealRound(1, dealer)}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[#d4af37] hover:bg-[#e6c968] text-[#18100a] text-sm font-semibold transition-colors cursor-pointer"
                >
                  Deal First Round
                  <ChevronRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* ---------- PHASE 2: DISCARD ---------- */}
        {phase === 'DISCARD' && (
          <div className="flex-1 flex flex-col justify-between gap-7">
            {/* CPU Hand face-down */}
            <div className="flex flex-col items-center gap-2">
              <div className="text-xs text-[#c8c1b1]">
                CPU Hand · 6 cards
              </div>
              <div className="flex items-center justify-center -space-x-3 sm:-space-x-2">
                {cpuHand6.map((card, i) => (
                  <PlayingCard
                    key={card.id}
                    faceDown
                    size="sm"
                    className="animate-card-in"
                    ariaLabel={`CPU card ${i + 1}`}
                  />
                ))}
              </div>
            </div>

            {/* Center Prompt + Hint */}
            <div className="text-center space-y-3 max-w-xl mx-auto">
              <h2 className="font-display text-2xl font-semibold text-[#f6f1e6]">
                Discard Two Cards to {dealer === 'player' ? 'Your Crib' : 'CPU’s Crib'}
              </h2>
              <p className="text-sm text-[#c8c1b1]">
                Select {selectedDiscardIds.length} of 2 cards to lay into the box.
                {dealer === 'player'
                  ? ' You will score these cards last alongside the starter.'
                  : ' Hold back fives, pairs, and connectors to limit the dealer’s box.'}
              </p>

              {hintInfo && (
                <p className="text-xs sm:text-sm text-[#e6c968] bg-[#061c12]/65 border border-[#d4af37]/30 rounded-lg px-4 py-2">
                  {hintInfo.summary}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={confirmDiscard}
                  disabled={selectedDiscardIds.length !== 2}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[#d4af37] hover:bg-[#e6c968] disabled:bg-[#d4af37]/30 disabled:text-[#f6f1e6]/50 text-[#18100a] text-sm font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  <Check className="w-4 h-4" />
                  Discard 2 to Crib
                </button>
                <button
                  type="button"
                  onClick={handleSuggestDiscard}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-[#d4af37]/35 hover:border-[#e6c968] text-sm font-medium text-[#f6f1e6] hover:text-[#e6c968] transition-colors cursor-pointer"
                >
                  <Lightbulb className="w-4 h-4" />
                  Suggest discard
                </button>
              </div>
            </div>

            {/* Player Hand (6 cards) */}
            <div className="flex flex-col items-center gap-3 pb-4">
              <div className="text-xs text-[#c8c1b1]">
                Your Hand · Click 2 cards or press keys 1–6
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
                {playerHand6.map((card, idx) => (
                  <PlayingCard
                    key={card.id}
                    card={card}
                    size="lg"
                    interactive
                    selected={selectedDiscardIds.includes(card.id)}
                    suggested={hintInfo?.ids.includes(card.id) ?? false}
                    keyHint={idx + 1}
                    onClick={() => toggleDiscardCard(card.id)}
                    className="animate-card-in"
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ---------- PHASE 3: CUT FOR STARTER ---------- */}
        {phase === 'CUT_STARTER' && (
          <div className="flex-1 flex flex-col items-center justify-center text-center gap-6 py-4">
            <div className="space-y-2 max-w-lg">
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#f6f1e6]">
                Cut for Starter
              </h2>
              <p className="text-sm sm:text-base text-[#c8c1b1]">
                {starterCard
                  ? starterMessage
                  : dealer === 'cpu'
                    ? 'You are non-dealer (pone). Choose where to cut the 40-card deck.'
                    : 'CPU is cutting the deck for the starter card…'}
              </p>
            </div>

            <div className="flex items-center justify-center gap-8">
              <div className="flex flex-col items-center gap-2">
                <PlayingCard faceDown size="lg" />
                <span className="text-xs text-[#c8c1b1]">
                  Deck ({remainingDeck.length} cards)
                </span>
              </div>

              <div className="flex flex-col items-center gap-2">
                {starterCard ? (
                  <PlayingCard
                    card={starterCard}
                    size="lg"
                    highlighted={starterCard.rank === 11}
                    className="animate-card-in"
                  />
                ) : (
                  <div className="w-[76px] h-[110px] sm:w-[92px] sm:h-[132px] rounded-xl border border-dashed border-[#d4af37]/40 flex items-center justify-center text-xs text-[#c8c1b1]">
                    Starter
                  </div>
                )}
                <span className="text-xs text-[#e6c968]">
                  {starterCard ? cardLabel(starterCard) : 'Waiting for cut'}
                </span>
              </div>
            </div>

            {!starterCard && dealer === 'cpu' && (
              <div className="w-full max-w-sm space-y-4">
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs text-[#c8c1b1] font-mono-tabular">
                    <span>Top</span>
                    <span>Card #{cutSliceIndex + 1} of {remainingDeck.length}</span>
                    <span>Bottom</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={Math.max(0, remainingDeck.length - 1)}
                    value={cutSliceIndex}
                    onChange={(e) => setCutSliceIndex(Number(e.target.value))}
                    aria-label="Choose deck cut position"
                    className="w-full accent-[#d4af37] cursor-pointer"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => revealStarterAt(cutSliceIndex)}
                  className="px-6 py-2.5 rounded-lg bg-[#d4af37] hover:bg-[#e6c968] text-[#18100a] text-sm font-semibold transition-colors cursor-pointer"
                >
                  Cut Starter Card
                </button>
              </div>
            )}

            {starterCard && !winner && (
              <button
                type="button"
                onClick={beginPegging}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[#d4af37] hover:bg-[#e6c968] text-[#18100a] text-sm font-semibold transition-colors cursor-pointer"
              >
                Begin Pegging
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>
        )}

        {/* ---------- PHASE 4: PEGGING TO 31 ---------- */}
        {phase === 'PEGGING' && (
          <div className="flex-1 flex flex-col justify-between gap-6">
            {/* Top row: CPU remaining cards + Starter + Crib */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="text-xs text-[#c8c1b1] shrink-0">CPU</span>
                <div className="flex -space-x-4">
                  {cpuPegHand.map((card, i) => (
                    <PlayingCard key={card.id} faceDown size="xs" ariaLabel={`CPU card ${i + 1}`} />
                  ))}
                  {cpuPegHand.length === 0 && (
                    <span className="text-xs text-[#c8c1b1]/70 italic">Hand empty</span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-4">
                {starterCard && (
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-[#c8c1b1]">Starter</span>
                    <PlayingCard card={starterCard} size="xs" />
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <span className="text-xs text-[#c8c1b1]">
                    {dealer === 'player' ? 'Your' : 'CPU'} Crib
                  </span>
                  <PlayingCard faceDown size="xs" ariaLabel="4-card crib" />
                </div>
              </div>
            </div>

            {/* Center running count + played pile */}
            <div className="flex flex-col items-center gap-4 py-2">
              <div className="flex items-baseline gap-3">
                <span className="text-xs uppercase tracking-wider text-[#c8c1b1]">
                  Count
                </span>
                <span className="font-mono-tabular text-5xl sm:text-6xl font-semibold text-[#e6c968]">
                  {peggingCount}
                </span>
                <span className="font-mono-tabular text-sm text-[#c8c1b1]">/ 31</span>
              </div>

              {/* Current played sequence */}
              <div className="min-h-[112px] flex flex-wrap items-center justify-center gap-2">
                {seriesPlays.length === 0 ? (
                  <div className="px-6 py-8 rounded-xl border border-dashed border-[#d4af37]/30 text-xs text-[#c8c1b1]">
                    Cards played in this count appear here
                  </div>
                ) : (
                  seriesPlays.map((play) => (
                    <div key={play.sequenceNumber} className="flex flex-col items-center gap-1">
                      <PlayingCard
                        card={play.card}
                        size="md"
                        highlighted={play.points > 0}
                        className="animate-card-in"
                      />
                      <span className="font-mono-tabular text-[11px] text-[#c8c1b1]">
                        {play.player === 'player' ? 'You' : 'CPU'} · {play.countAfter}
                        {play.points > 0 ? ` (+${play.points})` : ''}
                      </span>
                    </div>
                  ))
                )}
              </div>

              <p className="text-sm text-[#f6f1e6] text-center min-h-[24px]">
                {peggingMessage}
              </p>

              {/* Explicit "Say Go" button when player has no legal play */}
              {peggingTurn === 'player' &&
                !peggingResolving &&
                playerPegHand.length > 0 &&
                playerLegalPegCards.length === 0 &&
                !playerSaidGo && (
                  <button
                    type="button"
                    onClick={handlePlayerSayGo}
                    className="px-7 py-2.5 rounded-lg bg-[#d4af37] hover:bg-[#e6c968] text-[#18100a] text-sm font-semibold transition-colors cursor-pointer"
                  >
                    Say Go
                  </button>
                )}
            </div>

            {/* Player Pegging Hand */}
            <div className="flex flex-col items-center gap-3 pb-4">
              <div className="text-xs text-[#c8c1b1]">
                {peggingTurn === 'player' && !peggingResolving
                  ? playerLegalPegCards.length > 0
                    ? 'Your turn — play a card to stay at or under 31'
                    : 'No legal cards remaining — call Go above'
                  : peggingResolving
                    ? 'Scoring play…'
                    : 'CPU’s turn…'}
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3">
                {playerPegHand.map((card, idx) => {
                  const legal =
                    peggingTurn === 'player' &&
                    !peggingResolving &&
                    pipValue(card.rank) + peggingCount <= 31;
                  return (
                    <PlayingCard
                      key={card.id}
                      card={card}
                      size="lg"
                      interactive={legal}
                      disabled={!legal}
                      keyHint={legal ? idx + 1 : undefined}
                      onClick={() => executePeggingPlay('player', card)}
                    />
                  );
                })}
                {playerPegHand.length === 0 && (
                  <span className="text-sm text-[#c8c1b1] italic py-6">
                    All your cards have been played.
                  </span>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ---------- PHASE 5: THE SHOW ---------- */}
        {phase === 'SHOW' && activeShow && starterCard && (
          <div className="flex-1 flex flex-col justify-between gap-6">
            <div className="text-center space-y-1">
              <div className="text-xs text-[#c8c1b1]">
                Show Order: Non-dealer’s Hand → Dealer’s Hand → Dealer’s Crib
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#f6f1e6]">
                {activeShow.label}
              </h2>
            </div>

            {/* Displayed 4 cards + shared Starter card */}
            <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
              {activeShow.cards.map((card) => (
                <PlayingCard
                  key={card.id}
                  card={card}
                  size="lg"
                  highlighted={highlightedCardIds.has(card.id)}
                />
              ))}
              <div className="w-px h-24 bg-[#d4af37]/30 mx-1 hidden sm:block" aria-hidden="true" />
              <div className="flex flex-col items-center gap-1.5">
                <PlayingCard
                  card={starterCard}
                  size="lg"
                  highlighted={highlightedCardIds.has(starterCard.id)}
                />
                <span className="text-[11px] text-[#e6c968]">Starter</span>
              </div>
            </div>

            {/* Muggins manual count selector OR interactive scoring breakdown */}
            {!activeShow.scored && preferences.muggins && activeShow.owner === 'player' ? (
              <div className="max-w-xl mx-auto w-full rounded-xl walnut-panel p-5 space-y-4 text-center">
                <div className="space-y-1">
                  <h3 className="font-display text-lg font-semibold text-[#f6f1e6]">
                    Muggins Mode: Count Your Hand
                  </h3>
                  <p className="text-xs text-[#c8c1b1]">
                    Select your claimed total (0–29). Missed points go to the CPU.
                  </p>
                </div>

                <div className="grid grid-cols-6 sm:grid-cols-10 gap-1.5">
                  {Array.from({ length: 30 }, (_, n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setMugginsInput(n)}
                      className={`py-1.5 rounded-md font-mono-tabular text-xs font-semibold transition-colors cursor-pointer ${
                        mugginsInput === n
                          ? 'bg-[#d4af37] text-[#18100a]'
                          : 'bg-[#082418] text-[#f6f1e6] hover:bg-[#165239]'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleClaimMuggins}
                  className="px-6 py-2.5 rounded-lg bg-[#d4af37] hover:bg-[#e6c968] text-[#18100a] text-sm font-semibold transition-colors cursor-pointer"
                >
                  Claim {mugginsInput} Point{mugginsInput === 1 ? '' : 's'}
                </button>
              </div>
            ) : (
              <div className="max-w-2xl mx-auto w-full rounded-xl walnut-panel p-5 space-y-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#d4af37]/20 pb-3">
                  <div>
                    <div className="text-xs text-[#c8c1b1]">
                      {formatBreakdownSummary(activeShow.breakdown)}
                    </div>
                    {activeShow.mugginsNote && (
                      <div className="text-xs text-[#e6c968] mt-1">
                        {activeShow.mugginsNote}
                      </div>
                    )}
                  </div>
                  <div className="font-mono-tabular text-3xl font-semibold text-[#e6c968]">
                    {activeShow.breakdown.total} pts
                  </div>
                </div>

                {activeShow.breakdown.items.length === 0 ? (
                  <p className="text-sm text-[#c8c1b1] py-2">
                    No fifteens, pairs, runs, flushes, or His Nobs — “Nineteen” (0 points).
                  </p>
                ) : (
                  <div className="space-y-1">
                    <p className="text-[11px] text-[#c8c1b1] mb-2">
                      Hover or tap any line to highlight its cards above.
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                      {activeShow.breakdown.items.map((item) => {
                        const isActive =
                          hoveredItemId === item.id || pinnedItemId === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onMouseEnter={() => setHoveredItemId(item.id)}
                            onMouseLeave={() => setHoveredItemId(null)}
                            onClick={() =>
                              setPinnedItemId((cur) => (cur === item.id ? null : item.id))
                            }
                            className={`flex items-center justify-between gap-3 px-3 py-2 rounded-lg text-left text-xs transition-colors cursor-pointer ${
                              isActive
                                ? 'bg-[#d4af37]/22 text-[#f6f1e6] ring-1 ring-[#e6c968]'
                                : 'bg-[#082418]/65 text-[#f6f1e6] hover:bg-[#165239]/55'
                            }`}
                          >
                            <span className="truncate">{item.label}</span>
                            <span className="font-mono-tabular font-semibold text-[#e6c968] shrink-0">
                              +{item.points}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {!winner && (
                  <div className="pt-2 flex justify-end">
                    <button
                      type="button"
                      onClick={advanceShowStage}
                      className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[#d4af37] hover:bg-[#e6c968] text-[#18100a] text-sm font-semibold transition-colors cursor-pointer"
                    >
                      {showStage === 'NON_DEALER_HAND' && 'Count Dealer’s Hand'}
                      {showStage === 'DEALER_HAND' && 'Count the Crib'}
                      {showStage === 'CRIB' && 'Round Summary'}
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ---------- PHASE 6: ROUND SUMMARY ---------- */}
        {phase === 'ROUND_SUMMARY' && (
          <div className="flex-1 flex flex-col items-center justify-center gap-6 py-4">
            <div className="text-center space-y-1">
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#f6f1e6]">
                Round {roundScores.roundNumber} Complete
              </h2>
              <p className="text-sm text-[#c8c1b1]">
                The deal passes to {dealer === 'player' ? 'the CPU' : 'you'} next round.
              </p>
            </div>

            <div className="w-full max-w-lg rounded-xl walnut-panel overflow-hidden">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-[#c8c1b1] border-b border-[#d4af37]/20">
                  <tr>
                    <th className="py-3 px-4 font-medium">Category</th>
                    <th className="py-3 px-4 font-medium text-right">You</th>
                    <th className="py-3 px-4 font-medium text-right">CPU</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#d4af37]/12 text-[#f6f1e6]">
                  <tr>
                    <td className="py-2.5 px-4 text-[#c8c1b1]">His Heels</td>
                    <td className="py-2.5 px-4 text-right font-mono-tabular">{roundScores.playerHeels}</td>
                    <td className="py-2.5 px-4 text-right font-mono-tabular">{roundScores.cpuHeels}</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-4 text-[#c8c1b1]">Pegging</td>
                    <td className="py-2.5 px-4 text-right font-mono-tabular">{roundScores.playerPegging}</td>
                    <td className="py-2.5 px-4 text-right font-mono-tabular">{roundScores.cpuPegging}</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-4 text-[#c8c1b1]">Hand</td>
                    <td className="py-2.5 px-4 text-right font-mono-tabular">{roundScores.playerHand}</td>
                    <td className="py-2.5 px-4 text-right font-mono-tabular">{roundScores.cpuHand}</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-4 text-[#c8c1b1]">Crib</td>
                    <td className="py-2.5 px-4 text-right font-mono-tabular">{roundScores.playerCrib}</td>
                    <td className="py-2.5 px-4 text-right font-mono-tabular">{roundScores.cpuCrib}</td>
                  </tr>
                  {preferences.muggins && (
                    <tr>
                      <td className="py-2.5 px-4 text-[#c8c1b1]">Muggins</td>
                      <td className="py-2.5 px-4 text-right font-mono-tabular text-[#c8c1b1]">
                        {roundScores.playerMugginsLost > 0 ? `−${roundScores.playerMugginsLost}` : '0'}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono-tabular text-[#e6c968]">
                        {roundScores.cpuMugginsGained > 0 ? `+${roundScores.cpuMugginsGained}` : '0'}
                      </td>
                    </tr>
                  )}
                  <tr className="bg-[#082418]/50 font-semibold">
                    <td className="py-3 px-4 text-[#e6c968]">Board Total</td>
                    <td className="py-3 px-4 text-right font-mono-tabular text-[#e6c968]">
                      {playerScore}
                    </td>
                    <td className="py-3 px-4 text-right font-mono-tabular text-[#e5dcc8]">
                      {cpuScore}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <button
              type="button"
              onClick={() => dealRound(roundNumber + 1, dealer === 'player' ? 'cpu' : 'player')}
              className="inline-flex items-center gap-2 px-7 py-2.5 rounded-lg bg-[#d4af37] hover:bg-[#e6c968] text-[#18100a] text-sm font-semibold transition-colors cursor-pointer"
            >
              Deal Next Round
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* ---------- PHASE 7: GAME OVER ---------- */}
        {phase === 'GAME_OVER' && winner && (
          <div className="flex-1 flex flex-col items-center justify-center text-center gap-6 py-6">
            <div className="space-y-2 max-w-lg">
              <div className="text-xs uppercase tracking-widest text-[#e6c968]">
                First to 121
              </div>
              <h2 className="font-display text-4xl sm:text-5xl font-semibold text-[#f6f1e6]">
                {outcomeLabel === 'Win' && 'Victory at the Table'}
                {outcomeLabel === 'Skunk Win' && 'Skunk Victory!'}
                {outcomeLabel === 'Double Skunk Win' && 'Double Skunk Victory!'}
                {outcomeLabel === 'Loss' && 'CPU Wins the Match'}
                {outcomeLabel === 'Skunk Loss' && 'Skunked by the CPU'}
                {outcomeLabel === 'Double Skunk Loss' && 'Double Skunk Loss'}
              </h2>
              <p className="text-sm sm:text-base text-[#c8c1b1]">
                {winner === 'player'
                  ? cpuScore <= 60
                    ? `You reached 121 while the CPU stayed at ${cpuScore} (behind the 61 line).`
                    : cpuScore <= 90
                      ? `You reached 121 before the CPU crossed the 91-hole skunk line (${cpuScore}).`
                      : `A well-pegged match—final board ${playerScore} to ${cpuScore}.`
                  : `Final board ${playerScore} to ${cpuScore}. Ready for a fresh cut?`}
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 w-full max-w-2xl border-y border-[#d4af37]/20 py-5">
              <div>
                <div className="text-xs text-[#c8c1b1]">Final Score</div>
                <div className="font-mono-tabular text-2xl font-semibold text-[#f6f1e6] mt-1">
                  {playerScore} – {cpuScore}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#c8c1b1]">Rounds</div>
                <div className="font-mono-tabular text-2xl font-semibold text-[#f6f1e6] mt-1">
                  {roundNumber}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#c8c1b1]">Highest Hand</div>
                <div className="font-mono-tabular text-2xl font-semibold text-[#e6c968] mt-1">
                  {matchHighHand}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#c8c1b1]">Best Pegging</div>
                <div className="font-mono-tabular text-2xl font-semibold text-[#f6f1e6] mt-1">
                  {matchBestPegging}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={startNewMatch}
                className="px-7 py-2.5 rounded-lg bg-[#d4af37] hover:bg-[#e6c968] text-[#18100a] text-sm font-semibold transition-colors cursor-pointer"
              >
                Play Again
              </button>
              <button
                type="button"
                onClick={async () => {
                  const text = `Cribbage Parlor · ${outcomeLabel} ${playerScore}–${cpuScore} (${preferences.difficulty}${preferences.muggins ? ' · Muggins' : ''} · ${roundNumber} rounds · High Hand ${matchHighHand})`;
                  try {
                    await navigator.clipboard.writeText(text);
                    setResultCopied(true);
                    schedule(() => setResultCopied(false), 2000);
                  } catch {
                    // Clipboard unavailable
                  }
                }}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg border border-[#d4af37]/35 hover:border-[#e6c968] text-sm font-medium text-[#f6f1e6] hover:text-[#e6c968] transition-colors cursor-pointer"
              >
                {resultCopied ? <Check className="w-4 h-4 text-[#e6c968]" /> : <Copy className="w-4 h-4" />}
                {resultCopied ? 'Copied!' : 'Share Result'}
              </button>
              <button
                type="button"
                onClick={onOpenRecord}
                className="px-6 py-2.5 rounded-lg border border-[#d4af37]/35 hover:border-[#e6c968] text-sm font-medium text-[#f6f1e6] hover:text-[#e6c968] transition-colors cursor-pointer"
              >
                View Parlor Record
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Subtle Round History Strip (if prior rounds played in current match) */}
      {roundHistory.length > 0 && phase !== 'GAME_OVER' && (
        <div className="text-xs text-[#c8c1b1] flex flex-wrap items-center gap-x-4 gap-y-1 px-1">
          <span className="font-medium text-[#f6f1e6]">Previous rounds:</span>
          {roundHistory.slice(0, 4).map((r) => (
            <span key={r.roundNumber} className="font-mono-tabular">
              R{r.roundNumber}: {r.playerTotalAfter}–{r.cpuTotalAfter}
            </span>
          ))}
        </div>
      )}
    </section>
  );
};
