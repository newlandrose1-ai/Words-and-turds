import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  RotateCcw,
  AlertTriangle,
  ShieldCheck,
  Target,
  ArrowLeft,
  ArrowRight,
  Map as MapIcon,
  Swords
} from 'lucide-react';
import confetti from 'canvas-confetti';
import {
  GameMode,
  GameState,
  PoopExpression,
  PoopQualityTier,
  Competitor,
  ComposedMealProfile,
  MealSelection,
  PlayerSkinId,
  SnipRecord,
  LadderNode
} from './types/game';
import {
  ALL_COMPETITORS,
  TOURNAMENT_LADDER_NODES,
  QUALITY_TIERS,
  getQualityTier,
  getGoldenScoreThreshold,
  composeMealProfile,
  loadSavedMealSelection,
  saveMealSelection,
  getPlayerSkin,
  loadSavedPlayerSkin,
  savePlayerSkin
} from './utils/gameData';
import { sounds, triggerHaptic } from './utils/audio';
import { TopNavBar } from './components/TopNavBar';
import { PoopLogCanvas } from './components/PoopLogCanvas';
import { CompetitorStallCard } from './components/CompetitorStallCard';
import { StrainControlPanel } from './components/StrainControlPanel';
import { ScoreRevealCardModal } from './components/ScoreRevealCardModal';
import { DietSelector } from './components/DietSelector';
import { TournamentLadder, LastBoutBanner } from './components/TournamentLadder';
import { HowToPlayModal } from './components/HowToPlayModal';
import { HallOfFameModal } from './components/HallOfFameModal';
import { BottomNavBar, BottomNavTab } from './components/BottomNavBar';
import { SpecimenInspectModal } from './components/SpecimenInspectModal';
import { LaunchSplashScreen } from './components/LaunchSplashScreen';
import {
  StallIcon,
  CrownGoldIcon,
  TrophyPlungerIcon,
  MealComponentIcon,
  PlayerSkinAvatar,
  RivalAvatar
} from './components/GameIcons';
import { PooSpecimenHero } from './components/PooSpecimenHero';
import { MallRestroomBackdrop } from './components/MallRestroomBackdrop';
import { CharacterRearSprite, getRearVariantLabel } from './components/CharacterRearSprite';
import { RotatableSpecimenStage } from './components/RotatableSpecimenStage';

const generatePrecisionTarget = () => Number((16 + Math.random() * 20).toFixed(1));

const getPrecisionAccuracyBonus = (errCm: number): number => {
  if (errCm <= 0.3) return 1200;
  if (errCm <= 0.8) return 850;
  if (errCm <= 1.8) return 550;
  if (errCm <= 3.5) return 260;
  return 0;
};

