import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import {
  Competitor,
  ComposedMealProfile,
  GameMode,
  MealCategory,
  MealComponent,
  MealSelection,
  PlayerSkinId
} from '../types/game';
import { MEAL_DRINKS, MEAL_MAINS, MEAL_SIDES, PLAYER_SKINS, getPlayerSkin } from '../utils/gameData';
import { BumSkinPreviewIcon, MealComponentIcon, PlayerSkinAvatar, RivalAvatar } from './GameIcons';
import { PooSpecimenHero } from './PooSpecimenHero';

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

const STEP_META: Record<MenuStep, { num: number; label: string; heading: string; effectRole: string }> = {
  side: {
    num: 1,
    label: 'Starter',
    heading: 'Select Starter Course',
    effectRole: 'Embedded Flakes & Inclusions'
  },
  main: {
    num: 2,
    label: 'Main',
    heading: 'Select Main Entree',
    effectRole: 'Base Pigment & Core Geometry'
  },
  drink: {
    num: 3,
    label: 'Drink',
    heading: 'Select Beverage',
    effectRole: 'Surface Streaks & Sheen'
  },
  skin: {
    num: 4,
    label: 'Competitor',
    heading: 'Select Competitor Skin',
    effectRole: 'Anatomical Skin & Stance'
  }
};

