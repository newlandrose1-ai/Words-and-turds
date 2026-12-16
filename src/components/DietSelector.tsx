import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Map as MapIcon,
  Shuffle,
  Sparkles,
  Store,
  Users,
  Utensils
} from 'lucide-react';
import {
  Competitor,
  ComposedMealProfile,
  GameMode,
  MealCategory,
  MealComponent,
  MealSelection,
  PlayerSkinId
} from '../types/game';
import { MEAL_DRINKS, MEAL_MAINS, MEAL_SIDES, getPlayerSkin } from '../utils/gameData';
import { sounds, triggerHaptic } from '../utils/audio';
import { CharacterPortraitCircle, RivalAvatar } from './GameIcons';
import { CharacterSelectList } from './CharacterSelectList';
import { IsometricMealSpriteCanvas } from './IsometricMealSpriteCanvas';
import { RotatableSpecimenStage } from './RotatableSpecimenStage';

interface DietSelectorProps {
  gameMode: GameMode;
  onChangeMode?: (mode: GameMode) => void;
  playerSkinId: PlayerSkinId;
  onSelectPlayerSkin: (skinId: PlayerSkinId) => void;
  mealSelection: MealSelection;
  mealProfile: ComposedMealProfile;
  onUpdateSelection: (next: MealSelection) => void;
  onConfirm: () => void;
  onOpenFoodCourtMap?: () => void;
  onBack: () => void;
  backLabel?: string;
  isMidRound?: boolean;
  stageTitle?: string;
  nextOpponent?: Competitor;
  initialStep?: 'side' | 'main' | 'drink' | 'skin';
}

interface ScreenThemeConfig {
  codePrefix: string;
  label: string;
  stationName: string;
  screenClass: string;
  glowTextClass: string;
  headerBadgeClass: string;
  activeSlotClass: string;
  spotlightGlow: string;
}

const SCREEN_META: Record<MealCategory, ScreenThemeConfig> = {
  side: {
    codePrefix: 'A',
    label: 'Starter',
    stationName: 'CRUNCH & FRY BAR',
    screenClass: 'mall-screen-amber',
    glowTextClass: 'text-[#fde68a] mall-text-glow-amber',
    headerBadgeClass: 'bg-[#fbbf24] text-[#231714] border-[#fde68a]',
    activeSlotClass: 'bg-[#fbbf24] text-[#231714] border-[#fef3c7] shadow-[0_0_12px_rgba(251,191,36,0.5)]',
    spotlightGlow: 'radial-gradient(circle at 50% 54%, rgba(251, 191, 36, 0.34) 0%, rgba(245, 158, 11, 0.1) 52%, transparent 74%)'
  },
  main: {
    codePrefix: 'B',
    label: 'Main',
    stationName: 'HOT GRILL & BUNS',
    screenClass: 'mall-screen-coral',
    glowTextClass: 'text-[#fda4af] mall-text-glow-coral',
    headerBadgeClass: 'bg-[#fb7185] text-[#1f0e13] border-[#fecdd3]',
    activeSlotClass: 'bg-[#fb7185] text-[#1f0e13] border-[#ffe4e6] shadow-[0_0_12px_rgba(251,113,133,0.5)]',
    spotlightGlow: 'radial-gradient(circle at 50% 54%, rgba(251, 113, 133, 0.34) 0%, rgba(249, 115, 22, 0.12) 52%, transparent 74%)'
  },
  drink: {
    codePrefix: 'C',
    label: 'Drink',
    stationName: 'FIZZ & SLUSH FOUNTAIN',
    screenClass: 'mall-screen-mint',
    glowTextClass: 'text-[#7dd3fc] mall-text-glow-mint',
    headerBadgeClass: 'bg-[#38bdf8] text-[#0b1b26] border-[#bae6fd]',
    activeSlotClass: 'bg-[#38bdf8] text-[#0b1b26] border-[#e0f2fe] shadow-[0_0_12px_rgba(56,189,248,0.5)]',
    spotlightGlow: 'radial-gradient(circle at 50% 54%, rgba(56, 189, 248, 0.34) 0%, rgba(45, 212, 191, 0.12) 52%, transparent 74%)'
  }
};

