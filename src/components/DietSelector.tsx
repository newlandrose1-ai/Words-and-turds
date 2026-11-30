import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, RefreshCw } from 'lucide-react';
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
import {
  BumSkinPreviewIcon,
  CharacterPortraitCircle,
  MealComponentIcon,
  RivalAvatar
} from './GameIcons';
import { CharacterSelectList } from './CharacterSelectList';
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
  onBack: () => void;
  backLabel?: string;
  isMidRound?: boolean;
  stageTitle?: string;
  nextOpponent?: Competitor;
}

type MenuStep = 'side' | 'main' | 'drink' | 'skin';

const STEP_ORDER: MenuStep[] = ['side', 'main', 'drink', 'skin'];

const STEP_META: Record<MenuStep, { label: string; subtitle: string }> = {
  side: { label: 'Starter', subtitle: 'Embedded chunks' },
  main: { label: 'Main', subtitle: 'Body pigment & coil' },
  drink: { label: 'Drink', subtitle: 'Wet sheen & streaks' },
  skin: { label: 'Fighter', subtitle: 'Character & cheeks' }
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
  if (effects.scoreMult && effects.scoreMult !== 1) {
    const p = pct(effects.scoreMult);
    deltas.push({ label: `${p > 0 ? '+' : ''}${p}% Score Mult`, positive: p > 0 });
  }

  return deltas.slice(0, 3);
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
  onBack,
  backLabel,
  isMidRound = false,
  nextOpponent
}) => {
  const [activeStep, setActiveStep] = useState<MenuStep>('side');
  const [desktopMealStep, setDesktopMealStep] = useState<MealCategory>('side');
  const fighterSectionRef = useRef<HTMLDivElement | null>(null);
  const activeSkin = getPlayerSkin(playerSkinId);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Enter') {
        e.preventDefault();
        onConfirm();
      } else if (e.code === 'Escape') {
        e.preventDefault();
        onBack();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onConfirm, onBack]);

  const handleSelectItem = (item: MealComponent) => {
    if (item.category === 'main') {
      onUpdateSelection({ ...mealSelection, mainId: item.id });
    } else if (item.category === 'drink') {
      onUpdateSelection({ ...mealSelection, drinkId: item.id });
    } else {
      onUpdateSelection({ ...mealSelection, sideId: item.id });
    }
  };

  const mealCategories: Array<{
    key: MealCategory;
    items: MealComponent[];
    selectedId: string;
  }> = [
    { key: 'side', items: MEAL_SIDES, selectedId: mealSelection.sideId },
    { key: 'main', items: MEAL_MAINS, selectedId: mealSelection.mainId },
    { key: 'drink', items: MEAL_DRINKS, selectedId: mealSelection.drinkId }
  ];

  const primaryActionLabel = isMidRound
    ? 'Save & Return to Stall'
    : gameMode === 'TOURNAMENT'
    ? 'Start Pooping'
    : 'Start Precision Trial';

  const resolvedBackLabel = backLabel || (isMidRound ? 'Back to Stall' : 'Menu');

  const renderMealCourseStrip = (courseKey: MealCategory) => {
    const cat = mealCategories.find((c) => c.key === courseKey);
    if (!cat) return null;

    return (
      <div
        key={cat.key}
        className="tile-grime-surface relative rounded-3xl border-2 border-[#5c7369] p-3 sm:p-3.5 shadow-[inset_0_3px_12px_rgba(43,33,28,0.12)] overflow-hidden"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse at 50% 45%, transparent 56%, rgba(88, 72, 54, 0.14) 100%), radial-gradient(circle at 14% 18%, rgba(154, 122, 86, 0.11) 0%, transparent 28%)'
          }}
        />

        <div className="relative z-10 flex gap-3 overflow-x-auto snap-x snap-mandatory pb-1.5 pt-0.5 px-0.5 -mx-0.5">
          {cat.items.map((item) => {
            const isSelected = cat.selectedId === item.id;
            const statDeltas = formatStatDeltas(item.effects);

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectItem(item)}
                aria-pressed={isSelected}
                className={`venue-cream-card w-[262px] sm:w-[276px] shrink-0 snap-center rounded-2xl border-2 p-3.5 text-left transition-all cursor-pointer active:scale-[0.99] flex flex-col justify-between gap-2.5 ${
                  isSelected
                    ? 'border-[#d96152] ring-4 ring-[#e97767]/40 shadow-[0_0_22px_rgba(233,119,103,0.42),0_10px_22px_rgba(233,119,103,0.22),0_3px_0_#a84234]'
                    : 'border-[#7a6456]/80 hover:border-[#d96152]'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className="w-13 h-13 rounded-full flex items-center justify-center shrink-0 border-2 border-[#5a463a] shadow-[0_3px_8px_rgba(59,44,34,0.14),inset_0_2px_5px_rgba(255,255,255,0.75)]"
                    style={getPastelCircleStyle(item)}
                  >
                    <MealComponentIcon itemId={item.id} className="w-7 h-7" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-1.5">
                      <h3 className="text-[15px] sm:text-base font-display font-bold text-[#2b211c] leading-snug">
                        {item.name}
                      </h3>
                      {isSelected ? (
                        <span
                          aria-label="Selected"
                          className="w-6 h-6 rounded-full bg-[#e97767] border-2 border-[#452923] text-[#231714] flex items-center justify-center shrink-0 shadow-xs"
                        >
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                        </span>
                      ) : (
                        <span
                          aria-hidden="true"
                          className="w-5 h-5 rounded-full border-2 border-[#c2b09a] bg-[#fffaf0]/80 shrink-0 mt-0.5"
                        />
                      )}
                    </div>
                    <p className="text-[11.5px] text-[#5c4a40] leading-snug mt-1">
                      {item.visualDescription}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5 pt-2.5 border-t border-[#ded0b9] font-mono tabular-nums">
                  {statDeltas.map((d) => (
                    <div
                      key={d.label}
                      className={`w-full text-[11px] font-bold px-2.5 py-1 rounded-xl border flex items-center justify-between gap-2 ${
                        d.positive
                          ? 'bg-[#d7efe1]/92 text-[#1d5e37] border-[#7ab491]'
                          : 'bg-[#fbdde0]/92 text-[#9e2634] border-[#d9848d]'
                      }`}
                    >
                      <span className="flex items-center gap-1.5">
                        <span
                          aria-hidden="true"
                          className={`w-1.5 h-1.5 rounded-full ${
                            d.positive ? 'bg-[#2c6b3f]' : 'bg-[#b4362a]'
                          }`}
                        />
                        <span>{d.label}</span>
                      </span>
                      <span className="text-[9.5px] uppercase tracking-wider opacity-80">
                        {d.positive ? 'Boost' : 'Risk'}
                      </span>
                    </div>
                  ))}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-5xl lg:max-w-7xl mx-auto w-full space-y-3 sm:space-y-4">
      {/* Compact Header */}
      <header className="flex items-center justify-between gap-2 px-0.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="plaque-btn min-h-[42px] inline-flex items-center gap-1.5 px-3 text-xs font-bold text-[#2b211c] rounded-xl cursor-pointer shrink-0 whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{resolvedBackLabel}</span>
          </button>

          <div className="min-w-0">
            <h2 className="text-xl sm:text-2xl font-display font-bold tracking-tight text-[#2b211c] leading-none">
              Loadout
            </h2>
            <p className="text-[11px] font-mono text-[#5c4a40] truncate mt-0.5">
              {mealProfile.name}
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

      {/* DESKTOP 16:9 HYBRID: Center-Left Large Rotatable Poop + Callouts | Center-Right Stacked Meal & Character Panels */}
      <div className="hidden lg:grid lg:grid-cols-12 gap-5 items-stretch">
        {/* Center-Left: Large Highly Detailed Rotatable Poop with Ingredient Callouts */}
        <section className="lg:col-span-5 flex flex-col min-w-0">
          <RotatableSpecimenStage
            mealProfile={mealProfile}
            playerSkinId={playerSkinId}
            variant="embedded"
            active={true}
            showMultipliers={true}
            className="w-full flex-1 min-h-[610px]"
          />
        </section>

        {/* Center-Right: Meal and Character Selection Panels Stacked */}
        <section className="lg:col-span-7 flex flex-col gap-3.5 min-w-0">
          {/* Stacked Panel 1: Meal Selection */}
          <div className="venue-cream-card rounded-3xl border-2 border-[#6e5849] p-4 space-y-3">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div className="min-w-0">
                <h3 className="text-lg font-display font-bold text-[#2b211c] leading-none">
                  Meal Loadout
                </h3>
                <p className="text-[11px] font-mono text-[#5c4a40] mt-1">
                  {STEP_META[desktopMealStep].label} Course · {STEP_META[desktopMealStep].subtitle}
                </p>
              </div>

              <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#f2e6d1]/95 border-2 border-[#6e5849] rounded-2xl">
                {(['side', 'main', 'drink'] as MealCategory[]).map((courseKey) => {
                  const isActive = desktopMealStep === courseKey;
                  return (
                    <button
                      key={courseKey}
                      type="button"
                      onClick={() => setDesktopMealStep(courseKey)}
                      className={`min-h-[38px] px-3.5 py-1 rounded-xl text-sm transition-all cursor-pointer border ${
                        isActive
                          ? 'bg-[#e97767] border-[#452923] text-[#231714] shadow-xs font-display font-bold'
                          : 'bg-transparent border-transparent text-[#5c4a40] hover:text-[#2b211c] hover:bg-[#faf3e6]/75 font-display font-semibold'
                      }`}
                    >
                      {STEP_META[courseKey].label}
                    </button>
                  );
                })}
              </div>
            </div>

            {renderMealCourseStrip(desktopMealStep)}
          </div>

          {/* Stacked Panel 2: Character Selection */}
          <div className="venue-cream-card rounded-3xl border-2 border-[#6e5849] p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <CharacterPortraitCircle skinId={activeSkin.id} className="w-9 h-9 shrink-0" />
                <div className="min-w-0">
                  <h3 className="text-lg font-display font-bold text-[#2b211c] leading-none">
                    Character Select
                  </h3>
                  <p className="text-[11px] font-mono text-[#8f3828] font-bold truncate mt-1">
                    {activeSkin.name} • {activeSkin.skinDifference}
                  </p>
                </div>
              </div>
              <BumSkinPreviewIcon skinId={activeSkin.id} className="w-10 h-6 shrink-0" />
            </div>

            <div className="max-h-[350px] overflow-y-auto rounded-3xl pr-0.5">
              <CharacterSelectList
                playerSkinId={playerSkinId}
                onSelectPlayerSkin={onSelectPlayerSkin}
                mealProfile={mealProfile}
              />
            </div>
          </div>

          {/* Primary Coral Action CTA */}
          <button
            type="button"
            onClick={onConfirm}
            className="plaque-btn-coral w-full min-h-[54px] px-6 rounded-2xl text-[#231714] font-display font-bold tracking-wide text-xl flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition-all"
          >
            <span>{primaryActionLabel}</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </section>
      </div>

      {/* MOBILE 9:16 LAYOUT: Top-to-Bottom Loadout */}
      <div className="grid grid-cols-1 gap-3.5 items-start lg:hidden">
        {/* TOP HALF (Mobile): Floating Poop Specimen + Character Card */}
        <section className="space-y-2.5">
          {/* Specimen Stage: Dusty Mint Tile Backdrop, Left 0–30cm Scale, Floating Poop Center, Right Pastel Multiplier Pills */}
          <div className="relative h-[225px] sm:h-[255px] lg:h-[300px] w-full rounded-3xl border-2 border-[#5a463a] overflow-hidden shadow-[0_12px_28px_rgba(59,44,34,0.16)] bg-[#d6e7df]">
            <PooSpecimenHero profile={mealProfile} variant="hero" className="w-full h-full" />

            {/* Subtle Caliber Readout bottom-left */}
            <div className="absolute bottom-2.5 left-3 pointer-events-none font-mono tabular-nums text-[10px] font-bold text-[#2b211c] bg-[#faf3e6]/90 border border-[#7c6556] px-2 py-0.5 rounded-lg shadow-xs">
              Girth {mealProfile.girthScale.toFixed(2)}x
            </div>

            {/* Right Side Live Multipliers in Soft Pastel Pills */}
            <div
              aria-label="Live Loadout Multipliers"
              className="absolute top-3 right-2.5 sm:right-3 flex flex-col gap-1.5 pointer-events-none font-mono tabular-nums"
            >
              <div className="px-2.5 py-1 rounded-full bg-[#fcf4ce]/95 border border-[#b5973b] text-[#2b211c] text-[11px] font-bold shadow-sm flex items-center justify-between gap-2 min-w-[104px]">
                <span className="text-[#6b5514]">Rate</span>
                <span>{mealProfile.pushSpeedMult.toFixed(2)}x</span>
              </div>
              <div className="px-2.5 py-1 rounded-full bg-[#deefe9]/95 border border-[#568473] text-[#1f3b2c] text-[11px] font-bold shadow-sm flex items-center justify-between gap-2 min-w-[104px]">
                <span className="text-[#355e4f]">Tensile</span>
                <span>{mealProfile.tensileStrengthMult.toFixed(2)}x</span>
              </div>
              <div className="px-2.5 py-1 rounded-full bg-[#ebe4f3]/95 border border-[#76638c] text-[#2b211c] text-[11px] font-bold shadow-sm flex items-center justify-between gap-2 min-w-[104px]">
                <span className="text-[#4f3d66]">Mass</span>
                <span>{mealProfile.bonusWeightMult.toFixed(2)}x</span>
              </div>
              <div className="px-2.5 py-1 rounded-full bg-[#fde8dd]/95 border border-[#c46b5a] text-[#2b211c] text-[11px] font-bold shadow-sm flex items-center justify-between gap-2 min-w-[104px]">
                <span className="text-[#8f3828]">Score</span>
                <span>{mealProfile.scoreMult.toFixed(2)}x</span>
              </div>
            </div>
          </div>

          {/* Character Card Below Poop: e.g. “Ol’ Nancy • Wrinkles on Ass Cheeks” */}
          <button
            type="button"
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
            className={`venue-cream-card w-full rounded-2xl border-2 px-3.5 py-2.5 text-left transition-all cursor-pointer flex items-center justify-between gap-2.5 min-h-[60px] ${
              activeStep === 'skin'
                ? 'border-[#d96152] ring-4 ring-[#e97767]/35 shadow-[0_10px_24px_rgba(233,119,103,0.32)]'
                : 'border-[#5a463a] hover:border-[#d96152]'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <CharacterPortraitCircle skinId={activeSkin.id} className="w-11 h-11 shrink-0" />
              <div className="min-w-0">
                <div className="text-sm sm:text-base font-display font-bold text-[#2b211c] truncate">
                  {activeSkin.name} <span aria-hidden="true">•</span> {activeSkin.skinDifference}
                </div>
                <div className="text-[11px] font-mono text-[#5c4a40] truncate">
                  {activeSkin.demographic}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <BumSkinPreviewIcon skinId={activeSkin.id} className="w-10 h-6" />
              <span className="inline-flex items-center gap-1 text-[11px] font-mono font-bold text-[#a84234]">
                <RefreshCw className="w-3 h-3" />
                <span className="hidden sm:inline">Switch</span>
              </span>
            </div>
          </button>
        </section>

        {/* BOTTOM HALF (Mobile) / RIGHT COLUMN (Desktop): Meal Tabs + Horizontal Scrolling Meal Cards + Big Coral Start Pooping */}
        <section className="lg:col-span-7 space-y-3 min-w-0">
          {/* Course Switcher Tabs */}
          <div className="grid grid-cols-4 gap-1.5 p-1.5 bg-[#f2e6d1]/95 border-2 border-[#6e5849] rounded-2xl shadow-sm">
            {STEP_ORDER.map((stepKey) => {
              const meta = STEP_META[stepKey];
              const isActive = activeStep === stepKey;
              return (
                <button
                  key={stepKey}
                  type="button"
                  onClick={() => setActiveStep(stepKey)}
                  className={`min-h-[44px] px-2 py-1.5 rounded-xl transition-all cursor-pointer flex items-center justify-center border ${
                    isActive
                      ? 'bg-[#e97767] border-[#452923] text-[#231714] shadow-sm font-display font-bold'
                      : 'bg-transparent border-transparent text-[#5c4a40] hover:text-[#2b211c] hover:bg-[#faf3e6]/75 font-display font-semibold'
                  }`}
                >
                  <span className="text-sm sm:text-base truncate">{meta.label}</span>
                </button>
              );
            })}
          </div>

          {/* Active Course Label */}
          <div ref={fighterSectionRef} className="flex items-center justify-between px-1 text-xs font-mono text-[#5c4a40]">
            <span className="font-bold text-[#2b211c]">
              {activeStep === 'skin' ? 'Character Select' : `${STEP_META[activeStep].label} Course`}
            </span>
            <span>
              {STEP_META[activeStep].subtitle} · {activeStep === 'skin' ? 'Tap card to pick' : 'Swipe cards'}
            </span>
          </div>

          {/* Horizontal Scrolling Meal Cards (Starter, Main, Drink) on Dusty Mint Bathroom Tile Backdrop */}
          {activeStep !== 'skin' && renderMealCourseStrip(activeStep)}

          {/* Vertical List of Character Select Cards on Dusty Mint Grime Backdrop */}
          {activeStep === 'skin' && (
            <CharacterSelectList
              playerSkinId={playerSkinId}
              onSelectPlayerSkin={onSelectPlayerSkin}
              mealProfile={mealProfile}
            />
          )}

          {/* Big Coral “Start Pooping” Button Above the Bottom Tab Bar */}
          <button
            type="button"
            onClick={onConfirm}
            className="plaque-btn-coral w-full min-h-[54px] px-6 rounded-2xl text-[#231714] font-display font-bold tracking-wide text-xl flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition-all"
          >
            <span>{primaryActionLabel}</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </section>
      </div>
    </div>
  );
};
