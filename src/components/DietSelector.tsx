import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Lock,
  Map as MapIcon,
  RefreshCw,
  Sparkles,
  Store,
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
import {
  CharacterPortraitCircle,
  RivalAvatar
} from './GameIcons';
import { CharacterSelectList } from './CharacterSelectList';
import { IsometricMealSpriteCanvas } from './IsometricMealSpriteCanvas';
import { PooSpecimenHero } from './PooSpecimenHero';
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

type MenuStep = 'side' | 'main' | 'drink' | 'skin';

const STEP_ORDER: MenuStep[] = ['side', 'main', 'drink', 'skin'];

const STEP_META: Record<
  MenuStep,
  {
    stepNum: number;
    label: string;
    stationName: string;
    codePrefix: string;
    courseTag: string;
    subtitle: string;
  }
> = {
  side: {
    stepNum: 1,
    label: 'Starter',
    stationName: 'CRUNCH & FRY BAR',
    codePrefix: 'A',
    courseTag: 'SIDE ORDER',
    subtitle: 'Pick 1 of 4 starters -> next course'
  },
  main: {
    stepNum: 2,
    label: 'Main',
    stationName: 'HOT GRILL & BUNS',
    codePrefix: 'B',
    courseTag: 'MAIN ENTREE',
    subtitle: 'Pick 1 of 4 mains -> next course'
  },
  drink: {
    stepNum: 3,
    label: 'Drink',
    stationName: 'FIZZ & SLUSH FOUNTAIN',
    codePrefix: 'C',
    courseTag: 'BEVERAGE',
    subtitle: 'Pick 1 of 4 drinks -> devour all 3'
  },
  skin: {
    stepNum: 4,
    label: 'Feast & Fighter',
    stationName: 'TRAY FEAST & LINEUP',
    codePrefix: 'D',
    courseTag: 'CONTENDER',
    subtitle: 'Devour your 3-item tray together & fight'
  }
};

function formatStatDeltas(effects: MealComponent['effects']): Array<{ label: string; positive: boolean }> {
  const deltas: Array<{ label: string; positive: boolean }> = [];
  const pct = (mult: number) => Math.round((mult - 1) * 100);

  if (effects.tensileStrengthMult && effects.tensileStrengthMult !== 1) {
    const p = pct(effects.tensileStrengthMult);
    deltas.push({ label: `${p > 0 ? '+' : ''}${p}% Tensile Grip`, positive: p > 0 });
  }
  if (effects.bonusWeightMult && effects.bonusWeightMult !== 1) {
    const p = pct(effects.bonusWeightMult);
    deltas.push({ label: `${p > 0 ? '+' : ''}${p}% Density Mass`, positive: p > 0 });
  }
  if (effects.qualityGainMult && effects.qualityGainMult !== 1) {
    const p = pct(effects.qualityGainMult);
    deltas.push({ label: `${p > 0 ? '+' : ''}${p}% Grade Gain`, positive: p > 0 });
  }
  if (effects.pushSpeedMult && effects.pushSpeedMult !== 1) {
    const p = pct(effects.pushSpeedMult);
    deltas.push({ label: `${p > 0 ? '+' : ''}${p}% Push Rate`, positive: p > 0 });
  }
  if (effects.slapRiskMod && effects.slapRiskMod !== 0) {
    deltas.push({
      label: `${effects.slapRiskMod > 0 ? '+' : ''}${effects.slapRiskMod}% Drop Risk`,
      positive: effects.slapRiskMod < 0
    });
  }
  if (effects.slapBonusMult && effects.slapBonusMult !== 1) {
    const p = pct(effects.slapBonusMult);
    deltas.push({ label: `${p > 0 ? '+' : ''}${p}% Slap Payout`, positive: p > 0 });
  }
  if (effects.cooldownMult && effects.cooldownMult !== 1) {
    const p = pct(effects.cooldownMult);
    deltas.push({ label: `${p > 0 ? '+' : ''}${p}% Cool Vent`, positive: p > 0 });
  }
  if (effects.fartVentMult && effects.fartVentMult !== 1) {
    const p = pct(effects.fartVentMult);
    deltas.push({ label: `${p > 0 ? '+' : ''}${p}% Gas Relief`, positive: p > 0 });
  }
  if (effects.tensionRiseMult && effects.tensionRiseMult !== 1) {
    const p = pct(effects.tensionRiseMult);
    deltas.push({ label: `${p > 0 ? '+' : ''}${p}% Strain Rise`, positive: p < 0 });
  }
  if (effects.girthScale && effects.girthScale !== 1) {
    const p = pct(effects.girthScale);
    deltas.push({ label: `${p > 0 ? '+' : ''}${p}% Girth Caliber`, positive: p > 0 });
  }
  if (effects.scoreMult && effects.scoreMult !== 1) {
    const p = pct(effects.scoreMult);
    deltas.push({ label: `${p > 0 ? '+' : ''}${p}% Score Mult`, positive: p > 0 });
  }

  return deltas.slice(0, 3);
}