function formatStatDeltas(effects: MealComponent['effects']): Array<{ label: string; positive: boolean }> {
  const deltas: Array<{ label: string; positive: boolean }> = [];
  const pct = (mult: number) => Math.round((mult - 1) * 100);

  if (effects.pushSpeedMult && effects.pushSpeedMult !== 1) {
    const p = pct(effects.pushSpeedMult);
    deltas.push({ label: `${p > 0 ? '+' : ''}${p}% Extrusion Rate`, positive: p > 0 });
  }
  if (effects.tensileStrengthMult && effects.tensileStrengthMult !== 1) {
    const p = pct(effects.tensileStrengthMult);
    deltas.push({ label: `${p > 0 ? '+' : ''}${p}% Tensile Grip`, positive: p > 0 });
  }
  if (effects.bonusWeightMult && effects.bonusWeightMult !== 1) {
    const p = pct(effects.bonusWeightMult);
    deltas.push({ label: `${p > 0 ? '+' : ''}${p}% Density Mass`, positive: p > 0 });
  }
  if (effects.cooldownMult && effects.cooldownMult !== 1) {
    const p = pct(effects.cooldownMult);
    deltas.push({ label: `${p > 0 ? '+' : ''}${p}% Recovery`, positive: p > 0 });
  }
  if (effects.fartVentMult && effects.fartVentMult !== 1) {
    const p = pct(effects.fartVentMult);
    deltas.push({ label: `${p > 0 ? '+' : ''}${p}% Gas Venting`, positive: p > 0 });
  }
  if (effects.tensionRiseMult && effects.tensionRiseMult !== 1) {
    const p = pct(effects.tensionRiseMult);
    deltas.push({ label: `${p > 0 ? '+' : ''}${p}% Strain Load`, positive: p < 0 });
  }
  if (effects.qualityGainMult && effects.qualityGainMult !== 1) {
    const p = pct(effects.qualityGainMult);
    deltas.push({ label: `${p > 0 ? '+' : ''}${p}% Grade Gain`, positive: p > 0 });
  }
  if (effects.slapBonusMult && effects.slapBonusMult !== 1) {
    const p = pct(effects.slapBonusMult);
    deltas.push({ label: `${p > 0 ? '+' : ''}${p}% Impact Bonus`, positive: p > 0 });
  }
  if (effects.slapRiskMod && effects.slapRiskMod !== 0) {
    deltas.push({
      label: `${effects.slapRiskMod > 0 ? '+' : ''}${effects.slapRiskMod}% Drop Risk`,
      positive: effects.slapRiskMod < 0
    });
  }
  if (effects.scoreMult && effects.scoreMult !== 1) {
    const p = pct(effects.scoreMult);
    deltas.push({ label: `${p > 0 ? '+' : ''}${p}% Score Mult`, positive: p > 0 });
  }

  return deltas.slice(0, 3);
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
  const activeSkin = getPlayerSkin(playerSkinId);

  const stepIdx = STEP_ORDER.indexOf(activeStep);
  const prevStep = stepIdx > 0 ? STEP_ORDER[stepIdx - 1] : null;
  const nextStep = stepIdx < STEP_ORDER.length - 1 ? STEP_ORDER[stepIdx + 1] : null;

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
    ? 'Confirm & Enter Stall'
    : 'Confirm & Calibrate';

  const resolvedBackLabel = backLabel || (isMidRound ? 'Back to Stall' : 'Main Menu');

  return (
    <div className="max-w-5xl mx-auto w-full space-y-3 sm:space-y-4">
      {/* Header Bar */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="plaque-btn min-h-[40px] inline-flex items-center gap-1.5 px-3 sm:px-3.5 text-xs font-semibold text-[#f3ede2] rounded-xl transition-colors cursor-pointer shrink-0 whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{resolvedBackLabel}</span>
          </button>

          <div className="min-w-0">
            <h2 className="text-xl sm:text-3xl font-display font-bold tracking-wide text-[#f3ede2] leading-none truncate">
              Meal &amp; Skin
            </h2>
            <div className="text-[11px] sm:text-xs font-mono text-[#a89f91] truncate mt-1">
              Step {STEP_META[activeStep].num} of 4 · {STEP_META[activeStep].heading}
            </div>
          </div>
        </div>

        {nextOpponent && gameMode === 'TOURNAMENT' && (
          <div className="hidden md:flex text-xs font-mono text-[#a89f91] items-center gap-2 shrink-0">
            <span>Next Bout:</span>
            <RivalAvatar competitorId={nextOpponent.id} className="w-5 h-5 shrink-0" />
            <strong className="text-amber-400">{nextOpponent.name}</strong>
          </div>
        )}
      </div>

      {/* Main Split: Live Specimen Hero (Left 5 Cols) + 4-Step Menu Choices (Right 7 Cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* SPECIMEN PREVIEW HERO COLUMN (Compact on phone/tablet, sticky full card on desktop) */}
        <aside className="plaque-panel lg:col-span-5 lg:sticky lg:top-16 rounded-2xl overflow-hidden">
          {/* Interactive High-Detail Turd Specimen Stage */}
          <div className="relative h-[136px] sm:h-[170px] lg:h-[240px] w-full border-b border-[#332b24]">
            <PooSpecimenHero profile={mealProfile} variant="hero" />
            <div className="absolute top-2.5 left-3 pointer-events-none">
              <div className="text-[10px] sm:text-[11px] font-mono text-[#a89f91]">Active Loadout</div>
              <div className="text-base sm:text-xl font-display font-bold text-[#f3ede2] leading-tight">
                {mealProfile.name}
              </div>
            </div>
            <div className="absolute top-2.5 right-3 text-right pointer-events-none font-mono tabular-nums">
              <div className="text-[10px] text-[#a89f91]">Caliber</div>
              <div className="text-sm font-bold text-amber-400">
                {mealProfile.girthScale.toFixed(2)}x
              </div>
            </div>
          </div>

          {/* Specimen Trait Readout & Competitor Identity */}
          <div className="p-3 sm:p-4 space-y-2.5 sm:space-y-3.5">
            {/* Desktop Detailed Rows */}
            <div className="hidden lg:block space-y-2 text-xs">
              {[
                { step: 'side' as MenuStep, role: 'Starter · Flakes', item: mealProfile.side, detail: mealProfile.side.poopTraitLabel },
                { step: 'main' as MenuStep, role: 'Main · Geometry', item: mealProfile.main, detail: mealProfile.main.poopTraitLabel },
                { step: 'drink' as MenuStep, role: 'Drink · Streaks', item: mealProfile.drink, detail: mealProfile.drink.poopTraitLabel }
              ].map((row) => (
                <button
                  key={row.step}
                  type="button"
                  onClick={() => setActiveStep(row.step)}
                  className="w-full flex items-center justify-between gap-2 py-1 text-left hover:text-amber-300 transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <MealComponentIcon itemId={row.item.id} className="w-5 h-5 shrink-0" />
                    <span className="min-w-0">
                      <span className="block text-[10px] font-mono text-[#8c8275] leading-tight">{row.role}</span>
                      <span className="block font-semibold text-[#f3ede2] truncate">{row.item.shortName} · <span className="text-[#a89f91] font-normal">{row.detail}</span></span>
                    </span>
                  </span>
                  <span className="text-[11px] font-mono text-amber-400 shrink-0">Edit</span>
                </button>
              ))}
            </div>

            {/* Active Competitor Skin Row */}
            <button
              type="button"
              onClick={() => setActiveStep('skin')}
              className="w-full lg:border-t lg:border-[#332b24] lg:pt-3 flex items-center justify-between gap-2 text-left hover:text-amber-300 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <PlayerSkinAvatar skinId={activeSkin.id} className="w-8 h-8 sm:w-9 sm:h-9 shrink-0" />
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#f3ede2] truncate">
                    {activeSkin.name} <span className="text-[#a89f91] font-normal">· {activeSkin.demographic}</span>
                  </div>
                  <div className="text-[11px] font-mono text-amber-300 truncate">
                    {activeSkin.skinDifference}
                  </div>
                </div>
              </div>
              <BumSkinPreviewIcon skinId={activeSkin.id} className="w-9 h-6 sm:w-10 shrink-0" />
            </button>

            {/* 4-Column Mechanical Profile */}
            <div className="grid grid-cols-4 divide-x divide-[#332b24] text-center font-mono tabular-nums text-xs border-t border-[#332b24] pt-2.5">
              <div>
                <span className="text-[10px] font-sans text-[#a89f91] block">Rate</span>
                <span className="font-bold text-amber-300">{mealProfile.pushSpeedMult.toFixed(2)}x</span>
              </div>
              <div>
                <span className="text-[10px] font-sans text-[#a89f91] block">Tensile</span>
                <span className="font-bold text-lime-300">{mealProfile.tensileStrengthMult.toFixed(2)}x</span>
              </div>
              <div>
                <span className="text-[10px] font-sans text-[#a89f91] block">Mass</span>
                <span className="font-bold text-sky-300">{mealProfile.bonusWeightMult.toFixed(2)}x</span>
              </div>
              <div>
                <span className="text-[10px] font-sans text-[#a89f91] block">Score</span>
                <span className="font-bold text-amber-400">{mealProfile.scoreMult.toFixed(2)}x</span>
              </div>
            </div>

            {/* Primary CTA on Desktop Sidebar */}
            <button
              type="button"
              onClick={onConfirm}
              className="hidden lg:flex plaque-btn-amber w-full min-h-[48px] px-4 rounded-xl font-display font-bold tracking-wide text-stone-950 text-lg transition-all cursor-pointer items-center justify-center gap-2 active:scale-[0.98]"
            >
              <span>{primaryActionLabel}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </aside>

        {/* RIGHT SELECTION COLUMN: Starter + Main + Drink + Competitor */}
        <div className="lg:col-span-7 space-y-3">
          {/* 4-Step Segmented Tabs */}
          <div className="grid grid-cols-4 gap-1 p-1 bg-[#1e1a17] border border-[#3a3129] rounded-xl">
            {STEP_ORDER.map((stepKey) => {
              const meta = STEP_META[stepKey];
              const isActive = activeStep === stepKey;
              return (
                <button
                  key={stepKey}
                  type="button"
                  onClick={() => setActiveStep(stepKey)}
                  className={`min-h-[44px] px-2 py-1.5 rounded-lg text-center sm:text-left transition-colors cursor-pointer flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-1 sm:gap-1.5 ${
                    isActive
                      ? 'bg-amber-500 text-stone-950'
                      : 'text-[#a89f91] hover:text-[#f3ede2] hover:bg-[#26201b]'
                  }`}
                >
                  <span
                    className={`text-[11px] font-mono font-bold leading-none ${
                      isActive ? 'text-stone-900' : 'text-[#8c8275]'
                    }`}
                  >
                    {meta.num}.
                  </span>
                  <span className="text-sm sm:text-base font-display font-bold tracking-wide truncate">
                    {meta.label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Step 1-3: Starter (Side), Main, Drink */}
          {activeStep !== 'skin' &&
            mealCategories
              .filter((c) => c.key === activeStep)
              .map((cat) => (
                <div key={cat.key} className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {cat.items.map((item) => {
                    const isSelected = cat.selectedId === item.id;
                    const statDeltas = formatStatDeltas(item.effects);

                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelectItem(item)}
                        className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer min-h-[112px] flex flex-col justify-between gap-2.5 ${
                          isSelected
                            ? 'bg-[#2a2118] border-amber-400 shadow-lg'
                            : 'bg-[#1e1a17] border-[#3a3129] hover:border-[#635446]'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-start gap-2.5 min-w-0">
                            <div
                              className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border border-black/50"
                              style={{
                                background: `linear-gradient(135deg, ${item.specimenColors[0]}, ${item.specimenColors[2]})`
                              }}
                            >
                              <MealComponentIcon itemId={item.id} className="w-6 h-6" />
                            </div>
                            <div className="min-w-0">
                              <div className="text-base font-display font-bold text-[#f3ede2] leading-tight">
                                {item.name}
                              </div>
                              <div className="text-[11px] text-[#a89f91] mt-0.5 leading-snug">
                                {item.poopContribution}
                              </div>
                            </div>
                          </div>

                          {isSelected && (
                            <span className="w-5 h-5 rounded-md bg-amber-400 text-stone-950 flex items-center justify-center shrink-0">
                              <Check className="w-3.5 h-3.5 stroke-[3]" />
                            </span>
                          )}
                        </div>

                        <div className="space-y-1 pt-2 border-t border-[#332b24]">
                          <div className="text-[11px] font-mono text-amber-300 truncate">
                            {item.poopTraitLabel}
                          </div>
                          <div className="flex flex-wrap gap-x-2.5 gap-y-0.5 text-[11px] font-mono tabular-nums">
                            {statDeltas.map((d) => (
                              <span
                                key={d.label}
                                className={
                                  d.positive ? 'text-lime-300 font-bold' : 'text-rose-300 font-semibold'
                                }
                              >
                                {d.label}
                              </span>
                            ))}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              ))}

          {/* Step 4: Competitor Skin Selection */}
          {activeStep === 'skin' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {PLAYER_SKINS.map((skin) => {
                const isSelected = playerSkinId === skin.id;
                return (
                  <button
                    key={skin.id}
                    type="button"
                    onClick={() => onSelectPlayerSkin(skin.id)}
                    className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-2.5 ${
                      isSelected
                        ? 'bg-[#2a2118] border-amber-400 shadow-lg'
                        : 'bg-[#1e1a17] border-[#3a3129] hover:border-[#635446]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2.5 min-w-0">
                        <PlayerSkinAvatar skinId={skin.id} className="w-11 h-11 shrink-0" />
                        <div className="min-w-0">
                          <div className="text-lg font-display font-bold text-[#f3ede2] leading-tight">
                            {skin.name}
                          </div>
                          <div className="text-[11px] font-mono text-[#a89f91] mt-0.5">
                            {skin.demographic}
                          </div>
                        </div>
                      </div>

                      {isSelected && (
                        <span className="w-5 h-5 rounded-md bg-amber-400 text-stone-950 flex items-center justify-center shrink-0">
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-[#d6cfc2] leading-relaxed">{skin.bio}</p>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#332b24]">
                      <span className="text-[11px] font-mono font-bold text-amber-300 truncate">
                        {skin.skinDifference}
                      </span>
                      <BumSkinPreviewIcon skinId={skin.id} className="w-11 h-7 shrink-0" />
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* Thumb-Zone Step Navigation + Single Primary Confirm on Mobile/Tablet */}
          <div className="space-y-2 pt-1">
            <div className="flex items-center justify-between gap-2">
              {prevStep ? (
                <button
                  type="button"
                  onClick={() => setActiveStep(prevStep)}
                  className="plaque-btn min-h-[44px] px-4 rounded-xl text-xs sm:text-sm font-semibold text-[#f3ede2] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>{STEP_META[prevStep].label}</span>
                </button>
              ) : (
                <div />
              )}

              {nextStep ? (
                <button
                  type="button"
                  onClick={() => setActiveStep(nextStep)}
                  className="plaque-btn min-h-[44px] px-4 rounded-xl text-xs sm:text-sm font-semibold text-amber-300 hover:text-amber-200 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Next: {STEP_META[nextStep].label}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <div />
              )}
            </div>

            {/* Mobile/Tablet Primary Confirm Action */}
            <button
              type="button"
              onClick={onConfirm}
              className="lg:hidden plaque-btn-amber w-full min-h-[50px] px-5 rounded-xl text-stone-950 font-display font-bold tracking-wide text-lg flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]"
            >
              <span>{primaryActionLabel}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
