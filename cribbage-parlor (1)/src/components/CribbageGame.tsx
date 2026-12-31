import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { chooseCpuDiscard, chooseCpuPeggingCard, evaluateDiscards } from '../game/ai';
import { parlorAudio } from '../game/audio';
import {
  cardShort,
  cardValue,
  createDeck,
  DOUBLE_SKUNK_THRESHOLD,
  getLegalPeggingCards,
  rankName,
  scoreHand,
  scorePeggingPlay,
  shuffleDeck,
  SKUNK_THRESHOLD,
  sortCards,
  WINNING_SCORE,
} from '../game/cribbage';
import { recordMatchStats } from '../game/storage';
import {
  ActiveShowState,
  Card,
  Difficulty,
  GamePhase,
  PeggingEntry,
  PeggingLogItem,
  PegState,
  PlayerId,
  PlayerStats,
  RoundSummary,
  ScoreEvent,
  UserPreferences,
} from '../game/types';
import { Pegboard } from './Pegboard';
import { PlayingCard } from './PlayingCard';
import { ShowBreakdown } from './ShowBreakdown';

interface CribbageGameProps {
  prefs: UserPreferences;
  stats: PlayerStats;
  onUpdatePrefs: (patch: Partial<UserPreferences>) => void;
  onStatsChange: (next: PlayerStats) => void;
  onOpenRules: () => void;
  onOpenStats: () => void;
  restartNonce: number;
}

function opponentOf(p: PlayerId): PlayerId {
  return p === 'player' ? 'cpu' : 'player';
}

function advancePeg(current: PegState, points: number): PegState {
  if (points <= 0) return current;
  return {
    back: current.front,
    front: Math.min(WINNING_SCORE, current.front + points),
  };
}