interface BuildBarMetric {
  key: string;
  label: string;
  pct: number;
  readout: string;
  barClass: string;
  badgeClass: string;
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
      barClass: 'bg-[#e9a94b]',
      badgeClass: 'bg-[#fcf4ce] text-[#6b5514] border-[#c7ab4e]'
    },
    {
      key: 'grip',
      label: 'Snap Grip',
      pct: gripPct,
      readout: `${profile.tensileStrengthMult.toFixed(2)}x`,
      barClass: 'bg-[#4f9d7a]',
      badgeClass: 'bg-[#deefe9] text-[#1f3b2c] border-[#669c87]'
    },
    {
      key: 'bulk',
      label: 'Bulk & Girth',
      pct: bulkPct,
      readout: `${profile.bonusWeightMult.toFixed(2)}x Mass · ${profile.girthScale.toFixed(2)}x`,
      barClass: 'bg-[#8d76b5]',
      badgeClass: 'bg-[#ebe4f3] text-[#4f3d66] border-[#8b76a8]'
    },
    {
      key: 'control',
      label: 'Control & Grade',
      pct: controlPct,
      readout: `${profile.qualityGainMult.toFixed(2)}x Qual · ${profile.scoreMult.toFixed(2)}x Pts`,
      barClass: 'bg-[#de6c5c]',
      badgeClass: 'bg-[#fde8dd] text-[#8f3828] border-[#c46b5a]'
    }
  ];
}