function formatStatDeltas(effects: MealComponent['effects']): Array<{ label: string; positive: boolean }> {
  const deltas: Array<{ label: string; positive: boolean }> = [];
  const pct = (mult: number) => Math.round((mult - 1) * 100);

  if (effects.tensileStrengthMult && effects.tensileStrengthMult !== 1) {
    const p = pct(effects.tensileStrengthMult);
    deltas.push({ label: `${p > 0 ? '+' : ''}${p}% Grip`, positive: p > 0 });
  }
  if (effects.bonusWeightMult && effects.bonusWeightMult !== 1) {
    const p = pct(effects.bonusWeightMult);
    deltas.push({ label: `${p > 0 ? '+' : ''}${p}% Mass`, positive: p > 0 });
  }
  if (effects.qualityGainMult && effects.qualityGainMult !== 1) {
    const p = pct(effects.qualityGainMult);
    deltas.push({ label: `${p > 0 ? '+' : ''}${p}% Grade`, positive: p > 0 });
  }
  if (effects.pushSpeedMult && effects.pushSpeedMult !== 1) {
    const p = pct(effects.pushSpeedMult);
    deltas.push({ label: `${p > 0 ? '+' : ''}${p}% Rate`, positive: p > 0 });
  }
  if (effects.slapRiskMod && effects.slapRiskMod !== 0) {
    deltas.push({
      label: `${effects.slapRiskMod > 0 ? '+' : ''}${effects.slapRiskMod}% Risk`,
      positive: effects.slapRiskMod < 0
    });
  }
  if (effects.slapBonusMult && effects.slapBonusMult !== 1) {
    const p = pct(effects.slapBonusMult);
    deltas.push({ label: `${p > 0 ? '+' : ''}${p}% Slap`, positive: p > 0 });
  }
  if (effects.cooldownMult && effects.cooldownMult !== 1) {
    const p = pct(effects.cooldownMult);
    deltas.push({ label: `${p > 0 ? '+' : ''}${p}% Vent`, positive: p > 0 });
  }
  if (effects.fartVentMult && effects.fartVentMult !== 1) {
    const p = pct(effects.fartVentMult);
    deltas.push({ label: `${p > 0 ? '+' : ''}${p}% Gas`, positive: p > 0 });
  }
  if (effects.tensionRiseMult && effects.tensionRiseMult !== 1) {
    const p = pct(effects.tensionRiseMult);
    deltas.push({ label: `${p > 0 ? '+' : ''}${p}% Strain`, positive: p < 0 });
  }
  if (effects.girthScale && effects.girthScale !== 1) {
    const p = pct(effects.girthScale);
    deltas.push({ label: `${p > 0 ? '+' : ''}${p}% Girth`, positive: p > 0 });
  }
  if (effects.scoreMult && effects.scoreMult !== 1) {
    const p = pct(effects.scoreMult);
    deltas.push({ label: `${p > 0 ? '+' : ''}${p}% Score`, positive: p > 0 });
  }

  return deltas.slice(0, 3);
}

interface BuildBarMetric {
  key: string;
  label: string;
  pct: number;
  readout: string;
  barClass: string;
  textClass: string;
}

function computeBuildBars(profile: ComposedMealProfile): BuildBarMetric[] {
  const clampPct = (v: number) => Math.max(12, Math.min(100, Math.round(v)));

  const flowPct = clampPct(((profile.pushSpeedMult - 0.78) / (1.58 - 0.78)) * 100);
  const gripPct = clampPct(((profile.tensileStrengthMult - 0.75) / (1.72 - 0.75)) * 100);
  const bulkRaw = profile.bonusWeightMult * 0.7 + profile.girthScale * 0.3;
  const bulkPct = clampPct(((bulkRaw - 0.88) / (1.6 - 0.88)) * 100);

  const controlRaw =
    profile.qualityGainMult * 0.44 +
    Math.min(1.5, profile.cooldownMult) * 0.28 +
    (2 - profile.tensionRiseMult) * 0.28 -
    profile.slapRiskMod * 0.008;
  const controlPct = clampPct(((controlRaw - 0.72) / (1.42 - 0.72)) * 100);

  return [
    {
      key: 'flow',
      label: 'Flow Speed',
      pct: flowPct,
      readout: `${profile.pushSpeedMult.toFixed(2)}x`,
      barClass: 'bg-[#fbbf24] shadow-[0_0_8px_rgba(251,191,36,0.5)]',
      textClass: 'text-[#fde68a]'
    },
    {
      key: 'grip',
      label: 'Snap Grip',
      pct: gripPct,
      readout: `${profile.tensileStrengthMult.toFixed(2)}x`,
      barClass: 'bg-[#34d399] shadow-[0_0_8px_rgba(52,211,153,0.5)]',
      textClass: 'text-[#6ee7b7]'
    },
    {
      key: 'bulk',
      label: 'Bulk & Girth',
      pct: bulkPct,
      readout: `${profile.bonusWeightMult.toFixed(2)}x`,
      barClass: 'bg-[#c084fc] shadow-[0_0_8px_rgba(192,132,252,0.5)]',
      textClass: 'text-[#e9d5ff]'
    },
    {
      key: 'control',
      label: 'Control',
      pct: controlPct,
      readout: `${profile.qualityGainMult.toFixed(2)}x`,
      barClass: 'bg-[#fb7185] shadow-[0_0_8px_rgba(251,113,133,0.5)]',
      textClass: 'text-[#fecdd3]'
    }
  ];
}