export const CribbageGame: React.FC<CribbageGameProps> = ({
  prefs,
  stats,
  onUpdatePrefs,
  onStatsChange,
  onOpenRules,
  onOpenStats,
  restartNonce,
}) => {
  const [phase, setPhase] = useState<GamePhase>('CUT_FOR_DEAL');
  const [roundNumber, setRoundNumber] = useState(1);
  const [dealer, setDealer] = useState<PlayerId>('player');

  const [playerPegs, setPlayerPegs] = useState<PegState>({ front: 0, back: 0 });
  const [cpuPegs, setCpuPegs] = useState<PegState>({ front: 0, back: 0 });

  // Cut for deal state
  const [cutDeck, setCutDeck] = useState<Card[]>([]);
  const [playerCutCard, setPlayerCutCard] = useState<Card | null>(null);
  const [cpuCutCard, setCpuCutCard] = useState<Card | null>(null);
  const [cutWinner, setCutWinner] = useState<PlayerId | 'tie' | null>(null);

  // Round hands & deck
  const [drawDeck, setDrawDeck] = useState<Card[]>([]);
  const [starterCard, setStarterCard] = useState<Card | null>(null);
  const [playerHand, setPlayerHand] = useState<Card[]>([]);
  const [cpuHand, setCpuHand] = useState<Card[]>([]);
  const [selectedDiscardIds, setSelectedDiscardIds] = useState<string[]>([]);
  const [hintDiscardIds, setHintDiscardIds] = useState<string[]>([]);
  const [cribCards, setCribCards] = useState<Card[]>([]);

  // Preserved 4-card hands for The Show
  const [playerShowHand, setPlayerShowHand] = useState<Card[]>([]);
  const [cpuShowHand, setCpuShowHand] = useState<Card[]>([]);

  // Pegging state
  const [playerPegHand, setPlayerPegHand] = useState<Card[]>([]);
  const [cpuPegHand, setCpuPegHand] = useState<Card[]>([]);
  const [peggingSeq, setPeggingSeq] = useState<PeggingEntry[]>([]);
  const [runningCount, setRunningCount] = useState(0);
  const [peggingTurn, setPeggingTurn] = useState<PlayerId>('player');
  const [awaitingPlayerGo, setAwaitingPlayerGo] = useState(false);
  const [cpuSaidGo, setCpuSaidGo] = useState(false);
  const [lastPlayedBy, setLastPlayedBy] = useState<PlayerId | null>(null);
  const [peggingResetPending, setPeggingResetPending] = useState(false);

  // Show & summary state
  const [activeShow, setActiveShow] = useState<ActiveShowState | null>(null);
  const [pendingWin, setPendingWin] = useState<PlayerId | null>(null);
  const [roundSummary, setRoundSummary] = useState<RoundSummary | null>(null);

  // Match tracking
  const [matchWinner, setMatchWinner] = useState<PlayerId | null>(null);
  const [matchMaxHand, setMatchMaxHand] = useState(0);
  const [matchMaxCrib, setMatchMaxCrib] = useState(0);
  const [playerTotalPegging, setPlayerTotalPegging] = useState(0);
  const [cpuTotalPegging, setCpuTotalPegging] = useState(0);
  const [currentRoundPlayerPeg, setCurrentRoundPlayerPeg] = useState(0);
  const [currentRoundCpuPeg, setCurrentRoundCpuPeg] = useState(0);
  const [currentRoundPlayerHandPts, setCurrentRoundPlayerHandPts] = useState(0);
  const [currentRoundCpuHandPts, setCurrentRoundCpuHandPts] = useState(0);
  const [currentRoundCribPts, setCurrentRoundCribPts] = useState(0);
  const [currentRoundHeels, setCurrentRoundHeels] = useState<{ owner: PlayerId | null; pts: number }>({
    owner: null,
    pts: 0,
  });

  // Feedback & log
  const [statusMessage, setStatusMessage] = useState('');
  const [scoreToast, setScoreToast] = useState<ScoreEvent | null>(null);
  const [lastScorer, setLastScorer] = useState<ScoreEvent | null>(null);
  const [peggingLog, setPeggingLog] = useState<PeggingLogItem[]>([]);

  const timersRef = useRef<number[]>([]);
  const toastCounterRef = useRef(1);
  const logCounterRef = useRef(1);
  const playerScoreRef = useRef(0);
  const cpuScoreRef = useRef(0);
  const matchRecordedRef = useRef(false);
  const statsRef = useRef(stats);
  statsRef.current = stats;
  const matchStatsRef = useRef({
    maxHand: 0,
    maxCrib: 0,
    maxPegRound: 0,
    roundPlayerPeg: 0,
  });

  const clearAllTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter((t) => t !== id);
      fn();
    }, ms);
    timersRef.current.push(id);
  }, []);

  useEffect(() => {
    return () => clearAllTimers();
  }, [clearAllTimers]);

  const pushLog = useCallback(
    (text: string, player?: PlayerId, points?: number) => {
      const id = logCounterRef.current++;
      setPeggingLog((prev) => [{ id, round: roundNumber, text, player, points }, ...prev].slice(0, 14));
    },
    [roundNumber]
  );

  const showToast = useCallback((player: PlayerId, points: number, label: string) => {
    const event: ScoreEvent = { id: toastCounterRef.current++, player, points, label };
    setScoreToast(event);
    setLastScorer(event);
  }, []);

  const finalizeGame = useCallback(
    (winner: PlayerId, finalPlayerScore: number, finalCpuScore: number) => {
      if (matchRecordedRef.current) return;
      matchRecordedRef.current = true;
      clearAllTimers();

      const won = winner === 'player';
      const loserScore = won ? finalCpuScore : finalPlayerScore;
      const doubleSkunk = loserScore < DOUBLE_SKUNK_THRESHOLD;
      const skunk = loserScore < SKUNK_THRESHOLD;

      setMatchWinner(winner);
      setPendingWin(null);
      setPhase('GAME_OVER');

      if (won) {
        parlorAudio.playVictory();
        setStatusMessage(
          doubleSkunk
            ? 'Double skunk victory! Outstanding play.'
            : skunk
              ? 'Skunk victory! You reached 121 before 91.'
              : 'Congratulations — you pegged out at 121!'
        );
      } else {
        parlorAudio.playDefeat();
        setStatusMessage(
          doubleSkunk
            ? 'CPU wins with a double skunk.'
            : skunk
              ? 'CPU wins with a skunk.'
              : 'CPU reached 121 first. Rematch anytime.'
        );
      }

      const maxPeg = Math.max(matchStatsRef.current.maxPegRound, matchStatsRef.current.roundPlayerPeg);
      const updated = recordMatchStats(
        statsRef.current,
        {
          id: `${Date.now()}`,
          date: new Date().toISOString(),
          difficulty: prefs.difficulty,
          playerScore: finalPlayerScore,
          cpuScore: finalCpuScore,
          won,
          skunk,
          doubleSkunk,
          rounds: roundNumber,
          highestHand: matchStatsRef.current.maxHand,
          mugginsMode: prefs.mugginsMode,
        },
        matchStatsRef.current.maxHand,
        matchStatsRef.current.maxCrib,
        maxPeg
      );
      onStatsChange(updated);
    },
    [clearAllTimers, onStatsChange, prefs.difficulty, prefs.mugginsMode, roundNumber]
  );

  const awardPoints = useCallback(
    (who: PlayerId, points: number, label: string, isPegging = false) => {
      if (points <= 0) {
        return { won: false, pScore: playerScoreRef.current, cScore: cpuScoreRef.current };
      }

      let pScore = playerScoreRef.current;
      let cScore = cpuScoreRef.current;

      if (who === 'player') {
        pScore = Math.min(WINNING_SCORE, pScore + points);
        playerScoreRef.current = pScore;
        setPlayerPegs((prev) => advancePeg(prev, points));
        if (isPegging) {
          setPlayerTotalPegging((v) => v + points);
          setCurrentRoundPlayerPeg((v) => {
            const next = v + points;
            matchStatsRef.current.roundPlayerPeg = next;
            if (next > matchStatsRef.current.maxPegRound) {
              matchStatsRef.current.maxPegRound = next;
            }
            return next;
          });
        }
      } else {
        cScore = Math.min(WINNING_SCORE, cScore + points);
        cpuScoreRef.current = cScore;
        setCpuPegs((prev) => advancePeg(prev, points));
        if (isPegging) {
          setCpuTotalPegging((v) => v + points);
          setCurrentRoundCpuPeg((v) => v + points);
        }
      }

      showToast(who, points, label);
      pushLog(`${who === 'player' ? 'You' : 'CPU'} · ${label} (+${points})`, who, points);
      parlorAudio.playPegClick();
      if (points >= 2) parlorAudio.playScoreChime(points);

      const won = who === 'player' ? pScore >= WINNING_SCORE : cScore >= WINNING_SCORE;
      return { won, pScore, cScore };
    },
    [pushLog, showToast]
  );

  const startNewGame = useCallback(() => {
    clearAllTimers();
    matchRecordedRef.current = false;
    playerScoreRef.current = 0;
    cpuScoreRef.current = 0;
    matchStatsRef.current = { maxHand: 0, maxCrib: 0, maxPegRound: 0, roundPlayerPeg: 0 };

    setPlayerPegs({ front: 0, back: 0 });
    setCpuPegs({ front: 0, back: 0 });
    setRoundNumber(1);
    setMatchWinner(null);
    setPendingWin(null);
    setActiveShow(null);
    setRoundSummary(null);
    setMatchMaxHand(0);
    setMatchMaxCrib(0);
    setPlayerTotalPegging(0);
    setCpuTotalPegging(0);
    setPeggingLog([]);
    setScoreToast(null);
    setLastScorer(null);

    const deck = shuffleDeck(createDeck());
    setCutDeck(deck.slice(0, 14));
    setPlayerCutCard(null);
    setCpuCutCard(null);
    setCutWinner(null);
    setStarterCard(null);
    setPlayerHand([]);
    setCpuHand([]);
    setCribCards([]);
    setPhase('CUT_FOR_DEAL');
    setStatusMessage('Cut a card from the deck. Lowest card deals first (Ace is low).');
    parlorAudio.playCardSlide();
  }, [clearAllTimers]);

  // Start immediately on mount and whenever parent triggers a new game
  useEffect(() => {
    startNewGame();
  }, [restartNonce, startNewGame]);

  const dealRound = useCallback(
    (newDealer: PlayerId, newRoundNumber: number) => {
      clearAllTimers();
      const deck = shuffleDeck(createDeck());
      const pHand: Card[] = [];
      const cHand: Card[] = [];

      for (let i = 0; i < 6; i++) {
        if (newDealer === 'player') {
          cHand.push(deck[i * 2]);
          pHand.push(deck[i * 2 + 1]);
        } else {
          pHand.push(deck[i * 2]);
          cHand.push(deck[i * 2 + 1]);
        }
      }

      setDealer(newDealer);
      setRoundNumber(newRoundNumber);
      setDrawDeck(deck.slice(12));
      setStarterCard(null);
      setPlayerHand(sortCards(pHand));
      setCpuHand(cHand);
      setSelectedDiscardIds([]);
      setHintDiscardIds([]);
      setCribCards([]);
      setPlayerShowHand([]);
      setCpuShowHand([]);
      setPlayerPegHand([]);
      setCpuPegHand([]);
      setPeggingSeq([]);
      setRunningCount(0);
      setAwaitingPlayerGo(false);
      setCpuSaidGo(false);
      setLastPlayedBy(null);
      setPeggingResetPending(false);
      setActiveShow(null);
      setPendingWin(null);
      setRoundSummary(null);

      matchStatsRef.current.roundPlayerPeg = 0;
      setCurrentRoundPlayerPeg(0);
      setCurrentRoundCpuPeg(0);
      setCurrentRoundPlayerHandPts(0);
      setCurrentRoundCpuHandPts(0);
      setCurrentRoundCribPts(0);
      setCurrentRoundHeels({ owner: null, pts: 0 });

      setPhase('DISCARD');
      setStatusMessage(
        newDealer === 'player'
          ? 'Select 2 cards to discard to your crib.'
          : "Select 2 cards to discard to the CPU's crib."
      );
      parlorAudio.playCardSlide();
    },
    [clearAllTimers]
  );

  const handleCutForDeal = useCallback(
    (index: number) => {
      if (phase !== 'CUT_FOR_DEAL' || playerCutCard) return;
      const pCard = cutDeck[index];
      let cpuIdx = Math.floor(Math.random() * cutDeck.length);
      if (cpuIdx === index) cpuIdx = (cpuIdx + 1) % cutDeck.length;
      const cCard = cutDeck[cpuIdx];

      setPlayerCutCard(pCard);
      setCpuCutCard(cCard);
      parlorAudio.playCardSlide();

      if (pCard.rank === cCard.rank) {
        setCutWinner('tie');
        setStatusMessage(`Both cut ${rankName(pCard.rank)} — tie! Cut again.`);
        schedule(() => {
          setCutDeck(shuffleDeck(createDeck()).slice(0, 14));
          setPlayerCutCard(null);
          setCpuCutCard(null);
          setCutWinner(null);
          setStatusMessage('Pick another card to break the tie.');
        }, 1200);
      } else if (pCard.rank < cCard.rank) {
        setCutWinner('player');
        setStatusMessage(`You cut ${cardShort(pCard)} vs ${cardShort(cCard)} — you deal first.`);
      } else {
        setCutWinner('cpu');
        setStatusMessage(`You cut ${cardShort(pCard)} vs ${cardShort(cCard)} — CPU deals first.`);
      }
    },
    [cutDeck, phase, playerCutCard, schedule]
  );

  const toggleDiscardCard = useCallback(
    (cardId: string) => {
      if (phase !== 'DISCARD') return;
      parlorAudio.playCardSlide();
      setHintDiscardIds([]);
      setSelectedDiscardIds((prev) => {
        if (prev.includes(cardId)) return prev.filter((id) => id !== cardId);
        if (prev.length >= 2) return [prev[1], cardId];
        return [...prev, cardId];
      });
    },
    [phase]
  );

  const handleSuggestDiscard = useCallback(() => {
    if (phase !== 'DISCARD' || playerHand.length !== 6) return;
    const isMyCrib = dealer === 'player';
    const best = evaluateDiscards(playerHand, isMyCrib)[0];
    const ids = best.discard.map((c) => c.id);
    setHintDiscardIds(ids);
    setSelectedDiscardIds(ids);
    parlorAudio.playCardSlide();
    setStatusMessage(
      `Suggested: ${cardShort(best.discard[0])} & ${cardShort(best.discard[1])} (est. net ${best.netValue.toFixed(1)} pts).`
    );
  }, [dealer, phase, playerHand]);

  const handleConfirmDiscard = useCallback(() => {
    if (phase !== 'DISCARD' || selectedDiscardIds.length !== 2) return;

    const pDiscard = playerHand.filter((c) => selectedDiscardIds.includes(c.id));
    const pKeep = sortCards(playerHand.filter((c) => !selectedDiscardIds.includes(c.id)));

    const cDiscard = chooseCpuDiscard(cpuHand, dealer === 'cpu', prefs.difficulty);
    const cDiscardIds = new Set(cDiscard.map((c) => c.id));
    const cKeep = sortCards(cpuHand.filter((c) => !cDiscardIds.has(c.id)));

    setPlayerHand([]);
    setCpuHand([]);
    setSelectedDiscardIds([]);
    setHintDiscardIds([]);
    setPlayerShowHand(pKeep);
    setCpuShowHand(cKeep);
    setPlayerPegHand(pKeep);
    setCpuPegHand(cKeep);
    setCribCards([...pDiscard, ...cDiscard]);
    setPhase('CUT_STARTER');
    parlorAudio.playCardSlide();

    setStatusMessage(
      dealer === 'cpu'
        ? 'Cut the deck to reveal the starter card.'
        : 'CPU is cutting the deck for the starter card…'
    );
  }, [cpuHand, dealer, phase, playerHand, prefs.difficulty, selectedDiscardIds]);

  const performStarterCut = useCallback(
    (cutIndex?: number) => {
      if (drawDeck.length === 0 || starterCard) return;
      const idx =
        typeof cutIndex === 'number'
          ? Math.max(0, Math.min(drawDeck.length - 1, cutIndex))
          : 4 + Math.floor(Math.random() * Math.max(1, drawDeck.length - 8));

      const starter = drawDeck[idx];
      setStarterCard(starter);
      parlorAudio.playCardSlide();

      let wonNow = false;
      let pScore = playerScoreRef.current;
      let cScore = cpuScoreRef.current;
      let heelsDelay = 950;

      if (starter.rank === 11) {
        const res = awardPoints(dealer, 2, 'His Heels (Jack turned)');
        wonNow = res.won;
        pScore = res.pScore;
        cScore = res.cScore;
        setCurrentRoundHeels({ owner: dealer, pts: 2 });
        setStatusMessage(
          `Starter is ${cardShort(starter)} — His Heels! ${dealer === 'player' ? 'You peg' : 'CPU pegs'} 2.`
        );
        heelsDelay = 1550;
      } else {
        setStatusMessage(`Starter card is ${cardShort(starter)}.`);
      }

      if (wonNow) {
        schedule(() => finalizeGame(dealer, pScore, cScore), 900);
        return;
      }

      const firstLead: PlayerId = opponentOf(dealer);
      schedule(() => {
        setPhase('PEGGING');
        setPeggingTurn(firstLead);
        setRunningCount(0);
        setPeggingSeq([]);
        setAwaitingPlayerGo(false);
        setCpuSaidGo(false);
        setLastPlayedBy(null);
        setStatusMessage(
          firstLead === 'player' ? 'Your turn to lead the play.' : 'CPU leads the play…'
        );
      }, heelsDelay);
    },
    [awardPoints, dealer, drawDeck, finalizeGame, schedule, starterCard]
  );

  useEffect(() => {
    if (phase === 'CUT_STARTER' && dealer === 'player' && !starterCard) {
      schedule(() => performStarterCut(), 800);
    }
  }, [dealer, performStarterCut, phase, schedule, starterCard]);

  const openShowStep = useCallback(
    (step: 'non_dealer_hand' | 'dealer_hand' | 'crib') => {
      if (!starterCard) return;
      const nonDealer = opponentOf(dealer);
      let owner: PlayerId;
      let title: string;
      let handCards: Card[];
      let isCrib = false;
      let nextPhase: GamePhase;

      if (step === 'non_dealer_hand') {
        owner = nonDealer;
        handCards = nonDealer === 'player' ? playerShowHand : cpuShowHand;
        title = owner === 'player' ? 'Your Hand (Non-Dealer)' : 'CPU Hand (Non-Dealer)';
        nextPhase = 'SHOW_NON_DEALER';
      } else if (step === 'dealer_hand') {
        owner = dealer;
        handCards = dealer === 'player' ? playerShowHand : cpuShowHand;
        title = owner === 'player' ? 'Your Hand (Dealer)' : 'CPU Hand (Dealer)';
        nextPhase = 'SHOW_DEALER';
      } else {
        owner = dealer;
        handCards = sortCards(cribCards);
        title = owner === 'player' ? 'Your Crib' : 'CPU Crib';
        isCrib = true;
        nextPhase = 'SHOW_CRIB';
      }

      const result = scoreHand(handCards, starterCard, isCrib);
      const awaitingClaim = prefs.mugginsMode && owner === 'player';

      setPhase(nextPhase);
      setActiveShow({
        target: step,
        owner,
        title,
        handCards,
        starter: starterCard,
        isCrib,
        result,
        awaitingClaim,
      });
      parlorAudio.playCardSlide();

      if (awaitingClaim) {
        setStatusMessage(`Count your ${isCrib ? 'crib' : 'hand'} manually (Muggins is on).`);
        return;
      }

      if (owner === 'player') {
        if (isCrib) {
          setCurrentRoundCribPts(result.total);
          if (result.total > matchStatsRef.current.maxCrib) {
            matchStatsRef.current.maxCrib = result.total;
            setMatchMaxCrib(result.total);
          }
        } else {
          setCurrentRoundPlayerHandPts(result.total);
          if (result.total > matchStatsRef.current.maxHand) {
            matchStatsRef.current.maxHand = result.total;
            setMatchMaxHand(result.total);
          }
        }
      } else {
        if (isCrib) setCurrentRoundCribPts(result.total);
        else setCurrentRoundCpuHandPts(result.total);
      }

      const res = awardPoints(owner, result.total, `${isCrib ? 'Crib' : 'Hand'} (${result.total})`);
      if (result.total === 0) {
        pushLog(`${owner === 'player' ? 'You' : 'CPU'} · ${isCrib ? 'Crib' : 'Hand'} (Nineteen — 0)`, owner, 0);
      }
      if (res.won) {
        setPendingWin(owner);
        setStatusMessage(`${owner === 'player' ? 'You' : 'CPU'} pegged out to 121!`);
      } else {
        setStatusMessage(`${owner === 'player' ? 'Your' : 'CPU'} ${isCrib ? 'crib' : 'hand'} scored ${result.total}.`);
      }
    },
    [awardPoints, cpuShowHand, cribCards, dealer, playerShowHand, prefs.mugginsMode, pushLog, starterCard]
  );

  const executePeggingPlay = useCallback(
    (actor: PlayerId, card: Card) => {
      if (peggingResetPending) return;

      const actorHand = actor === 'player' ? playerPegHand : cpuPegHand;
      const other: PlayerId = opponentOf(actor);
      const otherHand = other === 'player' ? playerPegHand : cpuPegHand;

      const newActorHand = actorHand.filter((c) => c.id !== card.id);
      const newCount = runningCount + cardValue(card);
      const seqCards = [...peggingSeq.map((e) => e.card), card];
      const scored = scorePeggingPlay(seqCards, newCount);

      const newEntry: PeggingEntry = {
        card,
        playedBy: actor,
        runningCount: newCount,
        pointsAwarded: scored.points,
        reason: scored.summary || undefined,
      };
      const newSeq = [...peggingSeq, newEntry];

      if (actor === 'player') setPlayerPegHand(newActorHand);
      else setCpuPegHand(newActorHand);

      setPeggingSeq(newSeq);
      setRunningCount(newCount);
      setLastPlayedBy(actor);
      setAwaitingPlayerGo(false);
      setCpuSaidGo(false);
      parlorAudio.playCardSlide();

      let won = false;
      let pScore = playerScoreRef.current;
      let cScore = cpuScoreRef.current;

      if (scored.points > 0) {
        const res = awardPoints(actor, scored.points, scored.summary, true);
        won = res.won;
        pScore = res.pScore;
        cScore = res.cScore;
        setStatusMessage(`${actor === 'player' ? 'You' : 'CPU'} played ${cardShort(card)} — ${scored.summary}!`);
      } else {
        setStatusMessage(`${actor === 'player' ? 'You' : 'CPU'} played ${cardShort(card)}. Count is ${newCount}.`);
      }

      if (won) {
        schedule(() => finalizeGame(actor, pScore, cScore), 850);
        return;
      }

      if (newActorHand.length === 0 && otherHand.length === 0) {
        if (newCount < 31) {
          const lastRes = awardPoints(actor, 1, 'Last card', true);
          if (lastRes.won) {
            schedule(() => finalizeGame(actor, lastRes.pScore, lastRes.cScore), 850);
            return;
          }
          setStatusMessage(`${actor === 'player' ? 'You score' : 'CPU scores'} 1 for last card. Counting hands…`);
        } else {
          setStatusMessage('Thirty-one ends the play. Counting hands…');
        }
        setPeggingResetPending(true);
        schedule(() => {
          setPeggingResetPending(false);
          openShowStep('non_dealer_hand');
        }, 1250);
        return;
      }

      if (newCount === 31) {
        const nextLead = otherHand.length > 0 ? other : actor;
        setPeggingResetPending(true);
        schedule(() => {
          setPeggingSeq([]);
          setRunningCount(0);
          setCpuSaidGo(false);
          setAwaitingPlayerGo(false);
          setPeggingResetPending(false);
          setPeggingTurn(nextLead);
          setStatusMessage(
            nextLead === 'player'
              ? 'Count resets to 0. Your lead.'
              : 'Count resets to 0. CPU leads…'
          );
        }, 1050);
        return;
      }

      const otherLegal = getLegalPeggingCards(otherHand, newCount);
      const actorLegal = getLegalPeggingCards(newActorHand, newCount);

      if (otherLegal.length > 0) {
        setPeggingTurn(other);
        return;
      }

      if (other === 'player' && otherHand.length > 0) {
        setPeggingTurn('player');
        setAwaitingPlayerGo(true);
        setStatusMessage('No legal play — say Go.');
        return;
      }

      if (other === 'cpu' && otherHand.length > 0) {
        setCpuSaidGo(true);
        parlorAudio.playGoKnock();
        pushLog('CPU says Go');
      }

      if (actorLegal.length > 0) {
        setPeggingTurn(actor);
        setStatusMessage(
          otherHand.length > 0
            ? `${other === 'cpu' ? 'CPU' : 'You'} said Go — ${actor === 'player' ? 'play again' : 'CPU plays again'}.`
            : `${actor === 'player' ? 'Play your remaining card.' : 'CPU plays remaining card…'}`
        );
      } else {
        const goRes = awardPoints(actor, 1, 'Go', true);
        if (goRes.won) {
          schedule(() => finalizeGame(actor, goRes.pScore, goRes.cScore), 850);
          return;
        }
        const nextLead = otherHand.length > 0 ? other : actor;
        setPeggingResetPending(true);
        setStatusMessage(`${actor === 'player' ? 'You score' : 'CPU scores'} 1 for Go. Resetting count…`);
        schedule(() => {
          setPeggingSeq([]);
          setRunningCount(0);
          setCpuSaidGo(false);
          setAwaitingPlayerGo(false);
          setPeggingResetPending(false);
          setPeggingTurn(nextLead);
          setStatusMessage(
            nextLead === 'player' ? 'Count resets to 0. Your lead.' : 'Count resets to 0. CPU leads…'
          );
        }, 1050);
      }
    },
    [
      awardPoints,
      cpuPegHand,
      finalizeGame,
      openShowStep,
      peggingResetPending,
      peggingSeq,
      playerPegHand,
      pushLog,
      runningCount,
      schedule,
    ]
  );

  const handlePlayerGo = useCallback(() => {
    if (phase !== 'PEGGING' || !awaitingPlayerGo || peggingResetPending) return;
    setAwaitingPlayerGo(false);
    parlorAudio.playGoKnock();
    pushLog('You say Go');

    const cpuLegal = getLegalPeggingCards(cpuPegHand, runningCount);
    if (cpuLegal.length > 0) {
      setPeggingTurn('cpu');
      setStatusMessage('You said Go — CPU plays again…');
    } else {
      const winnerOfGo = lastPlayedBy ?? 'cpu';
      const goRes = awardPoints(winnerOfGo, 1, 'Go', true);
      if (goRes.won) {
        schedule(() => finalizeGame(winnerOfGo, goRes.pScore, goRes.cScore), 850);
        return;
      }
      const nextLead: PlayerId = playerPegHand.length > 0 ? 'player' : 'cpu';
      setPeggingResetPending(true);
      setStatusMessage(`${winnerOfGo === 'player' ? 'You score' : 'CPU scores'} 1 for Go. Resetting count…`);
      schedule(() => {
        setPeggingSeq([]);
        setRunningCount(0);
        setCpuSaidGo(false);
        setPeggingResetPending(false);
        setPeggingTurn(nextLead);
        setStatusMessage(
          nextLead === 'player' ? 'Count resets to 0. Your lead.' : 'Count resets to 0. CPU leads…'
        );
      }, 1000);
    }
  }, [
    awardPoints,
    awaitingPlayerGo,
    cpuPegHand,
    finalizeGame,
    lastPlayedBy,
    peggingResetPending,
    phase,
    playerPegHand.length,
    pushLog,
    runningCount,
    schedule,
  ]);

  useEffect(() => {
    if (phase !== 'PEGGING' || peggingTurn !== 'cpu' || peggingResetPending || awaitingPlayerGo) {
      return;
    }

    const legal = getLegalPeggingCards(cpuPegHand, runningCount);
    if (legal.length === 0) {
      schedule(() => {
        const playerLegal = getLegalPeggingCards(playerPegHand, runningCount);
        if (playerLegal.length > 0) {
          setCpuSaidGo(true);
          parlorAudio.playGoKnock();
          pushLog('CPU says Go');
          setPeggingTurn('player');
          setStatusMessage('CPU says Go — your play.');
        } else {
          const goOwner = lastPlayedBy ?? 'player';
          const res = awardPoints(goOwner, 1, 'Go', true);
          if (res.won) {
            finalizeGame(goOwner, res.pScore, res.cScore);
            return;
          }
          const nextLead: PlayerId = playerPegHand.length > 0 ? 'player' : 'cpu';
          setPeggingSeq([]);
          setRunningCount(0);
          setCpuSaidGo(false);
          setPeggingTurn(nextLead);
        }
      }, 550);
      return;
    }

    const delay = runningCount === 0 ? 680 : 620;
    schedule(() => {
      const card = chooseCpuPeggingCard(
        cpuPegHand,
        peggingSeq.map((e) => e.card),
        runningCount,
        cpuScoreRef.current,
        playerScoreRef.current,
        prefs.difficulty
      );
      if (card) executePeggingPlay('cpu', card);
    }, delay);
  }, [
    awaitingPlayerGo,
    awardPoints,
    cpuPegHand,
    executePeggingPlay,
    finalizeGame,
    lastPlayedBy,
    peggingResetPending,
    peggingSeq,
    peggingTurn,
    phase,
    playerPegHand,
    prefs.difficulty,
    pushLog,
    runningCount,
    schedule,
  ]);

  const handleSubmitClaim = useCallback(
    (claimed: number) => {
      if (!activeShow || !activeShow.awaitingClaim) return;
      const actual = activeShow.result.total;
      let deltaStolen = 0;
      let message = '';

      let wonPlayer = false;
      let wonCpu = false;

      if (claimed === actual) {
        const res = awardPoints('player', actual, `${activeShow.isCrib ? 'Crib' : 'Hand'} (${actual})`);
        wonPlayer = res.won;
        message = `Exact count! You scored all ${actual} ${actual === 1 ? 'point' : 'points'}.`;
      } else if (claimed < actual) {
        deltaStolen = actual - claimed;
        const pRes = awardPoints('player', claimed, `${activeShow.isCrib ? 'Crib' : 'Hand'} claimed (${claimed})`);
        wonPlayer = pRes.won;
        if (!wonPlayer) {
          const cRes = awardPoints('cpu', deltaStolen, `Muggins steal (${deltaStolen})`);
          wonCpu = cRes.won;
          parlorAudio.playMuggins();
        }
        message = `Muggins! True score was ${actual} (you claimed ${claimed}). CPU pegs the missed ${deltaStolen}.`;
      } else {
        const res = awardPoints('player', actual, `${activeShow.isCrib ? 'Crib' : 'Hand'} (${actual})`);
        wonPlayer = res.won;
        message = `Overcounted (${claimed}). The actual hand value is ${actual}, so you peg ${actual}.`;
      }

      if (activeShow.isCrib) {
        setCurrentRoundCribPts(actual);
        if (actual > matchStatsRef.current.maxCrib) {
          matchStatsRef.current.maxCrib = actual;
          setMatchMaxCrib(actual);
        }
      } else {
        setCurrentRoundPlayerHandPts(actual);
        if (actual > matchStatsRef.current.maxHand) {
          matchStatsRef.current.maxHand = actual;
          setMatchMaxHand(actual);
        }
      }

      if (wonPlayer) setPendingWin('player');
      else if (wonCpu) setPendingWin('cpu');

      setActiveShow({
        ...activeShow,
        awaitingClaim: false,
        claimedScore: claimed,
        mugginsOutcome: { claimed, actual, deltaStolen, message },
      });
    },
    [activeShow, awardPoints]
  );

  const handleShowContinue = useCallback(() => {
    if (pendingWin) {
      finalizeGame(pendingWin, playerScoreRef.current, cpuScoreRef.current);
      return;
    }

    if (phase === 'SHOW_NON_DEALER') {
      openShowStep('dealer_hand');
    } else if (phase === 'SHOW_DEALER') {
      openShowStep('crib');
    } else if (phase === 'SHOW_CRIB') {
      setActiveShow(null);
      setRoundSummary({
        roundNumber,
        dealer,
        playerPegging: currentRoundPlayerPeg,
        cpuPegging: currentRoundCpuPeg,
        playerHand: currentRoundPlayerHandPts,
        cpuHand: currentRoundCpuHandPts,
        cribPoints: currentRoundCribPts,
        cribOwner: dealer,
        heelsPoints: currentRoundHeels.pts,
        heelsOwner: currentRoundHeels.owner,
      });
      setPhase('ROUND_COMPLETE');
      setStatusMessage(`Hand ${roundNumber} complete.`);
    }
  }, [
    currentRoundCpuHandPts,
    currentRoundCpuPeg,
    currentRoundCribPts,
    currentRoundHeels.owner,
    currentRoundHeels.pts,
    currentRoundPlayerHandPts,
    currentRoundPlayerPeg,
    dealer,
    finalizeGame,
    openShowStep,
    pendingWin,
    phase,
    roundNumber,
  ]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;

      if (e.key === 'Enter' || e.key === ' ') {
        if (phase === 'CUT_FOR_DEAL' && cutWinner && cutWinner !== 'tie') {
          e.preventDefault();
          dealRound(cutWinner, 1);
        } else if (phase === 'DISCARD' && selectedDiscardIds.length === 2) {
          e.preventDefault();
          handleConfirmDiscard();
        } else if (phase === 'CUT_STARTER' && dealer === 'cpu' && !starterCard) {
          e.preventDefault();
          performStarterCut();
        } else if (phase === 'PEGGING' && awaitingPlayerGo) {
          e.preventDefault();
          handlePlayerGo();
        } else if (
          (phase === 'SHOW_NON_DEALER' || phase === 'SHOW_DEALER' || phase === 'SHOW_CRIB') &&
          activeShow &&
          !activeShow.awaitingClaim
        ) {
          e.preventDefault();
          handleShowContinue();
        } else if (phase === 'ROUND_COMPLETE') {
          e.preventDefault();
          dealRound(opponentOf(dealer), roundNumber + 1);
        }
      }

      if (/^[1-6]$/.test(e.key)) {
        const idx = Number(e.key) - 1;
        if (phase === 'DISCARD' && playerHand[idx]) {
          toggleDiscardCard(playerHand[idx].id);
        } else if (phase === 'PEGGING' && peggingTurn === 'player' && !awaitingPlayerGo && !peggingResetPending) {
          const card = playerPegHand[idx];
          if (card && runningCount + cardValue(card) <= 31) {
            executePeggingPlay('player', card);
          }
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    activeShow,
    awaitingPlayerGo,
    cutWinner,
    dealRound,
    dealer,
    executePeggingPlay,
    handleConfirmDiscard,
    handlePlayerGo,
    handleShowContinue,
    peggingResetPending,
    peggingTurn,
    performStarterCut,
    phase,
    playerHand,
    playerPegHand,
    roundNumber,
    runningCount,
    selectedDiscardIds.length,
    starterCard,
    toggleDiscardCard,
  ]);

  const legalPlayerPegIds = useMemo(() => {
    if (phase !== 'PEGGING' || peggingTurn !== 'player' || peggingResetPending) return new Set<string>();
    return new Set(getLegalPeggingCards(playerPegHand, runningCount).map((c) => c.id));
  }, [peggingResetPending, peggingTurn, phase, playerPegHand, runningCount]);

  const showContinueLabel = useMemo(() => {
    if (pendingWin) return 'View Final Score';
    if (phase === 'SHOW_NON_DEALER') return 'Count Dealer Hand';
    if (phase === 'SHOW_DEALER') return 'Count the Crib';
    return 'Finish Round';
  }, [pendingWin, phase]);

  return (
    <section
      aria-label="Live Cribbage Game"
      className="w-full max-w-[1280px] mx-auto px-3 sm:px-6 py-3 sm:py-4 flex flex-col gap-3 sm:gap-4"
    >
      {/* Compact Workspace Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-[#d6cbb5]">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[#c7bc9f]">Strength:</span>
          <div className="inline-flex items-center p-0.5 rounded-lg bg-black/25 border border-white/10">
            {(['relaxed', 'standard', 'expert'] as Difficulty[]).map((level) => (
              <button
                key={level}
                type="button"
                onClick={() => onUpdatePrefs({ difficulty: level })}
                className={`px-2.5 py-1 rounded-md capitalize text-xs font-medium transition-colors whitespace-nowrap ${
                  prefs.difficulty === level
                    ? 'bg-[#d4af37] text-[#1a1308]'
                    : 'text-[#dfd5c1] hover:text-white'
                }`}
              >
                {level}
              </button>
            ))}
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={prefs.mugginsMode}
            onClick={() => onUpdatePrefs({ mugginsMode: !prefs.mugginsMode })}
            className={`px-2.5 py-1 rounded-md text-xs font-medium border transition-colors whitespace-nowrap ${
              prefs.mugginsMode
                ? 'bg-[#d4af37]/20 border-[#d4af37]/60 text-[#e6c968]'
                : 'bg-black/20 border-white/10 text-[#cfc6b3] hover:text-white'
            }`}
          >
            Muggins: {prefs.mugginsMode ? 'On' : 'Off'}
          </button>
        </div>

        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={onOpenRules}
            className="hover:text-[#e6c968] transition-colors whitespace-nowrap"
          >
            Scoring Chart
          </button>
          <button
            type="button"
            onClick={onOpenStats}
            className="hover:text-[#e6c968] transition-colors whitespace-nowrap"
          >
            Record ({stats.wins}–{stats.losses})
          </button>
          <button
            type="button"
            onClick={() => onUpdatePrefs({ soundEnabled: !prefs.soundEnabled })}
            aria-label={prefs.soundEnabled ? 'Mute sound' : 'Unmute sound'}
            className="inline-flex items-center gap-1 hover:text-[#e6c968] transition-colors whitespace-nowrap"
          >
            {prefs.soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            <span className="hidden sm:inline">{prefs.soundEnabled ? 'Sound' : 'Muted'}</span>
          </button>
        </div>
      </div>

      {/* Walnut Wooden 121-Hole Pegboard */}
      <Pegboard
        playerPegs={playerPegs}
        cpuPegs={cpuPegs}
        dealer={dealer}
        lastScorer={lastScorer}
      />

      {/* Compact table meta line */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs sm:text-sm text-[#d6cbb5]">
        <div className="flex items-center gap-2.5 flex-wrap">
          <span className="font-mono text-[#fdf8ef] tabular-nums">Hand {roundNumber}</span>
          <span aria-hidden="true">·</span>
          <span className="text-[#e6c968]">
            {dealer === 'player' ? 'Your deal & crib' : 'CPU deal & crib'}
          </span>
        </div>
        <div className="text-[#f3ead6] font-medium truncate max-w-full sm:max-w-md">
          {statusMessage}
        </div>
      </div>

      {/* Active Table Surface */}
      <div className="flex flex-col justify-between gap-4 sm:gap-5 relative min-h-[430px]">
        {phase === 'CUT_FOR_DEAL' && (
          <div className="flex-1 flex flex-col items-center justify-center gap-6 py-6">
            <div className="text-center">
              <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#fdf8ef]">
                Cut for First Deal
              </h1>
              <p className="text-sm text-[#d4c9b2] mt-1">
                Pick any card from the spread. Lowest card deals first and gets the first crib.
              </p>
            </div>

            {!playerCutCard && (
              <div className="flex items-center justify-center -space-x-6 sm:-space-x-7 py-2 max-w-full overflow-x-auto px-4">
                {cutDeck.map((c, idx) => (
                  <PlayingCard
                    key={c.id}
                    faceDown
                    size="md"
                    playable
                    onClick={() => handleCutForDeal(idx)}
                    ariaLabel={`Cut card ${idx + 1}`}
                    className="animate-card-enter"
                    style={{ animationDelay: `${idx * 18}ms` }}
                  />
                ))}
              </div>
            )}

            {playerCutCard && cpuCutCard && (
              <div className="flex items-center justify-center gap-8 sm:gap-14 py-2 animate-card-enter">
                <div className="flex flex-col items-center gap-2">
                  <PlayingCard card={playerCutCard} size="xl" highlighted={cutWinner === 'player'} />
                  <span className="text-sm text-[#f2e8d5]">
                    You {cutWinner === 'player' ? '· Deal First' : ''}
                  </span>
                </div>
                <span className="font-display text-xl text-[#d4af37]">vs</span>
                <div className="flex flex-col items-center gap-2">
                  <PlayingCard card={cpuCutCard} size="xl" highlighted={cutWinner === 'cpu'} />
                  <span className="text-sm text-[#f2e8d5]">
                    CPU {cutWinner === 'cpu' ? '· Deals First' : ''}
                  </span>
                </div>
              </div>
            )}

            {cutWinner && cutWinner !== 'tie' && (
              <button
                type="button"
                onClick={() => dealRound(cutWinner, 1)}
                className="px-7 py-2.5 rounded-lg bg-[#d4af37] text-[#1a1308] text-sm font-semibold hover:bg-[#e6c968] transition-colors shadow-lg whitespace-nowrap"
              >
                Deal First Hand
              </button>
            )}
          </div>
        )}

        {(phase === 'DISCARD' || phase === 'CUT_STARTER' || phase === 'PEGGING') && (
          <>
            {/* Opponent Zone */}
            <div className="flex flex-col items-center gap-2">
              <div className="flex items-center gap-2.5 text-xs text-[#d6cbb5]">
                <span>CPU Hand</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  {phase === 'PEGGING' ? cpuPegHand.length : cpuHand.length} cards
                </span>
                {cpuSaidGo && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#e6c968] font-medium">Go!</span>
                  </>
                )}
              </div>
              <div className="flex items-center justify-center -space-x-4 sm:-space-x-3">
                {(phase === 'PEGGING' ? cpuPegHand : cpuHand).map((c, idx) => (
                  <PlayingCard
                    key={c.id}
                    faceDown
                    size="md"
                    className="animate-card-slide"
                    style={{ animationDelay: `${idx * 35}ms` }}
                  />
                ))}
                {phase === 'CUT_STARTER' &&
                  Array.from({ length: 4 }).map((_, i) => (
                    <PlayingCard key={`cpu-wait-${i}`} faceDown size="md" />
                  ))}
              </div>
            </div>

            {/* Center Arena */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center py-2">
              <div className="md:col-span-3 flex items-center justify-center md:justify-start gap-3">
                <div className="flex flex-col items-center gap-1.5">
                  {starterCard ? (
                    <PlayingCard card={starterCard} size="md" starterBadge />
                  ) : phase === 'CUT_STARTER' && dealer === 'cpu' ? (
                    <PlayingCard
                      faceDown
                      size="md"
                      playable
                      onClick={() => performStarterCut()}
                      ariaLabel="Cut deck to reveal starter card"
                    />
                  ) : (
                    <PlayingCard faceDown size="md" dimmed={phase === 'DISCARD'} />
                  )}
                  <span className="text-xs text-[#cfc6b3]">
                    {starterCard
                      ? `Starter · ${cardShort(starterCard)}`
                      : phase === 'CUT_STARTER' && dealer === 'cpu'
                        ? 'Click to cut'
                        : 'Deck'}
                  </span>
                </div>
              </div>

              <div className="md:col-span-6 flex flex-col items-center justify-center min-h-[146px] rounded-2xl bg-black/18 border border-[#d4af37]/18 px-4 py-3 relative">
                {scoreToast && phase === 'PEGGING' && (
                  <div
                    key={scoreToast.id}
                    className="absolute -top-3.5 left-1/2 -translate-x-1/2 z-20 px-3.5 py-1 rounded-md bg-[#d4af37] text-[#1a1308] text-xs font-semibold shadow-lg whitespace-nowrap animate-toast-pop pointer-events-none"
                  >
                    {scoreToast.player === 'player' ? 'You' : 'CPU'} +{scoreToast.points} · {scoreToast.label}
                  </div>
                )}

                {phase === 'CUT_STARTER' && dealer === 'cpu' && !starterCard && (
                  <div className="flex flex-col items-center gap-3">
                    <span className="text-sm text-[#f2e8d5]">Pick a slice to cut the starter card</span>
                    <div className="flex items-center justify-center -space-x-7 sm:-space-x-8 px-2">
                      {Array.from({ length: 10 }).map((_, idx) => (
                        <PlayingCard
                          key={`cut-${idx}`}
                          faceDown
                          size="sm"
                          playable
                          onClick={() => performStarterCut(Math.floor((idx / 10) * drawDeck.length))}
                          ariaLabel={`Cut deck position ${idx + 1}`}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {phase === 'CUT_STARTER' && (dealer === 'player' || starterCard) && (
                  <div className="text-center text-sm text-[#e5dac4]">
                    {starterCard
                      ? starterCard.rank === 11
                        ? `His Heels! ${dealer === 'player' ? 'You peg' : 'CPU pegs'} +2 points.`
                        : `Starter revealed: ${cardShort(starterCard)}. Starting play…`
                      : 'CPU is cutting the deck…'}
                  </div>
                )}

                {phase === 'DISCARD' && (
                  <div className="text-center max-w-sm">
                    <div className="font-display text-lg text-[#fdf8ef]">
                      {dealer === 'player' ? 'Build Your Crib' : "Watch the CPU's Crib"}
                    </div>
                    <p className="text-xs sm:text-sm text-[#cfc6b3] mt-1">
                      {dealer === 'player'
                        ? 'Keep strong combinations and toss fives, pairs, or connected cards into your crib.'
                        : 'Avoid tossing fives, pairs, or cards summing to 15 into the opponent’s crib.'}
                    </p>
                  </div>
                )}

                {phase === 'PEGGING' && (
                  <div className="w-full flex flex-col items-center gap-2.5">
                    <div className="flex items-baseline gap-2">
                      <span className="text-xs text-[#cfc6b3]">Running count</span>
                      <span className="font-mono text-2xl font-semibold text-[#e6c968] tabular-nums">
                        {runningCount}
                      </span>
                      <span className="font-mono text-xs text-[#bcae94] tabular-nums">/ 31</span>
                    </div>

                    <div className="flex items-center justify-center min-h-[104px] -space-x-5 sm:-space-x-4 max-w-full overflow-x-auto px-4 py-1">
                      {peggingSeq.length === 0 ? (
                        <span className="text-xs text-[#bcae94]">
                          {peggingTurn === 'player' ? 'Lead any card to start the count.' : 'Waiting for CPU lead…'}
                        </span>
                      ) : (
                        peggingSeq.map((entry, idx) => (
                          <div
                            key={`${entry.card.id}-${idx}`}
                            className={`flex flex-col items-center gap-1 transition-transform ${
                              entry.playedBy === 'cpu' ? '-translate-y-1.5' : 'translate-y-1.5'
                            }`}
                          >
                            <PlayingCard
                              card={entry.card}
                              size="md"
                              highlighted={entry.pointsAwarded > 0 && idx === peggingSeq.length - 1}
                              className="animate-card-slide"
                            />
                            <span className="text-[10px] font-mono text-[#cfc6b3]/85">
                              {entry.playedBy === 'player' ? 'You' : 'CPU'}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="md:col-span-3 flex items-center justify-center md:justify-end">
                <div className="flex flex-col items-center gap-1.5">
                  <div className="relative h-[96px] sm:h-[110px] w-[108px] flex items-center justify-center">
                    {cribCards.length === 0 ? (
                      <div className="w-[68px] h-[96px] sm:w-[78px] sm:h-[110px] rounded-lg border border-dashed border-[#d4af37]/35 flex items-center justify-center text-[11px] text-[#cfc6b3]/70">
                        Crib
                      </div>
                    ) : (
                      cribCards.map((c, idx) => (
                        <div
                          key={c.id}
                          className="absolute"
                          style={{
                            transform: `translate(${(idx - 1.5) * 8}px, ${(idx - 1.5) * -1.5}px) rotate(${(idx - 1.5) * 3}deg)`,
                          }}
                        >
                          <PlayingCard faceDown size="md" />
                        </div>
                      ))
                    )}
                  </div>
                  <span className="text-xs text-[#e6c968]">
                    {dealer === 'player' ? 'Your Crib' : 'CPU Crib'} · {cribCards.length}/4
                  </span>
                </div>
              </div>
            </div>

            {/* Player Zone */}
            <div className="flex flex-col items-center gap-3 pt-1">
              <div className="flex flex-wrap items-center justify-center gap-3 min-h-[38px]">
                {phase === 'DISCARD' && (
                  <>
                    <button
                      type="button"
                      onClick={handleConfirmDiscard}
                      disabled={selectedDiscardIds.length !== 2}
                      className={`px-6 py-2 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap ${
                        selectedDiscardIds.length === 2
                          ? 'bg-[#d4af37] text-[#1a1308] hover:bg-[#e6c968] shadow-md'
                          : 'bg-white/10 text-[#bcae94] cursor-not-allowed'
                      }`}
                    >
                      {selectedDiscardIds.length === 2
                        ? `Discard to ${dealer === 'player' ? 'Your' : 'CPU'} Crib`
                        : `Select ${2 - selectedDiscardIds.length} more card${selectedDiscardIds.length === 1 ? '' : 's'}`}
                    </button>
                    <button
                      type="button"
                      onClick={handleSuggestDiscard}
                      className="text-xs sm:text-sm text-[#e6c968]/90 hover:text-[#fdf8ef] underline underline-offset-4 decoration-[#e6c968]/40 transition-colors whitespace-nowrap px-2 py-1"
                    >
                      Suggest discard
                    </button>
                  </>
                )}

                {phase === 'PEGGING' && awaitingPlayerGo && (
                  <button
                    type="button"
                    onClick={handlePlayerGo}
                    className="px-7 py-2 rounded-lg bg-[#d4af37] text-[#1a1308] text-sm font-semibold hover:bg-[#e6c968] transition-colors shadow-md whitespace-nowrap"
                  >
                    Say Go
                  </button>
                )}

                {phase === 'PEGGING' && !awaitingPlayerGo && (
                  <span className="text-xs sm:text-sm text-[#e8e0cf]">
                    {peggingTurn === 'player' && !peggingResetPending
                      ? 'Your turn — play a highlighted card (or press 1–4).'
                      : peggingResetPending
                        ? 'Resetting count…'
                        : 'CPU is thinking…'}
                  </span>
                )}
              </div>

              <div className="flex items-end justify-center gap-2 sm:gap-3 flex-wrap min-h-[138px]">
                {phase === 'DISCARD' &&
                  playerHand.map((card, idx) => {
                    const isSelected = selectedDiscardIds.includes(card.id);
                    const isHint = hintDiscardIds.includes(card.id);
                    return (
                      <div key={card.id} className="flex flex-col items-center gap-1">
                        <PlayingCard
                          card={card}
                          size="lg"
                          selected={isSelected}
                          highlighted={!isSelected && isHint}
                          playable
                          onClick={() => toggleDiscardCard(card.id)}
                          className="animate-card-enter"
                          style={{ animationDelay: `${idx * 35}ms` }}
                        />
                        <span className="text-[10px] font-mono text-[#bcae94]/70">{idx + 1}</span>
                      </div>
                    );
                  })}

                {phase === 'CUT_STARTER' &&
                  playerShowHand.map((card) => <PlayingCard key={card.id} card={card} size="lg" />)}

                {phase === 'PEGGING' &&
                  playerPegHand.map((card, idx) => {
                    const isLegal = legalPlayerPegIds.has(card.id) && !awaitingPlayerGo;
                    return (
                      <div key={card.id} className="flex flex-col items-center gap-1">
                        <PlayingCard
                          card={card}
                          size="lg"
                          playable={isLegal}
                          dimmed={peggingTurn === 'player' && !isLegal}
                          onClick={isLegal ? () => executePeggingPlay('player', card) : undefined}
                        />
                        <span className="text-[10px] font-mono text-[#bcae94]/70">{idx + 1}</span>
                      </div>
                    );
                  })}
              </div>
            </div>
          </>
        )}

        {(phase === 'SHOW_NON_DEALER' || phase === 'SHOW_DEALER' || phase === 'SHOW_CRIB') &&
          activeShow && (
            <div className="flex-1 flex items-center justify-center py-4">
              <ShowBreakdown
                show={activeShow}
                onSubmitClaim={handleSubmitClaim}
                onContinue={handleShowContinue}
                continueLabel={showContinueLabel}
                isGameWinning={pendingWin !== null}
              />
            </div>
          )}

        {phase === 'ROUND_COMPLETE' && roundSummary && (
          <div className="flex-1 flex items-center justify-center py-4">
            <div className="w-full max-w-xl rounded-2xl bg-[#0e2d21]/95 border border-[#d4af37]/35 shadow-[0_18px_46px_rgba(0,0,0,0.55)] p-6 sm:p-7 animate-card-enter">
              <h2 className="font-display text-2xl font-semibold text-[#fdf8ef]">
                Hand {roundSummary.roundNumber} Summary
              </h2>
              <p className="text-sm text-[#cfc6b3] mt-1">
                {dealer === 'player' ? 'CPU deals next round.' : 'You deal next round.'}
              </p>

              <div className="mt-5 divide-y divide-white/10 text-sm">
                <div className="grid grid-cols-3 py-2 text-xs text-[#c7bc9f]">
                  <span>Scoring Phase</span>
                  <span className="text-right">You</span>
                  <span className="text-right">CPU</span>
                </div>
                {roundSummary.heelsPoints > 0 && (
                  <div className="grid grid-cols-3 py-2.5 font-mono tabular-nums">
                    <span className="font-sans text-[#e8e0cf]">His Heels</span>
                    <span className="text-right text-[#fdf8ef]">
                      {roundSummary.heelsOwner === 'player' ? `+${roundSummary.heelsPoints}` : '—'}
                    </span>
                    <span className="text-right text-[#fdf8ef]">
                      {roundSummary.heelsOwner === 'cpu' ? `+${roundSummary.heelsPoints}` : '—'}
                    </span>
                  </div>
                )}
                <div className="grid grid-cols-3 py-2.5 font-mono tabular-nums">
                  <span className="font-sans text-[#e8e0cf]">Pegging (Play)</span>
                  <span className="text-right text-[#fdf8ef]">+{roundSummary.playerPegging}</span>
                  <span className="text-right text-[#fdf8ef]">+{roundSummary.cpuPegging}</span>
                </div>
                <div className="grid grid-cols-3 py-2.5 font-mono tabular-nums">
                  <span className="font-sans text-[#e8e0cf]">Hand Show</span>
                  <span className="text-right text-[#fdf8ef]">+{roundSummary.playerHand}</span>
                  <span className="text-right text-[#fdf8ef]">+{roundSummary.cpuHand}</span>
                </div>
                <div className="grid grid-cols-3 py-2.5 font-mono tabular-nums">
                  <span className="font-sans text-[#e8e0cf]">Crib</span>
                  <span className="text-right text-[#fdf8ef]">
                    {roundSummary.cribOwner === 'player' ? `+${roundSummary.cribPoints}` : '—'}
                  </span>
                  <span className="text-right text-[#fdf8ef]">
                    {roundSummary.cribOwner === 'cpu' ? `+${roundSummary.cribPoints}` : '—'}
                  </span>
                </div>
                <div className="grid grid-cols-3 py-3 font-mono font-semibold tabular-nums text-[#e6c968]">
                  <span className="font-sans">Board Total</span>
                  <span className="text-right">{playerPegs.front}</span>
                  <span className="text-right">{cpuPegs.front}</span>
                </div>
              </div>

              <div className="mt-6 flex justify-end">
                <button
                  type="button"
                  onClick={() => dealRound(opponentOf(dealer), roundNumber + 1)}
                  className="px-6 py-2.5 rounded-lg bg-[#d4af37] text-[#1a1308] text-sm font-semibold hover:bg-[#e6c968] transition-colors whitespace-nowrap"
                >
                  Deal Next Hand
                </button>
              </div>
            </div>
          </div>
        )}

        {phase === 'GAME_OVER' && matchWinner && (
          <div className="flex-1 flex items-center justify-center py-4">
            <div className="w-full max-w-xl rounded-2xl bg-[#0e2d21]/95 border border-[#d4af37]/45 shadow-[0_22px_54px_rgba(0,0,0,0.65)] p-7 sm:p-8 text-center animate-card-enter">
              <p className="text-xs sm:text-sm text-[#e6c968] tracking-wide mb-2">
                {matchWinner === 'player'
                  ? cpuPegs.front < DOUBLE_SKUNK_THRESHOLD
                    ? 'Double Skunk'
                    : cpuPegs.front < SKUNK_THRESHOLD
                      ? 'Skunk Victory'
                      : 'Match Victory'
                  : playerPegs.front < DOUBLE_SKUNK_THRESHOLD
                    ? 'Double Skunk Loss'
                    : playerPegs.front < SKUNK_THRESHOLD
                      ? 'Skunked'
                      : 'Match Complete'}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#fdf8ef]">
                {matchWinner === 'player' ? 'You Win!' : 'CPU Wins'}
              </h2>

              <div className="flex items-center justify-center gap-8 sm:gap-12 my-6 py-5 border-y border-white/10">
                <div>
                  <div className="text-xs text-[#cfc6b3]">You</div>
                  <div className="font-mono text-4xl font-semibold text-[#fdf8ef] tabular-nums mt-1">
                    {playerPegs.front}
                  </div>
                </div>
                <span className="font-display text-xl text-[#d4af37]">—</span>
                <div>
                  <div className="text-xs text-[#cfc6b3]">CPU</div>
                  <div className="font-mono text-4xl font-semibold text-[#fdf8ef] tabular-nums mt-1">
                    {cpuPegs.front}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center text-xs sm:text-sm mb-7">
                <div>
                  <div className="text-[#bcae94]">Hands</div>
                  <div className="font-mono font-semibold text-[#fdf8ef] tabular-nums mt-0.5">
                    {roundNumber}
                  </div>
                </div>
                <div>
                  <div className="text-[#bcae94]">High Hand</div>
                  <div className="font-mono font-semibold text-[#fdf8ef] tabular-nums mt-0.5">
                    {matchMaxHand}
                  </div>
                </div>
                <div>
                  <div className="text-[#bcae94]">High Crib</div>
                  <div className="font-mono font-semibold text-[#fdf8ef] tabular-nums mt-0.5">
                    {matchMaxCrib}
                  </div>
                </div>
                <div>
                  <div className="text-[#bcae94]">Pegging Pts</div>
                  <div className="font-mono font-semibold text-[#fdf8ef] tabular-nums mt-0.5">
                    {playerTotalPegging} / {cpuTotalPegging}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={startNewGame}
                  className="px-7 py-2.5 rounded-lg bg-[#d4af37] text-[#1a1308] text-sm font-semibold hover:bg-[#e6c968] transition-colors whitespace-nowrap"
                >
                  Play Again
                </button>
                <button
                  type="button"
                  onClick={onOpenStats}
                  className="px-5 py-2.5 rounded-lg bg-white/10 text-[#f2e8d5] text-sm font-medium hover:bg-white/16 transition-colors whitespace-nowrap"
                >
                  View Record
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Quiet recent scoring log */}
      {peggingLog.length > 0 && (
        <div className="border-t border-white/10 pt-2.5 pb-1 flex items-center gap-3 text-xs text-[#cfc6b3]/85 overflow-x-auto">
          <span className="text-[#e6c968] shrink-0 font-medium">Recent</span>
          <div className="flex items-center gap-3 whitespace-nowrap">
            {peggingLog.slice(0, 4).map((item, idx) => (
              <React.Fragment key={item.id}>
                {idx > 0 && <span aria-hidden="true">·</span>}
                <span>{item.text}</span>
              </React.Fragment>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