function getPastelCircleStyle(item: MealComponent): React.CSSProperties {
  const byCategory: Record<MealCategory, [string, string]> = {
    side: ['#fdf4cf', '#f7df94'],
    main: ['#fde8dd', '#f5c2ac'],
    drink: ['#e5f3ee', '#b9ddd0']
  };
  const [light, deep] = byCategory[item.category];
  return {
    background: `radial-gradient(circle at 32% 28%, #ffffff 0%, ${light} 48%, ${deep} 100%)`
  };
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
  const [activeStep, setActiveStep] = useState<MenuStep>(initialStep || 'side');
  const [pickedCourses, setPickedCourses] = useState<Record<MealCategory, boolean>>(() => ({
    side: isMidRound || initialStep === 'skin',
    main: isMidRound || initialStep === 'skin',
    drink: isMidRound || initialStep === 'skin'
  }));
  const [comboDevoured, setComboDevoured] = useState<boolean>(isMidRound);
  const [contenderPicked, setContenderPicked] = useState<boolean>(isMidRound);
  const [selectBurstTick, setSelectBurstTick] = useState<number>(0);
  const [swipeOffsetX, setSwipeOffsetX] = useState<number>(0);
  const [swipeDirection, setSwipeDirection] = useState<'next' | 'prev' | null>(null);
  const [menuFlipTick, setMenuFlipTick] = useState<number>(0);
  const [isWideViewport, setIsWideViewport] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 640 : true
  );
  const [feastState, setFeastState] = useState<{
    biteStage: number;
    burstTick: number;
    foodStamp: string;
    drinkStamp: string;
    launchAfter: boolean;
  } | null>(null);

  const eatTimersRef = useRef<number[]>([]);
  const fighterSectionRef = useRef<HTMLDivElement | null>(null);
  const swipeGestureRef = useRef<{
    active: boolean;
    pointerId: number;
    startX: number;
    startY: number;
    axis: 'x' | 'y' | null;
  }>({ active: false, pointerId: -1, startX: 0, startY: 0, axis: null });

  const activeSkin = getPlayerSkin(playerSkinId);

  const isStepUnlocked = (_stepKey: MenuStep): boolean => true;

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mql = window.matchMedia('(min-width: 640px)');
    const onChange = () => setIsWideViewport(mql.matches);
    onChange();
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (initialStep) {
      setActiveStep(initialStep);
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
    setPickedCourses((prev) => ({ ...prev, [item.category]: true }));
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

  const navigateMenuBy = (courseKey: MealCategory, delta: -1 | 1) => {
    if (feastState) return;
    const cat = mealCategories.find((c) => c.key === courseKey);
    if (!cat || cat.items.length === 0) return;
    const curIndex = Math.max(
      0,
      cat.items.findIndex((i) => i.id === cat.selectedId)
    );
    const nextIndex = (curIndex + delta + cat.items.length) % cat.items.length;
    setSwipeDirection(delta > 0 ? 'next' : 'prev');
    setMenuFlipTick((t) => t + 1);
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
    if (curIndex === targetIndex) return;
    setSwipeDirection(targetIndex > curIndex ? 'next' : 'prev');
    setMenuFlipTick((t) => t + 1);
    handleSelectItem(cat.items[targetIndex]);
  };

  // Advance cleanly from Starter -> Main -> Drink -> Feast & Fighter without per-item eating delays
  const handleConfirmCourseStep = (courseKey: MealCategory) => {
    if (feastState) return;
    setPickedCourses((prev) => ({ ...prev, [courseKey]: true }));
    sounds.playStepUnlock();
    triggerHaptic([18]);
    setSelectBurstTick((t) => t + 1);
    setSwipeDirection(null);
    if (courseKey === 'side') {
      setActiveStep('main');
    } else if (courseKey === 'main') {
      setActiveStep('drink');
    } else if (courseKey === 'drink') {
      setActiveStep('skin');
    }
  };

  // Simultaneous 3-Item Feast Chomp & Gulp VFX across Starter + Main + Drink at the end
  const triggerComboFeast = (launchAfter: boolean) => {
    if (feastState) return;
    clearEatTimers();
    setPickedCourses({ side: true, main: true, drink: true });
    setActiveStep('skin');

    const crunchy = new Set(['corn_cup', 'chili_crisps', 'oat_seeds', 'rye_braid']).has(
      mealProfile.side.id
    ) || mealProfile.main.id === 'rye_braid';
    const fizzy = new Set(['prune_fizz', 'chili_cooler', 'blue_slushie']).has(mealProfile.drink.id);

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
      if (e.code === 'ArrowLeft' && activeStep !== 'skin') {
        e.preventDefault();
        navigateMenuBy(activeStep, -1);
      } else if (e.code === 'ArrowRight' && activeStep !== 'skin') {
        e.preventDefault();
        navigateMenuBy(activeStep, 1);
      } else if (e.code === 'Enter') {
        e.preventDefault();
        if (feastState) return;
        if (activeStep !== 'skin' && !isMidRound) {
          handleConfirmCourseStep(activeStep);
        } else if (!isMidRound && !comboDevoured) {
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
    setContenderPicked(true);
    sounds.playStepUnlock();
    sounds.playSquish();
    triggerHaptic([24]);
  };

  const primaryActionLabel = isMidRound
    ? 'Save & Return to Stall'
    : feastState
    ? `Devouring All 3 (${feastState.biteStage}/4)...`
    : activeStep !== 'skin'
    ? activeStep === 'drink'
      ? 'Finish Tray -> Feast & Contender'
      : `Lock ${STEP_META[activeStep].label} -> Next Course`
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
    if (activeStep !== 'skin') {
      handleConfirmCourseStep(activeStep);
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

  const renderBuildSummaryCard = (compact = false) => (
    <div className="venue-cream-card rounded-3xl border-2 border-[#6e5849] p-3.5 sm:p-4 space-y-2.5 shadow-[0_6px_16px_rgba(59,44,34,0.1)]">
      <div className="flex items-start justify-between gap-2 flex-wrap">
        <div className="min-w-0">
          <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#8f3828]">
            Active Order Tray Spec
          </div>
          <h3 className="text-sm sm:text-base font-display font-bold text-[#2b211c] leading-tight">
            {mealProfile.rpgArchetype}
          </h3>
        </div>
        <span className="px-2.5 py-1 rounded-full bg-[#deefe9] border border-[#669c87] text-[10.5px] font-mono font-bold text-[#1f3b2c] shrink-0">
          {mealProfile.bestFor}
        </span>
      </div>

      {/* 4 Clear Normalized Meters */}
      <div className={`grid ${compact ? 'grid-cols-2' : 'grid-cols-1 sm:grid-cols-2'} gap-2`}>
        {buildBars.map((bar) => (
          <div
            key={bar.key}
            className="rounded-2xl bg-[#fffaf0]/90 border border-[#cbb9a3] px-2.5 py-2 space-y-1.5"
          >
            <div className="flex items-center justify-between gap-1.5 text-[11px] font-mono">
              <span className="font-bold text-[#2b211c]">{bar.label}</span>
              <span
                className={`px-1.5 py-0.5 rounded-md border text-[10px] font-bold tabular-nums ${bar.badgeClass}`}
              >
                {bar.readout}
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-[#e9decb] overflow-hidden border border-[#bfa98f]">
              <div
                className={`h-full rounded-full transition-all duration-300 ${bar.barClass}`}
                style={{ width: `${bar.pct}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Poop Build Recipe Preview */}
      <div className="grid grid-cols-3 gap-1.5 pt-1 text-[10.5px] font-mono">
        <div className="rounded-xl bg-[#fdf4cf]/85 border border-[#c7ab4e] px-2 py-1.5 min-w-0">
          <div className="text-[9px] uppercase tracking-wider text-[#6b5514] font-bold">
            Chunks
          </div>
          <div className="font-bold text-[#2b211c] truncate" title={mealProfile.side.poopTraitLabel}>
            {mealProfile.side.poopTraitLabel}
          </div>
        </div>
        <div className="rounded-xl bg-[#fde8dd]/85 border border-[#c46b5a] px-2 py-1.5 min-w-0">
          <div className="text-[9px] uppercase tracking-wider text-[#8f3828] font-bold">
            Body
          </div>
          <div className="font-bold text-[#2b211c] truncate" title={mealProfile.main.poopTraitLabel}>
            {mealProfile.main.poopTraitLabel}
          </div>
        </div>
        <div className="rounded-xl bg-[#e5f3ee]/85 border border-[#669c87] px-2 py-1.5 min-w-0">
          <div className="text-[9px] uppercase tracking-wider text-[#2c5446] font-bold">
            Finish
          </div>
          <div className="font-bold text-[#2b211c] truncate" title={mealProfile.drink.poopTraitLabel}>
            {mealProfile.drink.poopTraitLabel}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-[#5c4a40] pt-1 border-t border-[#dfd2bc]">
        <span className="truncate">
          <strong className="text-[#2b211c]">Handling:</strong> {mealProfile.tradeOffSummary}
        </span>
        {mealProfile.fartVentMult > 1.05 && (
          <span className="px-2 py-0.5 rounded-full bg-[#ebe4f3] border border-[#8b76a8] text-[#4f3d66] text-[10px] font-bold shrink-0">
            {mealProfile.fartVentMult.toFixed(2)}x Gas Vent
          </span>
        )}
      </div>
    </div>
  );

  /**
   * Mall Fast-Food Outlet Swipable Single-Item Menu Board
   * - One featured item visible at a time
   * - Horizontal pointer swipe + Prev/Next arrows + numbered combo tabs
   * - Detailed 3D isometric food model positioned to the LEFT and floating ABOVE the flat laminated menu card
   */
  const renderFastFoodMenuBoard = (courseKey: MealCategory) => {
    const cat = mealCategories.find((c) => c.key === courseKey);
    if (!cat) return null;

    const activeIndex = Math.max(
      0,
      cat.items.findIndex((i) => i.id === cat.selectedId)
    );
    const selectedItem = cat.items[activeIndex] || cat.items[0];
    const meta = STEP_META[courseKey];
    const statDeltas = formatStatDeltas(selectedItem.effects);

    const isOnTray = pickedCourses[courseKey];

    const flipAnimClass =
      swipeDirection === 'next'
        ? 'animate-menu-flip-next'
        : swipeDirection === 'prev'
        ? 'animate-menu-flip-prev'
        : '';

    const comboCode = `${meta.codePrefix}0${activeIndex + 1}`;
    const modelSize = isWideViewport ? 186 : 138;

    const onMenuPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
      if (feastState) return;
      const target = e.target as HTMLElement | null;
      // Let interactive buttons or the 3D spinning food canvas handle their own drag
      if (target?.closest('button, [data-iso-spin="true"]')) return;
      swipeGestureRef.current = {
        active: true,
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        axis: null
      };
    };

    const onMenuPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
      const g = swipeGestureRef.current;
      if (!g.active || g.pointerId !== e.pointerId) return;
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
        const clamped = Math.max(-96, Math.min(96, dx));
        setSwipeOffsetX(clamped);
      }
    };

    const finishSwipe = (e: React.PointerEvent<HTMLDivElement>) => {
      const g = swipeGestureRef.current;
      if (!g.active || g.pointerId !== e.pointerId) return;
      const dx = e.clientX - g.startX;
      const wasHorizontal = g.axis === 'x';
      g.active = false;
      g.axis = null;
      setSwipeOffsetX(0);
      if (wasHorizontal && Math.abs(dx) >= 42) {
        navigateMenuBy(courseKey, dx < 0 ? 1 : -1);
      }
    };

    return (
      <div className="tile-grime-surface relative rounded-3xl border-2 border-[#5c7369] p-3 sm:p-4 shadow-[inset_0_3px_14px_rgba(43,33,28,0.12)] overflow-visible">
        {/* Mall Food Court Counter Illuminated Overhead Sign Strip */}
        <div className="flex items-center justify-between gap-2 pb-2.5 mb-1 border-b border-[#5c7369]/35">
          <div className="flex items-center gap-2 min-w-0">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#2b211c] text-[#fcf4ce] text-[10.5px] font-mono font-bold tracking-wider uppercase shadow-xs shrink-0">
              <Store className="w-3.5 h-3.5 text-[#f59788]" />
              <span>{meta.stationName}</span>
            </span>
            <span className="hidden sm:inline text-[11px] font-mono font-bold text-[#2b4238] truncate">
              Swipe menu card or tap arrows
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0 font-mono text-[10.5px] font-bold">
            <span className="px-2 py-0.5 rounded-lg bg-[#fffaf0]/95 border border-[#7c6556] text-[#2b211c] tabular-nums">
              ITEM 0{activeIndex + 1} / 0{cat.items.length}
            </span>
          </div>
        </div>

        {/* Swipable Single-Item Menu Stage:
            Top/Left breathing room lets the 3D dish sit ABOVE and LEFT of the flat printed menu */}
        <div
          onPointerDown={onMenuPointerDown}
          onPointerMove={onMenuPointerMove}
          onPointerUp={finishSwipe}
          onPointerCancel={finishSwipe}
          className="relative pt-4 sm:pt-5 pb-1 select-none touch-pan-y cursor-grab active:cursor-grabbing"
        >
          <div
            key={`${courseKey}-${selectedItem.id}-${menuFlipTick}`}
            style={
              swipeOffsetX !== 0
                ? {
                    transform: `translate3d(${swipeOffsetX}px, 0, 0) rotate(${(swipeOffsetX * 0.018).toFixed(2)}deg)`,
                    transition: 'none'
                  }
                : { transition: 'transform 180ms cubic-bezier(0.22, 1, 0.36, 1)' }
            }
            className={`relative ${flipAnimClass}`}
          >
            {/* 1. FLOATING 3D DETAILED FOOD MODEL — LEFT of menu & sitting ABOVE the flat board */}
            <div
              data-iso-spin="true"
              className="absolute -left-2.5 sm:left-0 -top-5 sm:-top-7 z-30 flex flex-col items-center pointer-events-auto"
              style={{
                width: modelSize,
                filter: 'drop-shadow(0 18px 16px rgba(43, 33, 28, 0.32))'
              }}
            >
              <IsometricMealSpriteCanvas
                itemId={selectedItem.id}
                category={selectedItem.category}
                size={modelSize}
                interactive={true}
                showPedestal={true}
                spinSpeed={0.92}
                selectBurstTick={selectBurstTick}
              />
              <span className="pointer-events-none -mt-3 sm:-mt-3.5 px-2 py-0.5 rounded-full bg-[#2b211c]/88 text-[#faf3e6] border border-[#7c6556] text-[9px] font-mono font-bold uppercase tracking-wider shadow-sm">
                3D · Spin Food
              </span>
            </div>

            {/* 2. FLAT PRINTED MALL OUTLET LAMINATED MENU SHEET (Sits flat beneath/right of 3D food) */}
            <div className="relative z-10 rounded-2xl bg-[#fffdf7] border-2 border-[#4a392e] shadow-[0_3px_0_#d5c3a6,0_10px_22px_rgba(43,33,28,0.12)] overflow-hidden">
              {/* Subtle flat printed inner menu border & diner top pinstripe */}
              <div className="h-2 w-full bg-[repeating-linear-gradient(90deg,#e97767_0px,#e97767_18px,#faf3e6_18px,#faf3e6_24px,#669c87_24px,#669c87_42px,#faf3e6_42px,#faf3e6_48px)] border-b border-[#4a392e]" />

              {/* Left Menu Coaster Zone + Cast Contact Shadow directly under floating 3D food */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-2 left-0 w-[124px] sm:w-[190px] h-[126px] sm:h-[164px] flex items-end justify-center pb-3"
              >
                {/* Faint flat coaster circle printed on the paper menu */}
                <div className="w-[88px] sm:w-[126px] h-[38px] sm:h-[50px] rounded-[999px] border border-dashed border-[#c7b396] bg-[#f7ecda]/65 flex items-center justify-center">
                  <div
                    className="w-[78%] h-[68%] rounded-[999px]"
                    style={{
                      background:
                        'radial-gradient(ellipse at center, rgba(43,33,28,0.28) 0%, rgba(43,33,28,0.1) 52%, transparent 78%)'
                    }}
                  />
                </div>
              </div>

              {/* Upper Split: Left space reserved for floating 3D dish | Right Printed Fast-Food Menu Details */}
              <div className="relative z-10 pl-[124px] sm:pl-[194px] pr-3.5 sm:pr-5 pt-3 pb-3 min-h-[132px] sm:min-h-[164px] flex flex-col justify-between gap-2">
                <div className="space-y-1.5">
                  {/* Printed Combo Tag + Course Code + Devoured Stamp */}
                  <div className="flex items-center justify-between gap-1.5 flex-wrap">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="px-2 py-0.5 rounded-md bg-[#e97767] border border-[#452923] text-[#231714] text-[10px] font-mono font-extrabold tracking-wider">
                        COMBO {comboCode}
                      </span>
                      <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#6e5849]">
                        {meta.courseTag}
                      </span>
                    </div>

                    {isOnTray && (
                      <span className="px-2 py-0.5 rounded-md bg-[#d7efe1] border border-[#4d7560] text-[#1d5e37] text-[10px] font-mono font-bold inline-flex items-center gap-1">
                        <Check className="w-3 h-3 stroke-[3]" />
                        ON TRAY
                      </span>
                    )}
                  </div>

                  {/* Bold Fast-Food Menu Title */}
                  <h4 className="text-[18px] sm:text-[22px] font-display font-bold text-[#2b211c] leading-[1.12] tracking-tight">
                    {selectedItem.name}
                  </h4>

                  {/* Flat Printed Menu Description */}
                  <p className="text-[11.5px] sm:text-xs text-[#5c4a40] leading-snug">
                    {selectedItem.visualDescription}
                  </p>
                </div>

                {/* Dotted Fast-Food Menu Rule + Poop Outcome Stamp */}
                <div className="pt-2 border-t border-dashed border-[#cbb9a3] space-y-1">
                  <div className="flex items-center gap-1.5 flex-wrap text-[10.5px] font-mono">
                    <span className="px-1.5 py-0.5 rounded bg-[#ebe4f3] border border-[#9c89b3] font-bold text-[#423254]">
                      Output: {selectedItem.poopTraitLabel}
                    </span>
                  </div>
                  <p className="text-[11px] font-mono font-semibold text-[#2c5446] leading-snug">
                    {selectedItem.specialTrait}
                  </p>
                </div>
              </div>

              {/* Full-Width Flat Menu Receipt Footer: Nutrition/Stat Specs + Order/Eat Button */}
              <div className="relative z-10 bg-[#f8efe0] border-t-2 border-dashed border-[#cbb9a3] px-3.5 sm:px-5 py-2.5 space-y-2.5">
                {/* Printed Stat Spec Row */}
                <div className="flex items-center flex-wrap gap-1.5 font-mono tabular-nums">
                  <span className="text-[9.5px] font-bold uppercase tracking-wider text-[#6e5849] mr-0.5">
                    Specs:
                  </span>
                  {statDeltas.map((d) => (
                    <span
                      key={d.label}
                      className={`text-[10.5px] sm:text-[11px] font-bold px-2 py-0.5 rounded-md border inline-flex items-center gap-1 ${
                        d.positive
                          ? 'bg-[#e6f5ec] text-[#1d5e37] border-[#7ab491]'
                          : 'bg-[#fde9eb] text-[#9e2634] border-[#d9848d]'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`w-1.5 h-1.5 rounded-full ${
                          d.positive ? 'bg-[#2c6b3f]' : 'bg-[#b4362a]'
                        }`}
                      />
                      <span>{d.label}</span>
                    </span>
                  ))}
                </div>

                {/* Counter Selection Button (Pick all 3 first, chomp at end!) */}
                <div className="flex items-center justify-between gap-2.5 flex-wrap">
                  <button
                    type="button"
                    disabled={Boolean(feastState)}
                    onClick={() => handleConfirmCourseStep(courseKey)}
                    className={`min-h-[44px] flex-1 sm:flex-initial px-4 py-2 rounded-xl text-sm font-display font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-[0.98] disabled:opacity-70 ${
                      isOnTray ? 'plaque-btn text-[#2b211c]' : 'plaque-btn-coral text-[#231714]'
                    }`}
                  >
                    <Utensils className="w-4 h-4 shrink-0" />
                    <span>
                      {courseKey === 'side'
                        ? `Set ${selectedItem.shortName} -> Pick Main`
                        : courseKey === 'main'
                        ? `Set ${selectedItem.shortName} -> Pick Drink`
                        : `Set ${selectedItem.shortName} -> Feast All 3`}
                    </span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </button>

                  <span className="text-[10.5px] font-mono font-bold text-[#6e5849] ml-auto">
                    {Object.values(pickedCourses).filter(Boolean).length}/3 On Tray
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Fast-Food Menu Board Pager: Prev ‹ | Numbered Combo Slots | › Next */}
        <div className="mt-2.5 flex items-center justify-between gap-2">
          <button
            type="button"
            disabled={Boolean(feastState)}
            onClick={() => navigateMenuBy(courseKey, -1)}
            aria-label={`Previous ${meta.label} item`}
            className="plaque-btn min-w-[44px] min-h-[44px] px-2.5 rounded-xl inline-flex items-center justify-center gap-1 text-xs font-mono font-bold cursor-pointer disabled:opacity-50 shrink-0"
          >
            <ChevronLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Prev</span>
          </button>

          <div
            role="tablist"
            aria-label={`${meta.label} menu items`}
            className="flex items-center justify-center gap-1 sm:gap-1.5 flex-wrap py-0.5"
          >
            {cat.items.map((item, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  title={item.name}
                  disabled={Boolean(feastState)}
                  onClick={() => jumpToMenuIndex(courseKey, idx)}
                  className={`min-w-[38px] sm:min-w-[44px] min-h-[38px] px-2 rounded-lg font-mono text-[11px] font-bold border transition-all cursor-pointer tabular-nums ${
                    isSelected
                      ? 'bg-[#2b211c] text-[#fcf4ce] border-[#2b211c] shadow-xs scale-105'
                      : 'bg-[#fffaf0]/90 text-[#5c4a40] border-[#bfa98f] hover:border-[#d96152] hover:text-[#2b211c]'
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
            onClick={() => navigateMenuBy(courseKey, 1)}
            aria-label={`Next ${meta.label} item`}
            className="plaque-btn min-w-[44px] min-h-[44px] px-2.5 rounded-xl inline-flex items-center justify-center gap-1 text-xs font-mono font-bold cursor-pointer disabled:opacity-50 shrink-0"
          >
            <span className="hidden sm:inline">Next</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  };

  const renderStepperHeader = () => (
    <div className="grid grid-cols-4 gap-1.5 p-1.5 bg-[#f2e6d1]/95 border-2 border-[#6e5849] rounded-2xl shadow-sm">
      {STEP_ORDER.map((stepKey) => {
        const meta = STEP_META[stepKey];
        const isActive = activeStep === stepKey;
        const unlocked = isStepUnlocked(stepKey);
        const completed =
          stepKey === 'skin'
            ? comboDevoured && contenderPicked
            : pickedCourses[stepKey];

        return (
          <button
            key={stepKey}
            type="button"
            disabled={!unlocked || Boolean(feastState)}
            onClick={() => {
              if (!unlocked) return;
              sounds.playMenuTab();
              setSelectBurstTick((t) => t + 1);
              setSwipeDirection(null);
              setActiveStep(stepKey);
            }}
            className={`min-h-[44px] px-2 py-1.5 rounded-xl transition-all flex items-center justify-center gap-1 border text-xs sm:text-sm ${
              isActive
                ? 'bg-[#e97767] border-[#452923] text-[#231714] shadow-sm font-display font-bold cursor-pointer'
                : unlocked
                ? completed
                  ? 'bg-[#d7efe1]/90 border-[#669c87] text-[#1d5e37] hover:bg-[#c5e8d4] font-display font-bold cursor-pointer'
                  : 'bg-[#faf3e6]/70 border-transparent text-[#5c4a40] hover:text-[#2b211c] hover:bg-[#faf3e6] font-display font-semibold cursor-pointer'
                : 'bg-[#e6dac6]/60 border-transparent text-[#8b7a68] opacity-70 cursor-not-allowed font-display font-semibold'
            }`}
          >
            {completed && !isActive ? (
              <Check className="w-3.5 h-3.5 stroke-[3] shrink-0" />
            ) : !unlocked ? (
              <Lock className="w-3 h-3 shrink-0" />
            ) : (
              <span className="text-[10px] font-mono opacity-80 shrink-0">{meta.stepNum}.</span>
            )}
            <span className="truncate">{meta.label}</span>
          </button>
        );
      })}
    </div>
  );

  const renderContenderStepPanel = () => {
    const isFeasting = Boolean(feastState);
    const feastShakeClass = isFeasting
      ? feastState!.biteStage % 2 === 1
        ? 'animate-chomp-shake-a'
        : 'animate-chomp-shake-b'
      : '';
    const trayModelSize = isWideViewport ? 112 : 84;

    return (
      <div className="space-y-3">
        {/* Combined 3-Item Feast Tray — All 3 Chosen Dishes Devoured Simultaneously */}
        <div
          className={`tile-grime-surface rounded-2xl border-2 border-[#669c87] p-3 sm:p-3.5 flex flex-col gap-2.5 shadow-sm ${feastShakeClass}`}
        >
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="text-[10.5px] font-mono font-bold uppercase tracking-wider text-[#1d5e37] inline-flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              {isFeasting
                ? `Triple Feast · Bite ${feastState!.biteStage}/4!`
                : comboDevoured
                ? 'All 3 Devoured · Ready For Bowl ✓'
                : 'Combo Tray Ready — Devour All 3 At Once!'}
            </span>

            <div className="flex items-center gap-2">
              {isFeasting ? (
                <div className="flex items-center gap-1 px-2 py-1 rounded-lg bg-[#fffaf0] border border-[#bfa98f]" aria-label="Triple feast bite progress">
                  {[1, 2, 3, 4].map((pip) => (
                    <span
                      key={pip}
                      className={`w-2.5 h-2.5 rounded-full border border-[#452923] transition-all ${
                        feastState!.biteStage >= pip ? 'bg-[#e97767] scale-110' : 'bg-[#ede1ce]'
                      }`}
                    />
                  ))}
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => triggerComboFeast(false)}
                  className="px-2.5 py-1 rounded-lg bg-[#f6e59d] hover:bg-[#f2da77] border border-[#5a463a] text-[10.5px] font-display font-bold text-[#2b211c] inline-flex items-center gap-1 cursor-pointer active:scale-95 transition-all"
                >
                  <Utensils className="w-3 h-3" />
                  <span>{comboDevoured ? 'Feast Again!' : 'Devour All 3!'}</span>
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {([
              { label: '1. Starter', item: mealProfile.side, isDrink: false },
              { label: '2. Main', item: mealProfile.main, isDrink: false },
              { label: '3. Drink', item: mealProfile.drink, isDrink: true }
            ] as const).map(({ label, item, isDrink }) => (
              <button
                key={item.category}
                type="button"
                disabled={isFeasting}
                onClick={() => {
                  sounds.playMenuTab();
                  setSelectBurstTick((t) => t + 1);
                  setSwipeDirection(null);
                  setActiveStep(item.category);
                }}
                className="venue-cream-card rounded-2xl border-2 border-[#7a6456]/85 hover:border-[#d96152] p-2 flex flex-col items-center text-center gap-1 cursor-pointer transition-all disabled:cursor-wait"
              >
                <div
                  className="w-full flex items-center justify-center rounded-xl border border-[#cbb9a3] py-1 overflow-visible"
                  style={getPastelCircleStyle(item)}
                >
                  <IsometricMealSpriteCanvas
                    itemId={item.id}
                    category={item.category}
                    size={trayModelSize}
                    interactive={false}
                    showPedestal={true}
                    spinSpeed={isFeasting ? 1.95 : 0.88}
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
                <div className="w-full min-w-0 pt-0.5">
                  <div className="text-[9px] font-mono font-bold text-[#6e5849] uppercase">
                    {label}
                  </div>
                  <div className="text-[11px] sm:text-xs font-display font-bold text-[#2b211c] truncate">
                    {item.shortName}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        <CharacterSelectList
          playerSkinId={playerSkinId}
          onSelectPlayerSkin={handlePickContender}
          mealProfile={mealProfile}
        />
      </div>
    );
  };

  return (
    <div className="max-w-5xl lg:max-w-7xl mx-auto w-full space-y-3 sm:space-y-4">
      {/* Compact Food Court Counter Header */}
      <header className="flex items-center justify-between gap-2 px-0.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="plaque-btn min-h-[44px] inline-flex items-center gap-1.5 px-3 text-xs font-bold text-[#2b211c] rounded-xl cursor-pointer shrink-0 whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{resolvedBackLabel}</span>
          </button>

          <div className="min-w-0">
            <h2 className="text-xl sm:text-2xl font-display font-bold tracking-tight text-[#2b211c] leading-none">
              Food Court Counter · Step {STEP_META[activeStep].stepNum}/4
            </h2>
            <p className="text-[11px] font-mono text-[#5c4a40] truncate mt-0.5">
              {STEP_META[activeStep].stationName} · {STEP_META[activeStep].subtitle}
            </p>
          </div>
        </div>

        {nextOpponent && gameMode === 'TOURNAMENT' && (
          <div className="hidden sm:flex text-xs font-mono text-[#5c4a40] items-center gap-1.5 shrink-0 bg-[#faf3e6]/92 px-3 py-1.5 rounded-xl border-2 border-[#7c6556]">
            <span>vs</span>
            <RivalAvatar competitorId={nextOpponent.id} className="w-4 h-4 shrink-0" />
            <strong className="text-[#a84234]">{nextOpponent.name}</strong>
          </div>
        )}
      </header>

      {/* DESKTOP 16:9 HYBRID: Center-Left Live Poop Specimen + Tray Summary | Center-Right Fast Food Menu Counter */}
      <div className="hidden lg:grid lg:grid-cols-12 gap-5 items-stretch">
        <section className="lg:col-span-5 flex flex-col gap-3.5 min-w-0">
          <RotatableSpecimenStage
            mealProfile={mealProfile}
            playerSkinId={playerSkinId}
            variant="embedded"
            active={true}
            showMultipliers={true}
            className="w-full flex-1 min-h-[480px]"
          />
          {renderBuildSummaryCard(false)}
        </section>

        <section className="lg:col-span-7 flex flex-col gap-3.5 min-w-0">
          <div className="venue-cream-card rounded-3xl border-2 border-[#6e5849] p-4 space-y-3.5">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div className="min-w-0">
                <div className="text-[10.5px] font-mono font-bold uppercase tracking-wider text-[#8f3828]">
                  Mall Order Board · Pick All 3 → Devour Together
                </div>
                <h3 className="text-lg font-display font-bold text-[#2b211c] leading-tight mt-0.5">
                  {activeStep === 'skin'
                    ? '3-Item Feast Tray & Contender'
                    : `Choose ${STEP_META[activeStep].label} · ${STEP_META[activeStep].stationName}`}
                </h3>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-[#faf3e6] border border-[#bfa98f] text-[10.5px] font-mono font-bold text-[#5c4a40]">
                {comboDevoured
                  ? 'All 3 Devoured ✓'
                  : `${Object.values(pickedCourses).filter(Boolean).length}/3 Courses Selected`}
              </span>
            </div>

            {renderStepperHeader()}

            {activeStep !== 'skin'
              ? renderFastFoodMenuBoard(activeStep)
              : renderContenderStepPanel()}
          </div>

          <div className="flex items-stretch gap-2.5">
            {activeStep === 'skin' && !isMidRound && onOpenFoodCourtMap && (
              <button
                type="button"
                disabled={Boolean(feastState)}
                onClick={onOpenFoodCourtMap}
                className="plaque-btn min-h-[54px] px-4 rounded-2xl text-[#1f3b2c] bg-[#deefe9] hover:bg-[#d1e7df] border-2 border-[#4d7560] font-display font-bold text-sm inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap"
              >
                <MapIcon className="w-4 h-4" />
                <span>Food Court Map</span>
              </button>
            )}
            <button
              type="button"
              disabled={Boolean(feastState)}
              onClick={handleBottomCta}
              className="plaque-btn-coral flex-1 min-h-[54px] px-6 rounded-2xl text-[#231714] font-display font-bold tracking-wide text-xl flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] disabled:opacity-70 disabled:cursor-wait transition-all"
            >
              <span>{primaryActionLabel}</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </section>
      </div>

      {/* MOBILE LAYOUT */}
      <div className="grid grid-cols-1 gap-3.5 items-start lg:hidden">
        {/* Compact Top Specimen Preview + Contender Strip */}
        <section className="space-y-2.5">
          <div className="relative h-[176px] sm:h-[212px] w-full rounded-3xl border-2 border-[#5a463a] overflow-hidden shadow-[0_10px_24px_rgba(59,44,34,0.16)] bg-[#d6e7df]">
            <PooSpecimenHero profile={mealProfile} variant="hero" className="w-full h-full" />

            <div className="absolute bottom-2.5 left-3 pointer-events-none font-mono tabular-nums text-[10px] font-bold text-[#2b211c] bg-[#faf3e6]/92 border border-[#7c6556] px-2 py-0.5 rounded-lg shadow-xs">
              Girth {mealProfile.girthScale.toFixed(2)}x
            </div>

            <div
              aria-label="Live Loadout Multipliers"
              className="absolute top-2.5 right-2.5 flex flex-col gap-1 pointer-events-none font-mono tabular-nums"
            >
              <div className="px-2 py-0.5 rounded-full bg-[#fcf4ce]/95 border border-[#b5973b] text-[#2b211c] text-[10.5px] font-bold shadow-sm flex items-center justify-between gap-2 min-w-[96px]">
                <span className="text-[#6b5514]">Rate</span>
                <span>{mealProfile.pushSpeedMult.toFixed(2)}x</span>
              </div>
              <div className="px-2 py-0.5 rounded-full bg-[#deefe9]/95 border border-[#568473] text-[#1f3b2c] text-[10.5px] font-bold shadow-sm flex items-center justify-between gap-2 min-w-[96px]">
                <span className="text-[#355e4f]">Tensile</span>
                <span>{mealProfile.tensileStrengthMult.toFixed(2)}x</span>
              </div>
              <div className="px-2 py-0.5 rounded-full bg-[#ebe4f3]/95 border border-[#76638c] text-[#2b211c] text-[10.5px] font-bold shadow-sm flex items-center justify-between gap-2 min-w-[96px]">
                <span className="text-[#4f3d66]">Mass</span>
                <span>{mealProfile.bonusWeightMult.toFixed(2)}x</span>
              </div>
              <div className="px-2 py-0.5 rounded-full bg-[#fde8dd]/95 border border-[#c46b5a] text-[#2b211c] text-[10.5px] font-bold shadow-sm flex items-center justify-between gap-2 min-w-[96px]">
                <span className="text-[#8f3828]">Score</span>
                <span>{mealProfile.scoreMult.toFixed(2)}x</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            disabled={Boolean(feastState)}
            onClick={() => {
              setActiveStep((prev) => {
                const next = prev === 'skin' ? 'side' : 'skin';
                if (next === 'skin') {
                  window.requestAnimationFrame(() => {
                    fighterSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                  });
                }
                return next;
              });
            }}
            className={`venue-cream-card w-full rounded-2xl border-2 px-3 py-2 text-left transition-all flex items-center justify-between gap-2 min-h-[52px] ${
              activeStep === 'skin'
                ? 'border-[#d96152] ring-4 ring-[#e97767]/35 shadow-[0_10px_24px_rgba(233,119,103,0.32)] cursor-pointer'
                : 'border-[#5a463a] hover:border-[#d96152] cursor-pointer'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <CharacterPortraitCircle skinId={activeSkin.id} className="w-9 h-9 shrink-0" />
              <div className="min-w-0">
                <div className="text-sm font-display font-bold text-[#2b211c] truncate">
                  {activeSkin.name} <span aria-hidden="true">•</span> {activeSkin.demographic}
                </div>
                <div className="text-[10.5px] font-mono text-[#5c4a40] truncate">
                  {activeStep === 'skin' ? 'Tap to browse food courses' : 'Tap to jump to Feast & Fighter'}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <span className="inline-flex items-center gap-1 text-[11px] font-mono font-bold text-[#a84234]">
                <RefreshCw className="w-3.5 h-3.5" />
              </span>
            </div>
          </button>
        </section>

        {/* Course Switcher + Swipable Fast Food Counter Menu */}
        <section className="space-y-3 min-w-0">
          {renderStepperHeader()}

          <div ref={fighterSectionRef} className="flex items-center justify-between px-1 text-xs font-mono text-[#5c4a40]">
            <span className="font-bold text-[#2b211c]">
              Step {STEP_META[activeStep].stepNum}/4 · {STEP_META[activeStep].label}
            </span>
            <span className="truncate">{STEP_META[activeStep].subtitle}</span>
          </div>

          {activeStep !== 'skin'
            ? renderFastFoodMenuBoard(activeStep)
            : renderContenderStepPanel()}

          {renderBuildSummaryCard(true)}

          <div className="space-y-2">
            <button
              type="button"
              disabled={Boolean(feastState)}
              onClick={handleBottomCta}
              className="plaque-btn-coral w-full min-h-[54px] px-6 rounded-2xl text-[#231714] font-display font-bold tracking-wide text-xl flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] disabled:opacity-70 disabled:cursor-wait transition-all"
            >
              <span>{primaryActionLabel}</span>
              <ArrowRight className="w-5 h-5" />
            </button>

            {activeStep === 'skin' && !isMidRound && onOpenFoodCourtMap && (
              <button
                type="button"
                disabled={Boolean(feastState)}
                onClick={onOpenFoodCourtMap}
                className="w-full min-h-[46px] px-4 rounded-2xl text-[#1f3b2c] bg-[#deefe9] hover:bg-[#d1e7df] border-2 border-[#4d7560] font-display font-bold text-sm flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <MapIcon className="w-4 h-4" />
                <span>Pick Toilet Stop on Food Court Map</span>
              </button>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