export const DietSelector: React.FC<DietSelectorProps> = ({
  gameMode,
  playerSkinId,
  onSelectPlayerSkin,
  mealSelection,
  mealProfile,
  onUpdateSelection,
  onConfirm,
  onOpenFoodCourtMap,
  onBack,
  backLabel,
  isMidRound = false,
  nextOpponent,
  initialStep
}) => {
  const [focusedCourse, setFocusedCourse] = useState<MealCategory>(
    initialStep && initialStep !== 'skin' ? initialStep : 'side'
  );
  const [showFighterRoster, setShowFighterRoster] = useState<boolean>(initialStep === 'skin');
  const [comboDevoured, setComboDevoured] = useState<boolean>(isMidRound);
  const [selectBurstTick, setSelectBurstTick] = useState<number>(0);
  const [panelFlipTick, setPanelFlipTick] = useState<Record<MealCategory, number>>({
    side: 0,
    main: 0,
    drink: 0
  });
  const [panelSwipeDir, setPanelSwipeDir] = useState<Record<MealCategory, 'next' | 'prev' | null>>({
    side: null,
    main: null,
    drink: null
  });
  const [panelOffsetX, setPanelOffsetX] = useState<Record<MealCategory, number>>({
    side: 0,
    main: 0,
    drink: 0
  });
  const [isWideViewport, setIsWideViewport] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  );
  const [feastState, setFeastState] = useState<{
    biteStage: number;
    burstTick: number;
    foodStamp: string;
    drinkStamp: string;
    launchAfter: boolean;
  } | null>(null);

  const eatTimersRef = useRef<number[]>([]);
  const fighterRosterRef = useRef<HTMLDivElement | null>(null);
  const panelRefs = useRef<Record<MealCategory, HTMLDivElement | null>>({
    side: null,
    main: null,
    drink: null
  });
  const swipeGestureRef = useRef<{
    active: boolean;
    courseKey: MealCategory | null;
    pointerId: number;
    startX: number;
    startY: number;
    axis: 'x' | 'y' | null;
  }>({ active: false, courseKey: null, pointerId: -1, startX: 0, startY: 0, axis: null });

  const activeSkin = getPlayerSkin(playerSkinId);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mql = window.matchMedia('(min-width: 768px)');
    const onChange = () => setIsWideViewport(mql.matches);
    onChange();
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (initialStep === 'skin') {
      setShowFighterRoster(true);
      window.requestAnimationFrame(() => {
        fighterRosterRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    } else if (initialStep) {
      setFocusedCourse(initialStep);
    }
  }, [initialStep]);

  const clearEatTimers = () => {
    eatTimersRef.current.forEach((id) => window.clearTimeout(id));
    eatTimersRef.current = [];
  };

  useEffect(() => {
    return () => clearEatTimers();
  }, []);

  const mealCategories: Array<{
    key: MealCategory;
    items: MealComponent[];
    selectedId: string;
  }> = [
    { key: 'side', items: MEAL_SIDES, selectedId: mealSelection.sideId },
    { key: 'main', items: MEAL_MAINS, selectedId: mealSelection.mainId },
    { key: 'drink', items: MEAL_DRINKS, selectedId: mealSelection.drinkId }
  ];

  const handleSelectItem = (item: MealComponent) => {
    clearEatTimers();
    setFeastState(null);
    setComboDevoured(isMidRound);
    setFocusedCourse(item.category);
    sounds.playMealSelect(item.category, item.id);
    triggerHaptic([14]);
    setSelectBurstTick((t) => t + 1);
    if (item.category === 'main') {
      onUpdateSelection({ ...mealSelection, mainId: item.id });
    } else if (item.category === 'drink') {
      onUpdateSelection({ ...mealSelection, drinkId: item.id });
    } else {
      onUpdateSelection({ ...mealSelection, sideId: item.id });
    }
  };

  const handleRandomizeCombo = () => {
    if (feastState) return;
    const pickDifferent = (items: MealComponent[], currentId: string): MealComponent => {
      const pool = items.filter((item) => item.id !== currentId);
      const list = pool.length > 0 ? pool : items;
      return list[Math.floor(Math.random() * list.length)];
    };
    const nextSide = pickDifferent(MEAL_SIDES, mealSelection.sideId);
    const nextMain = pickDifferent(MEAL_MAINS, mealSelection.mainId);
    const nextDrink = pickDifferent(MEAL_DRINKS, mealSelection.drinkId);

    clearEatTimers();
    setFeastState(null);
    setComboDevoured(isMidRound);
    sounds.playPlonkTransition(0.76);
    triggerHaptic([18, 22]);
    setSelectBurstTick((t) => t + 1);
    setPanelFlipTick((prev) => ({
      side: prev.side + 1,
      main: prev.main + 1,
      drink: prev.drink + 1
    }));
    setPanelSwipeDir({ side: 'next', main: 'next', drink: 'next' });
    onUpdateSelection({
      sideId: nextSide.id,
      mainId: nextMain.id,
      drinkId: nextDrink.id
    });
  };

  const navigateMenuBy = (courseKey: MealCategory, delta: -1 | 1) => {
    if (feastState) return;
    const cat = mealCategories.find((c) => c.key === courseKey);
    if (!cat || cat.items.length === 0) return;
    const curIndex = Math.max(
      0,
      cat.items.findIndex((i) => i.id === cat.selectedId)
    );
    const nextIndex = (curIndex + delta + cat.items.length) % cat.items.length;
    setPanelSwipeDir((prev) => ({ ...prev, [courseKey]: delta > 0 ? 'next' : 'prev' }));
    setPanelFlipTick((prev) => ({ ...prev, [courseKey]: prev[courseKey] + 1 }));
    handleSelectItem(cat.items[nextIndex]);
  };

  const jumpToMenuIndex = (courseKey: MealCategory, targetIndex: number) => {
    if (feastState) return;
    const cat = mealCategories.find((c) => c.key === courseKey);
    if (!cat || !cat.items[targetIndex]) return;
    const curIndex = Math.max(
      0,
      cat.items.findIndex((i) => i.id === cat.selectedId)
    );
    if (curIndex === targetIndex) {
      setFocusedCourse(courseKey);
      return;
    }
    setPanelSwipeDir((prev) => ({
      ...prev,
      [courseKey]: targetIndex > curIndex ? 'next' : 'prev'
    }));
    setPanelFlipTick((prev) => ({ ...prev, [courseKey]: prev[courseKey] + 1 }));
    handleSelectItem(cat.items[targetIndex]);
  };

  // Simultaneous 3-Item Feast Chomp & Gulp VFX across Starter + Main + Drink at the end
  const triggerComboFeast = (launchAfter: boolean) => {
    if (feastState) return;
    clearEatTimers();

    const crunchy =
      new Set(['corn_cup', 'chili_crisps', 'oat_seeds']).has(mealProfile.side.id) ||
      mealProfile.main.id === 'rye_braid';
    const fizzy = new Set(['prune_fizz', 'chili_cooler', 'blue_slushie']).has(
      mealProfile.drink.id
    );

    const foodStamps = crunchy
      ? ['TRIPLE CHOMP!', 'CRISP SHRED!', 'DEVOUR ALL 3!', 'OBLITERATED!']
      : ['TRIPLE BITE!', 'SAVAGE CHOMP!', 'DEVOUR ALL 3!', 'DEVOURED CLEAN!'];
    const drinkStamps = fizzy
      ? ['FIZZ SLURP!', 'MEGA GULP!', 'ICE CRUSH!', 'DRAINED DRY!']
      : ['SLURP!', 'MEGA GULP!', 'BOTTOMS UP!', 'DRAINED DRY!'];

    const runBite = (biteIdx: number) => {
      sounds.playChompBite(biteIdx, crunchy);
      sounds.playSlurpSip(biteIdx, fizzy);
      triggerHaptic(biteIdx === 3 ? [48, 22, 68] : [40, 20, 48]);

      setFeastState({
        biteStage: biteIdx + 1,
        burstTick: Date.now() + biteIdx,
        foodStamp: foodStamps[biteIdx],
        drinkStamp: drinkStamps[biteIdx],
        launchAfter
      });
    };

    runBite(0);
    eatTimersRef.current.push(window.setTimeout(() => runBite(1), 350));
    eatTimersRef.current.push(window.setTimeout(() => runBite(2), 700));
    eatTimersRef.current.push(window.setTimeout(() => runBite(3), 1050));
    eatTimersRef.current.push(
      window.setTimeout(() => {
        setFeastState(null);
        setComboDevoured(true);
        sounds.playStepUnlock();
        setSelectBurstTick((t) => t + 1);
        if (launchAfter) {
          onConfirm();
        }
      }, 1480)
    );
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'ArrowLeft') {
        e.preventDefault();
        navigateMenuBy(focusedCourse, -1);
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        navigateMenuBy(focusedCourse, 1);
      } else if (e.code === 'Enter') {
        e.preventDefault();
        if (feastState) return;
        if (!isMidRound && !comboDevoured) {
          triggerComboFeast(true);
        } else {
          onConfirm();
        }
      } else if (e.code === 'Escape') {
        e.preventDefault();
        onBack();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const handlePickContender = (skinId: PlayerSkinId) => {
    onSelectPlayerSkin(skinId);
    sounds.playStepUnlock();
    sounds.playSquish();
    triggerHaptic([24]);
  };

  const primaryActionLabel = isMidRound
    ? 'Save & Return to Stall'
    : feastState
    ? `Devouring All 3 (${feastState.biteStage}/4)...`
    : !comboDevoured
    ? gameMode === 'TOURNAMENT'
      ? 'Devour All 3 & Start Pooping'
      : 'Devour All 3 & Start Trial'
    : gameMode === 'TOURNAMENT'
    ? 'Start Pooping'
    : 'Start Precision Trial';

  const handleBottomCta = () => {
    if (feastState) return;
    if (isMidRound) {
      onConfirm();
      return;
    }
    if (!comboDevoured) {
      triggerComboFeast(true);
      return;
    }
    onConfirm();
  };

  const resolvedBackLabel = backLabel || (isMidRound ? 'Back to Stall' : 'Menu');
  const buildBars = computeBuildBars(mealProfile);

  const renderElectricMenuPanel = (courseKey: MealCategory) => {
    const cat = mealCategories.find((c) => c.key === courseKey);
    if (!cat) return null;

    const meta = SCREEN_META[courseKey];
    const activeIndex = Math.max(
      0,
      cat.items.findIndex((i) => i.id === cat.selectedId)
    );
    const selectedItem = cat.items[activeIndex] || cat.items[0];
    const statDeltas = formatStatDeltas(selectedItem.effects);
    const isFocused = focusedCourse === courseKey;

    const flipAnimClass =
      panelSwipeDir[courseKey] === 'next'
        ? 'animate-menu-flip-next'
        : panelSwipeDir[courseKey] === 'prev'
        ? 'animate-menu-flip-prev'
        : '';

    const offsetX = panelOffsetX[courseKey] || 0;
    const modelSize = isWideViewport ? 112 : 104;

    const onPanelPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
      if (feastState) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest('button, [data-iso-spin="true"]')) return;
      setFocusedCourse(courseKey);
      swipeGestureRef.current = {
        active: true,
        courseKey,
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        axis: null
      };
    };

    const onPanelPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
      const g = swipeGestureRef.current;
      if (!g.active || g.courseKey !== courseKey || g.pointerId !== e.pointerId) return;
      const dx = e.clientX - g.startX;
      const dy = e.clientY - g.startY;
      if (!g.axis) {
        if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy) * 1.15) {
          g.axis = 'x';
          try {
            e.currentTarget.setPointerCapture(e.pointerId);
          } catch {
            // ignore
          }
        } else if (Math.abs(dy) > 10) {
          g.axis = 'y';
          g.active = false;
          return;
        }
      }
      if (g.axis === 'x') {
        const clamped = Math.max(-72, Math.min(72, dx));
        setPanelOffsetX((prev) => ({ ...prev, [courseKey]: clamped }));
      }
    };

    const finishSwipe = (e: React.PointerEvent<HTMLDivElement>) => {
      const g = swipeGestureRef.current;
      if (!g.active || g.courseKey !== courseKey || g.pointerId !== e.pointerId) return;
      const dx = e.clientX - g.startX;
      const wasHorizontal = g.axis === 'x';
      g.active = false;
      g.courseKey = null;
      g.axis = null;
      setPanelOffsetX((prev) => ({ ...prev, [courseKey]: 0 }));
      if (wasHorizontal && Math.abs(dx) >= 36) {
        navigateMenuBy(courseKey, dx < 0 ? 1 : -1);
      }
    };

    return (
      <div
        key={courseKey}
        ref={(el) => {
          panelRefs.current[courseKey] = el;
        }}
        onClick={() => setFocusedCourse(courseKey)}
        className={`mall-electric-screen ${meta.screenClass} shrink-0 w-[86%] sm:w-[74%] md:w-auto snap-center rounded-2xl p-3 flex flex-col justify-between gap-2.5 overflow-visible ${
          isFocused ? 'ring-2 ring-white/45' : ''
        }`}
      >
        {/* Screen Top Marquee Strip */}
        <div className="relative z-10 flex items-center justify-between gap-2 border-b border-white/12 pb-2">
          <div className="min-w-0 flex items-center gap-1.5">
            <span
              className={`px-1.5 py-0.5 rounded-md border text-[10px] font-mono font-black leading-none shrink-0 ${meta.headerBadgeClass}`}
            >
              {meta.codePrefix}0{activeIndex + 1}
            </span>
            <span className={`text-xs font-display font-bold tracking-wide truncate ${meta.glowTextClass}`}>
              {meta.label}
            </span>
          </div>
          <span className="text-[10px] font-mono font-semibold text-white/65 uppercase tracking-wider truncate">
            {meta.stationName}
          </span>
        </div>

        {/* Swipable Screen Body: Floating 3D Food Left + Crisp Glowing Details Right */}
        <div
          onPointerDown={onPanelPointerDown}
          onPointerMove={onPanelPointerMove}
          onPointerUp={finishSwipe}
          onPointerCancel={finishSwipe}
          className="relative z-10 select-none touch-pan-y cursor-grab active:cursor-grabbing"
        >
          <div
            key={`${courseKey}-${selectedItem.id}-${panelFlipTick[courseKey]}`}
            style={
              offsetX !== 0
                ? {
                    transform: `translate3d(${offsetX}px, 0, 0)`,
                    transition: 'none'
                  }
                : { transition: 'transform 160ms cubic-bezier(0.22, 1, 0.36, 1)' }
            }
            className={`flex items-center gap-2.5 ${flipAnimClass}`}
          >
            {/* Left: Illuminated 3D Dish Stage */}
            <div
              data-iso-spin="true"
              className="relative shrink-0 rounded-2xl flex items-center justify-center -ml-1"
              style={{
                width: modelSize,
                height: modelSize - 8,
                background: meta.spotlightGlow,
                filter: 'drop-shadow(0 10px 14px rgba(0, 0, 0, 0.55))'
              }}
            >
              <IsometricMealSpriteCanvas
                itemId={selectedItem.id}
                category={selectedItem.category}
                size={modelSize}
                interactive={true}
                showPedestal={true}
                spinSpeed={0.95}
                selectBurstTick={selectBurstTick}
              />
            </div>

            {/* Right: Crisp Glowing Screen Text & Poop Trait */}
            <div className="min-w-0 flex-1 space-y-1.5">
              <h3 className="text-base sm:text-[17px] font-display font-bold text-[#fffaf0] leading-tight line-clamp-2">
                {selectedItem.name}
              </h3>

              <div className={`text-[11px] font-mono font-semibold truncate ${meta.glowTextClass}`}>
                {selectedItem.poopTraitLabel}
              </div>

              <div className="flex flex-wrap gap-1 pt-0.5 font-mono tabular-nums">
                {statDeltas.map((d) => (
                  <span
                    key={d.label}
                    className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold border ${
                      d.positive
                        ? 'bg-emerald-500/18 text-emerald-200 border-emerald-400/45'
                        : 'bg-rose-500/18 text-rose-200 border-rose-400/45'
                    }`}
                  >
                    {d.label}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Screen Bottom Illuminated Keypad (< | A1 A2 A3 A4 | >) */}
        <div className="relative z-10 flex items-center justify-between gap-1.5 pt-2 border-t border-white/12">
          <button
            type="button"
            disabled={Boolean(feastState)}
            onClick={(e) => {
              e.stopPropagation();
              navigateMenuBy(courseKey, -1);
            }}
            aria-label={`Previous ${meta.label}`}
            className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 border border-white/18 text-white flex items-center justify-center cursor-pointer active:scale-95 transition-all disabled:opacity-50 shrink-0"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="flex items-center justify-center gap-1 flex-1 min-w-0">
            {cat.items.map((item, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={Boolean(feastState)}
                  title={item.name}
                  onClick={(e) => {
                    e.stopPropagation();
                    jumpToMenuIndex(courseKey, idx);
                  }}
                  className={`flex-1 min-w-[32px] h-9 rounded-xl font-mono text-[11px] font-bold border transition-all cursor-pointer tabular-nums ${
                    isSelected
                      ? meta.activeSlotClass
                      : 'bg-white/8 hover:bg-white/18 text-white/80 border-white/15'
                  }`}
                >
                  {meta.codePrefix}
                  {idx + 1}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            disabled={Boolean(feastState)}
            onClick={(e) => {
              e.stopPropagation();
              navigateMenuBy(courseKey, 1);
            }}
            aria-label={`Next ${meta.label}`}
            className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 border border-white/18 text-white flex items-center justify-center cursor-pointer active:scale-95 transition-all disabled:opacity-50 shrink-0"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  };

  const isFeasting = Boolean(feastState);
  const feastShakeClass = isFeasting
    ? feastState!.biteStage % 2 === 1
      ? 'animate-chomp-shake-a'
      : 'animate-chomp-shake-b'
    : '';
  const trayModelSize = isWideViewport ? 96 : 80;

  return (
    <div className="max-w-5xl lg:max-w-7xl mx-auto w-full space-y-3.5 sm:space-y-4">
      {/* 1. OVERHEAD ILLUMINATED MALL COUNTER MARQUEE */}
      <header className="mall-canopy-frame rounded-2xl px-3 py-2.5 sm:px-4 sm:py-3 flex flex-wrap items-center justify-between gap-2.5 text-[#fff9ee]">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="min-h-[40px] px-3 rounded-xl bg-white/12 hover:bg-white/20 border border-white/20 text-xs font-bold text-[#fff9ee] inline-flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{resolvedBackLabel}</span>
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <Store className="w-4 h-4 text-[#fbbf24] shrink-0" />
              <h2 className="text-lg sm:text-xl font-display font-bold tracking-tight text-[#fffaf0] mall-text-glow-amber leading-none truncate">
                Food Court Menu Boards
              </h2>
            </div>
            <p className="text-[11px] font-mono text-white/70 truncate mt-0.5">
              Flip any screen · Starter + Main + Drink combine on your tray
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap shrink-0">
          {nextOpponent && gameMode === 'TOURNAMENT' && (
            <div className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white/10 border border-white/18 text-xs font-mono text-white/90">
              <span className="text-white/60">vs</span>
              <RivalAvatar competitorId={nextOpponent.id} className="w-4 h-4 shrink-0" />
              <strong className="text-[#fda4af]">{nextOpponent.name}</strong>
            </div>
          )}

          <button
            type="button"
            disabled={isFeasting}
            onClick={handleRandomizeCombo}
            className="min-h-[40px] px-3 rounded-xl bg-[#fbbf24] hover:bg-[#fcd34d] border border-[#fef3c7] text-[#231714] text-xs font-display font-bold inline-flex items-center gap-1.5 cursor-pointer active:scale-95 transition-all shadow-[0_0_16px_rgba(251,191,36,0.35)] disabled:opacity-60 whitespace-nowrap"
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span>Surprise Combo</span>
          </button>
        </div>
      </header>

      {/* 2. THREE SIDE-BY-SIDE ELECTRIC FAST FOOD SCREENS */}
      <section aria-label="Mall fast food electric menu panels" className="space-y-2">
        {/* Mobile Quick Screen Jump Strip */}
        <div className="grid grid-cols-3 gap-1.5 md:hidden">
          {(['side', 'main', 'drink'] as MealCategory[]).map((courseKey) => {
            const meta = SCREEN_META[courseKey];
            const isFocus = focusedCourse === courseKey;
            const pickedItem =
              courseKey === 'side'
                ? mealProfile.side
                : courseKey === 'main'
                ? mealProfile.main
                : mealProfile.drink;
            return (
              <button
                key={courseKey}
                type="button"
                onClick={() => {
                  setFocusedCourse(courseKey);
                  panelRefs.current[courseKey]?.scrollIntoView({
                    behavior: 'smooth',
                    inline: 'center',
                    block: 'nearest'
                  });
                }}
                className={`min-h-[42px] px-2 py-1.5 rounded-xl border text-left transition-all cursor-pointer ${
                  isFocus
                    ? 'bg-[#1a2232] border-[#fbbf24] text-[#fff9ee] shadow-[0_0_14px_rgba(251,191,36,0.28)]'
                    : 'bg-[#1a2232]/85 border-white/15 text-white/75'
                }`}
              >
                <div className="text-[10px] font-mono font-bold uppercase opacity-75">
                  {meta.label}
                </div>
                <div className="text-[11px] font-display font-bold truncate">
                  {pickedItem.shortName}
                </div>
              </button>
            );
          })}
        </div>

        {/* 3 Side-by-Side Electric Menu Screens (Horizontal Snap on Mobile, 3-Up Panorama on md+/Desktop) */}
        <div className="flex overflow-x-auto snap-x snap-mandatory gap-3 pb-1 md:grid md:grid-cols-3 md:gap-3.5 md:overflow-visible">
          {renderElectricMenuPanel('side')}
          {renderElectricMenuPanel('main')}
          {renderElectricMenuPanel('drink')}
        </div>
      </section>

      {/* 3. PICKUP COUNTER DECK: Live 3D Turd Monitor (Left) + Simultaneous 3-Item Feast Tray & Fighter (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">
        {/* LEFT: Glowing Turd Preview Kiosk & Build Specs */}
        <section className="lg:col-span-5 mall-electric-screen mall-screen-plum rounded-2xl p-3 sm:p-3.5 flex flex-col justify-between gap-3">
          <div className="relative z-10 flex items-center justify-between gap-2">
            <div>
              <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#d8b4fe]">
                Live Output Monitor
              </div>
              <h3 className="text-base font-display font-bold text-[#fffaf0] leading-tight">
                {mealProfile.rpgArchetype}
              </h3>
            </div>
            <span className="text-[11px] font-mono font-bold text-[#e9d5ff] truncate">
              {mealProfile.bestFor}
            </span>
          </div>

          <div className="relative z-10 rounded-xl overflow-hidden border border-white/18 h-[220px] sm:h-[245px]">
            <RotatableSpecimenStage
              mealProfile={mealProfile}
              playerSkinId={playerSkinId}
              variant="compact"
              active={true}
              className="w-full h-full"
            />
          </div>

          {/* 4 Clean Backlit Stat Bars */}
          <div className="relative z-10 grid grid-cols-2 gap-2">
            {buildBars.map((bar) => (
              <div
                key={bar.key}
                className="rounded-xl bg-white/6 border border-white/12 px-2.5 py-2 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-1 text-[11px] font-mono">
                  <span className="text-white/80 font-semibold">{bar.label}</span>
                  <span className={`font-bold tabular-nums ${bar.textClass}`}>{bar.readout}</span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-white/12 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${bar.barClass}`}
                    style={{ width: `${bar.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* RIGHT: Pickup Feast Tray + Fighter Slot + Glowing Launch CTA */}
        <section className="lg:col-span-7 flex flex-col justify-between gap-3">
          {/* Simultaneous 3-Item Feast Tray */}
          <div
            className={`mall-electric-screen mall-screen-amber rounded-2xl p-3 sm:p-4 space-y-3 ${feastShakeClass}`}
          >
            <div className="relative z-10 flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2 min-w-0">
                <Sparkles className="w-4 h-4 text-[#fbbf24] shrink-0" />
                <span className="text-sm font-display font-bold text-[#fffaf0]">
                  {isFeasting
                    ? `Devouring All 3 · Bite ${feastState!.biteStage}/4!`
                    : comboDevoured
                    ? 'Tray Devoured · Ready For Bowl'
                    : 'Your Pickup Tray'}
                </span>
              </div>

              {isFeasting ? (
                <div className="flex items-center gap-1.5" aria-label="Triple feast progress">
                  {[1, 2, 3, 4].map((pip) => (
                    <span
                      key={pip}
                      className={`w-2.5 h-2.5 rounded-full border border-white/40 transition-all ${
                        feastState!.biteStage >= pip
                          ? 'bg-[#fbbf24] shadow-[0_0_8px_#fbbf24] scale-115'
                          : 'bg-white/15'
                      }`}
                    />
                  ))}
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => triggerComboFeast(false)}
                  className="min-h-[36px] px-3 py-1 rounded-xl bg-[#fbbf24] hover:bg-[#fcd34d] border border-[#fef3c7] text-[#231714] text-xs font-display font-bold inline-flex items-center gap-1.5 cursor-pointer active:scale-95 transition-all shadow-[0_0_14px_rgba(251,191,36,0.35)]"
                >
                  <Utensils className="w-3.5 h-3.5" />
                  <span>{comboDevoured ? 'Feast Again!' : 'Devour All 3!'}</span>
                </button>
              )}
            </div>

            <div className="relative z-10 grid grid-cols-3 gap-2 sm:gap-2.5">
              {([
                { label: 'Starter', item: mealProfile.side, isDrink: false, screen: SCREEN_META.side },
                { label: 'Main', item: mealProfile.main, isDrink: false, screen: SCREEN_META.main },
                { label: 'Drink', item: mealProfile.drink, isDrink: true, screen: SCREEN_META.drink }
              ] as const).map(({ label, item, isDrink, screen }) => (
                <button
                  key={item.category}
                  type="button"
                  disabled={isFeasting}
                  onClick={() => {
                    setFocusedCourse(item.category);
                    panelRefs.current[item.category]?.scrollIntoView({
                      behavior: 'smooth',
                      inline: 'center',
                      block: 'nearest'
                    });
                  }}
                  className="rounded-xl bg-white/7 hover:bg-white/12 border border-white/16 p-2 flex flex-col items-center text-center gap-1 cursor-pointer transition-all disabled:cursor-wait"
                >
                  <div
                    className="w-full flex items-center justify-center rounded-lg py-0.5"
                    style={{ background: screen.spotlightGlow }}
                  >
                    <IsometricMealSpriteCanvas
                      itemId={item.id}
                      category={item.category}
                      size={trayModelSize}
                      interactive={false}
                      showPedestal={true}
                      spinSpeed={isFeasting ? 2.0 : 0.85}
                      biteStage={isFeasting ? feastState!.biteStage : 0}
                      biteBurstTick={isFeasting ? feastState!.burstTick : 0}
                      selectBurstTick={selectBurstTick}
                      eatingLabel={
                        isFeasting
                          ? isDrink
                            ? feastState!.drinkStamp
                            : feastState!.foodStamp
                          : undefined
                      }
                    />
                  </div>
                  <div className="w-full min-w-0">
                    <div className="text-[10px] font-mono text-white/60 uppercase">{label}</div>
                    <div className="text-xs font-display font-bold text-[#fffaf0] truncate">
                      {item.shortName}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Fighter Selector Bar + Toggleable Arcade Roster */}
          <div ref={fighterRosterRef} className="space-y-2.5">
            <div className="mall-canopy-frame rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-3 text-[#fff9ee]">
              <div className="flex items-center gap-3 min-w-0">
                <CharacterPortraitCircle
                  skinId={activeSkin.id}
                  className="w-11 h-11 shrink-0 border-2 border-[#fbbf24]"
                />
                <div className="min-w-0">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-[#fde68a]">
                    Active Fighter · P1
                  </div>
                  <div className="text-sm sm:text-base font-display font-bold text-[#fffaf0] truncate">
                    {activeSkin.name} · {activeSkin.demographic}
                  </div>
                </div>
              </div>

              <button
                type="button"
                disabled={isFeasting}
                onClick={() => {
                  sounds.playMenuTab();
                  setShowFighterRoster((prev) => !prev);
                }}
                className="min-h-[40px] px-3 rounded-xl bg-white/12 hover:bg-white/22 border border-white/22 text-xs font-display font-bold text-[#fff9ee] inline-flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap transition-colors"
              >
                <Users className="w-3.5 h-3.5 text-[#fda4af]" />
                <span>{showFighterRoster ? 'Hide Roster' : 'Pick Fighter'}</span>
              </button>
            </div>

            {showFighterRoster && (
              <div className="animate-panel-pop">
                <CharacterSelectList
                  playerSkinId={playerSkinId}
                  onSelectPlayerSkin={handlePickContender}
                  mealProfile={mealProfile}
                />
              </div>
            )}
          </div>

          {/* Bottom Primary Launch Action */}
          <div className="flex flex-col sm:flex-row items-stretch gap-2.5">
            {!isMidRound && onOpenFoodCourtMap && (
              <button
                type="button"
                disabled={isFeasting}
                onClick={onOpenFoodCourtMap}
                className="plaque-btn min-h-[54px] px-4 rounded-2xl text-[#1f3b2c] bg-[#deefe9] hover:bg-[#d1e7df] border-2 border-[#4d7560] font-display font-bold text-sm inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap"
              >
                <MapIcon className="w-4 h-4" />
                <span>Food Court Map</span>
              </button>
            )}

            <button
              type="button"
              disabled={isFeasting}
              onClick={handleBottomCta}
              className="plaque-btn-coral mall-cta-glow flex-1 min-h-[56px] px-6 rounded-2xl text-[#231714] font-display font-bold tracking-wide text-lg sm:text-xl flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] disabled:opacity-70 disabled:cursor-wait transition-all"
            >
              <span>{primaryActionLabel}</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