export default function App() {
  // Game Navigation & State (Launch Splash -> Main Menu -> Active Stall / Circuit Map / Precision / Meal & Skin)
  const [gameState, setGameState] = useState<GameState>('LANDING');
  const [gameMode, setGameMode] = useState<GameMode>('TOURNAMENT');
  const [defeatedLadderNodeIds, setDefeatedLadderNodeIds] = useState<string[]>([]);
  const [selectedLadderNodeId, setSelectedLadderNodeId] = useState<string>(TOURNAMENT_LADDER_NODES[0].id);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [showHelp, setShowHelp] = useState<boolean>(false);
  const [showHallOfFame, setShowHallOfFame] = useState<boolean>(false);
  const [showInspectModal, setShowInspectModal] = useState<boolean>(false);
  const isHandlingPopStateRef = useRef<boolean>(false);

  // Player Profile IS their Character Skin + 3-part Meal (Main + Drink + Side)
  const [playerSkinId, setPlayerSkinId] = useState<PlayerSkinId>(() => loadSavedPlayerSkin());
  const activePlayerSkin = useMemo(() => getPlayerSkin(playerSkinId), [playerSkinId]);

  const handleSelectPlayerSkin = useCallback((nextSkinId: PlayerSkinId) => {
    sounds.playClick();
    setPlayerSkinId(nextSkinId);
    savePlayerSkin(nextSkinId);
  }, []);

  const [mealSelection, setMealSelection] = useState<MealSelection>(() => loadSavedMealSelection());
  const selectedDiet: ComposedMealProfile = useMemo(
    () => composeMealProfile(mealSelection),
    [mealSelection]
  );
  const [mealReturnState, setMealReturnState] = useState<GameState>('TITLE_MENU');

  const handleUpdateMealSelection = useCallback((next: MealSelection) => {
    sounds.playClick();
    setMealSelection(next);
    saveMealSelection(next);
  }, []);

  const handleOpenMealProfile = useCallback(() => {
    sounds.playPlonkTransition(0.68);
    if (gameState !== 'SELECT_DIET') {
      const targetReturn: GameState =
        gameState === 'PLAYING'
          ? 'PLAYING'
          : gameState === 'TOURNAMENT_LADDER'
          ? 'TOURNAMENT_LADDER'
          : 'TITLE_MENU';
      setMealReturnState(targetReturn);
    }
    setGameState('SELECT_DIET');
  }, [gameState]);

  // Player Poop Physics State
  const [lengthCm, setLengthCm] = useState<number>(0);
  const [weightGrams, setWeightGrams] = useState<number>(0);
  const [tension, setTension] = useState<number>(0);
  const [isPushing, setIsPushing] = useState<boolean>(false);
  const [isFarting, setIsFarting] = useState<boolean>(false);
  const [isSnipping, setIsSnipping] = useState<boolean>(false);
  const [isQuickSnipping, setIsQuickSnipping] = useState<boolean>(false);
  const [isCheekSpread, setIsCheekSpread] = useState<boolean>(false);
  const [isSnapped, setIsSnapped] = useState<boolean>(false);
  const [cleanCut, setCleanCut] = useState<boolean>(false);
  const [expression, setExpression] = useState<PoopExpression>('curious');

  // Smack Bum Risk-Reward State
  const [smackCount, setSmackCount] = useState<number>(0);
  const [smackBonusTotal, setSmackBonusTotal] = useState<number>(0);
  const [lastSmackTimestamp, setLastSmackTimestamp] = useState<number>(0);
  const [lastSmackSide, setLastSmackSide] = useState<'left' | 'right'>('right');
  const [lastSmackBonus, setLastSmackBonus] = useState<number>(0);
  const [droppedEarly, setDroppedEarly] = useState<boolean>(false);

  // Interactive Flush, Inspection Camera & Vortex States
  const [isFlushing, setIsFlushing] = useState<boolean>(false);
  const [awaitingFlush, setAwaitingFlush] = useState<boolean>(false);
  const [inspectZoom, setInspectZoom] = useState<number>(1.35);
  const [showRuler, setShowRuler] = useState<boolean>(true);

  // Poop Quality Meter & Emotiveness State
  const [qualityScore, setQualityScore] = useState<number>(35);
  const qualityTier = getQualityTier(qualityScore);
  const prevQualityTierRef = useRef<PoopQualityTier>(qualityTier);
  const [emotionsHistory, setEmotionsHistory] = useState<PoopExpression[]>(['curious']);
  const fartVentAccumRef = useRef<number>(0);
  const lastStrainPulseAtRef = useRef<number>(0);
  const [unlockedAchievementIds, setUnlockedAchievementIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('msa_achievements');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const saveAchievements = useCallback((newIds: string[]) => {
    if (!newIds.length) return;
    setUnlockedAchievementIds((prev) => {
      const merged = Array.from(new Set([...prev, ...newIds]));
      try {
        localStorage.setItem('msa_achievements', JSON.stringify(merged));
      } catch {
        // ignore
      }
      return merged;
    });
  }, []);

  // Quality Tier Up Audio Fanfare
  useEffect(() => {
    if (gameState !== 'PLAYING') return;
    if (qualityTier !== prevQualityTierRef.current) {
      const tierLevels: Record<PoopQualityTier, number> = {
        coarse: 0,
        smooth: 1,
        artisanal: 2,
        sentient: 3,
        transcendent: 4,
      };
      const prevLvl = tierLevels[prevQualityTierRef.current] ?? 0;
      const currLvl = tierLevels[qualityTier] ?? 0;
      if (currLvl > prevLvl) {
        if (qualityTier === 'transcendent') {
          sounds.playTranscendentChoir();
        } else {
          sounds.playQualityTierUp(currLvl);
        }
      }
      prevQualityTierRef.current = qualityTier;
    }
  }, [qualityTier, gameState]);

  // Precision Target for Precision Snip Mode
  const [precisionTargetCm, setPrecisionTargetCm] = useState<number>(26.0);

  // Competitors in current stage
  const [competitors, setCompetitors] = useState<Competitor[]>([]);

  // Round Results & Records
  const [lastSnipRecord, setLastSnipRecord] = useState<SnipRecord | null>(null);
  const [lastBoutBanner, setLastBoutBanner] = useState<LastBoutBanner | null>(null);
  const lastSnipRecordRef = useRef<SnipRecord | null>(null);
  const competitorsRef = useRef<Competitor[]>([]);
  const gameModeRef = useRef<GameMode>(gameMode);
  gameModeRef.current = gameMode;

  useEffect(() => {
    competitorsRef.current = competitors;
  }, [competitors]);

  const [bestRecords, setBestRecords] = useState<SnipRecord[]>(() => {
    try {
      const saved = localStorage.getItem('msa_records');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [tournamentsWon, setTournamentsWon] = useState<number>(() => {
    try {
      return Number(localStorage.getItem('msa_trophies') || 0);
    } catch {
      return 0;
    }
  });

  const availableLadderNodeIds =
    defeatedLadderNodeIds.length === 0
      ? TOURNAMENT_LADDER_NODES.filter((n) => n.tier === 0).map((n) => n.id)
      : TOURNAMENT_LADDER_NODES.find((n) => n.id === defeatedLadderNodeIds[defeatedLadderNodeIds.length - 1])?.nextIds ?? [];

  const activeLadderNode =
    TOURNAMENT_LADDER_NODES.find((n) => n.id === selectedLadderNodeId && availableLadderNodeIds.includes(n.id)) ||
    TOURNAMENT_LADDER_NODES.find((n) => availableLadderNodeIds.includes(n.id)) ||
    TOURNAMENT_LADDER_NODES[0];

  const activeLadderNodeRef = useRef<LadderNode>(activeLadderNode);
  activeLadderNodeRef.current = activeLadderNode;

  const activeOpponent = ALL_COMPETITORS[activeLadderNode.competitorId];

  const waterDepth = gameMode === 'PRECISION_SNIP' ? 52 : activeLadderNode.waterDepthCm;
  const waterRemaining = waterDepth - lengthCm;
  const goldenScoreThreshold = getGoldenScoreThreshold(gameMode, bestRecords);

  // Sound toggle sync (including background mall/toilet ambience)
  const handleToggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      sounds.setEnabled(next);
      return next;
    });
  }, []);

  // Unlock background ambience seamlessly on the first user interaction
  useEffect(() => {
    const handleUnlock = () => {
      if (soundEnabled) {
        sounds.unlockAndStartAmbience();
      }
    };
    window.addEventListener('pointerdown', handleUnlock, { passive: true });
    window.addEventListener('keydown', handleUnlock, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', handleUnlock);
      window.removeEventListener('keydown', handleUnlock);
    };
  }, [soundEnabled]);

  // Subtly shift mall / food-court / public-toilet room balance per screen
  useEffect(() => {
    if (gameState === 'PLAYING') {
      sounds.setAmbienceContext('toilet');
    } else if (gameState === 'SELECT_DIET' || gameState === 'TOURNAMENT_LADDER') {
      sounds.setAmbienceContext('foodcourt');
    } else {
      sounds.setAmbienceContext('mall');
    }
  }, [gameState]);

  // Initialize 1v1 challenger opponent for the chosen ladder node
  const setupLadderOpponent = useCallback((node: LadderNode) => {
    const base = ALL_COMPETITORS[node.competitorId];
    setCompetitors([
      {
        ...base,
        currentLength: 0,
        currentWeight: 0,
        tension: 0,
        status: 'ready' as const,
        score: 0
      }
    ]);
  }, []);

  // Start a new match (World Map for Tournament Derby, direct Target Range for Precision Trial)
  const handleStartMatch = useCallback((mode: GameMode = 'TOURNAMENT', resetClimb: boolean = false) => {
    sounds.playPlonkTransition(0.68);
    setGameMode(mode);
    if (mode === 'PRECISION_SNIP') {
      setPrecisionTargetCm(generatePrecisionTarget());
      setLengthCm(0);
      setWeightGrams(0);
      setTension(0);
      setIsPushing(false);
      setIsFarting(false);
      setIsSnipping(false);
      setIsQuickSnipping(false);
      setIsCheekSpread(false);
      setIsSnapped(false);
      setCleanCut(false);
      setExpression('curious');
      setLastSnipRecord(null);
      lastSnipRecordRef.current = null;
      setLastBoutBanner(null);
      setSmackCount(0);
      setSmackBonusTotal(0);
      setLastSmackTimestamp(0);
      setLastSmackBonus(0);
      setDroppedEarly(false);
      setQualityScore(35);
      prevQualityTierRef.current = 'coarse';
      setEmotionsHistory(['curious']);
      fartVentAccumRef.current = 0;
      setCompetitors([]);
      setIsFlushing(false);
      setAwaitingFlush(false);
      setInspectZoom(1.35);
      setShowRuler(true);
      setGameState('PLAYING');
    } else {
      if (resetClimb) {
        setDefeatedLadderNodeIds([]);
        setSelectedLadderNodeId(TOURNAMENT_LADDER_NODES[0].id);
      }
      setGameState('TOURNAMENT_LADDER');
    }
  }, []);

  // Confirm RPG meal fighter and begin (or restart) the active play round
  const handleConfirmDiet = useCallback((overrideNode?: LadderNode | unknown) => {
    sounds.playClick();
    const targetNode: LadderNode =
      overrideNode && typeof overrideNode === 'object' && 'competitorId' in overrideNode
        ? (overrideNode as LadderNode)
        : activeLadderNode;

    if (targetNode.id !== selectedLadderNodeId) {
      setSelectedLadderNodeId(targetNode.id);
    }

    setLengthCm(0);
    setWeightGrams(0);
    setTension(0);
    setIsPushing(false);
    setIsFarting(false);
    setIsSnipping(false);
    setIsQuickSnipping(false);
    setIsCheekSpread(false);
    setIsSnapped(false);
    setCleanCut(false);
    setExpression('curious');
    setLastSnipRecord(null);
    lastSnipRecordRef.current = null;
    setLastBoutBanner(null);

    // Reset Smack Bum risk-reward state
    setSmackCount(0);
    setSmackBonusTotal(0);
    setLastSmackTimestamp(0);
    setLastSmackBonus(0);
    setDroppedEarly(false);

    // Reset Poop Quality & Emotiveness telemetry
    setQualityScore(35);
    prevQualityTierRef.current = 'coarse';
    setEmotionsHistory(['curious']);
    fartVentAccumRef.current = 0;

    if (gameMode === 'TOURNAMENT') {
      setupLadderOpponent(targetNode);
    } else {
      setCompetitors([]);
    }
    setIsFlushing(false);
    setAwaitingFlush(false);
    setInspectZoom(1.35);
    setShowRuler(true);
    setGameState('PLAYING');
  }, [activeLadderNode, selectedLadderNodeId, gameMode, setupLadderOpponent]);

  const handleCycleInspectZoom = useCallback(() => {
    sounds.playClick();
    setInspectZoom((z) => (z < 1.2 ? 1.4 : z < 1.65 ? 1.85 : 1.0));
  }, []);

  const handleToggleRuler = useCallback(() => {
    sounds.playClick();
    setShowRuler((r) => !r);
  }, []);

  // Interactive Whirlpool Flush Action
  const handleTriggerFlush = useCallback(() => {
    if (isFlushing) return;
    triggerHaptic([60, 40, 100, 60, 180, 80, 240]);
    sounds.playFlush(true);
    setIsFlushing(true);
    setAwaitingFlush(false);
  }, [isFlushing]);

  const handleFlushComplete = useCallback(() => {
    setIsFlushing(false);
    setAwaitingFlush(false);

    if (gameModeRef.current === 'TOURNAMENT') {
      const rec = lastSnipRecordRef.current;
      const opp = competitorsRef.current[0];
      const node = activeLadderNodeRef.current;

      const playerScoreVal = rec && !rec.snapped ? rec.lengthCm * 12 + rec.weightGrams : 0;
      const oppScoreVal = opp && opp.status !== 'snapped' ? opp.currentLength * 12 + opp.currentWeight : 0;
      const won = Boolean(rec && !rec.snapped && (opp?.status === 'snapped' || playerScoreVal >= oppScoreVal));

      if (won) {
        if (rec?.goldenAscended) sounds.playTranscendentChoir();
        else sounds.playFanfare();
        try {
          confetti({ particleCount: rec?.goldenAscended ? 110 : 70, spread: 70, origin: { y: 0.65 } });
        } catch {
          // ignore
        }
      }

      if (won && (node.isBoss || node.nextIds.length === 0)) {
        setTournamentsWon((prev) => {
          const next = prev + 1;
          try {
            localStorage.setItem('msa_trophies', String(next));
          } catch {
            // ignore
          }
          return next;
        });
        setDefeatedLadderNodeIds([]);
        setSelectedLadderNodeId(TOURNAMENT_LADDER_NODES[0].id);
        setLastBoutBanner(null);
        setGameState('TOURNAMENT_WIN');
      } else {
        setLastBoutBanner({
          won,
          lengthCm: rec?.lengthCm || 0,
          weightGrams: rec?.weightGrams || 0,
          points: rec?.totalPoints || 0,
          goldenAscended: rec?.goldenAscended,
          opponentName: opp?.name || 'Rival',
          opponentLengthCm: opp?.currentLength || 0
        });
        if (won) {
          setDefeatedLadderNodeIds((prev) => (prev.includes(node.id) ? prev : [...prev, node.id]));
          setSelectedLadderNodeId(node.nextIds[0]);
        }
        setGameState('TOURNAMENT_LADDER');
      }
      return;
    }

    setGameState('ROUND_SUMMARY');
  }, []);

  // The Push / Strain action
  const handlePushStart = useCallback(() => {
    if (gameState !== 'PLAYING' || isSnapped || isSnipping) return;
    setIsPushing(true);
    lastStrainPulseAtRef.current = Date.now();
    sounds.playStrain(0.6);
  }, [gameState, isSnapped, isSnipping]);

  const handlePushEnd = useCallback(() => {
    setIsPushing(false);
  }, []);

  // Fart Boost action
  const handleFartStart = useCallback(() => {
    if (gameState !== 'PLAYING' || isSnapped || isSnipping || lengthCm < 0.5) return;
    setIsFarting(true);
  }, [gameState, isSnapped, isSnipping, lengthCm]);

  const handleFartEnd = useCallback(() => {
    setIsFarting(false);
  }, []);

  const smackDropRiskPct = Math.max(
    8,
    Math.min(92, Math.round(22 + tension * 0.42 + smackCount * 14 + selectedDiet.slapRiskMod))
  );
  const smackRewardPreview = Math.round(
    (160 + lengthCm * 14 + smackCount * 140) * selectedDiet.slapBonusMult
  );

  // RISK-REWARD: SMACK BUM (Massive bonus points + quality boost, or risk dropping turd—which also works as a Daredevil Slap-Drop in Precision Sniper!)
  const handleSmackBum = useCallback(
    (side?: 'left' | 'right') => {
      if (gameState !== 'PLAYING' || lengthCm < 3 || isSnapped || isSnipping) return;

      const chosenSide: 'left' | 'right' = side || (Math.random() < 0.5 ? 'left' : 'right');
      const riskPct = Math.max(
        8,
        Math.min(92, Math.round(22 + tension * 0.42 + smackCount * 14 + selectedDiet.slapRiskMod))
      );
      const rewardPts = Math.round(
        (160 + lengthCm * 14 + smackCount * 140) * selectedDiet.slapBonusMult
      );
      const triggersDrop = Math.random() * 100 < riskPct;

      setLastSmackSide(chosenSide);
      setLastSmackTimestamp(Date.now());

      if (triggersDrop) {
        const isPrecision = gameMode === 'PRECISION_SNIP';
        const errCm = Math.abs(lengthCm - precisionTargetCm);
        const passedPrecision = isPrecision && errCm <= 3.5;

        sounds.playButtSmack(passedPrecision);
        triggerHaptic([120, 40, 200]);
        setIsPushing(false);
        setIsFarting(false);
        setDroppedEarly(true);
        setIsSnipping(true);
        setIsQuickSnipping(false);
        setExpression(passedPrecision ? 'triumphant' : 'panicked');
        setLastSmackBonus(passedPrecision ? rewardPts : 0);

        const nextSmackCount = smackCount + 1;
        setSmackCount(nextSmackCount);

        setTimeout(() => {
          const currentTierMeta = QUALITY_TIERS[qualityTier];
          const qualityMultiplier = passedPrecision ? currentTierMeta.multiplier : 1.0;

          const totalPoints = isPrecision
            ? Math.round(
                (getPrecisionAccuracyBonus(errCm) +
                  lengthCm * 10 +
                  (passedPrecision ? Math.round(150 * selectedDiet.slapBonusMult) + smackBonusTotal : 0)) *
                  qualityMultiplier *
                  selectedDiet.scoreMult
              )
            : Math.max(
                10,
                Math.round((lengthCm * 14 + weightGrams * 0.5) * 0.8 * selectedDiet.scoreMult)
              );

          const goldenAscended = totalPoints >= goldenScoreThreshold;
          const newlyUnlocked: string[] = [];
          if (passedPrecision) newlyUnlocked.push('cheeky_gambler');
          if (goldenAscended) newlyUnlocked.push('golden_idol');
          if (newlyUnlocked.length > 0) saveAchievements(newlyUnlocked);

          const record: SnipRecord = {
            gameMode,
            lengthCm,
            weightGrams,
            cleanCut: false,
            waterHit: false,
            snapped: false,
            droppedEarly: true,
            peakTension: tension,
            expression: passedPrecision ? 'triumphant' : 'panicked',
            cleanBonus: 0,
            weightBonus: Math.round(weightGrams * 0.5),
            totalPoints,
            goldenAscended,
            timestamp: Date.now(),
            qualityScore,
            qualityTier,
            qualityMultiplier,
            qualityBonus: passedPrecision ? Math.round(totalPoints * 0.15) : 0,
            emotionsExperiencedCount: emotionsHistory.length,
            unlockedAchievementIds: newlyUnlocked,
            smackCount: nextSmackCount,
            smackBonus: passedPrecision ? smackBonusTotal + Math.round(150 * selectedDiet.slapBonusMult) : 0,
            dietId: selectedDiet.id,
            dietName: selectedDiet.name,
            mealMainId: selectedDiet.main.id,
            mealDrinkId: selectedDiet.drink.id,
            mealSideId: selectedDiet.side.id,
            precisionTargetCm: isPrecision ? precisionTargetCm : undefined,
            precisionErrorCm: isPrecision ? Number(errCm.toFixed(2)) : undefined,
            precisionPassed: isPrecision ? passedPrecision : undefined
          };
          setLastSnipRecord(record);
          lastSnipRecordRef.current = record;
          saveRecord(record);

          setTimeout(() => {
            setAwaitingFlush(true);
          }, 750);
        }, 320);
      } else {
        sounds.playButtSmack(true);
        triggerHaptic([50, 30, 90]);
        setSmackCount((c) => c + 1);
        setSmackBonusTotal((b) => b + rewardPts);
        setLastSmackBonus(rewardPts);
        setQualityScore((q) => Math.min(100, Number((q + 10 * selectedDiet.qualityGainMult).toFixed(2))));
        setTension((t) => Math.min(98, t + 6));
      }
    },
    [
      gameState,
      gameMode,
      precisionTargetCm,
      lengthCm,
      isSnapped,
      isSnipping,
      tension,
      smackCount,
      smackBonusTotal,
      weightGrams,
      qualityScore,
      qualityTier,
      emotionsHistory,
      selectedDiet,
      goldenScoreThreshold,
      saveAchievements
    ]
  );

  // SPREAD ASSCHEEKS & QUICK SNIP (Triggered via Shift key or dedicated button)
  const handleQuickSnipSpread = useCallback(() => {
    if (gameState !== 'PLAYING' || lengthCm < 2 || isSnapped || isSnipping) return;

    const isClutchRelief = tension >= 65;
    const finalQualityScore = isClutchRelief
      ? Math.min(100, Number((qualityScore + 10).toFixed(2)))
      : qualityScore;
    if (isClutchRelief) setQualityScore(finalQualityScore);

    setIsPushing(false);
    setIsCheekSpread(true);
    setIsQuickSnipping(true);
    setIsSnipping(true);

    sounds.playCheekSpread();
    sounds.playQuickSnip();

    // Instantly relieve sphincter tension
    setTension(0);

    setTimeout(() => {
      setCleanCut(true);
      setExpression('triumphant');

      const isPrecision = gameMode === 'PRECISION_SNIP';
      const errCm = Math.abs(lengthCm - precisionTargetCm);
      const passedPrecision = isPrecision && errCm <= 3.5;

      const finalTier = getQualityTier(finalQualityScore);
      const currentTierMeta = QUALITY_TIERS[finalTier];
      const qualityMultiplier = currentTierMeta.multiplier;

      const cleanBonus = 150;
      const spreadBonus = 50 + (isClutchRelief ? 100 : 0);
      const lengthBonus = isPrecision ? lengthCm * 10 : lengthCm * 20;
      const weightBonus = isPrecision ? weightGrams * 0.35 : weightGrams * 1.1;
      const precisionBonus = isPrecision ? getPrecisionAccuracyBonus(errCm) : 0;

      const rawBase = lengthBonus + weightBonus + cleanBonus + spreadBonus + precisionBonus + smackBonusTotal;
      const qualityBonus = Math.round(rawBase * (qualityMultiplier - 1));
      const totalPoints = Math.round(rawBase * qualityMultiplier * selectedDiet.scoreMult);
      const goldenAscended = totalPoints >= goldenScoreThreshold;

      const newlyUnlocked: string[] = [];
      if (finalQualityScore >= 55) newlyUnlocked.push('artisanal_touch');
      if (finalQualityScore >= 75) newlyUnlocked.push('sentient_soul');
      if (goldenAscended) newlyUnlocked.push('golden_idol');
      if (fartVentAccumRef.current >= 2.0) newlyUnlocked.push('fart_alchemist');
      if (emotionsHistory.length >= 4) newlyUnlocked.push('drama_queen');
      if (finalQualityScore >= 75) newlyUnlocked.push('grand_cru_pinch');
      if (smackCount >= 1 && lengthCm >= 20) newlyUnlocked.push('cheeky_gambler');

      if (newlyUnlocked.length > 0) {
        saveAchievements(newlyUnlocked);
      }

      const record: SnipRecord = {
        gameMode,
        lengthCm,
        weightGrams,
        cleanCut: true,
        waterHit: false,
        snapped: false,
        droppedEarly: false,
        peakTension: tension,
        expression: 'triumphant',
        cleanBonus: cleanBonus + spreadBonus,
        weightBonus: Math.round(weightBonus),
        totalPoints,
        goldenAscended,
        timestamp: Date.now(),
        qualityScore: finalQualityScore,
        qualityTier: finalTier,
        qualityMultiplier,
        qualityBonus,
        emotionsExperiencedCount: emotionsHistory.length,
        unlockedAchievementIds: newlyUnlocked,
        smackCount,
        smackBonus: smackBonusTotal,
        dietId: selectedDiet.id,
        dietName: selectedDiet.name,
        mealMainId: selectedDiet.main.id,
        mealDrinkId: selectedDiet.drink.id,
        mealSideId: selectedDiet.side.id,
        precisionTargetCm: isPrecision ? precisionTargetCm : undefined,
        precisionErrorCm: isPrecision ? Number(errCm.toFixed(2)) : undefined,
        precisionPassed: isPrecision ? passedPrecision : undefined
      };

      setLastSnipRecord(record);
      lastSnipRecordRef.current = record;
      saveRecord(record);

      setTimeout(() => {
        setAwaitingFlush(true);
      }, 750);
    }, 280);
  }, [
    gameState,
    gameMode,
    precisionTargetCm,
    lengthCm,
    isSnapped,
    isSnipping,
    weightGrams,
    tension,
    qualityScore,
    emotionsHistory,
    saveAchievements,
    selectedDiet,
    smackCount,
    smackBonusTotal,
    goldenScoreThreshold
  ]);

  // The Decisive Regular Snip Action
  const handleSnip = useCallback(() => {
    if (gameState !== 'PLAYING' || lengthCm < 2 || isSnapped || isSnipping) return;

    setIsPushing(false);
    setIsSnipping(true);
    setIsQuickSnipping(false);
    sounds.playSnip();

    setTimeout(() => {
      setCleanCut(true);
      setExpression('triumphant');

      const isPrecision = gameMode === 'PRECISION_SNIP';
      const errCm = Math.abs(lengthCm - precisionTargetCm);
      const passedPrecision = isPrecision && errCm <= 3.5;

      const lengthBonus = isPrecision ? lengthCm * 10 : lengthCm * 20;
      const weightBonus = isPrecision ? weightGrams * 0.35 : weightGrams * 1.1;
      const cleanBonus = 150;
      const precisionBonus = isPrecision ? getPrecisionAccuracyBonus(errCm) : 0;

      const rawBase = lengthBonus + weightBonus + cleanBonus + precisionBonus + smackBonusTotal;
      const currentTierMeta = QUALITY_TIERS[qualityTier];
      const qualityMultiplier = currentTierMeta.multiplier;
      const qualityBonus = Math.round(rawBase * (qualityMultiplier - 1));
      const totalPoints = Math.round(rawBase * qualityMultiplier * selectedDiet.scoreMult);
      const goldenAscended = totalPoints >= goldenScoreThreshold;

      const newlyUnlocked: string[] = [];
      if (qualityScore >= 55) newlyUnlocked.push('artisanal_touch');
      if (qualityScore >= 75) newlyUnlocked.push('sentient_soul');
      if (goldenAscended) newlyUnlocked.push('golden_idol');
      if (fartVentAccumRef.current >= 2.0) newlyUnlocked.push('fart_alchemist');
      if (emotionsHistory.length >= 4) newlyUnlocked.push('drama_queen');
      if (smackCount >= 1 && lengthCm >= 20) newlyUnlocked.push('cheeky_gambler');

      if (newlyUnlocked.length > 0) {
        saveAchievements(newlyUnlocked);
      }

      const record: SnipRecord = {
        gameMode,
        lengthCm,
        weightGrams,
        cleanCut: true,
        waterHit: false,
        snapped: false,
        droppedEarly: false,
        peakTension: tension,
        expression: 'triumphant',
        cleanBonus,
        weightBonus: Math.round(weightBonus),
        totalPoints,
        goldenAscended,
        timestamp: Date.now(),
        qualityScore,
        qualityTier,
        qualityMultiplier,
        qualityBonus,
        emotionsExperiencedCount: emotionsHistory.length,
        unlockedAchievementIds: newlyUnlocked,
        smackCount,
        smackBonus: smackBonusTotal,
        dietId: selectedDiet.id,
        dietName: selectedDiet.name,
        mealMainId: selectedDiet.main.id,
        mealDrinkId: selectedDiet.drink.id,
        mealSideId: selectedDiet.side.id,
        precisionTargetCm: isPrecision ? precisionTargetCm : undefined,
        precisionErrorCm: isPrecision ? Number(errCm.toFixed(2)) : undefined,
        precisionPassed: isPrecision ? passedPrecision : undefined
      };

      setLastSnipRecord(record);
      lastSnipRecordRef.current = record;
      saveRecord(record);

      setTimeout(() => {
        setAwaitingFlush(true);
      }, 750);
    }, 350);
  }, [
    gameState,
    gameMode,
    precisionTargetCm,
    lengthCm,
    isSnapped,
    isSnipping,
    weightGrams,
    tension,
    qualityScore,
    qualityTier,
    emotionsHistory,
    saveAchievements,
    selectedDiet,
    smackCount,
    smackBonusTotal,
    goldenScoreThreshold
  ]);

  // Handle premature snap
  const triggerPrematureSnap = useCallback(() => {
    setIsPushing(false);
    setIsSnapped(true);
    setExpression('snapped');
    sounds.playSnapBreak();

    setTimeout(() => {
      sounds.playPlop(0.5);
      const snappedLen = Number((lengthCm * 0.35).toFixed(1));
      const penaltyScore = Math.max(0, Math.round(lengthCm * 4));
      const penalizedQualityScore = Math.max(10, Math.round(qualityScore * 0.35));
      const isPrecision = gameMode === 'PRECISION_SNIP';
      const record: SnipRecord = {
        gameMode,
        lengthCm: snappedLen,
        weightGrams: Number((weightGrams * 0.35).toFixed(1)),
        cleanCut: false,
        waterHit: false,
        snapped: true,
        droppedEarly: false,
        peakTension: 100,
        expression: 'snapped',
        cleanBonus: 0,
        weightBonus: 0,
        totalPoints: penaltyScore,
        goldenAscended: false,
        timestamp: Date.now(),
        qualityScore: penalizedQualityScore,
        qualityTier: 'coarse',
        qualityMultiplier: 1.0,
        qualityBonus: 0,
        emotionsExperiencedCount: emotionsHistory.length,
        unlockedAchievementIds: [],
        smackCount,
        smackBonus: 0,
        dietId: selectedDiet.id,
        dietName: selectedDiet.name,
        mealMainId: selectedDiet.main.id,
        mealDrinkId: selectedDiet.drink.id,
        mealSideId: selectedDiet.side.id,
        precisionTargetCm: isPrecision ? precisionTargetCm : undefined,
        precisionErrorCm: isPrecision ? Number(Math.abs(snappedLen - precisionTargetCm).toFixed(2)) : undefined,
        precisionPassed: isPrecision ? false : undefined
      };
      setLastSnipRecord(record);
      lastSnipRecordRef.current = record;
      saveRecord(record);

      setTimeout(() => {
        setAwaitingFlush(true);
      }, 800);
    }, 400);
  }, [gameMode, precisionTargetCm, lengthCm, weightGrams, qualityScore, emotionsHistory, selectedDiet, smackCount]);

  // Save record to local storage
  const saveRecord = (rec: SnipRecord) => {
    setBestRecords((prev) => {
      const updated = [rec, ...prev].slice(0, 20);
      try {
        localStorage.setItem('msa_records', JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });
  };

  // Keyboard shortcut listeners (Scoped cleanly to active gameplay + global Mute/Escape)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'KeyM') {
        handleToggleSound();
        return;
      }
      if (e.code === 'Escape') {
        setShowHelp(false);
        setShowHallOfFame(false);
        setShowInspectModal(false);
        return;
      }

      // Only intercept gameplay controls while actively playing with no modal open
      if (gameState !== 'PLAYING' || showHelp || showHallOfFame || showInspectModal) return;

      if (awaitingFlush) {
        if (e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyF') {
          e.preventDefault();
          handleTriggerFlush();
          return;
        }
      }

      if (e.code === 'Space') {
        e.preventDefault();
        if (!isPushing) handlePushStart();
      } else if (e.code === 'KeyF') {
        e.preventDefault();
        if (!isFarting) handleFartStart();
      } else if (e.code === 'KeyS') {
        e.preventDefault();
        handleSmackBum();
      } else if (e.key === 'Shift' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
        e.preventDefault();
        handleQuickSnipSpread();
      } else if (e.code === 'Enter') {
        e.preventDefault();
        handleSnip();
      } else if (e.code === 'KeyR') {
        e.preventDefault();
        handleConfirmDiet();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (gameState !== 'PLAYING') return;

      if (e.code === 'Space') {
        e.preventDefault();
        handlePushEnd();
      } else if (e.code === 'KeyF') {
        e.preventDefault();
        handleFartEnd();
      } else if (e.key === 'Shift' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
        if (!isSnipping) {
          setIsCheekSpread(false);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [
    gameState,
    showHelp,
    showHallOfFame,
    showInspectModal,
    handlePushStart,
    handlePushEnd,
    handleFartStart,
    handleFartEnd,
    handleSmackBum,
    handleSnip,
    handleQuickSnipSpread,
    handleTriggerFlush,
    handleConfirmDiet,
    handleToggleSound,
    awaitingFlush,
    isPushing,
    isFarting,
    isSnipping
  ]);

  // Safety release for tap-and-hold controls if window loses focus or tab hides
  useEffect(() => {
    const releaseActiveHolds = () => {
      setIsPushing(false);
      setIsFarting(false);
    };
    const handleVisibilityChange = () => {
      if (document.hidden) releaseActiveHolds();
    };
    window.addEventListener('blur', releaseActiveHolds);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      window.removeEventListener('blur', releaseActiveHolds);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  // Active Game Loop Physics & Competitor AI Simulation
  useEffect(() => {
    if (gameState !== 'PLAYING' || isSnipping || isSnapped) return;

    const interval = setInterval(() => {
      // 1. Player Physics Update
      if (isFarting) {
        // High-velocity gaseous thrust downward + pressure relief!
        setLengthCm((prev) => {
          const speed = 4.8 * selectedDiet.pushSpeedMult;
          const next = prev + speed * 0.05;
          setWeightGrams(next * 12.5 * selectedDiet.bonusWeightMult);

          if (next >= waterDepth) {
            triggerPrematureSnap();
            return waterDepth;
          }
          return next;
        });

        // Fart vents gas and relieves sphincter tension scaled by Drink/Meal fartVentMult
        const fartRelief = 2.2 * selectedDiet.fartVentMult;
        setTension((prev) => Math.max(0, prev - fartRelief));
      } else if (isPushing) {
        setLengthCm((prev) => {
          const speed = 2.6 * selectedDiet.pushSpeedMult;
          const next = prev + speed * 0.05;

          // Estimate weight based on density & volume (cross section * length)
          setWeightGrams(next * 12.5 * selectedDiet.bonusWeightMult);

          // Check for water touch limit
          if (next >= waterDepth) {
            triggerPrematureSnap();
            return waterDepth;
          }

          return next;
        });

        // Tension increases while pushing, accelerating as log gets longer
        setTension((prev) => {
          const baseRate = 1.35 * selectedDiet.tensionRiseMult;
          const lengthWeightFactor = 1 + (lengthCm / 20) * (1 / selectedDiet.tensileStrengthMult);
          const next = prev + baseRate * lengthWeightFactor;

          if (next >= 100) {
            triggerPrematureSnap();
            return 100;
          }

          if (next > 80 && Math.random() < 0.2) {
            sounds.playTensionWarning();
          }

          return next;
        });

        // Sustained strain rumble pulse scaled to tension for continuous Web Audio response
        const nowMs = Date.now();
        if (nowMs - lastStrainPulseAtRef.current >= 210) {
          lastStrainPulseAtRef.current = nowMs;
          sounds.playStrain(Math.min(1, 0.25 + (tension / 100) * 0.75), 0.58);
        }

        // Squeak periodically
        if (Math.random() < 0.15) {
          sounds.playSqueak(1 + Math.random() * 0.4);
        }
      } else {
        // When not pushing, sphincter tension gradually relaxes scaled by meal cooldownMult!
        setTension((prev) => Math.max(0, prev - 1.8 * selectedDiet.cooldownMult));
      }

      // Update Poop Quality Meter based on strain pacing & meal qualityGainMult
      setQualityScore((prevQ) => {
        let delta = 0;
        if (isFarting) {
          delta += 0.35;
          fartVentAccumRef.current += 0.05;
        } else if (isPushing) {
          if (tension >= 20 && tension <= 75) {
            delta += 0.28;
          } else if (tension > 75 && tension <= 94) {
            delta += 0.38;
          } else if (tension > 95) {
            delta -= 0.65;
          }
        } else {
          delta += 0.05;
        }
        const scaledDelta = delta > 0 ? delta * selectedDiet.qualityGainMult : delta;
        return Math.min(100, Math.max(15, Number((prevQ + scaledDelta).toFixed(2))));
      });

      // Update emotive expression and record unique emotional experience
      let nextExpr: PoopExpression = 'curious';
      if (tension > 85) {
        nextExpr = 'panicked';
      } else if (tension > 55 || isPushing) {
        nextExpr = 'sweating';
      } else if (lengthCm > 25) {
        nextExpr = 'determined';
      } else if (lengthCm > 10) {
        nextExpr = 'happy';
      } else {
        nextExpr = 'curious';
      }
      setExpression(nextExpr);
      setEmotionsHistory((prevEmotions) => {
        if (!prevEmotions.includes(nextExpr)) {
          setQualityScore((q) => Math.min(100, q + 5.5));
          return [...prevEmotions, nextExpr];
        }
        return prevEmotions;
      });

      // 2. Competitor AI Simulation (Tournament Mode only)
      if (gameMode === 'TOURNAMENT') {
        setCompetitors((prevCompetitors) => {
          return prevCompetitors.map((comp) => {
            if (comp.status === 'snipped' || comp.status === 'snapped') {
              return comp;
            }

            const oppProfile = composeMealProfile(comp.mealSelection);
            const isBotPushing = Math.random() < 0.85;
            let newLength = comp.currentLength;
            let newTension = comp.tension;
            let newStatus = comp.status;

            if (isBotPushing) {
              newStatus = 'pushing';
              newLength += comp.pushSpeed * 0.05 * (0.8 + Math.random() * 0.4);
              newTension += 1.4 * oppProfile.tensionRiseMult * (1 + newLength / 35);
            } else {
              newTension = Math.max(0, newTension - 2.0);
            }

            const newWeight = newLength * 12.0 * oppProfile.bonusWeightMult;

            if (newLength >= comp.tensileLimit || newTension >= 100) {
              return {
                ...comp,
                status: 'snapped',
                currentLength: Number((newLength * 0.35).toFixed(1)),
                currentWeight: Number((newWeight * 0.35).toFixed(1)),
                dialogue: "Darn it! Lost my continuous piece!",
                score: Math.round(newLength * 5)
              };
            }

            if (newLength >= comp.targetLength || (newTension > 85 && Math.random() < 0.4)) {
              const score = Math.round(newLength * 20 + newWeight * 0.9 + 120);
              return {
                ...comp,
                status: 'snipped',
                currentLength: Number(newLength.toFixed(1)),
                currentWeight: Number(newWeight.toFixed(1)),
                dialogue: `Snipped clean at ${newLength.toFixed(1)} cm!`,
                score
              };
            }

            return {
              ...comp,
              status: newStatus,
              currentLength: newLength,
              currentWeight: newWeight,
              tension: newTension
            };
          });
        });
      }
    }, 50);

    return () => clearInterval(interval);
  }, [
    gameState,
    gameMode,
    isPushing,
    isFarting,
    isSnipping,
    isSnapped,
    lengthCm,
    selectedDiet,
    waterDepth,
    tension,
    triggerPrematureSnap
  ]);

  // Browser Back & Mobile Back Gesture Support
  useEffect(() => {
    try {
      window.history.replaceState({ gameState: 'LANDING' }, '');
    } catch {
      // ignore if restricted
    }

    const handlePopState = (e: PopStateEvent) => {
      isHandlingPopStateRef.current = true;
      setShowHelp(false);
      setShowHallOfFame(false);
      setShowInspectModal(false);
      setIsPushing(false);
      setIsFarting(false);

      const targetState = e.state?.gameState as GameState | undefined;
      if (targetState) {
        setGameState(targetState);
      } else {
        setGameState('TITLE_MENU');
      }

      window.setTimeout(() => {
        isHandlingPopStateRef.current = false;
      }, 0);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    if (isHandlingPopStateRef.current) return;
    try {
      if (window.history.state?.gameState !== gameState) {
        window.history.pushState({ gameState }, '');
      }
    } catch {
      // ignore if restricted
    }
  }, [gameState]);

  const handleRetryStage = () => {
    sounds.playFlush();
    if (gameMode === 'PRECISION_SNIP') {
      setPrecisionTargetCm(generatePrecisionTarget());
    }
    handleConfirmDiet(activeLadderNode);
  };

  const handleMainMenu = () => {
    sounds.playPlonkTransition(0.68);
    setIsPushing(false);
    setIsFarting(false);
    setGameState('TITLE_MENU');
  };

  const bestScoreRecord = bestRecords.length > 0 ? Math.max(...bestRecords.map((r) => r.totalPoints)) : 0;
  const bestLengthRecord = bestRecords.length > 0 ? Math.max(...bestRecords.map((r) => r.lengthCm)) : 0;
  const hasGoldAward = bestRecords.some((r) => Boolean(r.goldenAscended));
  const livePrecisionErr = Math.abs(lengthCm - precisionTargetCm);
  const liveProjectedScore =
    gameMode === 'PRECISION_SNIP'
      ? Math.round(
          (getPrecisionAccuracyBonus(livePrecisionErr) + lengthCm * 10 + 150 + smackBonusTotal) *
            QUALITY_TIERS[qualityTier].multiplier *
            selectedDiet.scoreMult
        )
      : Math.round(
          (lengthCm * 20 + weightGrams * 1.1 + 150 + smackBonusTotal) *
            QUALITY_TIERS[qualityTier].multiplier *
            selectedDiet.scoreMult
        );
  const isGoldenAscendedLive =
    !isSnapped &&
    !(droppedEarly && gameMode !== 'PRECISION_SNIP') &&
    liveProjectedScore >= goldenScoreThreshold;

  const isInspecting = gameState === 'PLAYING' && awaitingFlush && !isFlushing;
  const inspectedRecord = lastSnipRecord;
  const inspectedLengthCm = inspectedRecord ? inspectedRecord.lengthCm : lengthCm;
  const inspectedScore = inspectedRecord
    ? inspectedRecord.totalPoints
    : isSnapped
    ? Math.max(0, Math.round(lengthCm * 4))
    : liveProjectedScore;

  // Judge Verdict calculated before flushing so player inspects the specimen & result first
  let judgeGrade = 'B';
  let judgeHeadline = 'Specimen Ready';
  let judgeSubtext = '';
  let judgeWon = true;

  if (gameMode === 'TOURNAMENT') {
    const opp = competitors[0];
    const playerCombat = inspectedRecord && !inspectedRecord.snapped
      ? inspectedRecord.lengthCm * 12 + inspectedRecord.weightGrams
      : 0;
    const oppCombat = opp && opp.status !== 'snapped'
      ? opp.currentLength * 12 + opp.currentWeight
      : 0;
    judgeWon = Boolean(inspectedRecord && !inspectedRecord.snapped && (opp?.status === 'snapped' || playerCombat >= oppCombat));

    if (inspectedRecord?.snapped) {
      judgeGrade = 'F';
      judgeHeadline = `Snapped! Lost to ${opp?.name || 'Rival'}`;
      judgeSubtext = `${opp?.name || 'Rival'}: ${(opp?.currentLength || 0).toFixed(1)} cm · Drag to pan, tap to poke`;
    } else if (judgeWon) {
      judgeGrade = inspectedRecord?.goldenAscended ? 'S+' : inspectedRecord?.cleanCut ? 'A+' : 'B';
      judgeHeadline = inspectedRecord?.goldenAscended
        ? `24K Gold Victory vs ${opp?.name || 'Rival'}!`
        : `Cleared ${activeLadderNode.arenaName}!`;
      judgeSubtext = opp?.status === 'snapped'
        ? `${opp.name} snapped! · Drag bowl to inspect`
        : `Beat ${opp?.name || 'Rival'} (${(opp?.currentLength || 0).toFixed(1)} cm)`;
    } else {
      judgeGrade = 'C';
      judgeHeadline = `Outscored by ${opp?.name || 'Rival'}`;
      judgeSubtext = `Needed ${(opp?.currentLength || 0).toFixed(1)} cm · Drag bowl to inspect`;
    }
  } else {
    const errCm = inspectedRecord?.precisionErrorCm ?? Math.abs(inspectedLengthCm - precisionTargetCm);
    const passed = Boolean(inspectedRecord?.precisionPassed) && !inspectedRecord?.snapped;
    judgeWon = passed;
    if (inspectedRecord?.snapped) {
      judgeGrade = 'F';
      judgeHeadline = 'Specimen Snapped';
      judgeSubtext = `Target was ${precisionTargetCm.toFixed(1)} cm`;
    } else {
      judgeGrade = inspectedRecord?.goldenAscended || errCm <= 0.3
        ? 'S+'
        : errCm <= 0.8
        ? 'A+'
        : errCm <= 1.8
        ? 'A'
        : passed
        ? 'B'
        : 'C';
      judgeHeadline = passed
        ? errCm <= 0.3
          ? 'Bullseye Calibration!'
          : 'Target Sightline Cleared!'
        : 'Missed Judge Tolerance (±3.5 cm)';
      judgeSubtext = `Line ${precisionTargetCm.toFixed(1)} cm · Delta ±${errCm.toFixed(2)} cm`;
    }
  }

  const activeBottomTab: BottomNavTab | null = showInspectModal
    ? 'inspect'
    : showHallOfFame
    ? 'profile'
    : gameState === 'TOURNAMENT_LADDER'
    ? 'circuit'
    : gameState === 'SELECT_DIET'
    ? 'loadout'
    : null;

  const showAppNav = gameState !== 'PLAYING' && gameState !== 'LANDING';

  return (
    <div
      className={`relative min-h-screen flex flex-col bg-[#e8efe7] text-[#2b211c] ${
        showAppNav ? 'pb-16 lg:pb-0 lg:pl-56' : ''
      }`}
    >
      {/* LAUNCH SPLASH PAGE ('download 50.png') */}
      {gameState === 'LANDING' && (
        <LaunchSplashScreen
          onEnter={() => setGameState('TITLE_MENU')}
          soundEnabled={soundEnabled}
          onToggleSound={handleToggleSound}
        />
      )}

      <MallRestroomBackdrop dimmed={gameState !== 'TITLE_MENU' && gameState !== 'LANDING'} />

      {/* Top Navigation Bar */}
      {gameState !== 'LANDING' && (
        <TopNavBar
          gameState={gameState}
          activeSkinId={playerSkinId}
          isPushing={gameState === 'PLAYING' && isPushing}
          isFarting={gameState === 'PLAYING' && isFarting}
          onGoHome={handleMainMenu}
          onOpenMealProfile={handleOpenMealProfile}
          onOpenHelp={() => setShowHelp(true)}
          onOpenRecords={() => setShowHallOfFame(true)}
          soundEnabled={soundEnabled}
          onToggleSound={handleToggleSound}
        />
      )}

      {/* Main Content Area */}
      <main className="relative z-10 flex-1 max-w-6xl lg:max-w-7xl w-full mx-auto px-3 sm:px-6 py-3 sm:py-5 flex flex-col justify-center">
        {/* MAIN MENU (Balanced 2-Column Showcase on Desktop, Crisp Stacked Flow on Mobile) */}
        {gameState === 'TITLE_MENU' && (
          <div className="max-w-xl lg:max-w-5xl mx-auto w-full space-y-4 py-1 sm:py-2 animate-panel-pop">
            {/* 1. Where am I? (Key Logo + Circuit Totals) */}
            <div className="text-center space-y-2">
              <h1 className="sr-only">My Second Asshole</h1>
              <img
                src="/assets/aistudio/download_48_f6e4bc79.png"
                alt="My Second Asshole"
                className="w-full max-w-[320px] sm:max-w-[390px] h-auto mx-auto drop-shadow-[0_8px_18px_rgba(43,33,28,0.18)]"
              />
              <div className="inline-flex items-center justify-center gap-3 text-xs font-mono text-[#4f3f36] tabular-nums bg-[#faf3e6]/88 border border-[#7c6556] px-3.5 py-1 rounded-xl shadow-sm">
                <span>Sanctioned Pooping Circuit</span>
                <span aria-hidden="true">·</span>
                <span>
                  Titles <strong className="text-[#2b211c]">{tournamentsWon}</strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  Best <strong className="text-[#a84234]">{bestScoreRecord.toLocaleString()}</strong>
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
              {/* LEFT COLUMN: Live Spinning 3D Specimen + Cheeks-Only Contender Card */}
              <div className="lg:col-span-6 flex flex-col gap-3">
                <RotatableSpecimenStage
                  mealProfile={selectedDiet}
                  variant="embedded"
                  active={gameState === 'TITLE_MENU' && !showInspectModal}
                  latestRecord={lastSnipRecord || bestRecords[0] || null}
                  onOpenFullscreen={() => {
                    sounds.playPlonkTransition(0.68);
                    setShowInspectModal(true);
                  }}
                  className="w-full h-[350px] sm:h-[390px] lg:flex-1"
                />

                {/* Clean Ass Cheeks Visual Card (Cheeks Only — No Anus / Emergence) */}
                <div className="venue-cream-card w-full rounded-2xl border-2 border-[#5a463a] p-3 sm:p-3.5 shadow-[0_8px_20px_rgba(59,44,34,0.12)] flex items-center justify-between gap-3">
                  <div className="tile-grime-surface rounded-2xl border-2 border-[#7b9488] px-2.5 py-1 shrink-0 shadow-[inset_0_2px_6px_rgba(43,33,28,0.12)]">
                    <CharacterRearSprite
                      skinId={activePlayerSkin.id}
                      pose="natural"
                      className="w-28 h-20 sm:w-32 sm:h-24"
                    />
                  </div>

                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="text-[11px] font-mono font-bold text-[#8a5d48]">
                      {getRearVariantLabel(activePlayerSkin.id)}
                    </div>
                    <div className="text-sm sm:text-base font-display font-bold text-[#2b211c] truncate">
                      {activePlayerSkin.name} · {activePlayerSkin.skinDifference}
                    </div>
                    <div className="text-xs font-mono text-[#5c4a40] truncate">
                      {selectedDiet.rpgArchetype} · {selectedDiet.main.shortName} + {selectedDiet.side.shortName}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleOpenMealProfile}
                    className="plaque-btn min-h-[40px] px-3 rounded-xl text-xs font-display font-bold text-[#2b211c] inline-flex items-center gap-1 shrink-0 cursor-pointer"
                  >
                    <span>Swap</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* RIGHT COLUMN: Guided Journey Flow + Food Court Entry + Precision + Loadout */}
              <div className="lg:col-span-6 flex flex-col justify-between gap-3">
                <section className="plaque-panel rounded-2xl p-4 sm:p-5 space-y-4 flex-1 flex flex-col justify-between">
                  {/* Guided Flow Continuity Breadcrumb */}
                  <div className="space-y-3">
                    <div className="grid grid-cols-3 gap-1.5 text-[10.5px] font-mono">
                      <button
                        type="button"
                        onClick={handleOpenMealProfile}
                        className="rounded-xl bg-[#faf3e6] hover:bg-[#fcf4ce] border border-[#bfa98f] px-2 py-1.5 text-left transition-colors cursor-pointer"
                      >
                        <div className="text-[9px] font-bold uppercase text-[#8f3828]">1. Prep</div>
                        <div className="font-bold text-[#2b211c] truncate">Eat &amp; Pick</div>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleStartMatch('TOURNAMENT')}
                        className="rounded-xl bg-[#deefe9] hover:bg-[#cfe7de] border border-[#669c87] px-2 py-1.5 text-left transition-colors cursor-pointer"
                      >
                        <div className="text-[9px] font-bold uppercase text-[#2c5446]">2. Route</div>
                        <div className="font-bold text-[#1f3b2c] truncate">Food Court</div>
                      </button>
                      <div className="rounded-xl bg-[#fde8dd] border border-[#d96152] px-2 py-1.5 text-left">
                        <div className="text-[9px] font-bold uppercase text-[#9e3124]">3. Bout</div>
                        <div className="font-bold text-[#2b211c] truncate">Stop {Math.min(4, defeatedLadderNodeIds.length + 1)}/4</div>
                      </div>
                    </div>

                    {/* Next Stop & Rival Build Preview */}
                    <div className="venue-cream-card rounded-2xl border-2 border-[#cbb79b] p-3 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className="w-11 h-11 rounded-2xl border-2 border-[#5a463a] flex items-center justify-center shrink-0"
                          style={{ backgroundColor: activeLadderNode.tintHex }}
                        >
                          <StallIcon nodeId={activeLadderNode.id} className="w-7 h-7" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-[11px] font-mono text-[#a84234] font-bold truncate">
                            Stop {Math.min(4, defeatedLadderNodeIds.length + 1)}/4 · {activeLadderNode.toiletStopName}
                          </div>
                          <div className="text-sm sm:text-base font-display font-bold text-[#2b211c] truncate inline-flex items-center gap-1.5">
                            <RivalAvatar competitorId={activeOpponent.id} className="w-4 h-4 shrink-0" />
                            <span>vs {activeOpponent.name} (~{activeOpponent.targetLength} cm)</span>
                          </div>
                          <div className="text-[11px] font-mono text-[#5c4a40] truncate">
                            Rival Build: <strong className="text-[#2b211c]">{activeOpponent.poopBuildName}</strong>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Dominant Map + Quick Start Actions */}
                  <div className="space-y-2.5">
                    <button
                      type="button"
                      onClick={() => handleStartMatch('TOURNAMENT')}
                      className="plaque-btn-coral w-full min-h-[58px] px-5 rounded-xl font-display font-bold tracking-wide text-xl text-[#231714] transition-all cursor-pointer flex items-center justify-between active:scale-[0.98]"
                    >
                      <span className="inline-flex items-center gap-2.5">
                        <MapIcon className="w-5 h-5" />
                        <span>
                          {defeatedLadderNodeIds.length > 0
                            ? `Food Court Map (Stop ${Math.min(4, defeatedLadderNodeIds.length + 1)})`
                            : 'Explore Food Court Map'}
                        </span>
                      </span>
                      <ArrowRight className="w-5 h-5" />
                    </button>

                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          setGameMode('TOURNAMENT');
                          handleConfirmDiet(activeLadderNode);
                        }}
                        className="min-h-[50px] px-3.5 py-2 rounded-xl text-left transition-all cursor-pointer flex items-center justify-between gap-2 active:scale-[0.98] bg-[#deefe9] hover:bg-[#d1e7df] border-2 border-[#4c6b5f] shadow-[0_2px_0_#4c6b5f]"
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-display font-bold text-[#2b211c] truncate flex items-center gap-1.5">
                            <Swords className="w-3.5 h-3.5 shrink-0 text-[#2b5244]" />
                            <span>Quick Bout</span>
                          </div>
                          <div className="text-[11px] font-mono text-[#455e54] truncate">
                            {activeLadderNode.shortStopLabel}
                          </div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-[#2b5244] shrink-0" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleStartMatch('PRECISION_SNIP')}
                        className="min-h-[50px] px-3.5 py-2 rounded-xl text-left transition-all cursor-pointer flex items-center justify-between gap-2 active:scale-[0.98] bg-[#ebe4f3] hover:bg-[#e1d7ec] border-2 border-[#5c506b] shadow-[0_2px_0_#5c506b]"
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-display font-bold text-[#2b211c] truncate flex items-center gap-1.5">
                            <Target className="w-3.5 h-3.5 shrink-0 text-[#4c3d61]" />
                            <span>Precision Trial</span>
                          </div>
                          <div className="text-[11px] font-mono text-[#524661] truncate">Hit ±3.5 cm line</div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-[#4c3d61] shrink-0" />
                      </button>
                    </div>
                  </div>
                </section>

                {/* Active Meal & Skin Loadout Strip */}
                <button
                  type="button"
                  onClick={handleOpenMealProfile}
                  className="plaque-panel w-full rounded-2xl p-3 sm:p-3.5 text-left transition-all cursor-pointer flex items-center justify-between gap-3 hover:border-[#452923] active:scale-[0.99]"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-16 h-12 rounded-xl overflow-hidden border-2 border-[#6e5849] shrink-0 hidden sm:block">
                      <PooSpecimenHero profile={selectedDiet} variant="compact" />
                    </div>
                    <PlayerSkinAvatar skinId={activePlayerSkin.id} className="w-10 h-10 shrink-0" />
                    <div className="min-w-0">
                      <div className="text-xs font-mono text-[#5c4a40]">Active Meal &amp; Fighter</div>
                      <div className="text-sm sm:text-base font-display font-bold text-[#2b211c] truncate">
                        {activePlayerSkin.name} · {selectedDiet.name}
                      </div>
                      <div className="flex items-center gap-2 text-[11px] font-mono text-[#5c4a40] truncate mt-0.5">
                        <span className="inline-flex items-center -space-x-1 shrink-0">
                          <MealComponentIcon itemId={selectedDiet.side.id} className="w-3.5 h-3.5" />
                          <MealComponentIcon itemId={selectedDiet.main.id} className="w-3.5 h-3.5" />
                          <MealComponentIcon itemId={selectedDiet.drink.id} className="w-3.5 h-3.5" />
                        </span>
                        <span className="truncate">{selectedDiet.perkSummary}</span>
                      </div>
                    </div>
                  </div>

                  <div className="plaque-btn-butter min-h-[40px] px-3 rounded-lg text-xs font-bold text-[#2b211c] inline-flex items-center gap-1.5 shrink-0 whitespace-nowrap">
                    <span>Prep Meal</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* BRANCHING FOOD COURT MAP */}
        {gameState === 'TOURNAMENT_LADDER' && (
          <TournamentLadder
            mealProfile={selectedDiet}
            playerSkinId={playerSkinId}
            defeatedNodeIds={defeatedLadderNodeIds}
            selectedNodeId={activeLadderNode.id}
            lastBoutBanner={lastBoutBanner}
            bestLengthCm={bestLengthRecord}
            bestScorePts={bestScoreRecord}
            hasGoldAward={hasGoldAward}
            tournamentsWon={tournamentsWon}
            onSelectNode={(nodeId) => setSelectedLadderNodeId(nodeId)}
            onFightChallenger={(node) => {
              setSelectedLadderNodeId(node.id);
              handleConfirmDiet(node);
            }}
            onCustomizeFighter={handleOpenMealProfile}
            onResetLadder={() => {
              sounds.playClick();
              setDefeatedLadderNodeIds([]);
              setSelectedLadderNodeId(TOURNAMENT_LADDER_NODES[0].id);
              setLastBoutBanner(null);
            }}
            onBack={handleMainMenu}
          />
        )}

        {/* MENU: PLAYER SKIN + MAKE A MEAL PROFILE BUILDER VIEW */}
        {gameState === 'SELECT_DIET' && (
          <DietSelector
            gameMode={gameMode}
            onChangeMode={(mode) => {
              setGameMode(mode);
              if (mode === 'PRECISION_SNIP') {
                setPrecisionTargetCm(generatePrecisionTarget());
              }
            }}
            playerSkinId={playerSkinId}
            onSelectPlayerSkin={handleSelectPlayerSkin}
            mealSelection={mealSelection}
            mealProfile={selectedDiet}
            onUpdateSelection={handleUpdateMealSelection}
            isMidRound={mealReturnState === 'PLAYING'}
            backLabel={
              mealReturnState === 'PLAYING'
                ? 'Back to Stall'
                : mealReturnState === 'TOURNAMENT_LADDER'
                ? 'Food Court Map'
                : 'Main Menu'
            }
            onConfirm={
              mealReturnState === 'PLAYING'
                ? () => {
                    sounds.playClick();
                    setGameState('PLAYING');
                  }
                : () => handleConfirmDiet(activeLadderNode)
            }
            onOpenFoodCourtMap={
              mealReturnState === 'PLAYING'
                ? undefined
                : () => {
                    sounds.playPlonkTransition(0.68);
                    setGameMode('TOURNAMENT');
                    setGameState('TOURNAMENT_LADDER');
                  }
            }
            onBack={() => {
              sounds.playClick();
              setGameState(mealReturnState);
            }}
            stageTitle={gameMode === 'TOURNAMENT' ? activeLadderNode.toiletStopName : undefined}
            nextOpponent={gameMode === 'TOURNAMENT' ? activeOpponent : undefined}
          />
        )}

        {/* ACTIVE PLAYING VIEW (Mobile-First, Zero Clutter, Stage-Forward) */}
        {gameState === 'PLAYING' && (
          <div className="space-y-2 max-w-6xl mx-auto w-full">
            {/* Compact Single-Row Action Bar */}
            <div className="flex items-center justify-between gap-1.5 sm:gap-2 px-2 sm:px-2.5 py-1.5 bg-[#faf3e6] rounded-xl border-2 border-[#5a463a] shadow-sm">
              <div className="flex items-center gap-1.5 min-w-0">
                <button
                  type="button"
                  onClick={gameMode === 'TOURNAMENT' ? () => setGameState('TOURNAMENT_LADDER') : handleMainMenu}
                  title={gameMode === 'TOURNAMENT' ? 'Back to Food Court Map' : 'Back to Main Menu'}
                  className="plaque-btn min-h-[36px] px-2.5 text-xs font-bold text-[#2b211c] rounded-lg transition-colors cursor-pointer inline-flex items-center gap-1 shrink-0"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>{gameMode === 'TOURNAMENT' ? 'Map' : 'Menu'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleOpenMealProfile}
                  title={`Meal & Skin: ${activePlayerSkin.name} · ${selectedDiet.name}`}
                  className="min-h-[36px] px-2 sm:px-2.5 text-xs font-bold text-[#2b211c] bg-[#f6e59d] hover:bg-[#f9ecae] border-2 border-[#6a5649] rounded-lg transition-colors cursor-pointer inline-flex items-center gap-1.5 shrink-0"
                >
                  <PlayerSkinAvatar
                    skinId={activePlayerSkin.id}
                    isPushing={isPushing}
                    isFarting={isFarting}
                    className="w-5 h-5 shrink-0"
                  />
                  <span className="hidden sm:inline-flex items-center -space-x-1">
                    <MealComponentIcon itemId={selectedDiet.main.id} className="w-4 h-4 shrink-0" />
                    <MealComponentIcon itemId={selectedDiet.drink.id} className="w-4 h-4 shrink-0" />
                    <MealComponentIcon itemId={selectedDiet.side.id} className="w-4 h-4 shrink-0" />
                  </span>
                  <span className="truncate max-w-[74px] sm:max-w-[140px]">{activePlayerSkin.name}</span>
                </button>

                <div className="min-w-0 text-xs font-mono text-[#5c4a40] truncate pl-0.5">
                  {gameMode === 'TOURNAMENT' ? (
                    <>
                      <strong className="text-[#a84234]">R{activeLadderNode.tier + 1}/4</strong>
                      <span className="mx-1">·</span>
                      <span className="text-[#2b211c] font-semibold">vs {activeOpponent.name}</span>
                    </>
                  ) : (
                    <strong className="text-[#1d5c7a]">Target {precisionTargetCm.toFixed(1)} cm</strong>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {gameMode === 'PRECISION_SNIP' && (
                  <button
                    type="button"
                    onClick={handleRetryStage}
                    className="min-h-[36px] px-2.5 text-xs font-bold text-[#142733] bg-[#b8e0ed] hover:bg-[#c8e8f2] border-2 border-[#3a687a] rounded-lg transition-colors cursor-pointer inline-flex items-center gap-1"
                  >
                    <Target className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">New Line</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleConfirmDiet}
                  title="Restart [R]"
                  className="plaque-btn min-h-[36px] px-2.5 text-xs font-bold text-[#2b211c] rounded-lg transition-colors cursor-pointer inline-flex items-center gap-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Restart</span>
                </button>
              </div>
            </div>

            {/* Mobile-Only 1-Line Live Context Strip */}
            <div className="lg:hidden flex items-center justify-between gap-2 px-3 py-1.5 bg-[#faf3e6] rounded-xl border-2 border-[#6e5849] text-xs font-mono tabular-nums shadow-sm">
              {gameMode === 'TOURNAMENT' && competitors[0] ? (
                <>
                  <span className="truncate font-sans font-bold text-[#2b211c] inline-flex items-center gap-1.5">
                    <RivalAvatar competitorId={competitors[0].id} className="w-4 h-4 shrink-0" />
                    <span className="truncate">{competitors[0].name}</span>
                  </span>
                  <span className="font-bold text-[#2b211c] shrink-0">
                    {competitors[0].currentLength.toFixed(1)} cm ·{' '}
                    <span
                      className={
                        competitors[0].status === 'snapped'
                          ? 'text-[#b4362a]'
                          : competitors[0].status === 'snipped'
                          ? 'text-[#2c6b3f]'
                          : 'text-[#a84234]'
                      }
                    >
                      {competitors[0].status}
                    </span>
                  </span>
                </>
              ) : (
                <>
                  <span className="font-sans font-bold text-[#5c4a40]">Projected Score</span>
                  <span className="font-black text-[#a84234] inline-flex items-center gap-1">
                    <span>
                      {isSnapped
                        ? Math.max(0, Math.round(lengthCm * 4)).toLocaleString()
                        : liveProjectedScore.toLocaleString()}{' '}
                      pts
                    </span>
                    {isGoldenAscendedLive && <CrownGoldIcon className="w-3.5 h-3.5" />}
                  </span>
                </>
              )}
            </div>

            {/* Arena Grid: Main Canvas + Thumb Controls (8 Cols) + Desktop Context Sidebar (4 Cols) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-start">
              {/* Dominant Stage + Thumb Controls */}
              <div className="lg:col-span-8 flex flex-col space-y-2">
                <div className="relative h-[305px] sm:h-[450px] w-full">
                  <PoopLogCanvas
                    gameMode={gameMode}
                    playerSkinId={playerSkinId}
                    lengthCm={lengthCm}
                    weightGrams={weightGrams}
                    maxWaterDepthCm={waterDepth}
                    precisionTargetCm={precisionTargetCm}
                    girthScale={selectedDiet.girthScale}
                    tension={tension}
                    isPushing={isPushing}
                    isFarting={isFarting}
                    isSnipping={isSnipping}
                    isQuickSnipping={isQuickSnipping}
                    isCheekSpread={isCheekSpread}
                    isSnapped={isSnapped}
                    isFlushing={isFlushing}
                    isInspecting={isInspecting}
                    inspectZoom={inspectZoom}
                    showRuler={showRuler}
                    measuredLengthCm={inspectedLengthCm}
                    droppedEarly={droppedEarly}
                    expression={expression}
                    cleanCut={cleanCut}
                    qualityScore={qualityScore}
                    qualityTier={qualityTier}
                    isGoldenAscended={isGoldenAscendedLive}
                    dietId={selectedDiet.id}
                    mealMainId={selectedDiet.main.id}
                    mealDrinkId={selectedDiet.drink.id}
                    mealSideId={selectedDiet.side.id}
                    specimenColors={selectedDiet.specimenColors}
                    lastSmackTimestamp={lastSmackTimestamp}
                    lastSmackSide={lastSmackSide}
                    lastSmackBonus={lastSmackBonus}
                    onSmackBum={handleSmackBum}
                    onPushStart={handlePushStart}
                    onPushEnd={handlePushEnd}
                    onFlushClick={handleTriggerFlush}
                    onFlushComplete={handleFlushComplete}
                  />

                  {/* High-Tension Crimson Vignette Juice */}
                  {tension > 65 && !isSnipping && !isSnapped && !isFlushing && (
                    <div
                      className="absolute inset-0 pointer-events-none rounded-2xl transition-opacity duration-150"
                      style={{
                        boxShadow: `inset 0 0 46px rgba(225, 29, 72, ${Math.min(0.65, (tension - 65) / 48)})`
                      }}
                    />
                  )}

                  {/* Subtle Inspection Hint (top-right inside stage) */}
                  {isInspecting && (
                    <div className="absolute top-2.5 right-2.5 px-2.5 py-1 rounded-lg bg-[#faf3e6]/92 border border-[#5a463a] text-[10px] font-mono font-semibold text-[#2b211c] pointer-events-none shadow-sm">
                      Drag to pan · Tap log to poke
                    </div>
                  )}

                  {/* Water Danger Alert */}
                  {waterRemaining <= 8 && !isSnapped && !isSnipping && (
                    <div className="absolute top-2.5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-xl bg-[#f3a69b] border-2 border-[#5c231c] text-[#2b120e] font-mono font-bold text-[11px] shadow-md flex items-center gap-1 z-20 whitespace-nowrap">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>WATER DANGER · SNIP!</span>
                    </div>
                  )}

                  {/* Brief Snip / Slap-Drop Flash (vanishes into clean Specimen Inspection View) */}
                  {(cleanCut || droppedEarly) && !awaitingFlush && !isFlushing && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
                      <div
                        className={`px-4 py-2.5 bg-[#faf3e6]/95 rounded-2xl shadow-xl border-2 text-center animate-panel-pop ${
                          droppedEarly && !(gameMode === 'PRECISION_SNIP' && livePrecisionErr <= 3.5)
                            ? 'border-[#b4362a]'
                            : 'border-[#2c6b3f]'
                        }`}
                      >
                        <div
                          className={`text-base sm:text-lg font-display font-black uppercase ${
                            droppedEarly && !(gameMode === 'PRECISION_SNIP' && livePrecisionErr <= 3.5)
                              ? 'text-[#b4362a]'
                              : 'text-[#2c6b3f]'
                          }`}
                        >
                          {droppedEarly
                            ? gameMode === 'PRECISION_SNIP' && livePrecisionErr <= 3.5
                              ? 'Daredevil Slap-Drop!'
                              : 'Dropped Early!'
                            : isQuickSnipping
                            ? 'Spread & Quick Snip!'
                            : 'Clean Snip!'}
                        </div>
                        <div className="text-xs font-mono font-bold tabular-nums text-[#2b211c]">
                          {gameMode === 'PRECISION_SNIP'
                            ? `${lengthCm.toFixed(1)} cm (±${livePrecisionErr.toFixed(2)} cm)`
                            : `${lengthCm.toFixed(1)} cm · ${Math.round(weightGrams)}g`}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Docked Tactile Controls + Pre-Flush Inspection Deck */}
                <StrainControlPanel
                  gameMode={gameMode}
                  lengthCm={inspectedLengthCm}
                  weightGrams={inspectedRecord ? inspectedRecord.weightGrams : weightGrams}
                  waterRemainingCm={waterRemaining}
                  precisionTargetCm={precisionTargetCm}
                  tension={tension}
                  qualityScore={inspectedRecord?.qualityScore ?? qualityScore}
                  qualityTier={inspectedRecord?.qualityTier ?? qualityTier}
                  isPushing={isPushing}
                  isFarting={isFarting}
                  isPlaying={gameState === 'PLAYING' && !isSnipping && !isSnapped}
                  isCheekSpread={isCheekSpread}
                  awaitingFlush={awaitingFlush}
                  isFlushing={isFlushing}
                  isInspecting={isInspecting}
                  inspectZoom={inspectZoom}
                  showRuler={showRuler}
                  onCycleInspectZoom={handleCycleInspectZoom}
                  onToggleRuler={handleToggleRuler}
                  judgeGrade={judgeGrade}
                  judgeHeadline={judgeHeadline}
                  judgeSubtext={judgeSubtext}
                  judgeWon={judgeWon}
                  measuredScore={inspectedScore}
                  isGoldenAscended={inspectedRecord ? inspectedRecord.goldenAscended : isGoldenAscendedLive}
                  expression={expression}
                  smackCount={smackCount}
                  smackBonusTotal={smackBonusTotal}
                  smackDropRiskPct={smackDropRiskPct}
                  smackRewardPreview={smackRewardPreview}
                  onPushStart={handlePushStart}
                  onPushEnd={handlePushEnd}
                  onFartStart={handleFartStart}
                  onFartEnd={handleFartEnd}
                  onSmackBum={() => handleSmackBum()}
                  onSnip={handleSnip}
                  onQuickSnipSpread={handleQuickSnipSpread}
                  onFlush={handleTriggerFlush}
                  onToggleCheekSpread={() => setIsCheekSpread(!isCheekSpread)}
                />
              </div>

              {/* Desktop Right Sidebar (4 Cols — hidden on mobile so gameplay fits above fold) */}
              <div className="hidden lg:flex lg:col-span-4 flex-col space-y-2.5">
                {/* Score & Top 10% 24K Gold Goal */}
                <div
                  className={`p-3.5 rounded-2xl border-2 space-y-2 transition-colors shadow-sm ${
                    isGoldenAscendedLive
                      ? 'bg-[#fcf4ce] border-[#6a5624]'
                      : 'plaque-panel'
                  }`}
                >
                  <div className="flex items-baseline justify-between">
                    <span className="text-xs font-semibold text-[#5c4a40]">
                      {isInspecting ? 'Measured Score' : 'Projected Score'}
                    </span>
                    <span className="text-xs font-mono text-[#a84234] font-bold tabular-nums">
                      {QUALITY_TIERS[qualityTier].multiplier}x Qual
                      {selectedDiet.scoreMult !== 1 ? ` · ${selectedDiet.scoreMult}x Meal` : ''}
                    </span>
                  </div>
                  <div className="text-2xl font-black font-mono text-[#2b211c] tabular-nums">
                    {inspectedScore.toLocaleString()}{' '}
                    <span className="text-xs font-bold text-[#a84234]">pts</span>
                  </div>
                  <div className="pt-2 border-t border-[#d4c3aa] flex items-center justify-between text-[11px] font-mono tabular-nums">
                    <span
                      className={`inline-flex items-center gap-1 ${
                        isGoldenAscendedLive ? 'font-bold text-[#8a5d10]' : 'text-[#5c4a40]'
                      }`}
                    >
                      {isGoldenAscendedLive ? (
                        <>
                          <CrownGoldIcon className="w-3.5 h-3.5" />
                          <span>Top 10% Gold Active</span>
                        </>
                      ) : (
                        '24K Gold (Top 10%)'
                      )}
                    </span>
                    <span className="font-bold text-[#2b211c]">{goldenScoreThreshold.toLocaleString()} pts</span>
                  </div>
                </div>

                {/* Mode-Specific Live Tracker */}
                {gameMode === 'TOURNAMENT' ? (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs text-[#5c4a40] px-1">
                      <span className="font-bold text-[#2b211c]">Opponent</span>
                      <span className="font-mono font-semibold">{activeLadderNode.arenaName}</span>
                    </div>
                    {competitors.map((comp) => (
                      <CompetitorStallCard key={comp.id} competitor={comp} />
                    ))}
                  </div>
                ) : (
                  <div className="p-3.5 bg-[#ebe4f3] border-2 border-[#5c506b] rounded-2xl space-y-2 shadow-sm">
                    <div className="flex items-center justify-between text-xs font-bold text-[#3f3152]">
                      <span>Judge Target Spec</span>
                      <span className="font-mono tabular-nums">Pass ±3.5 cm</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 font-mono tabular-nums text-xs border-t border-[#cabed8] pt-2">
                      <div>
                        <span className="text-[10px] font-sans font-semibold text-[#524661] block">Target</span>
                        <span className="text-base font-black text-[#2b211c]">
                          {precisionTargetCm.toFixed(1)} cm
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] font-sans font-semibold text-[#524661] block">Delta</span>
                        <span
                          className={`text-base font-black ${
                            livePrecisionErr <= 0.8
                              ? 'text-[#2c6b3f]'
                              : lengthCm > precisionTargetCm
                              ? 'text-[#b4362a]'
                              : 'text-[#1d5c7a]'
                          }`}
                        >
                          {lengthCm >= precisionTargetCm ? '+' : '-'}
                          {livePrecisionErr.toFixed(1)} cm
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Concise Active Skin & 3-Part Meal Summary */}
                <button
                  type="button"
                  onClick={handleOpenMealProfile}
                  className="plaque-panel w-full p-3 hover:border-[#452923] rounded-2xl text-xs text-left space-y-1.5 transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="font-bold text-[#2b211c] flex items-center gap-1.5 min-w-0">
                      <PlayerSkinAvatar
                        skinId={activePlayerSkin.id}
                        isPushing={isPushing}
                        isFarting={isFarting}
                        className="w-7 h-7 shrink-0"
                      />
                      <span className="inline-flex items-center -space-x-1 shrink-0">
                        <MealComponentIcon itemId={selectedDiet.main.id} className="w-4 h-4" />
                        <MealComponentIcon itemId={selectedDiet.drink.id} className="w-4 h-4" />
                        <MealComponentIcon itemId={selectedDiet.side.id} className="w-4 h-4" />
                      </span>
                      <span className="truncate">{activePlayerSkin.name} · {selectedDiet.name}</span>
                    </div>
                    <span className="text-[11px] font-mono font-bold text-[#a84234] shrink-0">Menu</span>
                  </div>
                  <div className="text-[11px] font-mono text-[#5c4a40]">{selectedDiet.perkSummary}</div>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TOURNAMENT WINNER VIEW */}
        {gameState === 'TOURNAMENT_WIN' && (
          <div className="plaque-panel max-w-md mx-auto w-full text-center space-y-5 rounded-2xl p-6 sm:p-8 shadow-2xl">
            <div className="flex justify-center">
              <TrophyPlungerIcon className="w-16 h-16" />
            </div>
            <div className="space-y-1.5">
              <div className="text-xs font-mono font-bold text-[#a84234]">
                Sanctioned Circuit Complete
              </div>
              <h2 className="text-4xl font-display font-bold tracking-tight text-[#2b211c]">
                Championship Secured
              </h2>
              <p className="text-xs text-[#5c4a40]">
                Cleared every sanctioned venue and outlasted Sir FlusheLot in the final bout.
              </p>
            </div>

            <div className="py-3 border-y border-[#cbb89e] font-mono tabular-nums bg-[#f6e59d]/50 rounded-xl">
              <div className="text-xs font-semibold text-[#5c4a40]">Championships Held</div>
              <div className="text-2xl font-black text-[#2b211c]">{tournamentsWon}</div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5 justify-center">
              <button
                type="button"
                onClick={() => handleStartMatch('TOURNAMENT', true)}
                className="plaque-btn-coral min-h-[48px] px-6 rounded-xl font-display font-bold tracking-wide text-[#231714] transition-all cursor-pointer text-base"
              >
                New Derby Circuit
              </button>
              <button
                type="button"
                onClick={handleMainMenu}
                className="plaque-btn min-h-[48px] px-6 rounded-xl font-bold text-[#2b211c] transition-all cursor-pointer text-sm"
              >
                Main Menu
              </button>
            </div>
          </div>
        )}
      </main>

      {/* PRECISION SNIPPER MINIMAL RESULT MODAL (Tournament bypasses directly to World Map Tree) */}
      {gameState === 'ROUND_SUMMARY' && (
        <ScoreRevealCardModal
          playerRecord={lastSnipRecord}
          onRetry={handleRetryStage}
          onMainMenu={handleMainMenu}
        />
      )}

      {/* HOW TO PLAY MODAL */}
      <HowToPlayModal
        isOpen={showHelp}
        onClose={() => setShowHelp(false)}
      />

      {/* HALL OF FAME / PROFILE MODAL */}
      <HallOfFameModal
        isOpen={showHallOfFame}
        onClose={() => setShowHallOfFame(false)}
        bestRecords={bestRecords}
        unlockedAchievementIds={unlockedAchievementIds}
        tournamentsWon={tournamentsWon}
        activeSkin={activePlayerSkin}
        onEditLoadout={handleOpenMealProfile}
        onClearRecords={() => {
          setBestRecords([]);
          try {
            localStorage.removeItem('msa_records');
          } catch {
            // ignore
          }
        }}
      />

      {/* SPECIMEN INSPECT MODAL (Bottom Nav Inspect Tab) */}
      <SpecimenInspectModal
        isOpen={showInspectModal}
        onClose={() => setShowInspectModal(false)}
        mealProfile={selectedDiet}
        playerSkinId={playerSkinId}
        latestRecord={lastSnipRecord || bestRecords[0] || null}
        onEditLoadout={handleOpenMealProfile}
        onStartPrecisionTrial={() => handleStartMatch('PRECISION_SNIP')}
      />

      {/* PERSISTENT MANDATORY LEGAL / SAFETY NOTICE FOOTER */}
      <footer className="relative z-10 mt-auto border-t-2 border-[#5a463a] bg-[#faf3e6]/94 backdrop-blur-sm py-3 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#5c4a40]">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#2c6b3f] shrink-0" />
            <span className="font-bold text-[#2b211c]">
              Receive-only RF monitoring:
            </span>
            <span className="text-[#5c4a40]">
              This app observes radio-frequency activity only. It does not block, jam, or transmit signals.
            </span>
          </div>
          <div className="text-[11px] font-mono font-semibold text-[#6e5849]">
            My Second Asshole
          </div>
        </div>
      </footer>

      {/* 4-ICON BOTTOM NAVIGATION BAR / DESKTOP SIDEBAR */}
      {showAppNav && (
        <BottomNavBar
          activeTab={activeBottomTab}
          dimmed={showInspectModal}
          activeSkinId={activePlayerSkin.id}
          activeSkinName={activePlayerSkin.name}
          activeMealName={selectedDiet.name}
          onSelectCircuit={() => {
            sounds.playPlonkTransition(0.68);
            setShowInspectModal(false);
            setShowHallOfFame(false);
            setGameMode('TOURNAMENT');
            setGameState('TOURNAMENT_LADDER');
          }}
          onSelectLoadout={() => {
            setShowInspectModal(false);
            setShowHallOfFame(false);
            handleOpenMealProfile();
          }}
          onSelectInspect={() => {
            sounds.playPlonkTransition(0.68);
            setShowHallOfFame(false);
            setShowInspectModal(true);
          }}
          onSelectProfile={() => {
            sounds.playPlonkTransition(0.68);
            setShowInspectModal(false);
            setShowHallOfFame(true);
          }}
        />
      )}
    </div>
  );
}
